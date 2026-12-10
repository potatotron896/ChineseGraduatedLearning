/**
 * scripts/build-story.mjs
 *
 * 1. Calculates exact HSK 3.0 percentage distributions per chapter and per story
 * 2. Validates against the story's pedagogicalStep (or legacy targetRule) — see scripts/lib/story-core.mjs
 * 3. Generates natural Neural Chinese MP3 audio via msedge-tts
 * 4. Computes accurate millisecond word-level & sentence-level timestamps for karaoke sync
 * 5. Fills comprehensionQuiz audioStartMs/audioEndMs from audioSentenceId
 *
 * Flags: --slug=<slug> (log/validate only this story; others are still indexed using cached audio)
 *        --force-audio (regenerate TTS; combined with --slug, only for that story)
 */
import fs from "node:fs";
import path from "node:path";
import { MsEdgeTTS, OUTPUT_FORMAT, MetadataOptions } from "msedge-tts";
import {
  ROOT,
  getStorySpec,
  computeHskDistribution,
  validateChapterMetrics,
  validateQuiz,
  resolveQuizAudio,
  loadDataModules,
  formatDistribution,
} from "./lib/story-core.mjs";

const args = process.argv.slice(2);
const FORCE_AUDIO = args.includes("--force-audio");
const SLUG_ARG = args.find((a) => a.startsWith("--slug="));
const ONLY_SLUG = SLUG_ARG ? SLUG_ARG.slice("--slug=".length) : null;

// MPEG-2 Layer 3, 48 kbps, 24 kHz, Mono -> 144 bytes = 24 ms per frame
const MP3_FRAME_BYTES = 144;
const MP3_FRAME_MS = 24;
const SILENT_FRAME = Buffer.alloc(MP3_FRAME_BYTES);
SILENT_FRAME[0] = 0xff;
SILENT_FRAME[1] = 0xf3;
SILENT_FRAME[2] = 0x64;
SILENT_FRAME[3] = 0xc4;

const HSK_AUDIO_PROFILES = {
  1: { rate: "-35%", pauseFrames: 40, clausePauseFrames: 4 }, // ~960 ms entre frases, pausa extra nas vírgulas
  2: { rate: "-25%", pauseFrames: 34, clausePauseFrames: 3 }, // ~816 ms entre frases
  3: { rate: "-18%", pauseFrames: 28, clausePauseFrames: 2 }, // ~672 ms entre frases
};

function splitClauses(text) {
  const parts = text.split(/(?<=[，；：——])(?=[\u4e00-\u9fff“])/g).filter(Boolean);
  return parts.length > 0 ? parts : [text];
}

function createSilenceBuffer(frames) {
  return Buffer.concat(Array.from({ length: frames }, () => SILENT_FRAME));
}

function bufferDurationMs(buf) {
  return Math.round((buf.length / MP3_FRAME_BYTES) * MP3_FRAME_MS);
}

async function createTtsClient(voiceName, maxAttempts = 12) {
  let lastErr;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const tts = new MsEdgeTTS();
      const meta = new MetadataOptions();
      meta.wordBoundaryEnabled = true;
      await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3, meta);
      return tts;
    } catch (err) {
      lastErr = err;
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 1500));
      }
    }
  }
  throw lastErr;
}

async function synthesizeChunk(tts, text, rate) {
  const { audioStream, metadataStream } = tts.toStream(text, { rate });
  const chunks = [];
  const wordBoundaries = [];

  audioStream.on("data", (chunk) => chunks.push(chunk));
  metadataStream.on("data", (raw) => {
    try {
      const parsed = JSON.parse(raw.toString());
      for (const item of parsed?.Metadata || []) {
        if (item?.Type === "WordBoundary" && item?.Data) {
          const offsetMs = Math.round(item.Data.Offset / 10000);
          const durMs = Math.round(item.Data.Duration / 10000);
          wordBoundaries.push({
            text: item.Data.text?.Text || "",
            startMs: offsetMs,
            endMs: offsetMs + durMs,
          });
        }
      }
    } catch {}
  });

  await new Promise((resolve, reject) => {
    audioStream.on("end", resolve);
    audioStream.on("error", reject);
  });

  const buffer = Buffer.concat(chunks);
  return {
    buffer,
    durationMs: bufferDurationMs(buffer),
    wordBoundaries,
  };
}

async function synthesizeSentence(tts, text, rate, clausePauseFrames = 0) {
  const clauses = splitClauses(text);
  if (clauses.length <= 1) {
    return synthesizeChunk(tts, text, rate);
  }

  const clausePauseBuf = clausePauseFrames > 0 ? createSilenceBuffer(clausePauseFrames) : null;
  const clausePauseMs = clausePauseBuf ? bufferDurationMs(clausePauseBuf) : 0;

  const parts = [];
  const allBoundaries = [];
  let offsetMs = 0;

  for (let c = 0; c < clauses.length; c++) {
    const res = await synthesizeChunk(tts, clauses[c], rate);
    parts.push(res.buffer);
    for (const wb of res.wordBoundaries) {
      allBoundaries.push({
        text: wb.text,
        startMs: offsetMs + wb.startMs,
        endMs: offsetMs + wb.endMs,
      });
    }
    offsetMs += res.durationMs;

    if (c < clauses.length - 1 && clausePauseBuf) {
      parts.push(clausePauseBuf);
      offsetMs += clausePauseMs;
    }
  }

  const finalBuf = Buffer.concat(parts);
  return {
    buffer: finalBuf,
    durationMs: bufferDurationMs(finalBuf),
    wordBoundaries: allBoundaries,
  };
}

async function generateChapterAudio(
  sentences,
  outFile,
  voiceName = "zh-CN-XiaoxiaoNeural",
  targetHsk = 1,
  forceRegen = false
) {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  const timingsFile = `${outFile}.timings.json`;

  if (!forceRegen && fs.existsSync(outFile) && fs.statSync(outFile).size > 1024 && fs.existsSync(timingsFile)) {
    const size = fs.statSync(outFile).size;
    try {
      const cached = JSON.parse(fs.readFileSync(timingsFile, "utf8"));
      if (Array.isArray(cached?.sentenceTimings) && cached.sentenceTimings.length === sentences.length) {
        return {
          ok: true,
          durationMs: cached.totalDurationMs || Math.round(size / 6),
          bytes: size,
          sentenceTimings: cached.sentenceTimings,
        };
      }
    } catch {}
  }

  const profile = HSK_AUDIO_PROFILES[targetHsk] || HSK_AUDIO_PROFILES[3];
  const leadInBuf = createSilenceBuffer(6); // 144 ms
  const pauseBuf = createSilenceBuffer(profile.pauseFrames);
  const pauseMs = bufferDurationMs(pauseBuf);

  const audioParts = [leadInBuf];
  const sentenceTimings = [];
  let cursorMs = bufferDurationMs(leadInBuf);

  let tts = null;
  try {
    tts = await createTtsClient(voiceName);

    for (let i = 0; i < sentences.length; i++) {
      const sentenceText = sentences[i].zhText;
      let res = null;

      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          if (!tts) tts = await createTtsClient(voiceName);
          res = await synthesizeSentence(tts, sentenceText, profile.rate, profile.clausePauseFrames || 0);
          if (res.buffer.length >= MP3_FRAME_BYTES) break;
        } catch (err) {
          try {
            tts?.close();
          } catch {}
          tts = null;
          if (attempt === 3) {
            console.warn(`  [WARN] Sentence ${i + 1} TTS failed (${path.basename(outFile)}): ${err.message}`);
            return { ok: false, durationMs: 0, bytes: 0, sentenceTimings: null };
          }
          await new Promise((r) => setTimeout(r, 600 * attempt));
        }
      }

      audioParts.push(res.buffer);
      sentenceTimings.push({
        startOffsetMs: cursorMs,
        durationMs: res.durationMs,
        wordBoundaries: res.wordBoundaries,
      });
      cursorMs += res.durationMs;

      if (i < sentences.length - 1) {
        audioParts.push(pauseBuf);
        cursorMs += pauseMs;
      }
    }
  } catch (err) {
    console.warn(`  [WARN] TTS unavailable for ${path.basename(outFile)}: ${err.message}`);
    return { ok: false, durationMs: 0, bytes: 0, sentenceTimings: null };
  } finally {
    try {
      tts?.close();
    } catch {}
  }

  const finalBuffer = Buffer.concat(audioParts);
  const totalDurationMs = bufferDurationMs(finalBuffer);
  fs.writeFileSync(outFile, finalBuffer);
  fs.writeFileSync(
    timingsFile,
    JSON.stringify({ rate: profile.rate, pauseMs, totalDurationMs, sentenceTimings }),
    "utf8"
  );

  return { ok: true, durationMs: totalDurationMs, bytes: finalBuffer.length, sentenceTimings };
}

function stripPunct(str) {
  return (str || "").replace(/[\s\p{P}\p{S}]/gu, "");
}

function applyWordBoundaryTimestamps(sentences, sentenceTimings) {
  let maxEndMs = 0;

  sentences.forEach((sentence, idx) => {
    const timing = sentenceTimings[idx];
    if (!timing) return;

    const { startOffsetMs, durationMs, wordBoundaries } = timing;
    const sentenceEndMs = startOffsetMs + durationMs;
    sentence.startMs = startOffsetMs;
    sentence.endMs = sentenceEndMs;
    if (sentenceEndMs > maxEndMs) maxEndMs = sentenceEndMs;

    const charTimings = [];
    for (const wb of wordBoundaries || []) {
      const clean = stripPunct(wb.text);
      if (!clean) continue;
      const span = Math.max(20, wb.endMs - wb.startMs);
      const step = span / clean.length;
      for (let i = 0; i < clean.length; i++) {
        charTimings.push({
          ch: clean[i],
          startMs: startOffsetMs + Math.round(wb.startMs + i * step),
          endMs: startOffsetMs + Math.round(wb.startMs + (i + 1) * step),
        });
      }
    }

    if (charTimings.length === 0) {
      assignTimestamps([sentence], durationMs);
      sentence.startMs = startOffsetMs;
      sentence.endMs = sentenceEndMs;
      for (const t of sentence.tokens) {
        t.startMs += startOffsetMs;
        t.endMs += startOffsetMs;
      }
      return;
    }

    let wbIdx = 0;
    let prevEndMs = charTimings[0].startMs;

    for (const token of sentence.tokens) {
      if (token.isPunctuation) {
        token.startMs = prevEndMs;
        token.endMs = prevEndMs;
        continue;
      }

      const cleanTok = stripPunct(token.hanzi);
      if (!cleanTok) {
        token.startMs = prevEndMs;
        token.endMs = prevEndMs;
        continue;
      }

      let firstStart = null;
      let lastEnd = null;

      for (const ch of cleanTok) {
        let matchedIdx = -1;
        const searchLimit = Math.min(charTimings.length, wbIdx + 6);
        for (let j = wbIdx; j < searchLimit; j++) {
          if (charTimings[j].ch === ch) {
            matchedIdx = j;
            break;
          }
        }
        if (matchedIdx !== -1) {
          if (firstStart === null) firstStart = charTimings[matchedIdx].startMs;
          lastEnd = charTimings[matchedIdx].endMs;
          wbIdx = matchedIdx + 1;
        }
      }

      if (firstStart !== null && lastEnd !== null) {
        token.startMs = Math.max(prevEndMs, firstStart);
        token.endMs = Math.max(token.startMs + 20, lastEnd);
      } else {
        token.startMs = prevEndMs;
        token.endMs = Math.min(sentenceEndMs, prevEndMs + Math.max(80, cleanTok.length * 140));
      }
      prevEndMs = token.endMs;
    }
  });

  return maxEndMs;
}

function assignTimestamps(sentences, totalDurationMs) {
  // Calculate total character weight across sentences (Chinese chars + pause weight for punctuation)
  let totalWeight = 0;
  const sentenceWeights = sentences.map((s) => {
    let sWeight = 0;
    const tokenWeights = s.tokens.map((t) => {
      const w = t.isPunctuation ? 1.4 : Math.max(1, t.hanzi.length * 1.15);
      sWeight += w;
      return w;
    });
    // Add natural inter-sentence pause weight
    sWeight += 2.0;
    totalWeight += sWeight;
    return { sWeight, tokenWeights };
  });

  const effectiveDurationMs =
    totalDurationMs > 1000 ? totalDurationMs : Math.round(totalWeight * 290);

  let cursorMs = 150; // slight lead-in

  sentences.forEach((sentence, sIdx) => {
    const { sWeight, tokenWeights } = sentenceWeights[sIdx];
    const sentenceAllocatedMs = (sWeight / totalWeight) * (effectiveDurationMs - 300);
    const sentenceStartMs = Math.round(cursorMs);

    const tokenSumWeight = tokenWeights.reduce((a, b) => a + b, 0) || 1;
    const speakingSpanMs = sentenceAllocatedMs * 0.88; // 12% pause at end of sentence

    let tokenCursor = cursorMs;
    sentence.tokens.forEach((token, tIdx) => {
      const tSpan = (tokenWeights[tIdx] / tokenSumWeight) * speakingSpanMs;
      token.startMs = Math.round(tokenCursor);
      token.endMs = Math.round(tokenCursor + tSpan);
      tokenCursor += tSpan;
    });

    cursorMs += sentenceAllocatedMs;
    sentence.startMs = sentenceStartMs;
    sentence.endMs = Math.round(cursorMs);
  });

  return Math.round(cursorMs);
}

async function main() {
  console.log("=== WenDu (文读) Story HSK 3.0 Validator & Neural Audio Builder ===");
  const { RAW_STORIES } = await loadDataModules();
  if (ONLY_SLUG && !RAW_STORIES.some((s) => s.slug === ONLY_SLUG)) {
    throw new Error(`--slug=${ONLY_SLUG} não encontrado em RAW_STORIES (registre a história em src/data/stories-raw.ts)`);
  }

  const storiesIndex = [];
  const dataOutRoot = path.join(ROOT, "public/data/stories");

  for (const story of RAW_STORIES) {
    const shouldForceAudio = FORCE_AUDIO && (!ONLY_SLUG || ONLY_SLUG === story.slug);
    const verbose = !ONLY_SLUG || ONLY_SLUG === story.slug;
    const spec = getStorySpec(story);
    if (verbose) {
      console.log(
        `\n📖 Story: ${story.titleZh} (${story.titlePt}) — Target HSK ${story.targetHsk} · metas: ${spec.label}`
      );
    }
    const allStoryTokens = [];
    const uniqueWords = new Set();
    const chapterSummaries = [];
    const storyDataDir = path.join(dataOutRoot, story.slug);
    fs.mkdirSync(storyDataDir, { recursive: true });

    for (const chapter of story.chapters) {
      const chapterTokens = [];
      const uniqueWordsByHskSets = {};
      const charactersMap = {};

      for (const sentence of chapter.sentences) {
        for (const token of sentence.tokens) {
          chapterTokens.push(token);
          allStoryTokens.push(token);
          if (!token.isPunctuation && token.hanzi) {
            uniqueWords.add(token.hanzi);
            const lvl = String(token.hskLevel || story.targetHsk);
            if (!uniqueWordsByHskSets[lvl]) uniqueWordsByHskSets[lvl] = new Set();
            uniqueWordsByHskSets[lvl].add(token.hanzi);
          }
          if (Array.isArray(token.characters)) {
            for (const chInfo of token.characters) {
              if (chInfo && chInfo.char && !charactersMap[chInfo.char]) {
                charactersMap[chInfo.char] = chInfo;
              }
            }
          }
        }
      }

      const { distribution } = computeHskDistribution(chapterTokens);
      chapter.hskDistribution = distribution;

      const metrics = validateChapterMetrics(chapter, spec, story.themeWords);
      metrics.warnings.push(...validateQuiz(chapter));

      const audioOutPath = path.join(ROOT, "public", chapter.audioUrl.replace(/^\//, ""));

      const audioRes = await generateChapterAudio(
        chapter.sentences,
        audioOutPath,
        chapter.voiceName || "zh-CN-XiaoxiaoNeural",
        story.targetHsk,
        shouldForceAudio
      );

      const finalDurationMs =
        audioRes.ok && audioRes.sentenceTimings
          ? applyWordBoundaryTimestamps(chapter.sentences, audioRes.sentenceTimings)
          : assignTimestamps(chapter.sentences, audioRes.durationMs);
      chapter.audioDurationMs = finalDurationMs;
      metrics.warnings.push(...resolveQuizAudio(chapter));

      // Strip duplicated token.characters from chapter JSON (stored once in charactersMap)
      const leanChapter = {
        ...chapter,
        sentences: chapter.sentences.map((s) => ({
          ...s,
          tokens: s.tokens.map(({ characters: _chars, ...rest }) => rest),
        })),
      };

      const chapterOutPath = path.join(storyDataDir, `${chapter.id}.json`);
      fs.writeFileSync(
        chapterOutPath,
        JSON.stringify({ chapter: leanChapter, charactersMap }),
        "utf8"
      );

      const uniqueWordsByHsk = {};
      for (const [lvl, set] of Object.entries(uniqueWordsByHskSets)) {
        uniqueWordsByHsk[lvl] = Array.from(set);
      }

      const { sentences: _sentences, ...chapterSummary } = chapter;
      chapterSummaries.push({
        ...chapterSummary,
        uniqueWordsByHsk,
      });

      if (!verbose) continue;
      const distStr = formatDistribution(distribution);
      console.log(
        `  ├─ ${chapter.titleZh}: ${metrics.sentenceCount} frases, ${metrics.totalHanzi} hanzi | ${distStr} | Audio: ${
          audioRes.ok ? `${(audioRes.bytes / 1024).toFixed(1)} KB (${(finalDurationMs / 1000).toFixed(1)}s)` : "Timestamped fallback"
        }`
      );
      if (metrics.targetReport.length > 0) {
        console.log(`  │   🎯 Alvo: ${metrics.targetReport.join(", ")}`);
      }
      if (metrics.reviewReport.length > 0) {
        console.log(`  │   🔁 Revisão: ${metrics.reviewReport.join(", ")}`);
      }
      if (metrics.aboveLevel.length > 0) {
        console.log(`  │   ⬆️  Acima do nível: ${metrics.aboveLevel.join(", ")}`);
      }
      for (const w of metrics.warnings) {
        console.warn(`  │   ⚠️  ${w}`);
      }
    }

    const { distribution: storyDist, totalWords } = computeHskDistribution(allStoryTokens);
    const baseAndBelowPct = storyDist
      .filter((d) => d.level <= story.targetHsk)
      .reduce((acc, d) => acc + d.percentage, 0);

    if (verbose) console.log(
      `  └─ ✅ Total Words: ${totalWords} (${uniqueWords.size} unique) | Target HSK <=${story.targetHsk} coverage: ${baseAndBelowPct.toFixed(1)}%`
    );

    const { chapters: _chapters, ...storyMeta } = story;
    storiesIndex.push({
      ...storyMeta,
      hskDistribution: storyDist,
      totalWords,
      totalUniqueWords: uniqueWords.size,
      chapters: chapterSummaries,
    });
  }

  const outIndexPath = path.join(ROOT, "src/data/stories-index.json");
  fs.writeFileSync(outIndexPath, JSON.stringify(storiesIndex), "utf8");
  console.log(`\n✨ Saved lightweight index to src/data/stories-index.json and chapter payloads to public/data/stories/`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
