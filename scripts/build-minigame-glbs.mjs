/**
 * Procedural PS1-style GLB generator for WenDu minigames.
 * Generates rigged & animated low-poly .glb models with embedded 64x64 pixel-art textures:
 *   - public/models/minigames/protagonist.glb
 *   - public/models/minigames/infected_walker.glb
 *
 * Usage: node scripts/build-minigame-glbs.mjs
 */

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

// ---------------------------------------------------------------------------
// Minimal PNG encoder + Node Canvas/Blob polyfill for GLTFExporter
// ---------------------------------------------------------------------------
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([len, combined, crcBuf]);
}

function encodePngRgba(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter type 0
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const compressed = zlib.deflateSync(raw);
  return Buffer.concat([
    signature,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", compressed),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function installNodeCanvasPolyfill() {
  if (typeof globalThis.ImageData === "undefined") {
    globalThis.ImageData = class ImageData {
      constructor(data, width, height) {
        this.data = data;
        this.width = width;
        this.height = height;
      }
    };
  }
  if (typeof globalThis.FileReader === "undefined") {
    globalThis.FileReader = class FileReader {
      readAsArrayBuffer(blob) {
        blob.arrayBuffer().then((ab) => {
          this.result = ab;
          if (this.onloadend) this.onloadend({ target: this });
          if (this.onload) this.onload({ target: this });
        });
      }
    };
  }
  if (typeof globalThis.document !== "undefined") return;
  globalThis.document = {
    createElement(tag) {
      if (tag !== "canvas") throw new Error(`Unsupported tag: ${tag}`);
      let _w = 64;
      let _h = 64;
      let _rgba = Buffer.alloc(_w * _h * 4);
      const ctx = {
        putImageData(imgData) {
          _rgba = Buffer.from(imgData.data.buffer, imgData.data.byteOffset, imgData.data.byteLength);
        },
        drawImage() {},
        fillRect() {},
        clearRect() {},
        translate() {},
        scale() {},
        save() {},
        restore() {},
        getImageData() {
          return { data: new Uint8ClampedArray(_rgba), width: _w, height: _h };
        },
      };
      return {
        get width() {
          return _w;
        },
        set width(v) {
          _w = v;
          _rgba = Buffer.alloc(_w * _h * 4);
        },
        get height() {
          return _h;
        },
        set height(v) {
          _h = v;
          _rgba = Buffer.alloc(_w * _h * 4);
        },
        getContext() {
          return ctx;
        },
        toBlob(cb, _mime) {
          const png = encodePngRgba(_w, _h, _rgba);
          cb(new Blob([png], { type: "image/png" }));
        },
        toDataURL() {
          const png = encodePngRgba(_w, _h, _rgba);
          return `data:image/png;base64,${png.toString("base64")}`;
        },
      };
    },
  };
}

// ---------------------------------------------------------------------------
// 64x64 Pixel-art Texture Builders (PS1 5-bit quantized)
// ---------------------------------------------------------------------------
function createPixelCanvas(w = 64, h = 64) {
  const buf = Buffer.alloc(w * h * 4, 255);
  const setPx = (x, y, r, g, b, a = 255) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const i = (y * w + x) * 4;
    buf[i] = Math.floor(r / 8) * 8;
    buf[i + 1] = Math.floor(g / 8) * 8;
    buf[i + 2] = Math.floor(b / 8) * 8;
    buf[i + 3] = a;
  };
  const fillRect = (x, y, rw, rh, hex) => {
    const r = (hex >> 16) & 255;
    const g = (hex >> 8) & 255;
    const b = hex & 255;
    for (let py = y; py < y + rh; py++) {
      for (let px = x; px < x + rw; px++) {
        setPx(px, py, r, g, b);
      }
    }
  };
  const noise = (amount = 10, seed = 1337) => {
    let s = seed;
    for (let i = 0; i < w * h; i++) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const delta = ((s % (amount * 2 + 1)) - amount);
      const idx = i * 4;
      buf[idx] = Math.max(0, Math.min(255, buf[idx] + delta));
      buf[idx + 1] = Math.max(0, Math.min(255, buf[idx + 1] + delta));
      buf[idx + 2] = Math.max(0, Math.min(255, buf[idx + 2] + delta));
    }
  };
  const toTexture = () => {
    const tex = new THREE.DataTexture(new Uint8Array(buf), w, h, THREE.RGBAFormat);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = false;
    tex.needsUpdate = true;
    return tex;
  };
  return { fillRect, noise, toTexture };
}

function makeProtagonistFaceTex() {
  const c = createPixelCanvas(64, 64);
  c.fillRect(0, 0, 64, 64, 0xd8b090);
  // Jaw / chin shading
  c.fillRect(0, 44, 64, 20, 0xc09474);
  // Cheekbone / nose bridge
  c.fillRect(29, 28, 6, 14, 0xc89e7e);
  c.fillRect(28, 40, 8, 3, 0xa87c60);
  // Eyebrows
  c.fillRect(13, 21, 13, 4, 0x3e2618);
  c.fillRect(38, 21, 13, 4, 0x3e2618);
  // Eye sockets & eyes
  c.fillRect(15, 27, 10, 7, 0xe8e4dc);
  c.fillRect(39, 27, 10, 7, 0xe8e4dc);
  c.fillRect(18, 28, 5, 5, 0x1c2638);
  c.fillRect(41, 28, 5, 5, 0x1c2638);
  // Mouth
  c.fillRect(24, 49, 16, 3, 0x8e5c4a);
  c.noise(6, 42);
  return c.toTexture();
}

function makeTacticalJacketTex() {
  const c = createPixelCanvas(64, 64);
  c.fillRect(0, 0, 64, 64, 0x263f66);
  // Seams & tactical pockets
  c.fillRect(30, 0, 4, 64, 0x1a2c48);
  c.fillRect(8, 38, 16, 14, 0x1e3354);
  c.fillRect(40, 38, 16, 14, 0x1e3354);
  c.noise(8, 101);
  return c.toTexture();
}

function makeZombieFaceTex() {
  const c = createPixelCanvas(64, 64);
  c.fillRect(0, 0, 64, 64, 0x7a8a70);
  // Hollow cheeks & jaw shadow
  c.fillRect(4, 34, 14, 24, 0x5c6a54);
  c.fillRect(46, 34, 14, 24, 0x5c6a54);
  c.fillRect(0, 48, 64, 16, 0x54624c);
  // Deep sunken eye sockets
  c.fillRect(13, 22, 14, 12, 0x283024);
  c.fillRect(37, 22, 14, 12, 0x283024);
  // Pale eerie pupils
  c.fillRect(18, 26, 4, 4, 0xd8e8a8);
  c.fillRect(42, 26, 4, 4, 0xd8e8a8);
  // Nose cavity
  c.fillRect(29, 34, 6, 7, 0x384032);
  // Slack bloodied mouth
  c.fillRect(21, 45, 22, 9, 0x3a0c0c);
  c.fillRect(23, 46, 4, 3, 0xc8c0a8);
  c.fillRect(31, 46, 4, 3, 0xc8c0a8);
  c.fillRect(37, 46, 4, 3, 0xc8c0a8);
  c.fillRect(25, 54, 14, 6, 0x641212);
  c.noise(10, 777);
  return c.toTexture();
}

function makeZombieClothTex() {
  const c = createPixelCanvas(64, 64);
  c.fillRect(0, 0, 64, 64, 0x3e4036);
  // Tattered tears & dark bloodstains
  c.fillRect(10, 14, 18, 22, 0x581414);
  c.fillRect(16, 20, 10, 14, 0x420c0c);
  c.fillRect(38, 36, 14, 18, 0x4e1212);
  c.fillRect(0, 56, 64, 8, 0x282a24);
  c.noise(12, 999);
  return c.toTexture();
}

// ---------------------------------------------------------------------------
// Keyframe Track Helpers
// ---------------------------------------------------------------------------
function eulerQuat(x, y, z) {
  return new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, "XYZ"));
}

function quatTrack(nodeName, times, eulers) {
  const values = [];
  for (const [x, y, z] of eulers) {
    const q = eulerQuat(x, y, z);
    values.push(q.x, q.y, q.z, q.w);
  }
  return new THREE.QuaternionKeyframeTrack(`${nodeName}.quaternion`, times, values);
}

function posTrack(nodeName, times, positions) {
  const values = [];
  for (const [x, y, z] of positions) {
    values.push(x, y, z);
  }
  return new THREE.VectorKeyframeTrack(`${nodeName}.position`, times, values);
}

// ---------------------------------------------------------------------------
// 1. Build Protagonist (90s Tactical Rookie)
// ---------------------------------------------------------------------------
function buildProtagonist() {
  const root = new THREE.Group();
  root.name = "protagonist_root";

  const jacketMat = new THREE.MeshStandardMaterial({
    map: makeTacticalJacketTex(),
    roughness: 0.85,
    metalness: 0.05,
  });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0x1a202c, roughness: 0.8, metalness: 0.1 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x222630, roughness: 0.9, metalness: 0.05 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd8b090, roughness: 0.85 });
  const faceMat = new THREE.MeshStandardMaterial({ map: makeProtagonistFaceTex(), roughness: 0.85 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x54321c, roughness: 0.9 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x14151a, roughness: 0.75, metalness: 0.1 });
  const packMat = new THREE.MeshStandardMaterial({ color: 0x2d323b, roughness: 0.85 });
  const buckleMat = new THREE.MeshStandardMaterial({ color: 0x8a94a0, roughness: 0.5, metalness: 0.4 });

  // Pelvis
  const pelvis = new THREE.Group();
  pelvis.name = "pelvis";
  pelvis.position.set(0, 0.88, 0);
  root.add(pelvis);

  const pelvisMesh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.22), pantsMat);
  pelvisMesh.position.y = -0.02;
  pelvis.add(pelvisMesh);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.06, 0.24), bootMat);
  belt.position.y = 0.04;
  pelvis.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.03), buckleMat);
  buckle.position.set(0, 0.04, 0.125);
  pelvis.add(buckle);

  // Holster on right hip
  const holster = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 0.11), bootMat);
  holster.position.set(0.21, -0.05, 0.02);
  pelvis.add(holster);

  // Torso
  const torso = new THREE.Group();
  torso.name = "torso";
  torso.position.set(0, 0.05, 0);
  pelvis.add(torso);

  // Tapered chest (6-sided PS1 silhouette)
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.48, 6), jacketMat);
  chest.scale.set(1.05, 1, 0.68);
  chest.position.y = 0.25;
  torso.add(chest);

  // Tactical vest
  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.25), vestMat);
  vest.position.y = 0.27;
  torso.add(vest);

  // Shoulder pads
  for (const sx of [-1, 1]) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.22), vestMat);
    pad.position.set(sx * 0.21, 0.45, 0);
    torso.add(pad);
  }

  // Collar
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.08, 6), jacketMat);
  collar.position.y = 0.51;
  torso.add(collar);

  // Tactical backpack
  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.13), packMat);
  backpack.position.set(0, 0.27, -0.17);
  torso.add(backpack);

  // Head
  const head = new THREE.Group();
  head.name = "head";
  head.position.set(0, 0.55, 0);
  torso.add(head);

  const headMats = [skinMat, skinMat, hairMat, skinMat, faceMat, skinMat];
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.22), headMats);
  skull.position.y = 0.12;
  head.add(skull);

  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 0.24), hairMat);
  hairTop.position.set(0, 0.22, -0.01);
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.16, 0.07), hairMat);
  hairBack.position.set(0, 0.14, -0.11);
  const bangL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.05), hairMat);
  bangL.position.set(-0.06, 0.2, 0.11);
  bangL.rotation.z = 0.18;
  const bangR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.05), hairMat);
  bangR.position.set(0.06, 0.2, 0.11);
  bangR.rotation.z = -0.18;
  head.add(hairTop, hairBack, bangL, bangR);

  // Arms
  const makeArm = (side) => {
    const sx = side === "l" ? -1 : 1;
    const arm = new THREE.Group();
    arm.name = `arm_${side}`;
    arm.position.set(sx * 0.26, 0.44, 0);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.25, 6), jacketMat);
    upper.position.y = -0.12;
    arm.add(upper);

    const forearm = new THREE.Group();
    forearm.name = `forearm_${side}`;
    forearm.position.set(0, -0.24, 0);
    arm.add(forearm);

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.22, 6), jacketMat);
    lower.position.y = -0.11;
    forearm.add(lower);

    const glove = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.085), bootMat);
    glove.position.y = -0.24;
    forearm.add(glove);

    if (side === "r") {
      const socket = new THREE.Group();
      socket.name = "weapon_socket";
      socket.position.set(0, -0.24, 0.05);
      forearm.add(socket);
    }
    torso.add(arm);
    return { arm, forearm };
  };

  makeArm("l");
  makeArm("r");

  // Legs
  const makeLeg = (side) => {
    const sx = side === "l" ? -1 : 1;
    const leg = new THREE.Group();
    leg.name = `leg_${side}`;
    leg.position.set(sx * 0.1, -0.04, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.072, 0.42, 6), pantsMat);
    thigh.position.y = -0.21;
    leg.add(thigh);

    const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.05), vestMat);
    kneePad.position.set(0, -0.4, 0.06);
    leg.add(kneePad);

    const shin = new THREE.Group();
    shin.name = `shin_${side}`;
    shin.position.set(0, -0.42, 0);
    leg.add(shin);

    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.058, 0.3, 6), pantsMat);
    calf.position.y = -0.15;
    shin.add(calf);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.14, 0.21), bootMat);
    boot.position.set(0, -0.35, 0.03);
    shin.add(boot);

    pelvis.add(leg);
  };

  makeLeg("l");
  makeLeg("r");

  // Animations
  const animations = [
    // Idle (2.4s)
    new THREE.AnimationClip("idle", 2.4, [
      posTrack("pelvis", [0, 1.2, 2.4], [[0, 0.88, 0], [0, 0.895, 0], [0, 0.88, 0]]),
      quatTrack("torso", [0, 1.2, 2.4], [[0.02, 0, 0], [-0.02, 0.03, 0], [0.02, 0, 0]]),
      quatTrack("head", [0, 1.2, 2.4], [[0, -0.05, 0], [0.03, 0.06, 0], [0, -0.05, 0]]),
      quatTrack("arm_l", [0, 1.2, 2.4], [[0.05, 0, 0.08], [0.09, 0, 0.1], [0.05, 0, 0.08]]),
      quatTrack("arm_r", [0, 1.2, 2.4], [[0.05, 0, -0.08], [0.09, 0, -0.1], [0.05, 0, -0.08]]),
    ]),

    // Walk (0.8s)
    new THREE.AnimationClip("walk", 0.8, [
      posTrack("pelvis", [0, 0.2, 0.4, 0.6, 0.8], [
        [0, 0.88, 0], [0, 0.91, 0], [0, 0.88, 0], [0, 0.91, 0], [0, 0.88, 0],
      ]),
      quatTrack("torso", [0, 0.2, 0.4, 0.6, 0.8], [
        [0.06, -0.07, 0], [0.04, 0, 0], [0.06, 0.07, 0], [0.04, 0, 0], [0.06, -0.07, 0],
      ]),
      quatTrack("leg_l", [0, 0.2, 0.4, 0.6, 0.8], [
        [-0.45, 0, 0], [0, 0, 0], [0.42, 0, 0], [0.1, 0, 0], [-0.45, 0, 0],
      ]),
      quatTrack("shin_l", [0, 0.2, 0.4, 0.6, 0.8], [
        [0.15, 0, 0], [0.05, 0, 0], [0.35, 0, 0], [0.55, 0, 0], [0.15, 0, 0],
      ]),
      quatTrack("leg_r", [0, 0.2, 0.4, 0.6, 0.8], [
        [0.42, 0, 0], [0.1, 0, 0], [-0.45, 0, 0], [0, 0, 0], [0.42, 0, 0],
      ]),
      quatTrack("shin_r", [0, 0.2, 0.4, 0.6, 0.8], [
        [0.35, 0, 0], [0.55, 0, 0], [0.15, 0, 0], [0.05, 0, 0], [0.35, 0, 0],
      ]),
      quatTrack("arm_l", [0, 0.4, 0.8], [[0.38, 0, 0.08], [-0.38, 0, 0.08], [0.38, 0, 0.08]]),
      quatTrack("arm_r", [0, 0.4, 0.8], [[-0.32, 0, -0.08], [0.32, 0, -0.08], [-0.32, 0, -0.08]]),
      quatTrack("forearm_l", [0, 0.8], [[-0.28, 0, 0], [-0.28, 0, 0]]),
      quatTrack("forearm_r", [0, 0.8], [[-0.25, 0, 0], [-0.25, 0, 0]]),
    ]),

    // Aim (1.0s)
    new THREE.AnimationClip("aim", 1.0, [
      posTrack("pelvis", [0, 0.5, 1.0], [[0, 0.87, 0], [0, 0.875, 0], [0, 0.87, 0]]),
      quatTrack("torso", [0, 0.5, 1.0], [[0.03, 0.16, 0], [0.04, 0.16, 0], [0.03, 0.16, 0]]),
      quatTrack("head", [0, 1.0], [[0, -0.14, 0], [0, -0.14, 0]]),
      quatTrack("arm_r", [0, 0.5, 1.0], [[-1.48, -0.12, -0.04], [-1.5, -0.12, -0.04], [-1.48, -0.12, -0.04]]),
      quatTrack("forearm_r", [0, 1.0], [[-0.08, 0, 0], [-0.08, 0, 0]]),
      quatTrack("arm_l", [0, 1.0], [[-1.15, 0.42, 0.12], [-1.15, 0.42, 0.12]]),
      quatTrack("forearm_l", [0, 1.0], [[-0.55, 0, 0], [-0.55, 0, 0]]),
      quatTrack("leg_l", [0, 1.0], [[-0.14, 0, 0.05], [-0.14, 0, 0.05]]),
      quatTrack("leg_r", [0, 1.0], [[0.16, 0, -0.05], [0.16, 0, -0.05]]),
    ]),

    // Stagger (0.45s)
    new THREE.AnimationClip("stagger", 0.45, [
      quatTrack("torso", [0, 0.14, 0.45], [[0, 0, 0], [-0.36, -0.12, 0], [0, 0, 0]]),
      quatTrack("head", [0, 0.14, 0.45], [[0, 0, 0], [-0.32, 0, 0.15], [0, 0, 0]]),
      quatTrack("arm_l", [0, 0.14, 0.45], [[0, 0, 0.1], [-0.5, 0, 0.45], [0, 0, 0.1]]),
      quatTrack("arm_r", [0, 0.14, 0.45], [[0, 0, -0.1], [-0.5, 0, -0.45], [0, 0, -0.1]]),
    ]),

    // Death (0.9s)
    new THREE.AnimationClip("death", 0.9, [
      posTrack("pelvis", [0, 0.35, 0.7, 0.9], [[0, 0.88, 0], [0, 0.56, -0.1], [0, 0.22, -0.25], [0, 0.14, -0.3]]),
      quatTrack("pelvis", [0, 0.35, 0.7, 0.9], [[0, 0, 0], [-0.45, 0, 0.1], [-1.2, 0, 0.2], [-1.48, 0, 0.22]]),
      quatTrack("torso", [0, 0.5, 0.9], [[0, 0, 0], [-0.2, 0.1, 0], [-0.1, 0.15, 0]]),
      quatTrack("arm_l", [0, 0.6, 0.9], [[0, 0, 0.1], [-0.6, 0, 0.7], [-0.2, 0, 0.85]]),
      quatTrack("arm_r", [0, 0.6, 0.9], [[0, 0, -0.1], [-0.4, 0, -0.6], [-0.1, 0, -0.75]]),
      quatTrack("leg_l", [0, 0.5, 0.9], [[0, 0, 0], [0.25, 0, 0.12], [0.1, 0, 0.15]]),
      quatTrack("leg_r", [0, 0.5, 0.9], [[0, 0, 0], [0.15, 0, -0.1], [0.05, 0, -0.12]]),
    ]),
  ];

  return { scene: root, animations };
}

// ---------------------------------------------------------------------------
// 2. Build Infected Walker (PS1 Zombie)
// ---------------------------------------------------------------------------
function buildInfectedWalker() {
  const root = new THREE.Group();
  root.name = "infected_walker_root";

  const skinMat = new THREE.MeshStandardMaterial({ color: 0x7a8a70, roughness: 0.9 });
  const faceMat = new THREE.MeshStandardMaterial({ map: makeZombieFaceTex(), roughness: 0.9 });
  const clothMat = new THREE.MeshStandardMaterial({ map: makeZombieClothTex(), roughness: 0.95 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2c2e28, roughness: 0.95 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1d1a, roughness: 0.95 });
  const bloodMat = new THREE.MeshStandardMaterial({ color: 0x5c1010, roughness: 0.7 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x181614, roughness: 0.9 });

  const pelvis = new THREE.Group();
  pelvis.name = "pelvis";
  pelvis.position.set(0, 0.86, 0);
  root.add(pelvis);

  const pelvisMesh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.15, 0.22), pantsMat);
  pelvis.add(pelvisMesh);

  const torso = new THREE.Group();
  torso.name = "torso";
  torso.position.set(0, 0.05, 0);
  pelvis.add(torso);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.48, 6), clothMat);
  chest.scale.set(1.05, 1, 0.7);
  chest.position.y = 0.25;
  torso.add(chest);

  // Torn wound / exposed rib patch on chest
  const wound = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.04), bloodMat);
  wound.position.set(0.06, 0.27, 0.13);
  torso.add(wound);

  // Hunched shoulder / spine hump
  const hump = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.14), clothMat);
  hump.position.set(0, 0.42, -0.09);
  torso.add(hump);

  // Head
  const head = new THREE.Group();
  head.name = "head";
  head.position.set(0, 0.54, 0.05);
  torso.add(head);

  const headMats = [skinMat, skinMat, hairMat, skinMat, faceMat, skinMat];
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.25, 0.23), headMats);
  skull.position.y = 0.12;
  head.add(skull);

  const hairPatch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.2), hairMat);
  hairPatch.position.set(0, 0.23, -0.03);
  head.add(hairPatch);

  // Arms
  const makeZombieArm = (side) => {
    const sx = side === "l" ? -1 : 1;
    const arm = new THREE.Group();
    arm.name = `arm_${side}`;
    arm.position.set(sx * 0.26, 0.43, 0.02);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.05, 0.25, 6), clothMat);
    upper.position.y = -0.12;
    arm.add(upper);

    const forearm = new THREE.Group();
    forearm.name = `forearm_${side}`;
    forearm.position.set(0, -0.24, 0);
    arm.add(forearm);

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, 0.24, 6), skinMat);
    lower.position.y = -0.12;
    forearm.add(lower);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.1, 0.08), skinMat);
    hand.position.y = -0.26;
    forearm.add(hand);

    torso.add(arm);
  };

  makeZombieArm("l");
  makeZombieArm("r");

  // Legs
  const makeZombieLeg = (side) => {
    const sx = side === "l" ? -1 : 1;
    const leg = new THREE.Group();
    leg.name = `leg_${side}`;
    leg.position.set(sx * 0.11, -0.04, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.068, 0.41, 6), pantsMat);
    thigh.position.y = -0.2;
    leg.add(thigh);

    const shin = new THREE.Group();
    shin.name = `shin_${side}`;
    shin.position.set(0, -0.4, 0);
    leg.add(shin);

    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.052, 0.3, 6), pantsMat);
    calf.position.y = -0.15;
    shin.add(calf);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.2), shoeMat);
    shoe.position.set(0, -0.34, 0.03);
    shin.add(shoe);

    pelvis.add(leg);
  };

  makeZombieLeg("l");
  makeZombieLeg("r");

  const animations = [
    // Idle (2.6s)
    new THREE.AnimationClip("idle", 2.6, [
      posTrack("pelvis", [0, 1.3, 2.6], [[0, 0.85, 0], [0, 0.87, 0], [0, 0.85, 0]]),
      quatTrack("torso", [0, 1.3, 2.6], [[0.18, -0.04, 0.04], [0.24, 0.05, -0.04], [0.18, -0.04, 0.04]]),
      quatTrack("head", [0, 0.8, 1.8, 2.6], [
        [0.1, 0, 0.18], [0.16, 0.12, 0.24], [0.06, -0.1, 0.12], [0.1, 0, 0.18],
      ]),
      quatTrack("arm_l", [0, 1.3, 2.6], [[-1.15, 0, 0.06], [-1.05, 0.04, 0.1], [-1.15, 0, 0.06]]),
      quatTrack("arm_r", [0, 1.3, 2.6], [[-0.95, 0, -0.08], [-1.08, -0.05, -0.04], [-0.95, 0, -0.08]]),
    ]),

    // Walk (1.1s asymmetric limp)
    new THREE.AnimationClip("walk", 1.1, [
      posTrack("pelvis", [0, 0.3, 0.55, 0.85, 1.1], [
        [0, 0.85, 0], [0, 0.81, 0], [0, 0.87, 0], [0, 0.83, 0], [0, 0.85, 0],
      ]),
      quatTrack("torso", [0, 0.3, 0.55, 0.85, 1.1], [
        [0.24, -0.1, 0.08], [0.28, 0, 0.12], [0.22, 0.1, -0.05], [0.26, 0, 0.04], [0.24, -0.1, 0.08],
      ]),
      quatTrack("head", [0, 0.55, 1.1], [[0.12, 0.08, 0.22], [0.18, -0.08, 0.14], [0.12, 0.08, 0.22]]),
      quatTrack("leg_l", [0, 0.3, 0.55, 0.85, 1.1], [
        [-0.42, 0, 0], [0.05, 0, 0], [0.35, 0, 0], [-0.1, 0, 0], [-0.42, 0, 0],
      ]),
      quatTrack("shin_l", [0, 0.55, 1.1], [[0.2, 0, 0], [0.45, 0, 0], [0.2, 0, 0]]),
      quatTrack("leg_r", [0, 0.3, 0.55, 0.85, 1.1], [
        [0.25, 0, 0], [0.12, 0, 0], [-0.28, 0, 0], [0.02, 0, 0], [0.25, 0, 0],
      ]),
      quatTrack("shin_r", [0, 0.55, 1.1], [[0.12, 0, 0], [0.2, 0, 0], [0.12, 0, 0]]),
      quatTrack("arm_l", [0, 0.55, 1.1], [[-1.28, 0, 0.08], [-1.08, 0, 0.12], [-1.28, 0, 0.08]]),
      quatTrack("arm_r", [0, 0.55, 1.1], [[-1.02, 0, -0.08], [-1.24, 0, -0.04], [-1.02, 0, -0.08]]),
    ]),

    // Aim / Attack lunge (0.7s)
    new THREE.AnimationClip("aim", 0.7, [
      quatTrack("torso", [0, 0.35, 0.7], [[0.32, 0, 0], [0.42, 0, 0], [0.32, 0, 0]]),
      quatTrack("arm_l", [0, 0.35, 0.7], [[-1.55, 0.1, 0.06], [-1.85, 0.15, 0.04], [-1.55, 0.1, 0.06]]),
      quatTrack("arm_r", [0, 0.35, 0.7], [[-1.55, -0.1, -0.06], [-1.85, -0.15, -0.04], [-1.55, -0.1, -0.06]]),
    ]),

    // Stagger (0.45s)
    new THREE.AnimationClip("stagger", 0.45, [
      quatTrack("torso", [0, 0.14, 0.45], [[0.2, 0, 0], [-0.32, 0.12, 0.1], [0.2, 0, 0]]),
      quatTrack("head", [0, 0.14, 0.45], [[0.1, 0, 0.18], [-0.35, 0, 0.25], [0.1, 0, 0.18]]),
      quatTrack("arm_l", [0, 0.14, 0.45], [[-1.15, 0, 0.08], [-1.55, 0, 0.4], [-1.15, 0, 0.08]]),
      quatTrack("arm_r", [0, 0.14, 0.45], [[-1.05, 0, -0.08], [-1.45, 0, -0.4], [-1.05, 0, -0.08]]),
    ]),

    // Death (0.95s)
    new THREE.AnimationClip("death", 0.95, [
      posTrack("pelvis", [0, 0.35, 0.75, 0.95], [[0, 0.86, 0], [0, 0.54, 0.12], [0, 0.2, 0.28], [0, 0.13, 0.34]]),
      quatTrack("pelvis", [0, 0.35, 0.75, 0.95], [[0, 0, 0], [0.55, 0, -0.12], [1.28, 0, -0.22], [1.5, 0, -0.24]]),
      quatTrack("arm_l", [0, 0.6, 0.95], [[-1.15, 0, 0.1], [-0.4, 0, 0.7], [-0.15, 0, 0.85]]),
      quatTrack("arm_r", [0, 0.6, 0.95], [[-1.05, 0, -0.1], [-0.3, 0, -0.65], [-0.1, 0, -0.8]]),
    ]),
  ];

  return { scene: root, animations };
}

// ---------------------------------------------------------------------------
// Export Helper
// ---------------------------------------------------------------------------
async function exportGlb(scene, animations, outPath) {
  const exporter = new GLTFExporter();
  const arrayBuffer = await new Promise((resolve, reject) => {
    exporter.parse(
      scene,
      (res) => resolve(res),
      (err) => reject(err),
      { binary: true, animations }
    );
  });
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, Buffer.from(arrayBuffer));
  const kb = (arrayBuffer.byteLength / 1024).toFixed(1);
  console.log(`Generated ${outPath} (${kb} KB, ${animations.length} clips)`);
}

async function main() {
  installNodeCanvasPolyfill();
  const outDir = path.resolve("public/models/minigames");
  const prot = buildProtagonist();
  await exportGlb(prot.scene, prot.animations, path.join(outDir, "protagonist.glb"));

  const walker = buildInfectedWalker();
  await exportGlb(walker.scene, walker.animations, path.join(outDir, "infected_walker.glb"));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
