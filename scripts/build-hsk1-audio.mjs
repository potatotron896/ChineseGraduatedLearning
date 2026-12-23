#!/usr/bin/env node
/**
 * Generates neural TTS MP3 audio files for HSK 1 exams AND the dynamic question bank
 * via msedge-tts using distinct female (zh-CN-XiaoxiaoNeural) and male (zh-CN-YunxiNeural)
 * voices at HSK 1 pace (-15%) with automatic retry and caching.
 *
 * Usage: node scripts/build-hsk1-audio.mjs [exam-id|bank] [--force]
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const ROOT = process.cwd();
const FORCE = process.argv.includes("--force");
const VOICES = {
  F: "zh-CN-XiaoxiaoNeural",
  M: "zh-CN-YunxiNeural",
  N: "zh-CN-XiaoxiaoNeural",
};

function loadTsModule(filePath, exportNames) {
  let code = fs.readFileSync(filePath, "utf8");
  code = code.replace(/^import\s+[\s\S]*?from\s+["'][^"']+["'];?\s*$/gm, "");
  code = code.replace(/^export\s+interface\s+\w+\s*\{[\s\S]*?^\}/gm, "");
  code = code.replace(/^export\s+type\s+[\s\S]*?;\s*$/gm, "");
  code = code.replace(/export\s+const\s+(\w+)\s*:\s*[^=]+=/g, "const $1 =");
  code = code.replace(/export\s+const\s+/g, "const ");
  const sandbox = {};
  vm.createContext(sandbox);
  const assigns = exportNames.map((n) => `this.${n} = typeof ${n} !== 'undefined' ? ${n} : undefined;`).join("\n");
  vm.runInContext(`${code}\n${assigns}`, sandbox);
  return sandbox;
}

async function createTtsClient(voiceName, maxAttempts = 12) {
  let lastErr;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const tts = new MsEdgeTTS();
      await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      return tts;
    } catch (err) {
      lastErr = err;
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 1200));
      }
    }
  }
  throw lastErr;
}

async function synthesizeWithRetry(text, outPath, voice, maxAttempts = 6) {
  let lastErr;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const tts = await createTtsClient(voice);
      const { audioStream } = tts.toStream(text, { rate: "-15%" });
      const chunks = [];
      await new Promise((resolve, reject) => {
        audioStream.on("data", (chunk) => chunks.push(chunk));
        audioStream.on("end", resolve);
        audioStream.on("error", reject);
      });
      const buf = Buffer.concat(chunks);
      if (buf.length < 500) {
        throw new Error(`Audio buffer too small (${buf.length} bytes)`);
      }
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, buf);
      return;
    } catch (err) {
      lastErr = err;
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 1500));
      }
    }
  }
  throw lastErr;
}

async function processAudioLines(label, linesList) {
  let generated = 0;
  let cached = 0;
  for (const { tag, lines } of linesList) {
    for (const line of lines) {
      const outPath = path.join(ROOT, "public", line.audioUrl.replace(/^\//, ""));
      if (!FORCE && fs.existsSync(outPath) && fs.statSync(outPath).size > 500) {
        cached++;
        continue;
      }
      const voice = VOICES[line.speaker] || VOICES.F;
      await synthesizeWithRetry(line.text, outPath, voice);
      generated++;
      console.log(`  ✔ ${tag} [${line.speaker}] ${line.audioUrl}`);
    }
  }
  console.log(`Concluído ${label}: ${generated} gerados, ${cached} em cache.`);
}

async function main() {
  const target = process.argv.slice(2).find((a) => !a.startsWith("--"));
  const dir = path.join(ROOT, "src/data/hsk1");

  if (!target || target !== "bank") {
    const files = fs
      .readdirSync(dir)
      .filter((f) => /^simulado-\d+\.ts$/.test(f))
      .filter((f) => !target || f === `${target}.ts`);

    for (const file of files) {
      const fullPath = path.join(dir, file);
      const raw = fs.readFileSync(fullPath, "utf8");
      const match = raw.match(/export\s+const\s+(\w+)\s*:/);
      if (!match) continue;
      const mod = loadTsModule(fullPath, [match[1]]);
      const exam = mod[match[1]];
      console.log(`\nProcessando áudio neural HSK 1 para ${exam.id}...`);
      const items = exam.questions
        .filter((q) => q.audioLines && q.audioLines.length > 0)
        .map((q) => ({ tag: `Q${String(q.number).padStart(2, "0")}`, lines: q.audioLines }));
      await processAudioLines(exam.id, items);
    }
  }

  const bankPath = path.join(dir, "question-bank.ts");
  if ((!target || target === "bank") && fs.existsSync(bankPath)) {
    console.log(`\nProcessando áudio neural HSK 1 para o banco dinâmico (question-bank.ts)...`);
    const mod = loadTsModule(bankPath, [
      "BANK_LISTENING_TF",
      "BANK_LISTENING_IMG3",
      "BANK_LISTENING_DIALOGUE_IMG",
      "BANK_LISTENING_MCQ",
    ]);
    const allPools = [
      ...(mod.BANK_LISTENING_TF || []),
      ...(mod.BANK_LISTENING_IMG3 || []),
      ...(mod.BANK_LISTENING_DIALOGUE_IMG || []),
      ...(mod.BANK_LISTENING_MCQ || []),
    ];
    const items = allPools.map((it) => ({ tag: it.id, lines: it.audioLines || [] }));
    await processAudioLines("question-bank", items);
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Falha ao gerar áudio HSK 1:", err);
    process.exit(1);
  });
