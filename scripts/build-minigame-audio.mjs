#!/usr/bin/env node
/**
 * Generates neural TTS MP3 audio files for minigame dialogues & radios via msedge-tts.
 * Usage: node scripts/build-minigame-audio.mjs [slug]
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const ROOT = process.cwd();
const DEFAULT_VOICE_ZH = "zh-CN-XiaoxiaoNeural";

function loadTsObject(filePath, exportName) {
  let code = fs.readFileSync(filePath, "utf8");
  code = code.replace(/^import\s+[\s\S]*?from\s+["'][^"']+["'];?\s*$/gm, "");
  code = code.replace(new RegExp(`export\\s+const\\s+${exportName}\\s*:\\s*[^=]+=`), `const ${exportName} =`);
  code = code.replace(/export\s+const\s+/g, "const ");
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(`${code}\nthis.__RESULT__ = ${exportName};`, sandbox);
  return sandbox.__RESULT__;
}

async function synthesizeToMp3(text, outPath, voice = DEFAULT_VOICE_ZH) {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(text, { rate: "-8%" });
  const chunks = [];
  await new Promise((resolve, reject) => {
    audioStream.on("data", (chunk) => chunks.push(chunk));
    audioStream.on("end", resolve);
    audioStream.on("error", reject);
  });
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, Buffer.concat(chunks));
}

async function main() {
  const argSlug = process.argv[2];
  const dir = path.join(ROOT, "src/data/minigames");
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".ts") && f !== "index.ts")
    .filter((f) => !argSlug || f === `${argSlug}.ts`);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const raw = fs.readFileSync(fullPath, "utf8");
    const match = raw.match(/export\s+const\s+(\w+)\s*:/);
    if (!match) continue;
    const ep = loadTsObject(fullPath, match[1]);
    console.log(`\nGenerating neural audio for ${ep.slug}...`);

    for (const dlg of ep.dialogues || []) {
      for (const node of dlg.nodes) {
        if (!node.audioUrl) continue;
        const outPath = path.join(ROOT, "public", node.audioUrl.replace(/^\//, ""));
        await synthesizeToMp3(node.text, outPath);
        console.log(`  ✔ ${node.audioUrl}`);
      }
    }
    for (const rad of ep.radios || []) {
      for (const line of rad.lines) {
        if (!line.audioUrl) continue;
        const outPath = path.join(ROOT, "public", line.audioUrl.replace(/^\//, ""));
        await synthesizeToMp3(line.text, outPath);
        console.log(`  ✔ ${line.audioUrl}`);
      }
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Audio generation failed:", err);
    process.exit(1);
  });
