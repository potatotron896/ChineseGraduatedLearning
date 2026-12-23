#!/usr/bin/env node
/**
 * Generates neural TTS MP3 audio files for HSK 1 exams via msedge-tts.
 * Uses distinct female (zh-CN-XiaoxiaoNeural) and male (zh-CN-YunxiNeural) voices
 * at HSK 1 pace (-15%) with automatic retry and caching.
 *
 * Usage: node scripts/build-hsk1-audio.mjs [exam-id] [--force]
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

function loadTsExport(filePath, exportName) {
  let code = fs.readFileSync(filePath, "utf8");
  code = code.replace(/^import\s+[\s\S]*?from\s+["'][^"']+["'];?\s*$/gm, "");
  code = code.replace(
    new RegExp(`export\\s+const\\s+${exportName}\\s*:\\s*[^=]+=`),
    `const ${exportName} =`
  );
  code = code.replace(/export\s+const\s+/g, "const ");
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(`${code}\nthis.__RESULT__ = ${exportName};`, sandbox);
  return sandbox.__RESULT__;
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

async function main() {
  const targetId = process.argv.slice(2).find((a) => !a.startsWith("--"));
  const dir = path.join(ROOT, "src/data/hsk1");
  const files = fs
    .readdirSync(dir)
    .filter((f) => /^simulado-\d+\.ts$/.test(f))
    .filter((f) => !targetId || f === `${targetId}.ts`);

  if (files.length === 0) {
    console.error("Nenhum simulado encontrado em src/data/hsk1/");
    process.exit(1);
  }

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const raw = fs.readFileSync(fullPath, "utf8");
    const match = raw.match(/export\s+const\s+(\w+)\s*:/);
    if (!match) continue;
    const exam = loadTsExport(fullPath, match[1]);
    console.log(`\nGerando áudio neural HSK 1 para ${exam.id} (${exam.titlePt})...`);

    let generated = 0;
    let cached = 0;
    for (const q of exam.questions) {
      if (!q.audioLines || q.audioLines.length === 0) continue;
      for (const line of q.audioLines) {
        const outPath = path.join(ROOT, "public", line.audioUrl.replace(/^\//, ""));
        if (!FORCE && fs.existsSync(outPath) && fs.statSync(outPath).size > 500) {
          cached++;
          continue;
        }
        const voice = VOICES[line.speaker] || VOICES.F;
        await synthesizeWithRetry(line.text, outPath, voice);
        generated++;
        console.log(`  ✔ Q${String(q.number).padStart(2, "0")} [${line.speaker}] ${line.audioUrl}`);
      }
    }
    console.log(`Concluído ${exam.id}: ${generated} gerados, ${cached} em cache.`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Falha ao gerar áudio HSK 1:", err);
    process.exit(1);
  });
