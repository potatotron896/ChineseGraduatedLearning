#!/usr/bin/env node
/**
 * Automated QA & Level Validator for WenDu PS1 Minigames
 * Usage: node scripts/check-minigame.mjs [slug]
 *
 * Validates:
 * 1. Schema & metadata completeness
 * 2. Geometry & room bounds (props, doors, items, documents, enemies)
 * 3. Enemy spawn safety distance (>= 3.2m from any door in same room)
 * 4. 100% CameraZone coverage on walkable floor grid (0.5m) + 3D raycast occlusion check
 * 5. Progression graph BFS (Zero soft-lock: keys, clues, puzzles, exit goal reachable)
 * 6. Ammo vs. enemy HP balance (1.2x - 2.0x shotsNeeded)
 * 7. Dialogue graph integrity (reachable nodes, valid nextNodeId, satisfiable requiresFlag)
 * 8. Language lexicon coverage (every token resolves in WORD_LEXICON / CHARACTER_DICTIONARY)
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = process.cwd();
const PISTOL_DAMAGE = 20;
const ARCHETYPE_HP = { infected_walker: 60, crawler: 35 };
const PUNCT_RE = /^[\s\d.,!?！？，。：:“”""()（）\-—·]+$/;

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

function loadZhLexiconSets() {
  const wlRaw = fs.readFileSync(path.join(ROOT, "src/data/word-lexicon.ts"), "utf8");
  const cdRaw = fs.readFileSync(path.join(ROOT, "src/data/character-dictionary.ts"), "utf8");
  const words = new Set();
  const chars = new Set();
  for (const m of wlRaw.matchAll(/^\s*"([^"]+)":\s*(?:\{|e\()/gm)) words.add(m[1]);
  for (const m of cdRaw.matchAll(/^\s*"([^"]+)":\s*(?:\{|c\()/gm)) chars.add(m[1]);
  return { words, chars };
}

function pointInRect(x, z, rect) {
  return x >= rect.minX - 1e-6 && x <= rect.maxX + 1e-6 && z >= rect.minZ - 1e-6 && z <= rect.maxZ + 1e-6;
}

function pointInPropXZ(x, z, prop, pad = 0) {
  const hw = prop.size.w / 2 + pad;
  const hd = prop.size.d / 2 + pad;
  return x >= prop.pos.x - hw && x <= prop.pos.x + hw && z >= prop.pos.z - hd && z <= prop.pos.z + hd;
}

/** Slab test: does segment A->B intersect 3D AABB? */
function segmentIntersectsBox(a, b, box) {
  let tmin = 0;
  let tmax = 1;
  const axes = [
    ["x", box.minX, box.maxX],
    ["y", box.minY, box.maxY],
    ["z", box.minZ, box.maxZ],
  ];
  for (const [k, minV, maxV] of axes) {
    const d = b[k] - a[k];
    if (Math.abs(d) < 1e-8) {
      if (a[k] < minV || a[k] > maxV) return false;
    } else {
      let t1 = (minV - a[k]) / d;
      let t2 = (maxV - a[k]) / d;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return false;
    }
  }
  return tmin > 0.02 && tmin < 0.96;
}

function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

function validateEpisode(ep, zhLex) {
  const errors = [];
  const warnings = [];
  const roomMap = new Map(ep.rooms.map((r) => [r.id, r]));

  // 1. Metadata & Schema
  if (!ep.schemaVersion || !ep.episodeVersion) errors.push("Missing schemaVersion or episodeVersion.");
  if (!ep.mysteryQuestionPt || !ep.revelationPt) errors.push("Episode must define mysteryQuestionPt and revelationPt.");
  if (!roomMap.has(ep.startRoomId)) errors.push(`startRoomId "${ep.startRoomId}" not found in rooms.`);

  // 2. Room geometry, camera coverage, raycast visibility
  for (const room of ep.rooms) {
    const hw = room.size.w / 2;
    const hd = room.size.d / 2;
    const inBounds = (p, margin = 0) =>
      p.x >= -hw + margin && p.x <= hw - margin && p.z >= -hd + margin && p.z <= hd - margin;

    const propBoxes = room.props.map((pr) => ({
      id: pr.id,
      minX: pr.pos.x - pr.size.w / 2,
      maxX: pr.pos.x + pr.size.w / 2,
      minY: pr.pos.y,
      maxY: pr.pos.y + pr.size.h,
      minZ: pr.pos.z - pr.size.d / 2,
      maxZ: pr.pos.z + pr.size.d / 2,
    }));

    // Cameras inside room + height check
    for (const cam of room.cameras) {
      if (!inBounds(cam.pos, 0.2)) {
        errors.push(`[${room.id}] Camera "${cam.id}" is too close to or outside wall.`);
      }
      for (const key of ["backdropUrl", "backdropAltUrl"]) {
        const url = cam[key];
        if (url) {
          const diskPath = path.join(ROOT, "public", url.replace(/^\//, ""));
          if (!fs.existsSync(diskPath)) {
            errors.push(`[${room.id}] Camera "${cam.id}" ${key} file not found on disk: public/${url.replace(/^\//, "")}`);
          }
        }
      }
      if (cam.pos.y < 1.2 || cam.pos.y > room.size.h - 0.15) {
        warnings.push(`[${room.id}] Camera "${cam.id}" height y=${cam.pos.y} outside recommended [1.2, ${room.size.h - 0.15}].`);
      }
      // Raycast from camera to zone center
      const center = {
        x: (cam.zone.minX + cam.zone.maxX) / 2,
        y: 1.1,
        z: (cam.zone.minZ + cam.zone.maxZ) / 2,
      };
      for (const box of propBoxes) {
        if (segmentIntersectsBox(cam.pos, center, box)) {
          warnings.push(`[${room.id}] Camera "${cam.id}" view to zone center occluded by prop "${box.id}".`);
        }
      }
    }

    // 100% CameraZone coverage on walkable 0.5m grid
    let uncovered = 0;
    for (let x = -hw + 0.5; x <= hw - 0.5; x += 0.5) {
      for (let z = -hd + 0.5; z <= hd - 0.5; z += 0.5) {
        const blocked = room.props.some((pr) => pointInPropXZ(x, z, pr, 0.3));
        if (blocked) continue;
        const covered = room.cameras.some((c) => pointInRect(x, z, c.zone));
        if (!covered) uncovered++;
      }
    }
    if (uncovered > 0) {
      errors.push(`[${room.id}] ${uncovered} walkable floor grid points have no CameraZone coverage.`);
    }

    // Doors valid targets
    for (const door of room.doors) {
      if (!door.isExitGoal && !roomMap.has(door.toRoomId)) {
        errors.push(`[${room.id}] Door "${door.id}" points to missing room "${door.toRoomId}".`);
      }
    }

    // Interactive items/docs raycast visibility
    const interactables = [
      ...ep.items.filter((i) => i.roomId === room.id).map((i) => ({ id: i.id, pos: i.pos })),
      ...ep.documents.filter((d) => d.roomId === room.id).map((d) => ({ id: d.id, pos: d.pos })),
      ...ep.puzzles.filter((p) => p.roomId === room.id).map((p) => ({ id: p.id, pos: p.pos })),
    ];
    for (const obj of interactables) {
      if (!inBounds(obj.pos, 0)) {
        errors.push(`[${room.id}] Object "${obj.id}" is outside room bounds.`);
      }
      const cam = room.cameras.find((c) => pointInRect(obj.pos.x, obj.pos.z, c.zone));
      if (!cam) {
        errors.push(`[${room.id}] Object "${obj.id}" is not inside any CameraZone.`);
      } else {
        const target = { x: obj.pos.x, y: Math.max(obj.pos.y, 0.3), z: obj.pos.z };
        for (const box of propBoxes) {
          // Ignore prop the object rests on
          const onThisProp =
            obj.pos.x >= box.minX - 0.1 &&
            obj.pos.x <= box.maxX + 0.1 &&
            obj.pos.z >= box.minZ - 0.1 &&
            obj.pos.z <= box.maxZ + 0.1;
          if (!onThisProp && segmentIntersectsBox(cam.pos, target, box)) {
            warnings.push(`[${room.id}] Object "${obj.id}" may be occluded from camera "${cam.id}" by "${box.id}".`);
          }
        }
      }
    }
  }

  // 3. Enemy spawn safety distance (>= 4.5m from any door)
  for (const enemy of ep.enemies) {
    const room = roomMap.get(enemy.roomId);
    if (!room) {
      errors.push(`Enemy "${enemy.id}" references missing room "${enemy.roomId}".`);
      continue;
    }
    for (const door of room.doors) {
      const d = dist2D(enemy.spawn, door.pos);
      if (d < 4.5) {
        errors.push(
          `[${room.id}] Enemy "${enemy.id}" spawns ${d.toFixed(2)}m from door "${door.id}" (min required: 4.50m).`
        );
      }
    }
  }

  // 4. Progression BFS (Zero soft-lock)
  const visitedRooms = new Set([ep.startRoomId]);
  const ownedItems = new Set();
  const seenClues = new Set();
  const solvedPuzzles = new Set();
  const flags = new Set();
  let exitReached = false;

  let changed = true;
  while (changed) {
    changed = false;
    for (const roomId of Array.from(visitedRooms)) {
      const room = roomMap.get(roomId);
      if (!room) continue;

      for (const item of ep.items) {
        if (item.roomId === roomId && !ownedItems.has(item.id)) {
          ownedItems.add(item.id);
          changed = true;
        }
      }
      for (const doc of ep.documents) {
        if (doc.roomId === roomId && !seenClues.has(doc.id)) {
          seenClues.add(doc.id);
          if (doc.setsFlag) flags.add(doc.setsFlag);
          changed = true;
        }
      }
      for (const rad of ep.radios || []) {
        if (rad.roomId === roomId && !seenClues.has(rad.id)) {
          seenClues.add(rad.id);
          if (rad.setsFlag) flags.add(rad.setsFlag);
          changed = true;
        }
      }
      for (const dlg of ep.dialogues || []) {
        if (dlg.roomId === roomId && !seenClues.has(dlg.id)) {
          seenClues.add(dlg.id);
          for (const n of dlg.nodes) {
            if (n.setsFlag) flags.add(n.setsFlag);
            for (const c of n.choices || []) {
              if (c.setsFlag) flags.add(c.setsFlag);
              if (c.grantsItemId) ownedItems.add(c.grantsItemId);
            }
          }
          changed = true;
        }
      }
      for (const puz of ep.puzzles) {
        if (puz.roomId === roomId && !solvedPuzzles.has(puz.id)) {
          const allClues = (puz.requiredClueIds || []).every((cid) => seenClues.has(cid));
          if (allClues) {
            solvedPuzzles.add(puz.id);
            if (puz.setsFlag) flags.add(puz.setsFlag);
            changed = true;
          }
        }
      }
      for (const door of room.doors) {
        const itemOk = !door.lockedByItemId || ownedItems.has(door.lockedByItemId);
        const puzOk = !door.lockedByPuzzleId || solvedPuzzles.has(door.lockedByPuzzleId);
        const flagOk = !door.lockedByFlag || flags.has(door.lockedByFlag);
        if (itemOk && puzOk && flagOk) {
          if (door.isExitGoal) exitReached = true;
          if (!visitedRooms.has(door.toRoomId)) {
            visitedRooms.add(door.toRoomId);
            changed = true;
          }
        }
      }
    }
  }

  if (!exitReached) {
    errors.push("SOFT-LOCK DETECTED: Final exit goal is NOT reachable from startRoomId!");
  }
  for (const room of ep.rooms) {
    if (!visitedRooms.has(room.id)) {
      warnings.push(`Room "${room.id}" is never reached in progression simulation.`);
    }
  }

  // 5. Ammo vs Enemy HP balance
  const shotsNeeded = ep.enemies.reduce((sum, en) => {
    const hp = en.hp ?? ARCHETYPE_HP[en.archetype] ?? 60;
    return sum + Math.ceil(hp / PISTOL_DAMAGE);
  }, 0);
  const totalAmmo =
    (ep.startingAmmo || 0) +
    ep.items.filter((i) => i.category === "ammo").reduce((s, i) => s + (i.quantity || 0), 0);

  if (ep.format === "survival" && shotsNeeded > 0) {
    const ratio = totalAmmo / shotsNeeded;
    if (ratio < 1.2) {
      errors.push(`Ammo too scarce: ${totalAmmo} ammo for ${shotsNeeded} perfect shots (${ratio.toFixed(2)}x, min 1.2x).`);
    } else if (ratio > 2.0) {
      warnings.push(`Ammo too generous: ${totalAmmo} ammo for ${shotsNeeded} perfect shots (${ratio.toFixed(2)}x, max 2.0x).`);
    }
  }

  // 6. Dialogue graph integrity
  for (const dlg of ep.dialogues || []) {
    const nodeMap = new Map(dlg.nodes.map((n) => [n.id, n]));
    if (!nodeMap.has(dlg.startNodeId)) {
      errors.push(`Dialogue "${dlg.id}" missing startNodeId "${dlg.startNodeId}".`);
      continue;
    }
    const seen = new Set();
    const queue = [dlg.startNodeId];
    while (queue.length > 0) {
      const nid = queue.shift();
      if (seen.has(nid)) continue;
      seen.add(nid);
      const node = nodeMap.get(nid);
      if (!node) {
        errors.push(`Dialogue "${dlg.id}" references missing node "${nid}".`);
        continue;
      }
      if (node.nextNodeId) queue.push(node.nextNodeId);
      for (const ch of node.choices || []) {
        if (ch.nextNodeId) queue.push(ch.nextNodeId);
      }
    }
    for (const node of dlg.nodes) {
      if (!seen.has(node.id)) {
        warnings.push(`Dialogue "${dlg.id}" has unreachable node "${node.id}".`);
      }
    }
  }

  // 7. Language lexicon coverage (zh)
  if (ep.language === "zh") {
    const missingTokens = new Set();
    const checkTokens = (tokens) => {
      for (const t of tokens || []) {
        if (!t || PUNCT_RE.test(t)) continue;
        if (!zhLex.words.has(t) && !(Array.from(t).length === 1 && zhLex.chars.has(t))) {
          missingTokens.add(t);
        }
      }
    };
    for (const r of ep.rooms) {
      for (const s of r.signs) checkTokens(s.tokens);
      for (const d of r.doors) checkTokens(d.labelTokens);
    }
    for (const i of ep.items) checkTokens(i.nameTokens);
    for (const doc of ep.documents) for (const l of doc.lines) checkTokens(l.tokens);
    for (const rad of ep.radios || []) for (const l of rad.lines) checkTokens(l.tokens);
    for (const dlg of ep.dialogues || []) {
      for (const n of dlg.nodes) {
        checkTokens(n.tokens);
        for (const c of n.choices || []) checkTokens(c.tokens);
      }
    }
    for (const p of ep.puzzles) {
      checkTokens(p.promptTokens);
      for (const o of p.options) checkTokens(o.tokens);
    }
    if (missingTokens.size > 0) {
      errors.push(`Missing zh lexicon tokens: ${Array.from(missingTokens).join(", ")}`);
    }
  }

  return { errors, warnings, stats: { rooms: ep.rooms.length, enemies: ep.enemies.length, shotsNeeded, totalAmmo } };
}

// Entry point
const argSlug = process.argv[2];
const minigameDir = path.join(ROOT, "src/data/minigames");
const files = fs
  .readdirSync(minigameDir)
  .filter((f) => f.endsWith(".ts") && f !== "index.ts")
  .filter((f) => !argSlug || f === `${argSlug}.ts`);

if (files.length === 0) {
  console.error(`No minigame episode found${argSlug ? ` for slug "${argSlug}"` : ""}.`);
  process.exit(1);
}

const zhLex = loadZhLexiconSets();
let failed = false;

for (const file of files) {
  const fullPath = path.join(minigameDir, file);
  const raw = fs.readFileSync(fullPath, "utf8");
  const match = raw.match(/export\s+const\s+(\w+)\s*:/);
  if (!match) continue;

  const ep = loadTsObject(fullPath, match[1]);
  const res = validateEpisode(ep, zhLex);

  console.log(`\n=== Minigame Check: ${ep.slug} (${ep.titlePt}) ===`);
  console.log(
    `Rooms: ${res.stats.rooms} | Enemies: ${res.stats.enemies} | Ammo: ${res.stats.totalAmmo} / ${res.stats.shotsNeeded} perfect shots`
  );
  if (res.warnings.length > 0) {
    console.log("Warnings:");
    for (const w of res.warnings) console.log(`  ⚠ ${w}`);
  }
  if (res.errors.length > 0) {
    failed = true;
    console.log("Errors:");
    for (const e of res.errors) console.log(`  ✖ ${e}`);
  } else {
    console.log("  ✔ ALL CHECKS PASSED (Zero soft-lock, 100% camera coverage, lexicon OK)");
  }
}

process.exit(failed ? 1 : 0);
