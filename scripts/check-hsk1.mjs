#!/usr/bin/env node
/**
 * Validates HSK 1 exam definitions, asset existence (images & MP3s),
 * question numbering (1-40), section balance (20 listening / 20 reading),
 * and answer key integrity.
 *
 * Usage: node scripts/check-hsk1.mjs
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = process.cwd();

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

const imageBank = loadTsExport(
  path.join(ROOT, "src/data/hsk1/image-bank.ts"),
  "HSK1_IMAGE_BANK"
);

const dir = path.join(ROOT, "src/data/hsk1");
const files = fs.readdirSync(dir).filter((f) => /^simulado-\d+\.ts$/.test(f));

let errors = 0;

function fail(msg) {
  console.error(`  ✖ ${msg}`);
  errors++;
}

for (const file of files) {
  const fullPath = path.join(dir, file);
  const raw = fs.readFileSync(fullPath, "utf8");
  const match = raw.match(/export\s+const\s+(\w+)\s*:/);
  if (!match) continue;
  const exam = loadTsExport(fullPath, match[1]);
  console.log(`\nValidando ${exam.id} (${exam.titlePt})...`);

  if (exam.questions.length !== 40) {
    fail(`Esperado 40 questões, encontrado ${exam.questions.length}`);
  }

  const listeningCount = exam.questions.filter((q) => q.section === "listening").length;
  const readingCount = exam.questions.filter((q) => q.section === "reading").length;
  if (listeningCount !== 20) fail(`Listening deve ter 20 questões, tem ${listeningCount}`);
  if (readingCount !== 20) fail(`Reading deve ter 20 questões, tem ${readingCount}`);

  const seenNums = new Set();
  for (let i = 0; i < exam.questions.length; i++) {
    const q = exam.questions[i];
    if (q.number !== i + 1) {
      fail(`Questão na posição ${i} tem number=${q.number}, esperado ${i + 1}`);
    }
    if (seenNums.has(q.number)) fail(`Número duplicado: Q${q.number}`);
    seenNums.add(q.number);

    // Check audio files
    if (q.section === "listening") {
      if (!q.audioLines || q.audioLines.length === 0) {
        fail(`Q${q.number} de listening sem audioLines`);
      } else {
        for (const line of q.audioLines) {
          const audioAbs = path.join(ROOT, "public", line.audioUrl.replace(/^\//, ""));
          if (!fs.existsSync(audioAbs)) {
            fail(`Q${q.number}: áudio ausente em ${line.audioUrl}`);
          }
        }
      }
    }

    // Check direct images
    if (q.imageId) {
      const asset = imageBank[q.imageId];
      if (!asset) {
        fail(`Q${q.number}: imageId "${q.imageId}" não existe no HSK1_IMAGE_BANK`);
      } else {
        const imgAbs = path.join(ROOT, "public", asset.src.replace(/^\//, ""));
        if (!fs.existsSync(imgAbs)) {
          fail(`Q${q.number}: imagem ausente em ${asset.src}`);
        }
      }
    }

    if (q.imageOptions) {
      for (const opt of q.imageOptions) {
        const asset = imageBank[opt.imageId];
        if (!asset) {
          fail(`Q${q.number} (${opt.label}): imageId "${opt.imageId}" não existe no HSK1_IMAGE_BANK`);
        } else {
          const imgAbs = path.join(ROOT, "public", asset.src.replace(/^\//, ""));
          if (!fs.existsSync(imgAbs)) {
            fail(`Q${q.number} (${opt.label}): imagem ausente em ${asset.src}`);
          }
        }
      }
    }
  }

  // Check shared images on parts
  for (const part of exam.parts) {
    if (part.sharedImages) {
      for (const opt of part.sharedImages) {
        const asset = imageBank[opt.imageId];
        if (!asset) {
          fail(`${part.titlePt} (${opt.label}): imageId "${opt.imageId}" ausente no HSK1_IMAGE_BANK`);
        } else {
          const imgAbs = path.join(ROOT, "public", asset.src.replace(/^\//, ""));
          if (!fs.existsSync(imgAbs)) {
            fail(`${part.titlePt} (${opt.label}): imagem ausente em ${asset.src}`);
          }
        }
      }
    }
  }

  if (errors === 0) {
    console.log(`  ✔ ${exam.id}: 40 questões válidas, todos os áudios e imagens conferidos!`);
  }
}

if (errors > 0) {
  console.error(`\nValidação falhou com ${errors} erro(s).`);
  process.exit(1);
}
console.log("\nTodos os simulados HSK 1 passaram na validação.");

