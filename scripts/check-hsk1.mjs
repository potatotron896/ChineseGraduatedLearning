#!/usr/bin/env node
/**
 * Validates HSK 1 fixed exam definitions AND dynamic question bank pools:
 * asset existence (images & MP3s), question numbering (1-40), section balance,
 * and pool minimums for dynamic exam generation.
 *
 * Usage: node scripts/check-hsk1.mjs
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = process.cwd();

function loadTsModule(filePath, exportNames) {
  let code = fs.readFileSync(filePath, "utf8");
  code = code.replace(/^import\s+[\s\S]*?from\s+["'][^"']+["'];?\s*$/gm, "");
  code = code.replace(/^export\s+interface\s+\w+\s*\{[\s\S]*?^\}/gm, "");
  code = code.replace(/^export\s+type\s+[\s\S]*?;\s*$/gm, "");
  code = code.replace(/export\s+const\s+(\w+)\s*:\s*[^=]+=/g, "const $1 =");
  code = code.replace(/export\s+const\s+/g, "const ");
  const sandbox = {};
  vm.createContext(sandbox);
  const assigns = exportNames
    .map((n) => `this.${n} = typeof ${n} !== 'undefined' ? ${n} : undefined;`)
    .join("\n");
  vm.runInContext(`${code}\n${assigns}`, sandbox);
  return sandbox;
}

const imageBank = loadTsModule(
  path.join(ROOT, "src/data/hsk1/image-bank.ts"),
  ["HSK1_IMAGE_BANK"]
).HSK1_IMAGE_BANK;

let errors = 0;

function fail(msg) {
  console.error(`  ✖ ${msg}`);
  errors++;
}

function checkImage(ctx, imageId) {
  const asset = imageBank[imageId];
  if (!asset) {
    fail(`${ctx}: imageId "${imageId}" não existe no HSK1_IMAGE_BANK`);
    return;
  }
  const imgAbs = path.join(ROOT, "public", asset.src.replace(/^\//, ""));
  if (!fs.existsSync(imgAbs)) {
    fail(`${ctx}: imagem ausente em ${asset.src}`);
  }
}

function checkAudio(ctx, lines) {
  if (!lines || lines.length === 0) {
    fail(`${ctx}: sem audioLines`);
    return;
  }
  for (const line of lines) {
    const audioAbs = path.join(ROOT, "public", line.audioUrl.replace(/^\//, ""));
    if (!fs.existsSync(audioAbs)) {
      fail(`${ctx}: áudio ausente em ${line.audioUrl}`);
    }
  }
}

const dir = path.join(ROOT, "src/data/hsk1");
const files = fs.readdirSync(dir).filter((f) => /^simulado-\d+\.ts$/.test(f));

for (const file of files) {
  const fullPath = path.join(dir, file);
  const raw = fs.readFileSync(fullPath, "utf8");
  const match = raw.match(/export\s+const\s+(\w+)\s*:/);
  if (!match) continue;
  const exam = loadTsModule(fullPath, [match[1]])[match[1]];
  console.log(`\nValidando ${exam.id} (${exam.titlePt})...`);

  if (exam.questions.length !== 40) {
    fail(`Esperado 40 questões, encontrado ${exam.questions.length}`);
  }

  const listeningCount = exam.questions.filter((q) => q.section === "listening").length;
  const readingCount = exam.questions.filter((q) => q.section === "reading").length;
  if (listeningCount !== 20) fail(`Listening deve ter 20 questões, tem ${listeningCount}`);
  if (readingCount !== 20) fail(`Reading deve ter 20 questões, tem ${readingCount}`);

  for (let i = 0; i < exam.questions.length; i++) {
    const q = exam.questions[i];
    if (q.number !== i + 1) {
      fail(`Questão na posição ${i} tem number=${q.number}, esperado ${i + 1}`);
    }
    if (q.section === "listening") checkAudio(`Q${q.number}`, q.audioLines);
    if (q.imageId) checkImage(`Q${q.number}`, q.imageId);
    if (q.imageOptions) {
      for (const opt of q.imageOptions) checkImage(`Q${q.number} (${opt.label})`, opt.imageId);
    }
  }

  for (const part of exam.parts) {
    if (part.sharedImages) {
      for (const opt of part.sharedImages) checkImage(`${part.titlePt} (${opt.label})`, opt.imageId);
    }
  }

  if (errors === 0) {
    console.log(`  ✔ ${exam.id}: 40 questões válidas, todos os áudios e imagens conferidos!`);
  }
}

// Validate dynamic question bank
const bankPath = path.join(dir, "question-bank.ts");
if (fs.existsSync(bankPath)) {
  console.log(`\nValidando banco dinâmico (question-bank.ts)...`);
  const bank = loadTsModule(bankPath, [
    "BANK_LISTENING_TF",
    "BANK_LISTENING_IMG3",
    "BANK_LISTENING_DIALOGUE_IMG",
    "BANK_LISTENING_MCQ",
    "BANK_READING_TF",
    "BANK_READING_MATCH_IMG",
    "BANK_READING_DIALOGUE",
    "BANK_READING_FILL_BLANK",
  ]);

  const pools = [
    ["BANK_LISTENING_TF", bank.BANK_LISTENING_TF],
    ["BANK_LISTENING_IMG3", bank.BANK_LISTENING_IMG3],
    ["BANK_LISTENING_DIALOGUE_IMG", bank.BANK_LISTENING_DIALOGUE_IMG],
    ["BANK_LISTENING_MCQ", bank.BANK_LISTENING_MCQ],
    ["BANK_READING_TF", bank.BANK_READING_TF],
    ["BANK_READING_MATCH_IMG", bank.BANK_READING_MATCH_IMG],
    ["BANK_READING_DIALOGUE", bank.BANK_READING_DIALOGUE],
    ["BANK_READING_FILL_BLANK", bank.BANK_READING_FILL_BLANK],
  ];

  let totalItems = 0;
  for (const [name, list] of pools) {
    if (!Array.isArray(list) || list.length < 5) {
      fail(`${name} precisa de pelo menos 5 itens (tem ${list?.length ?? 0})`);
      continue;
    }
    totalItems += list.length;
    for (const item of list) {
      if (item.audioLines) checkAudio(`${name}/${item.id}`, item.audioLines);
      if (item.imageId) checkImage(`${name}/${item.id}`, item.imageId);
      if (item.trueImageId) checkImage(`${name}/${item.id} (true)`, item.trueImageId);
      if (item.correctImageId) checkImage(`${name}/${item.id} (correct)`, item.correctImageId);
      if (item.falseImageIds) {
        for (const fid of item.falseImageIds) checkImage(`${name}/${item.id} (false)`, fid);
      }
      if (item.distractorImageIds) {
        for (const did of item.distractorImageIds) checkImage(`${name}/${item.id} (dist)`, did);
      }
    }
  }

  if (errors === 0) {
    console.log(`  ✔ Banco dinâmico válido: ${totalItems} itens base em 8 pools, todos os áudios e imagens conferidos!`);
  }
}

if (errors > 0) {
  console.error(`\nValidação falhou com ${errors} erro(s).`);
  process.exit(1);
}
console.log("\nTodos os simulados e o banco dinâmico HSK 1 passaram na validação.");
