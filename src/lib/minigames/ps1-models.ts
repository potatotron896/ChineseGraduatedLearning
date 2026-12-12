import * as THREE from "three";
import type { EnemyArchetype, ItemCategory, RoomDef, RoomProp, WeaponId } from "@/types/minigame";
import { getSurfaceTexture, getSignTexture, getCenterRugTexture } from "./ps1-textures";
import { loadPs1GltfAsset, loadPs1GltfCharacter, type GltfCharacterInstance } from "./ps1-gltf";

export interface ArticulatedRig {
  root: THREE.Group;
  torso: THREE.Group;
  head: THREE.Mesh;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  weaponSlot?: THREE.Group;
  currentWeaponId?: WeaponId;
  muzzleFlash?: THREE.Mesh;
  blobShadow?: THREE.Mesh;
  hitMaterials: THREE.MeshLambertMaterial[];
  proceduralGroup?: THREE.Group;
  gltfInstance?: GltfCharacterInstance | null;
}

let cachedBlobShadowTex: THREE.CanvasTexture | null = null;
function getBlobShadowTexture(): THREE.CanvasTexture {
  if (cachedBlobShadowTex) return cachedBlobShadowTex;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, "rgba(0, 0, 0, 0.72)");
  grad.addColorStop(0.55, "rgba(0, 0, 0, 0.45)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  cachedBlobShadowTex = tex;
  return tex;
}

export function createBlobShadow(radius = 0.36): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({
    map: getBlobShadowTexture(),
    transparent: true,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.012;
  return mesh;
}

let cachedFaceTex: THREE.CanvasTexture | null = null;
function getPlayerFaceTexture(): THREE.CanvasTexture {
  if (cachedFaceTex) return cachedFaceTex;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#d8b090";
  ctx.fillRect(0, 0, 64, 64);
  // Subtle PS1 shading
  ctx.fillStyle = "#c09474";
  ctx.fillRect(0, 44, 64, 20);
  // Eyebrows
  ctx.fillStyle = "#3e2618";
  ctx.fillRect(14, 22, 12, 4);
  ctx.fillRect(38, 22, 12, 4);
  // Eyes
  ctx.fillStyle = "#181c24";
  ctx.fillRect(16, 28, 8, 6);
  ctx.fillRect(40, 28, 8, 6);
  // Mouth
  ctx.fillStyle = "#986854";
  ctx.fillRect(24, 48, 16, 3);
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  cachedFaceTex = tex;
  return tex;
}

export function createWeaponMesh(weaponId: WeaponId): THREE.Group {
  const g = new THREE.Group();
  const metalDark = new THREE.MeshLambertMaterial({ color: 0x242830 });
  const metalSteel = new THREE.MeshLambertMaterial({ color: 0x7c8694 });
  const gripMat = new THREE.MeshLambertMaterial({ color: 0x1b1614 });
  const woodMat = new THREE.MeshLambertMaterial({ color: 0x5c3620 });

  if (weaponId === "knife") {
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.04, 0.11), gripMat);
    grip.position.set(0, 0, 0.02);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.055, 0.02), metalDark);
    guard.position.set(0, 0.004, 0.08);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.035, 0.2), metalSteel);
    blade.position.set(0, 0.008, 0.19);
    g.add(grip, guard, blade);
  } else if (weaponId === "pistol") {
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.1, 0.055), gripMat);
    grip.position.set(0, -0.04, 0.02);
    grip.rotation.x = 0.2;
    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.055, 0.22), metalDark);
    slide.position.set(0, 0.02, 0.09);
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, 0.04), metalSteel);
    barrel.position.set(0, 0.022, 0.21);
    g.add(grip, slide, barrel);
  } else {
    // Shotgun
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 0.22), woodMat);
    stock.position.set(0, -0.02, -0.05);
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.075, 0.22), metalDark);
    receiver.position.set(0, 0.015, 0.14);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 6), metalSteel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.035, 0.44);
    const pump = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.048, 0.16), woodMat);
    pump.position.set(0, -0.005, 0.36);
    g.add(stock, receiver, barrel, pump);
  }

  // Optional .glb override if placed in /public/models/minigames/weapons/<weaponId>.glb
  void loadPs1GltfAsset(`/models/minigames/weapons/${weaponId}.glb`, weaponId === "shotgun" ? 0.65 : 0.28).then(
    (loaded) => {
      if (!loaded) return;
      g.clear();
      g.add(loaded);
    }
  );

  return g;
}

export function setPlayerWeapon(rig: ArticulatedRig, weaponId: WeaponId): void {
  if (!rig.weaponSlot || rig.currentWeaponId === weaponId) return;
  rig.currentWeaponId = weaponId;
  rig.weaponSlot.clear();
  rig.weaponSlot.add(createWeaponMesh(weaponId));
  if (rig.muzzleFlash) {
    const z = weaponId === "shotgun" ? 0.68 : 0.34;
    if (rig.gltfInstance?.weaponSocket) {
      rig.muzzleFlash.position.set(0, 0.02, z);
    } else {
      rig.muzzleFlash.position.set(0, -0.43, z);
    }
  }
}

export function createPlayerRig(modelUrl?: string): ArticulatedRig {
  const root = new THREE.Group();
  const proceduralGroup = new THREE.Group();
  root.add(proceduralGroup);

  const blobShadow = createBlobShadow(0.36);
  root.add(blobShadow);

  const hitMaterials: THREE.MeshLambertMaterial[] = [];

  // 90s tactical jacket + dark cargo pants
  const jacketMat = new THREE.MeshLambertMaterial({ color: 0x263f66 });
  const vestMat = new THREE.MeshLambertMaterial({ color: 0x1a202c });
  const darkMat = new THREE.MeshLambertMaterial({ color: 0x1e222a });
  const skinMat = new THREE.MeshLambertMaterial({ color: 0xd8b090 });
  const faceMat = new THREE.MeshLambertMaterial({ map: getPlayerFaceTexture() });
  const hairMat = new THREE.MeshLambertMaterial({ color: 0x56341e });
  const bootMat = new THREE.MeshLambertMaterial({ color: 0x141418 });
  const packMat = new THREE.MeshLambertMaterial({ color: 0x2d323b });
  hitMaterials.push(jacketMat, vestMat, darkMat, skinMat, faceMat);

  const torso = new THREE.Group();
  torso.position.set(0, 0.92, 0);
  proceduralGroup.add(torso);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.24), jacketMat);
  chest.position.y = 0.24;
  torso.add(chest);

  // Tactical vest / collar & belt (90s RE2-style silhouette)
  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.36, 0.26), vestMat);
  vest.position.y = 0.28;
  torso.add(vest);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.07, 0.27), bootMat);
  belt.position.y = 0.02;
  torso.add(belt);

  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.34, 0.14), packMat);
  backpack.position.set(0, 0.26, -0.18);
  torso.add(backpack);

  // Head with pixelated face on front (+Z)
  const headMats = [skinMat, skinMat, hairMat, skinMat, faceMat, skinMat];
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.24), headMats as unknown as THREE.Material);
  head.position.set(0, 0.66, 0);
  torso.add(head);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.11, 0.26), hairMat);
  hair.position.set(0, 0.11, -0.01);
  const bangs = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.05), hairMat);
  bangs.position.set(0, 0.08, 0.12);
  head.add(hair, bangs);

  const armL = new THREE.Group();
  armL.position.set(-0.28, 0.46, 0);
  const armLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.44, 0.13), jacketMat);
  armLMesh.position.y = -0.18;
  const handL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), skinMat);
  handL.position.y = -0.42;
  armL.add(armLMesh, handL);
  torso.add(armL);

  const armR = new THREE.Group();
  armR.position.set(0.28, 0.46, 0);
  const armRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.44, 0.13), jacketMat);
  armRMesh.position.y = -0.18;
  const handR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), skinMat);
  handR.position.y = -0.42;
  armR.add(armRMesh, handR);

  const weaponSlot = new THREE.Group();
  weaponSlot.position.set(0, -0.43, 0.06);
  armR.add(weaponSlot);

  const flashMat = new THREE.MeshBasicMaterial({ color: 0xffe080, transparent: true, opacity: 0 });
  const muzzleFlash = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), flashMat);
  muzzleFlash.position.set(0, -0.43, 0.34);
  armR.add(muzzleFlash);
  torso.add(armR);

  const legL = new THREE.Group();
  legL.position.set(-0.11, 0.9, 0);
  const legLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.16), darkMat);
  legLMesh.position.y = -0.36;
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.18, 0.21), bootMat);
  bootL.position.set(0, -0.8, 0.025);
  legL.add(legLMesh, bootL);
  proceduralGroup.add(legL);

  const legR = new THREE.Group();
  legR.position.set(0.11, 0.9, 0);
  const legRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.16), darkMat);
  legRMesh.position.y = -0.36;
  const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.18, 0.21), bootMat);
  bootR.position.set(0, -0.8, 0.025);
  legR.add(legRMesh, bootR);
  proceduralGroup.add(legR);

  const rig: ArticulatedRig = {
    root,
    torso,
    head,
    armL,
    armR,
    legL,
    legR,
    weaponSlot,
    muzzleFlash,
    blobShadow,
    hitMaterials,
    proceduralGroup,
    gltfInstance: null,
  };
  setPlayerWeapon(rig, "pistol");

  if (modelUrl) {
    void loadPs1GltfCharacter(modelUrl, 1.72).then((inst) => {
      if (!inst) return;
      proceduralGroup.visible = false;
      root.add(inst.group);
      rig.gltfInstance = inst;
      if (inst.weaponSocket && weaponSlot) {
        weaponSlot.position.set(0, 0, 0);
        inst.weaponSocket.add(weaponSlot);
        if (muzzleFlash) {
          muzzleFlash.position.set(0, 0.02, rig.currentWeaponId === "shotgun" ? 0.68 : 0.34);
          inst.weaponSocket.add(muzzleFlash);
        }
      }
    });
  }

  return rig;
}

export function createEnemyRig(
  archetype: EnemyArchetype,
  options?: { tint?: number; modelUrl?: string }
): ArticulatedRig {
  const root = new THREE.Group();
  const proceduralGroup = new THREE.Group();
  root.add(proceduralGroup);

  const isCrawler = archetype === "crawler";
  const isRobot = archetype === "robot_stalker";
  const isAlien = archetype === "alien_lurker";

  const blobShadow = createBlobShadow(isCrawler ? 0.38 : 0.34);
  root.add(blobShadow);

  const hitMaterials: THREE.MeshLambertMaterial[] = [];

  const applyTint = (hex: number) => {
    if (options?.tint === undefined) return hex;
    return new THREE.Color(hex).multiply(new THREE.Color(options.tint)).getHex();
  };

  const skinColor = isCrawler
    ? 0x6b2828
    : isRobot
      ? 0x6e7682
      : isAlien
        ? 0x2c4238
        : 0x7c8a72;
  const clothColor = isCrawler
    ? 0x3b1818
    : isRobot
      ? 0x2c3038
      : isAlien
        ? 0x1a2822
        : 0x383a34;

  const skinMat = new THREE.MeshLambertMaterial({ color: applyTint(skinColor) });
  const clothMat = new THREE.MeshLambertMaterial({ color: applyTint(clothColor) });
  const accentMat = new THREE.MeshLambertMaterial({ color: isRobot ? 0x484e58 : 0x681010 });
  hitMaterials.push(skinMat, clothMat, accentMat);

  const torso = new THREE.Group();
  torso.position.set(0, isCrawler ? 0.36 : isRobot ? 0.96 : 0.9, 0);
  if (isCrawler) torso.rotation.x = Math.PI * 0.38;
  proceduralGroup.add(torso);

  const chest = new THREE.Mesh(
    new THREE.BoxGeometry(isRobot ? 0.5 : 0.44, isRobot ? 0.6 : 0.56, isRobot ? 0.28 : 0.25),
    clothMat
  );
  chest.position.y = 0.24;
  torso.add(chest);

  if (isRobot) {
    // Terminator-style chest armor & shoulder pauldrons
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.18, 0.3),
      new THREE.MeshBasicMaterial({ color: 0xff2828 })
    );
    core.position.set(0, 0.3, 0);
    torso.add(core);
  } else if (isAlien) {
    // Dorsal crest
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.16), accentMat);
    crest.position.set(0, 0.32, -0.14);
    torso.add(crest);
  } else {
    const stain = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.27), accentMat);
    stain.position.set(0.05, 0.26, 0);
    torso.add(stain);
  }

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(isAlien ? 0.22 : 0.25, isAlien ? 0.32 : 0.27, isAlien ? 0.34 : 0.25),
    skinMat
  );
  head.position.set(0, 0.66, isAlien ? 0.08 : 0.04);
  torso.add(head);

  const eyeColor = isCrawler || isRobot ? 0xff3030 : isAlien ? 0x40ffb0 : 0xd8e8b0;
  const eyeMat = new THREE.MeshBasicMaterial({ color: eyeColor });
  if (isRobot) {
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.03), eyeMat);
    visor.position.set(0, 0.03, 0.13);
    head.add(visor);
  } else {
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.02), eyeMat);
    eyeL.position.set(-0.06, 0.03, isAlien ? 0.17 : 0.13);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.06;
    head.add(eyeL, eyeR);
  }

  const armL = new THREE.Group();
  armL.position.set(isRobot ? -0.33 : -0.29, 0.46, 0);
  const armLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.52, 0.13), skinMat);
  armLMesh.position.y = -0.22;
  armL.add(armLMesh);
  armL.rotation.x = isRobot ? -0.45 : -1.1;
  torso.add(armL);

  const armR = new THREE.Group();
  armR.position.set(isRobot ? 0.33 : 0.29, 0.46, 0);
  const armRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.52, 0.13), skinMat);
  armRMesh.position.y = -0.22;
  armR.add(armRMesh);
  armR.rotation.x = isRobot ? -0.45 : -1.0;
  torso.add(armR);

  const legL = new THREE.Group();
  legL.position.set(-0.12, isCrawler ? 0.3 : 0.88, isCrawler ? -0.2 : 0);
  const legLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, isCrawler ? 0.45 : 0.88, 0.16), clothMat);
  legLMesh.position.y = isCrawler ? -0.15 : -0.44;
  legL.add(legLMesh);
  proceduralGroup.add(legL);

  const legR = new THREE.Group();
  legR.position.set(0.12, isCrawler ? 0.3 : 0.88, isCrawler ? -0.2 : 0);
  const legRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, isCrawler ? 0.45 : 0.88, 0.16), clothMat);
  legRMesh.position.y = isCrawler ? -0.15 : -0.44;
  legR.add(legRMesh);
  proceduralGroup.add(legR);

  const rig: ArticulatedRig = {
    root,
    torso,
    head,
    armL,
    armR,
    legL,
    legR,
    blobShadow,
    hitMaterials,
    proceduralGroup,
    gltfInstance: null,
  };

  if (options?.modelUrl) {
    const targetH = isCrawler ? 0.65 : isRobot ? 1.82 : isAlien ? 1.65 : 1.72;
    void loadPs1GltfCharacter(options.modelUrl, targetH, options.tint).then((inst) => {
      if (!inst) return;
      proceduralGroup.visible = false;
      root.add(inst.group);
      rig.gltfInstance = inst;
    });
  }

  return rig;
}

/**
 * Adds architectural depth to a room so it never looks like an empty box:
 * corner pillars, baseboards, ceiling pipes, ceiling light fixture, floor stains,
 * scattered papers, and rain-streaked windows when weather === "rain".
 */
export function createRoomAtmosphereDetails(room: RoomDef): THREE.Group {
  const details = new THREE.Group();
  const { w, d, h } = room.size;
  const hw = w / 2;
  const hd = d / 2;

  const isOutdoor = room.environment === "outdoor";
  const metalMat = new THREE.MeshLambertMaterial({ map: getSurfaceTexture("metal", room.theme) });
  const darkTrimMat = new THREE.MeshLambertMaterial({ color: 0x1c2026 });

  if (isOutdoor) {
    // Low perimeter curb / iron fence posts so outdoor boundaries look physical, not invisible walls
    const curbMat = new THREE.MeshLambertMaterial({ color: 0x262a30 });
    const curbNS = new THREE.BoxGeometry(w + 0.3, 0.35, 0.25);
    const curbEW = new THREE.BoxGeometry(0.25, 0.35, d + 0.3);
    const cN = new THREE.Mesh(curbNS, curbMat);
    cN.position.set(0, 0.175, -hd - 0.12);
    const cS = new THREE.Mesh(curbNS, curbMat);
    cS.position.set(0, 0.175, hd + 0.12);
    const cW = new THREE.Mesh(curbEW, curbMat);
    cW.position.set(-hw - 0.12, 0.175, 0);
    const cE = new THREE.Mesh(curbEW, curbMat);
    cE.position.set(hw + 0.12, 0.175, 0);
    details.add(cN, cS, cW, cE);

    // Corner streetlamps with warm amber bulbs
    const lampSpots = [
      { x: -hw + 0.35, z: -hd + 0.35 },
      { x: hw - 0.35, z: hd - 0.35 },
    ];
    for (const spot of lampSpots) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 3.4, 6), darkTrimMat);
      post.position.set(spot.x, 1.7, spot.z);
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xffe098 })
      );
      bulb.position.set(spot.x, 3.38, spot.z);
      details.add(post, bulb);
    }

    // Distant perimeter building silhouettes & dead trees outside the curb
    const bldgMat = new THREE.MeshBasicMaterial({ color: 0x0b1018 });
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(4.5, 6.2, 3.0), bldgMat);
    b1.position.set(-hw - 3.6, 3.1, -hd * 0.35);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5.4, 4.8), bldgMat);
    b2.position.set(hw + 3.4, 2.7, hd * 0.25);
    details.add(b1, b2);

    void loadPs1GltfAsset("/models/minigames/props/dead_tree.glb", 3.6).then((tree) => {
      if (!tree) return;
      const t1 = tree.clone();
      t1.position.set(-hw - 1.4, 0, hd * 0.45);
      const t2 = tree.clone();
      t2.position.set(hw + 1.5, 0, -hd * 0.4);
      t2.rotation.y = 2.1;
      details.add(t1, t2);
    });
  } else {
    // 4 Corner Pillars
    const pillarGeo = new THREE.BoxGeometry(0.32, h, 0.32);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const p = new THREE.Mesh(pillarGeo, darkTrimMat);
        p.position.set(sx * (hw - 0.16), h / 2, sz * (hd - 0.16));
        details.add(p);
      }
    }

    // Baseboards along walls
    const bbNS = new THREE.BoxGeometry(w, 0.16, 0.05);
    const bbEW = new THREE.BoxGeometry(0.05, 0.16, d);
    const bbN = new THREE.Mesh(bbNS, darkTrimMat);
    bbN.position.set(0, 0.08, -hd + 0.025);
    const bbS = new THREE.Mesh(bbNS, darkTrimMat);
    bbS.position.set(0, 0.08, hd - 0.025);
    const bbW = new THREE.Mesh(bbEW, darkTrimMat);
    bbW.position.set(-hw + 0.025, 0.08, 0);
    const bbE = new THREE.Mesh(bbEW, darkTrimMat);
    bbE.position.set(hw - 0.025, 0.08, 0);
    details.add(bbN, bbS, bbW, bbE);

    // Ceiling pipes running lengthwise
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, d - 0.4, 6), metalMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(-hw + 0.55, h - 0.14, 0);
    details.add(pipe);

    // Ceiling fluorescent light housing
    const fixture = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.24), darkTrimMat);
    fixture.position.set(0, h - 0.05, 0);
    const tube = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.04, 0.12),
      new THREE.MeshBasicMaterial({ color: room.lighting.flickerLight ? 0xffd8b0 : 0xd8f0ff })
    );
    tube.position.set(0, h - 0.1, 0);
    details.add(fixture, tube);
  }

  // Atmospheric floor puddles / stains + scattered papers (visual only, no collision)
  const puddleMat = new THREE.MeshLambertMaterial({
    color: room.theme === "hospital" ? 0x3b0c0c : 0x16222c,
    transparent: true,
    opacity: 0.72,
  });
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.65, 8), puddleMat);
  puddle.rotation.x = -Math.PI / 2;
  puddle.position.set(hw * 0.35, 0.008, -hd * 0.22);
  details.add(puddle);

  const paperMat = new THREE.MeshLambertMaterial({ color: 0xc8c2b0 });
  for (let i = 0; i < 4; i++) {
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), paperMat);
    sheet.rotation.x = -Math.PI / 2;
    sheet.rotation.z = i * 0.9 + 0.3;
    sheet.position.set(-hw * 0.3 + i * 0.55, 0.01, hd * 0.25 - (i % 2) * 0.6);
    details.add(sheet);
  }

  // Rainy night windows on west wall with real outdoor diorama (indoor rooms only)
  if (!isOutdoor && room.weather === "rain" && d >= 4) {
    const winZ = -0.4;
    const winW = 2.2;
    const winBot = 1.1;
    const winTop = 2.5;
    const winH = winTop - winBot;
    const winCenterY = (winBot + winTop) / 2;

    // Window frame & mullions
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, winW + 0.16), darkTrimMat);
    sill.position.set(-hw + 0.02, winBot, winZ);
    const header = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, winW + 0.16), darkTrimMat);
    header.position.set(-hw + 0.02, winTop, winZ);
    const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.12, winH, 0.08), darkTrimMat);
    jambL.position.set(-hw + 0.02, winCenterY, winZ - winW / 2);
    const jambR = jambL.clone();
    jambR.position.z = winZ + winW / 2;
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.06, winH, 0.05), darkTrimMat);
    mullionV.position.set(-hw + 0.01, winCenterY, winZ);
    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, winW), darkTrimMat);
    mullionH.position.set(-hw + 0.01, winCenterY + 0.05, winZ);
    details.add(sill, header, jambL, jambR, mullionV, mullionH);

    // Translucent glass pane
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(winW - 0.06, winH - 0.06),
      new THREE.MeshBasicMaterial({
        color: 0x203a52,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
      })
    );
    glass.rotation.y = Math.PI / 2;
    glass.position.set(-hw, winCenterY, winZ);
    details.add(glass);

    // Outdoor night diorama behind west wall
    const diorama = new THREE.Group();
    const skyBack = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 7),
      new THREE.MeshBasicMaterial({ color: 0x070d16 })
    );
    skyBack.rotation.y = Math.PI / 2;
    skyBack.position.set(-hw - 8.5, 2.8, winZ);
    const extGround = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 14),
      new THREE.MeshLambertMaterial({ color: 0x101816 })
    );
    extGround.rotation.x = -Math.PI / 2;
    extGround.position.set(-hw - 4.5, -0.02, winZ);
    diorama.add(skyBack, extGround);

    // Distant building silhouettes with lit windows
    const bldgMat = new THREE.MeshBasicMaterial({ color: 0x0e1520 });
    const litWinMat = new THREE.MeshBasicMaterial({ color: 0xd8b860 });
    const bldgConfigs = [
      { z: winZ - 3.2, bw: 2.8, bh: 5.5 },
      { z: winZ + 2.6, bw: 3.2, bh: 6.2 },
    ];
    for (const bc of bldgConfigs) {
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(1.5, bc.bh, bc.bw), bldgMat);
      bldg.position.set(-hw - 7.2, bc.bh / 2, bc.z);
      diorama.add(bldg);
      const lit = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.36), litWinMat);
      lit.rotation.y = Math.PI / 2;
      lit.position.set(-hw - 6.44, 2.6, bc.z + 0.3);
      diorama.add(lit);
    }

    // Streetlamp outside window
    const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 3.2, 6), darkTrimMat);
    lampPost.position.set(-hw - 3.6, 1.6, winZ + 1.5);
    const lampBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xffe090 })
    );
    lampBulb.position.set(-hw - 3.45, 3.15, winZ + 1.5);
    diorama.add(lampPost, lampBulb);

    // Outdoor trees (.glb with instant low-poly fallback)
    const treeFallback = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.2, 2.8, 6),
      new THREE.MeshLambertMaterial({ color: 0x241e1a })
    );
    trunk.position.set(-hw - 2.6, 1.4, winZ - 1.1);
    const crown = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.85, 0),
      new THREE.MeshLambertMaterial({ color: 0x162218 })
    );
    crown.position.set(-hw - 2.6, 2.7, winZ - 1.1);
    treeFallback.add(trunk, crown);
    diorama.add(treeFallback);

    void loadPs1GltfAsset("/models/minigames/props/dead_tree.glb", 3.5).then((tree) => {
      if (!tree) return;
      treeFallback.visible = false;
      const t1 = tree.clone();
      t1.position.set(-hw - 2.6, 0, winZ - 1.0);
      const t2 = tree.clone();
      t2.position.set(-hw - 4.4, 0, winZ + 0.8);
      t2.rotation.y = 1.7;
      t2.scale.multiplyScalar(0.85);
      diorama.add(t1, t2);
    });

    details.add(diorama);
  }

  // Central ornate floor rug for larger indoor rooms (e.g., R.P.D. lobby, bookstore)
  if (!isOutdoor && w >= 6 && d >= 6 && (room.theme === "police_station" || room.theme === "bookstore")) {
    const rugW = Math.min(3.4, w * 0.36);
    const rugD = Math.min(3.4, d * 0.36);
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(rugW, rugD),
      new THREE.MeshLambertMaterial({ map: getCenterRugTexture(room.theme) })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.005, 0);
    details.add(rug);
  }

  // Wall dressing: framed picture on north/east wall & fire extinguisher near corner
  const frameMat = new THREE.MeshLambertMaterial({ color: 0x3b2a1e });
  const picMat = new THREE.MeshLambertMaterial({ color: 0x627068 });
  const picFrame = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.58, 0.76), frameMat);
  picFrame.position.set(hw - 0.02, 1.85, -hd * 0.35);
  const picCanvas = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.46), picMat);
  picCanvas.rotation.y = -Math.PI / 2;
  picCanvas.position.set(hw - 0.045, 1.85, -hd * 0.35);
  details.add(picFrame, picCanvas);

  const extTank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.44, 6),
    new THREE.MeshLambertMaterial({ color: 0xa01e1e })
  );
  extTank.position.set(hw - 0.14, 0.95, hd - 0.55);
  const extNozzle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.08), darkTrimMat);
  extNozzle.position.set(hw - 0.14, 1.2, hd - 0.55);
  details.add(extTank, extNozzle);

  return details;
}

/**
 * Floating dust/ash particles illuminated in dark corridors (lightweight THREE.Points).
 */
export function createDustParticles(room: RoomDef): THREE.Points {
  const count = 90;
  const positions = new Float32Array(count * 3);
  const hw = room.size.w / 2 - 0.3;
  const hd = room.size.d / 2 - 0.3;
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() * 2 - 1) * hw;
    positions[i * 3 + 1] = 0.25 + Math.random() * (room.size.h - 0.5);
    positions[i * 3 + 2] = (Math.random() * 2 - 1) * hd;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: room.weather === "rain" ? 0x98b4cc : 0xc8c4b4,
    size: 0.055,
    transparent: true,
    opacity: 0.42,
  });
  return new THREE.Points(geo, mat);
}

export function createPropMesh(prop: RoomProp): THREE.Group {
  const group = new THREE.Group();
  group.position.set(prop.pos.x, prop.pos.y, prop.pos.z);
  group.rotation.y = prop.yaw ?? 0;

  const effectiveModelUrl =
    prop.modelUrl ??
    (prop.preset === "vending_machine" ? "/models/minigames/props/vending_machine.glb" : undefined);

  if (effectiveModelUrl) {
    const targetLen = Math.max(prop.size.w, prop.size.h, prop.size.d);
    void loadPs1GltfAsset(effectiveModelUrl, targetLen).then((loaded) => {
      if (!loaded) return;
      group.clear();
      const box = new THREE.Box3().setFromObject(loaded);
      loaded.position.y -= box.min.y;
      group.add(loaded);
    });
  }

  const { w, h, d } = prop.size;
  const woodTex = getSurfaceTexture("wood");
  const metalTex = getSurfaceTexture("metal");

  const isMetal =
    prop.preset === "locker" ||
    prop.preset === "cabinet" ||
    prop.preset === "generator" ||
    prop.preset === "shelf" ||
    prop.preset === "server_rack" ||
    prop.preset === "vending_machine";
  const mat = new THREE.MeshLambertMaterial({
    map: isMetal ? metalTex : woodTex,
    color:
      prop.preset === "generator"
        ? 0x6a786a
        : prop.preset === "locker" || prop.preset === "server_rack"
          ? 0x4c5660
          : prop.preset === "vending_machine"
            ? 0x8a2424
            : 0xffffff,
  });
  const darkTrim = new THREE.MeshLambertMaterial({ color: 0x1c2026 });
  const beigeMat = new THREE.MeshLambertMaterial({ color: 0xb8b09c });
  const darkPlastic = new THREE.MeshLambertMaterial({ color: 0x2a2e34 });

  const addDeskFrame = (deskW: number, deskH: number, deskD: number, withDrawers: boolean) => {
    const topThickness = 0.055;
    const top = new THREE.Mesh(new THREE.BoxGeometry(deskW, topThickness, deskD), mat);
    top.position.y = deskH - topThickness / 2;
    group.add(top);

    const legH = deskH - topThickness;
    const legGeo = new THREE.BoxGeometry(0.055, legH, 0.055);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const leg = new THREE.Mesh(legGeo, darkTrim);
        leg.position.set(sx * (deskW / 2 - 0.05), legH / 2, sz * (deskD / 2 - 0.05));
        group.add(leg);
      }
    }

    // Back modesty panel
    const backPanel = new THREE.Mesh(
      new THREE.BoxGeometry(deskW - 0.12, legH * 0.6, 0.025),
      mat
    );
    backPanel.position.set(0, deskH - topThickness - legH * 0.3, -deskD / 2 + 0.06);
    group.add(backPanel);

    if (withDrawers) {
      const pedW = Math.min(0.42, deskW * 0.28);
      const ped = new THREE.Mesh(new THREE.BoxGeometry(pedW, legH * 0.86, deskD - 0.1), mat);
      ped.position.set(deskW / 2 - pedW / 2 - 0.04, legH * 0.43 + 0.04, 0);
      group.add(ped);
      for (let i = 0; i < 3; i++) {
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.018, 0.02), darkTrim);
        handle.position.set(
          deskW / 2 - pedW / 2 - 0.04,
          0.22 + i * (legH * 0.25),
          (deskD - 0.1) / 2 + 0.012
        );
        group.add(handle);
      }
    }
  };

  if (prop.preset === "chair_fallen") {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.42), mat);
    seat.position.set(0, 0.22, 0);
    seat.rotation.z = 1.25;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.42, 0.05), mat);
    back.position.set(-0.22, 0.34, -0.18);
    back.rotation.z = 1.25;
    group.add(seat, back);
    for (const sx of [-0.18, 0.18]) {
      for (const sz of [-0.17, 0.17]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.38, 0.035), darkTrim);
        leg.position.set(0.18, 0.2 + sx * 0.4, sz);
        leg.rotation.z = 1.25;
        group.add(leg);
      }
    }
    return group;
  }

  if (prop.preset === "pillar") {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, d), darkTrim);
    plinth.position.y = 0.11;
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(Math.min(w, d) * 0.38, Math.min(w, d) * 0.42, h - 0.4, 8),
      mat
    );
    shaft.position.y = h / 2;
    const capital = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, 0.18, d * 0.96), darkTrim);
    capital.position.y = h - 0.09;
    group.add(plinth, shaft, capital);
    return group;
  }

  if (prop.preset === "desk" || prop.preset === "monitor_desk") {
    addDeskFrame(w, h, d, true);

    // Tapered 90s CRT monitor (front bezel + tapered rear tube)
    const crtFront = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.18), beigeMat);
    crtFront.position.set(-w * 0.18, h + 0.2, -d * 0.08);
    const crtBack = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, 0.24, 4), beigeMat);
    crtBack.rotation.x = Math.PI / 2;
    crtBack.rotation.z = Math.PI / 4;
    crtBack.position.set(-w * 0.18, h + 0.2, -d * 0.08 - 0.2);
    const crtStand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.22), beigeMat);
    crtStand.position.set(-w * 0.18, h + 0.02, -d * 0.08);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.32, 0.23),
      new THREE.MeshBasicMaterial({ color: prop.preset === "monitor_desk" ? 0x20a858 : 0x18382c })
    );
    screen.position.set(-w * 0.18, h + 0.2, -d * 0.08 + 0.095);

    const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.025, 0.15), beigeMat);
    keyboard.position.set(-w * 0.18, h + 0.015, d * 0.22);
    keyboard.rotation.x = 0.08;

    const paperStack = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.04, 0.3),
      new THREE.MeshLambertMaterial({ color: 0xd8d2c2 })
    );
    paperStack.position.set(w * 0.18, h + 0.02, 0.05);
    paperStack.rotation.y = 0.2;

    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.035, 0.08, 6), beigeMat);
    mug.position.set(w * 0.04, h + 0.04, d * 0.18);

    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.03, 6), darkPlastic);
    lampBase.position.set(w * 0.32, h + 0.015, -d * 0.22);
    const lampStem = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.32, 0.028), darkPlastic);
    lampStem.position.set(w * 0.32, h + 0.18, -d * 0.22);
    const lampHead = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.11, 6), darkPlastic);
    lampHead.position.set(w * 0.27, h + 0.34, -d * 0.22);
    lampHead.rotation.z = 0.55;

    group.add(
      crtFront,
      crtBack,
      crtStand,
      screen,
      keyboard,
      paperStack,
      mug,
      lampBase,
      lampStem,
      lampHead
    );

    // Optional tucked office chair (.glb) in front of the desk
    void loadPs1GltfAsset("/models/minigames/props/office_chair.glb", 0.92).then((chair) => {
      if (!chair) return;
      chair.position.set(-w * 0.16, 0, d * 0.42);
      chair.rotation.y = Math.PI + 0.22;
      group.add(chair);
    });
  } else if (prop.preset === "radio_table") {
    addDeskFrame(w, h, d, false);
    const radioBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.22, 0.26),
      new THREE.MeshLambertMaterial({ color: 0x262a2e })
    );
    radioBox.position.set(0, h + 0.11, 0);
    const dial = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.07),
      new THREE.MeshBasicMaterial({ color: 0xd8a848 })
    );
    dial.position.set(-0.06, h + 0.14, 0.132);
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.04, 0.02),
      new THREE.MeshBasicMaterial({ color: 0x38e070 })
    );
    led.position.set(0.14, h + 0.13, 0.132);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.38, 5), darkTrim);
    antenna.position.set(0.18, h + 0.36, -0.06);
    antenna.rotation.z = -0.15;
    group.add(radioBox, dial, led, antenna);
  } else if (prop.preset === "shelf") {
    // Open shelving unit (side uprights, back slats, 4 shelves)
    const sideGeo = new THREE.BoxGeometry(0.045, h, d);
    const sideL = new THREE.Mesh(sideGeo, mat);
    sideL.position.set(-w / 2 + 0.0225, h / 2, 0);
    const sideR = new THREE.Mesh(sideGeo, mat);
    sideR.position.set(w / 2 - 0.0225, h / 2, 0);
    const back = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, h - 0.08, 0.025), darkTrim);
    back.position.set(0, h / 2, -d / 2 + 0.02);
    group.add(sideL, sideR, back);

    const shelfGeo = new THREE.BoxGeometry(w - 0.05, 0.035, d - 0.02);
    const bookColors = [0x8c2d2d, 0x2e4a70, 0x3b6844, 0xb89648, 0x484440];
    for (let s = 0; s < 4; s++) {
      const yS = 0.08 + s * ((h - 0.14) / 3);
      const plank = new THREE.Mesh(shelfGeo, mat);
      plank.position.set(0, yS, 0);
      group.add(plank);

      if (s < 3) {
        for (let b = 0; b < 5; b++) {
          const bh = 0.2 + ((s + b) % 3) * 0.04;
          const book = new THREE.Mesh(
            new THREE.BoxGeometry(0.065, bh, d * 0.65),
            new THREE.MeshLambertMaterial({ color: bookColors[(s * 5 + b) % bookColors.length] })
          );
          book.position.set(-w * 0.32 + b * (w * 0.15), yS + bh / 2 + 0.018, 0.02);
          if (b === 4) book.rotation.z = 0.16;
          group.add(book);
        }
      }
    }
  } else if (prop.preset === "generator") {
    const skid = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), darkTrim);
    skid.position.y = 0.05;
    const engine = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, h * 0.62, d * 0.82), mat);
    engine.position.y = 0.1 + h * 0.31;
    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(d * 0.24, d * 0.24, w * 0.72, 8),
      darkTrim
    );
    tank.rotation.z = Math.PI / 2;
    tank.position.set(-w * 0.06, h * 0.82, 0);
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, h * 0.42, 6), darkPlastic);
    exhaust.position.set(w * 0.34, h * 0.86, -d * 0.2);
    const gauge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.03, 8),
      new THREE.MeshBasicMaterial({ color: 0xe8d088 })
    );
    gauge.rotation.x = Math.PI / 2;
    gauge.position.set(w * 0.2, h * 0.55, d * 0.42);
    group.add(skid, engine, tank, exhaust, gauge);
  } else {
    // cabinet, locker, crate, counter, server_rack, vending_machine, poster_board
    const mainMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mainMesh.position.y = h / 2;
    group.add(mainMesh);

    if (prop.preset === "locker") {
      const slitMat = new THREE.MeshBasicMaterial({ color: 0x101418 });
      for (let i = 0; i < 3; i++) {
        const slit = new THREE.Mesh(new THREE.BoxGeometry(w * 0.55, 0.04, 0.02), slitMat);
        slit.position.set(0, h * 0.72 + i * 0.08, d / 2 + 0.012);
        group.add(slit);
      }
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.03), darkTrim);
      handle.position.set(w * 0.32, h * 0.52, d / 2 + 0.015);
      group.add(handle);
    } else if (prop.preset === "cabinet") {
      for (let i = 0; i < 4; i++) {
        const yD = h * 0.16 + i * (h * 0.22);
        const drawer = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, h * 0.17, 0.025), darkTrim);
        drawer.position.set(0, yD, d / 2 + 0.012);
        const pull = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.025), beigeMat);
        pull.position.set(0, yD, d / 2 + 0.028);
        group.add(drawer, pull);
      }
    } else if (prop.preset === "counter") {
      const overhang = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.06, d + 0.1), darkTrim);
      overhang.position.y = h - 0.03;
      group.add(overhang);
    } else if (prop.preset === "server_rack") {
      const faceMat = new THREE.MeshLambertMaterial({ color: 0x1a1e24 });
      const ledGreen = new THREE.MeshBasicMaterial({ color: 0x30e060 });
      const ledRed = new THREE.MeshBasicMaterial({ color: 0xff3838 });
      for (let u = 0; u < 5; u++) {
        const yU = h * 0.18 + u * (h * 0.16);
        const unit = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, h * 0.11, 0.03), faceMat);
        unit.position.set(0, yU, d / 2 + 0.01);
        const led = new THREE.Mesh(
          new THREE.BoxGeometry(0.04, 0.03, 0.02),
          u % 2 === 0 ? ledGreen : ledRed
        );
        led.position.set(w * 0.3, yU, d / 2 + 0.025);
        group.add(unit, led);
      }
    } else if (prop.preset === "vending_machine") {
      const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(w * 0.72, h * 0.56),
        new THREE.MeshBasicMaterial({ color: 0xd0e8f8 })
      );
      panel.position.set(0, h * 0.62, d / 2 + 0.015);
      const chute = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.64, h * 0.16, 0.04),
        new THREE.MeshLambertMaterial({ color: 0x14161a })
      );
      chute.position.set(0, h * 0.18, d / 2 + 0.015);
      group.add(panel, chute);
    } else if (prop.preset === "poster_board") {
      const cork = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.9, h * 0.84, 0.03),
        new THREE.MeshLambertMaterial({ color: 0x9c7850 })
      );
      cork.position.set(0, h / 2, d / 2 + 0.012);
      group.add(cork);
      const noteColors = [0xe8e2d0, 0xd8c890, 0x98b4cc];
      for (let i = 0; i < 3; i++) {
        const note = new THREE.Mesh(
          new THREE.PlaneGeometry(w * 0.22, h * 0.28),
          new THREE.MeshLambertMaterial({ color: noteColors[i] })
        );
        note.position.set((i - 1) * w * 0.26, h * 0.52 + (i === 1 ? 0.06 : -0.04), d / 2 + 0.03);
        note.rotation.z = (i - 1) * 0.08;
        group.add(note);
      }
    }
  }

  if (prop.label) {
    const signTex = getSignTexture(prop.label, "room");
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.min(w * 0.85, 0.9), 0.32),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    sign.position.set(0, h * 0.55, d / 2 + 0.015);
    group.add(sign);
  }

  return group;
}

export function createItemMesh(category: ItemCategory): THREE.Group {
  const group = new THREE.Group();

  const colorMap: Record<ItemCategory, number> = {
    key: 0xf0c848,
    ammo: 0xd85038,
    shotgun_ammo: 0x2a8848,
    heal: 0x40c868,
    battery: 0x48a8f0,
    weapon: 0xa0a8b8,
    upgrade: 0xff3858,
    quest: 0xe8b0ff,
  };
  const color = colorMap[category];

  const mesh =
    category === "weapon"
      ? new THREE.Mesh(
          new THREE.BoxGeometry(0.68, 0.11, 0.12),
          new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.32 })
        )
      : category === "upgrade"
        ? new THREE.Mesh(
            new THREE.CylinderGeometry(0.07, 0.07, 0.26, 8),
            new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.45 })
          )
        : category === "key"
          ? new THREE.Mesh(
              new THREE.BoxGeometry(0.28, 0.07, 0.12),
              new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.35 })
            )
          : category === "heal"
            ? new THREE.Mesh(
                new THREE.OctahedronGeometry(0.16, 0),
                new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.3 })
              )
            : new THREE.Mesh(
                new THREE.BoxGeometry(0.24, 0.16, 0.18),
                new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.25 })
              );

  group.add(mesh);

  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.25, 8),
    new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.6 })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = -0.06;
  group.add(halo);

  return group;
}

export function createDocumentMesh(isSecret = false): THREE.Group {
  const group = new THREE.Group();
  const paper = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.02, 0.42),
    new THREE.MeshLambertMaterial({
      color: isSecret ? 0xffe4b8 : 0xece6d4,
      emissive: isSecret ? 0x553810 : 0x302c20,
      emissiveIntensity: 0.45,
    })
  );
  group.add(paper);
  return group;
}

/** Classic Save Room typewriter/desk mesh */
export function createSavePointMesh(): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshLambertMaterial({ color: 0x3b2a1e });
  const metalMat = new THREE.MeshLambertMaterial({ color: 0x222830 });

  const top = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.55), woodMat);
  top.position.y = 0.76;
  group.add(top);

  for (const sx of [-0.38, 0.38]) {
    for (const sz of [-0.22, 0.22]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.74, 0.06), woodMat);
      leg.position.set(sx, 0.37, sz);
      group.add(leg);
    }
  }

  // Typewriter base + carriage
  const twBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.28), metalMat);
  twBase.position.set(0, 0.84, 0.02);
  const twRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.38, 8), metalMat);
  twRoll.rotation.z = Math.PI / 2;
  twRoll.position.set(0, 0.92, -0.06);
  const paper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.22, 0.26),
    new THREE.MeshBasicMaterial({ color: 0xf2ebd8, side: THREE.DoubleSide })
  );
  paper.position.set(0, 1.0, -0.06);
  paper.rotation.x = -0.25;

  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0x44ee88 })
  );
  led.position.set(0.28, 0.82, 0.16);

  group.add(twBase, twRoll, paper, led);
  return group;
}

/** Classic Save Room item storage chest mesh */
export function createStorageBoxMesh(): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshLambertMaterial({ color: 0x332419 });
  const trimMat = new THREE.MeshLambertMaterial({ color: 0x705828 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.54, 0.54), woodMat);
  body.position.y = 0.27;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.99, 0.12, 0.58), woodMat);
  lid.position.y = 0.6;
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.04), trimMat);
  lock.position.set(0, 0.52, 0.28);

  group.add(body, lid, lock);
  return group;
}
