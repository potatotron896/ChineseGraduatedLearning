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
    // Flip rows vertically so row 0 (top of 2D canvas) maps to v=1 (top of PlaneGeometry/SphereGeometry) when flipY=false in glTF
    const flipped = new Uint8Array(w * h * 4);
    const rowBytes = w * 4;
    for (let y = 0; y < h; y++) {
      const srcOff = y * rowBytes;
      const dstOff = (h - 1 - y) * rowBytes;
      flipped.set(buf.subarray(srcOff, srcOff + rowBytes), dstOff);
    }
    const tex = new THREE.DataTexture(flipped, w, h, THREE.RGBAFormat);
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

function sculptGeometry(geo, fn) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const [nx, ny, nz] = fn(x, y, z);
    pos.setXYZ(i, nx, ny, nz);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function makeProtagonistFaceTex() {
  const w = 128;
  const h = 128;
  const c = createPixelCanvas(w, h);
  // Base skin + hairline + neck shading
  c.fillRect(0, 0, w, h, 0xd4a886);
  // Hair back/top coverage on wrap-around sphere (u < 0.28 or u > 0.72, top v < 36)
  c.fillRect(0, 0, w, 34, 0x442818);
  c.fillRect(0, 34, 34, 94, 0x442818);
  c.fillRect(94, 34, 34, 94, 0x442818);
  // Subtle jaw & neck shadow
  c.fillRect(34, 92, 60, 36, 0xb68666);
  c.fillRect(38, 84, 52, 10, 0xc29272);
  // Cheekbone & temple shading
  c.fillRect(34, 54, 10, 26, 0xc09070);
  c.fillRect(84, 54, 10, 26, 0xc09070);
  // Eyebrows
  c.fillRect(45, 49, 14, 3, 0x361e12);
  c.fillRect(69, 49, 14, 3, 0x361e12);
  // Eye sockets shadow
  c.fillRect(46, 54, 12, 7, 0xb08062);
  c.fillRect(70, 54, 12, 7, 0xb08062);
  // Eyes (sclera + iris + pupil + eyelid)
  c.fillRect(47, 56, 10, 4, 0xeae6de);
  c.fillRect(71, 56, 10, 4, 0xeae6de);
  c.fillRect(50, 56, 4, 4, 0x2a4468);
  c.fillRect(74, 56, 4, 4, 0x2a4468);
  c.fillRect(51, 57, 2, 2, 0x10141c);
  c.fillRect(75, 57, 2, 2, 0x10141c);
  c.fillRect(47, 55, 10, 1, 0x4a2e20);
  c.fillRect(71, 55, 10, 1, 0x4a2e20);
  // Nose bridge & nostrils shadow
  c.fillRect(62, 56, 4, 14, 0xc69878);
  c.fillRect(60, 69, 8, 3, 0x9e6e52);
  // Lips / mouth
  c.fillRect(56, 78, 16, 2, 0x965e4c);
  c.fillRect(58, 80, 12, 2, 0xb27a66);
  c.noise(5, 42);
  return c.toTexture();
}

function makeTacticalJacketTex() {
  const w = 128;
  const h = 128;
  const c = createPixelCanvas(w, h);
  c.fillRect(0, 0, w, h, 0x243d64);
  // Vertical seam & center zipper
  c.fillRect(62, 0, 4, h, 0x16243c);
  c.fillRect(63, 0, 2, h, 0x4c5a70);
  // Subtle chest shading & folds
  c.fillRect(0, 0, w, 14, 0x1c3050);
  c.fillRect(0, 104, w, 24, 0x1a2c48);
  // Chest pockets
  c.fillRect(24, 56, 24, 22, 0x1c3254);
  c.fillRect(80, 56, 24, 22, 0x1c3254);
  c.fillRect(24, 56, 24, 3, 0x2e4c78);
  c.fillRect(80, 56, 24, 3, 0x2e4c78);
  // R.P.D. style shoulder/chest badge accent
  c.fillRect(84, 30, 14, 10, 0xc8a444);
  c.fillRect(86, 32, 10, 6, 0x22385c);
  c.noise(7, 101);
  return c.toTexture();
}

function makePantsTex() {
  const w = 64;
  const h = 64;
  const c = createPixelCanvas(w, h);
  c.fillRect(0, 0, w, h, 0x202632);
  c.fillRect(10, 20, 16, 18, 0x1a202a);
  c.fillRect(38, 20, 16, 18, 0x1a202a);
  c.fillRect(0, 52, w, 12, 0x161a22);
  c.noise(6, 202);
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
function eulerQuat(x, y, z, order = "YXZ") {
  return new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, order));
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
// 1. Build Protagonist (Sculpted PS1/PS2 Tactical Rookie)
// ---------------------------------------------------------------------------
function buildProtagonist() {
  const root = new THREE.Group();
  root.name = "protagonist_root";

  const jacketMat = new THREE.MeshStandardMaterial({
    map: makeTacticalJacketTex(),
    roughness: 0.85,
    metalness: 0.05,
  });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0x1a202c, roughness: 0.78, metalness: 0.12 });
  const pantsMat = new THREE.MeshStandardMaterial({ map: makePantsTex(), roughness: 0.9, metalness: 0.04 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd4a886, roughness: 0.85 });
  const faceMat = new THREE.MeshStandardMaterial({ map: makeProtagonistFaceTex(), roughness: 0.85 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x442818, roughness: 0.9 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x14151a, roughness: 0.72, metalness: 0.12 });
  const packMat = new THREE.MeshStandardMaterial({ color: 0x2b303a, roughness: 0.85 });
  const buckleMat = new THREE.MeshStandardMaterial({ color: 0x9aa4b0, roughness: 0.45, metalness: 0.5 });

  // Pelvis (sculpted hip/waist cylinder)
  const pelvis = new THREE.Group();
  pelvis.name = "pelvis";
  pelvis.position.set(0, 0.88, 0);
  root.add(pelvis);

  const pelvisGeo = sculptGeometry(new THREE.CylinderGeometry(0.165, 0.175, 0.18, 10, 2), (x, y, z) => [
    x * 1.06,
    y,
    z * 0.7,
  ]);
  const pelvisMesh = new THREE.Mesh(pelvisGeo, pantsMat);
  pelvisMesh.position.y = -0.02;
  pelvis.add(pelvisMesh);

  const beltGeo = sculptGeometry(new THREE.CylinderGeometry(0.175, 0.178, 0.055, 12, 1), (x, y, z) => [
    x * 1.08,
    y,
    z * 0.72,
  ]);
  const belt = new THREE.Mesh(beltGeo, bootMat);
  belt.position.y = 0.045;
  pelvis.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.048, 0.025), buckleMat);
  buckle.position.set(0, 0.045, 0.128);
  pelvis.add(buckle);

  // Drop-leg holster on right hip
  const holsterGeo = sculptGeometry(new THREE.CylinderGeometry(0.04, 0.028, 0.17, 6, 1), (x, y, z) => [
    x * 0.85,
    y,
    z * 1.35,
  ]);
  const holster = new THREE.Mesh(holsterGeo, bootMat);
  holster.position.set(0.195, -0.08, 0.02);
  holster.rotation.z = -0.08;
  pelvis.add(holster);

  // Torso
  const torso = new THREE.Group();
  torso.name = "torso";
  torso.position.set(0, 0.05, 0);
  pelvis.add(torso);

  // Sculpted anatomical torso (broad shoulders, chest fullness, tapered waist)
  const chestGeo = sculptGeometry(new THREE.CylinderGeometry(0.21, 0.16, 0.5, 12, 5), (x, y, z) => {
    const t = (y + 0.25) / 0.5; // 0 = waist, 1 = shoulders
    const shoulderSpread = t > 0.65 ? 1 + (t - 0.65) * 0.45 : 1;
    const chestBulge = z > 0 && t > 0.35 && t < 0.88 ? 1.18 : 1.0;
    const backTaper = z < 0 ? 0.92 : 1.0;
    return [x * 1.05 * shoulderSpread, y, z * 0.66 * chestBulge * backTaper];
  });
  chestGeo.rotateY(Math.PI); // Center front seam/badge at +Z
  const chest = new THREE.Mesh(chestGeo, jacketMat);
  chest.position.y = 0.25;
  torso.add(chest);

  // Sculpted tactical vest (follows torso contour)
  const vestGeo = sculptGeometry(new THREE.CylinderGeometry(0.215, 0.175, 0.34, 12, 3), (x, y, z) => {
    const t = (y + 0.17) / 0.34;
    const chestBulge = z > 0 && t > 0.25 ? 1.18 : 1.02;
    return [x * 1.02, y, z * 0.68 * chestBulge];
  });
  const vest = new THREE.Mesh(vestGeo, vestMat);
  vest.position.y = 0.27;
  torso.add(vest);

  // Rounded tactical shoulder pads
  for (const sx of [-1, 1]) {
    const padGeo = sculptGeometry(new THREE.SphereGeometry(0.085, 8, 6), (x, y, z) => [
      x * 0.95,
      y * 0.55,
      z * 1.25,
    ]);
    const pad = new THREE.Mesh(padGeo, vestMat);
    pad.position.set(sx * 0.215, 0.455, 0);
    pad.rotation.z = -sx * 0.25;
    torso.add(pad);
  }

  // Neck & jacket collar
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.068, 0.12, 8), skinMat);
  neck.position.y = 0.52;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.065, 10), jacketMat);
  collar.position.y = 0.495;
  torso.add(neck, collar);

  // Sculpted tactical backpack / pouch
  const packGeo = sculptGeometry(new THREE.SphereGeometry(0.145, 8, 6), (x, y, z) => [
    x * 0.95,
    y * 1.15,
    z * 0.52,
  ]);
  const backpack = new THREE.Mesh(packGeo, packMat);
  backpack.position.set(0, 0.28, -0.155);
  torso.add(backpack);

  // Head (sculpted sphere with jawline, chin, nose bridge, brow)
  const head = new THREE.Group();
  head.name = "head";
  head.position.set(0, 0.56, 0);
  torso.add(head);

  const cleanHeadGeo = new THREE.SphereGeometry(0.115, 14, 10);
  cleanHeadGeo.rotateY(-Math.PI / 2);
  sculptGeometry(cleanHeadGeo, (x, y, z) => {
    let sx = x * 0.85;
    const sy = y * 1.14;
    let sz = z * 0.96;
    if (y < -0.01 && z > 0) {
      const jawFactor = Math.max(0.6, 1 + (y + 0.01) * 2.8);
      sx *= jawFactor;
      sz += 0.014 * (-y / 0.115);
    }
    if (z > 0.075 && Math.abs(x) < 0.026 && y > -0.038 && y < 0.032) {
      sz += 0.024 * (1 - Math.abs(x) / 0.026);
    }
    return [sx, sy, sz];
  });
  const skull = new THREE.Mesh(cleanHeadGeo, faceMat);
  skull.position.y = 0.12;
  head.add(skull);

  // Sculpted Leon-style parted hair strands (curved tapered bangs, not bricks)
  const hairCapGeo = sculptGeometry(new THREE.SphereGeometry(0.12, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), (x, y, z) => [
    x * 0.88,
    y * 1.12,
    z * 0.98,
  ]);
  const hairCap = new THREE.Mesh(hairCapGeo, hairMat);
  hairCap.position.set(0, 0.13, -0.006);
  head.add(hairCap);

  const bangLGeo = sculptGeometry(new THREE.ConeGeometry(0.042, 0.12, 5), (x, y, z) => [
    x * 1.25,
    y,
    z * 0.45,
  ]);
  const bangL = new THREE.Mesh(bangLGeo, hairMat);
  bangL.position.set(-0.045, 0.195, 0.088);
  bangL.rotation.set(0.32, 0.25, 2.75);
  const bangR = new THREE.Mesh(bangLGeo, hairMat);
  bangR.position.set(0.045, 0.195, 0.088);
  bangR.rotation.set(0.32, -0.25, -2.75);
  head.add(bangL, bangR);

  // Arms (smooth 8-sided tapered sleeves + spherical shoulder/elbow joints + sculpted hand)
  const makeArm = (side) => {
    const sx = side === "l" ? -1 : 1;
    const arm = new THREE.Group();
    arm.name = `arm_${side}`;
    arm.position.set(sx * 0.245, 0.435, 0);

    const shoulderJoint = new THREE.Mesh(new THREE.SphereGeometry(0.064, 8, 6), jacketMat);
    arm.add(shoulderJoint);

    const upperGeo = sculptGeometry(new THREE.CylinderGeometry(0.062, 0.052, 0.25, 8, 2), (x, y, z) => [
      x,
      y,
      z * 0.95,
    ]);
    const upper = new THREE.Mesh(upperGeo, jacketMat);
    upper.position.y = -0.12;
    arm.add(upper);

    const forearm = new THREE.Group();
    forearm.name = `forearm_${side}`;
    forearm.position.set(0, -0.24, 0);
    arm.add(forearm);

    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), jacketMat);
    forearm.add(elbowJoint);

    const lowerGeo = sculptGeometry(new THREE.CylinderGeometry(0.052, 0.04, 0.22, 8, 2), (x, y, z) => [
      x,
      y,
      z * 0.92,
    ]);
    const lower = new THREE.Mesh(lowerGeo, jacketMat);
    lower.position.y = -0.11;
    forearm.add(lower);

    // Sculpted gloved hand (rounded palm + thumb)
    const palmGeo = sculptGeometry(new THREE.SphereGeometry(0.046, 8, 6), (x, y, z) => [
      x * 0.72,
      y * 1.15,
      z * 0.95,
    ]);
    const glove = new THREE.Mesh(palmGeo, bootMat);
    glove.position.set(0, -0.245, 0.01);
    forearm.add(glove);

    if (side === "r") {
      const socket = new THREE.Group();
      socket.name = "weapon_socket";
      socket.position.set(0, -0.24, 0.05);
      // Weapon meshes point along +Z in local space; rotate +90deg on X so barrel points along forearm (-Y) when idle and straight forward (+Z) when arm aims (-90deg X).
      socket.rotation.x = Math.PI / 2;
      forearm.add(socket);
    }
    torso.add(arm);
    return { arm, forearm };
  };

  makeArm("l");
  makeArm("r");

  // Legs (anatomical thigh + knee joint + calf bulge + real boot silhouette)
  const makeLeg = (side) => {
    const sx = side === "l" ? -1 : 1;
    const leg = new THREE.Group();
    leg.name = `leg_${side}`;
    leg.position.set(sx * 0.1, -0.04, 0);

    const hipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.082, 8, 6), pantsMat);
    leg.add(hipJoint);

    const thighGeo = sculptGeometry(new THREE.CylinderGeometry(0.085, 0.066, 0.42, 8, 3), (x, y, z) => [
      x * 0.95,
      y,
      z * 1.05,
    ]);
    const thigh = new THREE.Mesh(thighGeo, pantsMat);
    thigh.position.y = -0.21;
    leg.add(thigh);

    const kneePadGeo = sculptGeometry(new THREE.SphereGeometry(0.058, 8, 6), (x, y, z) => [
      x * 0.9,
      y * 0.85,
      z * 0.55,
    ]);
    const kneePad = new THREE.Mesh(kneePadGeo, vestMat);
    kneePad.position.set(0, -0.405, 0.045);
    leg.add(kneePad);

    const shin = new THREE.Group();
    shin.name = `shin_${side}`;
    shin.position.set(0, -0.42, 0);
    leg.add(shin);

    const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 6), pantsMat);
    shin.add(kneeJoint);

    // Calf with muscle bulge
    const calfGeo = sculptGeometry(new THREE.CylinderGeometry(0.065, 0.048, 0.28, 8, 3), (x, y, z) => {
      const calfBulge = y > -0.04 && y < 0.08 && z < 0 ? 1.25 : 1.0;
      return [x, y, z * calfBulge];
    });
    const calf = new THREE.Mesh(calfGeo, pantsMat);
    calf.position.y = -0.14;
    shin.add(calf);

    // Real boot silhouette: ankle shaft + sloped foot + rounded toe
    const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.05, 0.14, 8), bootMat);
    bootShaft.position.y = -0.32;
    const bootFootGeo = sculptGeometry(new THREE.SphereGeometry(0.072, 8, 6), (x, y, z) => [
      x * 0.82,
      y < 0 ? y * 0.35 : y * 0.72,
      z * 1.65,
    ]);
    const bootFoot = new THREE.Mesh(bootFootGeo, bootMat);
    bootFoot.position.set(0, -0.39, 0.048);
    shin.add(bootShaft, bootFoot);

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

    // Aim (1.0s - default / pistol)
    new THREE.AnimationClip("aim", 1.0, [
      posTrack("pelvis", [0, 0.5, 1.0], [[0, 0.87, 0], [0, 0.875, 0], [0, 0.87, 0]]),
      quatTrack("torso", [0, 0.5, 1.0], [[0.02, 0.12, 0], [0.03, 0.12, 0], [0.02, 0.12, 0]]),
      quatTrack("head", [0, 1.0], [[0, -0.1, 0], [0, -0.1, 0]]),
      quatTrack("arm_r", [0, 0.5, 1.0], [[-1.52, -0.18, 0], [-1.54, -0.18, 0], [-1.52, -0.18, 0]]),
      quatTrack("forearm_r", [0, 1.0], [[-0.05, 0, 0], [-0.05, 0, 0]]),
      quatTrack("arm_l", [0, 1.0], [[-1.25, 0.52, 0], [-1.25, 0.52, 0]]),
      quatTrack("forearm_l", [0, 1.0], [[-0.38, 0.18, 0], [-0.38, 0.18, 0]]),
      quatTrack("leg_l", [0, 1.0], [[-0.14, 0, 0.05], [-0.14, 0, 0.05]]),
      quatTrack("leg_r", [0, 1.0], [[0.16, 0, -0.05], [0.16, 0, -0.05]]),
    ]),

    // Aim Pistol (1.0s)
    new THREE.AnimationClip("aim_pistol", 1.0, [
      posTrack("pelvis", [0, 0.5, 1.0], [[0, 0.87, 0], [0, 0.875, 0], [0, 0.87, 0]]),
      quatTrack("torso", [0, 0.5, 1.0], [[0.02, 0.12, 0], [0.03, 0.12, 0], [0.02, 0.12, 0]]),
      quatTrack("head", [0, 1.0], [[0, -0.1, 0], [0, -0.1, 0]]),
      quatTrack("arm_r", [0, 0.5, 1.0], [[-1.52, -0.18, 0], [-1.54, -0.18, 0], [-1.52, -0.18, 0]]),
      quatTrack("forearm_r", [0, 1.0], [[-0.05, 0, 0], [-0.05, 0, 0]]),
      quatTrack("arm_l", [0, 1.0], [[-1.25, 0.52, 0], [-1.25, 0.52, 0]]),
      quatTrack("forearm_l", [0, 1.0], [[-0.38, 0.18, 0], [-0.38, 0.18, 0]]),
      quatTrack("leg_l", [0, 1.0], [[-0.14, 0, 0.05], [-0.14, 0, 0.05]]),
      quatTrack("leg_r", [0, 1.0], [[0.16, 0, -0.05], [0.16, 0, -0.05]]),
    ]),

    // Idle Shotgun (2.4s - two-handed low ready across waist)
    new THREE.AnimationClip("idle_shotgun", 2.4, [
      posTrack("pelvis", [0, 1.2, 2.4], [[0, 0.88, 0], [0, 0.892, 0], [0, 0.88, 0]]),
      quatTrack("torso", [0, 1.2, 2.4], [[0.02, 0.15, 0], [0.0, 0.17, 0], [0.02, 0.15, 0]]),
      quatTrack("head", [0, 1.2, 2.4], [[0, -0.12, 0], [0.03, -0.06, 0], [0, -0.12, 0]]),
      quatTrack("arm_r", [0, 1.2, 2.4], [[-0.35, -0.12, -0.12], [-0.38, -0.12, -0.12], [-0.35, -0.12, -0.12]]),
      quatTrack("forearm_r", [0, 1.2, 2.4], [[-0.82, 0.25, 0], [-0.78, 0.25, 0], [-0.82, 0.25, 0]]),
      quatTrack("arm_l", [0, 1.2, 2.4], [[-0.78, 0.62, 0.08], [-0.82, 0.62, 0.08], [-0.78, 0.62, 0.08]]),
      quatTrack("forearm_l", [0, 1.2, 2.4], [[-0.55, 0.1, 0], [-0.52, 0.1, 0], [-0.55, 0.1, 0]]),
    ]),

    // Walk Shotgun (0.8s - two-handed cradle while moving)
    new THREE.AnimationClip("walk_shotgun", 0.8, [
      posTrack("pelvis", [0, 0.2, 0.4, 0.6, 0.8], [
        [0, 0.88, 0], [0, 0.905, 0], [0, 0.88, 0], [0, 0.905, 0], [0, 0.88, 0],
      ]),
      quatTrack("torso", [0, 0.4, 0.8], [[0.06, 0.18, 0], [0.08, 0.22, 0], [0.06, 0.18, 0]]),
      quatTrack("head", [0, 0.8], [[0, -0.16, 0], [0, -0.16, 0]]),
      quatTrack("leg_l", [0, 0.2, 0.4, 0.6, 0.8], [
        [-0.42, 0, 0], [0, 0, 0], [0.4, 0, 0], [0.1, 0, 0], [-0.42, 0, 0],
      ]),
      quatTrack("shin_l", [0, 0.2, 0.4, 0.6, 0.8], [
        [0.15, 0, 0], [0.05, 0, 0], [0.35, 0, 0], [0.55, 0, 0], [0.15, 0, 0],
      ]),
      quatTrack("leg_r", [0, 0.2, 0.4, 0.6, 0.8], [
        [0.4, 0, 0], [0.1, 0, 0], [-0.42, 0, 0], [0, 0, 0], [0.4, 0, 0],
      ]),
      quatTrack("shin_r", [0, 0.2, 0.4, 0.6, 0.8], [
        [0.35, 0, 0], [0.55, 0, 0], [0.15, 0, 0], [0.05, 0, 0], [0.35, 0, 0],
      ]),
      quatTrack("arm_r", [0, 0.4, 0.8], [[-0.4, -0.12, -0.12], [-0.45, -0.12, -0.12], [-0.4, -0.12, -0.12]]),
      quatTrack("forearm_r", [0, 0.8], [[-0.8, 0.25, 0], [-0.8, 0.25, 0]]),
      quatTrack("arm_l", [0, 0.4, 0.8], [[-0.82, 0.62, 0.08], [-0.86, 0.62, 0.08], [-0.82, 0.62, 0.08]]),
      quatTrack("forearm_l", [0, 0.8], [[-0.55, 0.1, 0], [-0.55, 0.1, 0]]),
    ]),

    // Aim Shotgun (1.0s - shoulder-braced two-handed pump stance)
    new THREE.AnimationClip("aim_shotgun", 1.0, [
      posTrack("pelvis", [0, 0.5, 1.0], [[0, 0.86, 0], [0, 0.865, 0], [0, 0.86, 0]]),
      quatTrack("torso", [0, 0.5, 1.0], [[0.04, 0.28, 0], [0.05, 0.28, 0], [0.04, 0.28, 0]]),
      quatTrack("head", [0, 1.0], [[0.02, -0.24, 0], [0.02, -0.24, 0]]),
      quatTrack("arm_r", [0, 0.5, 1.0], [[-0.95, -0.28, -0.12], [-0.97, -0.28, -0.12], [-0.95, -0.28, -0.12]]),
      quatTrack("forearm_r", [0, 1.0], [[-0.62, 0.0, 0], [-0.62, 0.0, 0]]),
      quatTrack("arm_l", [0, 0.5, 1.0], [[-1.32, 0.58, 0.06], [-1.34, 0.58, 0.06], [-1.32, 0.58, 0.06]]),
      quatTrack("forearm_l", [0, 1.0], [[-0.25, 0.08, 0], [-0.25, 0.08, 0]]),
      quatTrack("leg_l", [0, 1.0], [[-0.2, 0, 0.06], [-0.2, 0, 0.06]]),
      quatTrack("leg_r", [0, 1.0], [[0.22, 0, -0.06], [0.22, 0, -0.06]]),
    ]),

    // Aim Knife (0.8s - close-quarters slash guard)
    new THREE.AnimationClip("aim_knife", 0.8, [
      posTrack("pelvis", [0, 0.4, 0.8], [[0, 0.86, 0], [0, 0.87, 0], [0, 0.86, 0]]),
      quatTrack("torso", [0, 0.4, 0.8], [[0.06, 0.2, 0], [0.08, 0.22, 0], [0.06, 0.2, 0]]),
      quatTrack("head", [0, 0.8], [[0, -0.18, 0], [0, -0.18, 0]]),
      quatTrack("arm_r", [0, 0.4, 0.8], [[-0.85, -0.1, -0.18], [-0.95, -0.1, -0.18], [-0.85, -0.1, -0.18]]),
      quatTrack("forearm_r", [0, 0.8], [[-0.72, 0.15, 0], [-0.72, 0.15, 0]]),
      quatTrack("arm_l", [0, 0.8], [[0.22, 0, 0.22], [0.22, 0, 0.22]]),
      quatTrack("forearm_l", [0, 0.8], [[-0.5, 0, 0], [-0.5, 0, 0]]),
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
// 3. Build PS1 Prop GLBs (office_chair, dead_tree, statue_bust)
// ---------------------------------------------------------------------------
function buildOfficeChair() {
  const root = new THREE.Group();
  root.name = "office_chair_root";
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x22262c, roughness: 0.5, metalness: 0.4 });
  const fabricMat = new THREE.MeshStandardMaterial({ color: 0x2b323c, roughness: 0.9 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x121418, roughness: 0.8 });

  // 5-star caster base
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.26), metalMat);
    arm.position.set(Math.sin(angle) * 0.13, 0.05, Math.cos(angle) * 0.13);
    arm.rotation.y = angle;
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.025, 6), wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.sin(angle) * 0.24, 0.025, Math.cos(angle) * 0.24);
    root.add(arm, wheel);
  }

  // Gas lift cylinder
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.38, 6), metalMat);
  stem.position.y = 0.25;
  root.add(stem);

  // Padded seat
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.07, 0.42), fabricMat);
  seat.position.y = 0.46;
  root.add(seat);

  // Armrests
  for (const sx of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.18, 0.04), metalMat);
    post.position.set(sx * 0.22, 0.56, 0.0);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.24), wheelMat);
    pad.position.set(sx * 0.22, 0.65, 0.02);
    root.add(post, pad);
  }

  // Backrest spine + cushion
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.03), metalMat);
  spine.position.set(0, 0.62, -0.21);
  spine.rotation.x = -0.14;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.06), fabricMat);
  back.position.set(0, 0.74, -0.2);
  back.rotation.x = -0.14;
  root.add(spine, back);

  return { scene: root, animations: [] };
}

function buildDeadTree() {
  const root = new THREE.Group();
  root.name = "dead_tree_root";
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x26201c, roughness: 0.95 });
  const twigMat = new THREE.MeshStandardMaterial({ color: 0x1e241c, roughness: 0.9 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 2.2, 6), barkMat);
  trunk.position.y = 1.1;
  trunk.rotation.z = 0.04;
  root.add(trunk);

  const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.5, 6), barkMat);
  upper.position.set(0.12, 2.75, 0.05);
  upper.rotation.z = -0.16;
  root.add(upper);

  const branches = [
    { pos: [-0.35, 2.2, 0.1], rot: [0.2, 0, 0.75], len: 1.1 },
    { pos: [0.42, 2.55, -0.15], rot: [-0.25, 0.3, -0.8], len: 1.05 },
    { pos: [0.05, 3.1, 0.32], rot: [0.7, 0, 0.1], len: 0.9 },
    { pos: [-0.25, 3.0, -0.28], rot: [-0.6, 0, 0.45], len: 0.85 },
  ];
  for (const b of branches) {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.065, b.len, 5), barkMat);
    br.position.set(b.pos[0], b.pos[1], b.pos[2]);
    br.rotation.set(b.rot[0], b.rot[1], b.rot[2]);
    root.add(br);

    const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), twigMat);
    foliage.scale.set(1.2, 0.7, 1.2);
    foliage.position.set(b.pos[0] * 1.45, b.pos[1] + 0.25, b.pos[2] * 1.45);
    root.add(foliage);
  }

  return { scene: root, animations: [] };
}

function decodePngToDataTexture(pngPath) {
  const buf = fs.readFileSync(pngPath);
  let offset = 8;
  let width = 0;
  let height = 0;
  let colorType = 2;
  const idatChunks = [];
  while (offset < buf.length) {
    const len = buf.readUInt32BE(offset);
    const type = buf.toString("ascii", offset + 4, offset + 8);
    const data = buf.subarray(offset + 8, offset + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      colorType = data[9];
    } else if (type === "IDAT") {
      idatChunks.push(data);
    } else if (type === "IEND") {
      break;
    }
    offset += 12 + len;
  }
  const bpp = colorType === 6 ? 4 : 3;
  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const stride = width * bpp;
  const rgba = new Uint8Array(width * height * 4);
  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  const recon = new Uint8Array(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const rowIn = y * (stride + 1) + 1;
    const rowOut = y * stride;
    for (let x = 0; x < stride; x++) {
      const val = raw[rowIn + x];
      const a = x >= bpp ? recon[rowOut + x - bpp] : 0;
      const b = y > 0 ? recon[rowOut - stride + x] : 0;
      const c = y > 0 && x >= bpp ? recon[rowOut - stride + x - bpp] : 0;
      let out = val;
      if (filter === 1) out = (val + a) & 0xff;
      else if (filter === 2) out = (val + b) & 0xff;
      else if (filter === 3) out = (val + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) out = (val + paeth(a, b, c)) & 0xff;
      recon[rowOut + x] = out;
    }
    for (let px = 0; px < width; px++) {
      const sIdx = rowOut + px * bpp;
      // Flip Y so top of PNG (y=0) maps to v=1 (top of PlaneGeometry) in glTF
      const dIdx = ((height - 1 - y) * width + px) * 4;
      rgba[dIdx] = recon[sIdx];
      rgba[dIdx + 1] = recon[sIdx + 1];
      rgba[dIdx + 2] = recon[sIdx + 2];
      rgba[dIdx + 3] = bpp === 4 ? recon[sIdx + 3] : 255;
    }
  }
  const tex = new THREE.DataTexture(rgba, width, height, THREE.RGBAFormat);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  tex.needsUpdate = true;
  return tex;
}

function buildVendingMachine() {
  const root = new THREE.Group();
  root.name = "vending_machine_root";

  const frontTexPath = path.resolve("public/models/minigames/textures/vending_front_ps1.png");
  const frontTex = decodePngToDataTexture(frontTexPath);

  // Side/back weathered burgundy metal with subtle baked AO at bottom
  const sideC = createPixelCanvas(64, 64);
  sideC.fillRect(0, 0, 64, 64, 0x522020);
  sideC.fillRect(0, 0, 64, 6, 0x3c1818);
  sideC.fillRect(0, 52, 64, 12, 0x2c1212);
  sideC.fillRect(6, 44, 52, 4, 0x381616);
  sideC.noise(10, 555);
  const sideTex = sideC.toTexture();

  const bodyMat = new THREE.MeshStandardMaterial({
    map: sideTex,
    roughness: 0.92,
    metalness: 0.05,
  });
  const frontMat = new THREE.MeshStandardMaterial({
    map: frontTex,
    roughness: 0.9,
    metalness: 0.04,
  });
  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x1e1c1e,
    roughness: 0.88,
    metalness: 0.12,
  });

  // 4 leveling feet (y = 0..0.04)
  for (const sx of [-0.46, 0.46]) {
    for (const sz of [-0.32, 0.32]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.04, 6), darkMetal);
      foot.position.set(sx, 0.02, sz);
      root.add(foot);
    }
  }

  // Main cabinet body (1.10 x 1.96 x 0.80)
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.96, 0.8), bodyMat);
  cabinet.position.y = 1.02;
  root.add(cabinet);

  // Outer door bezel trim (gives real 3D silhouette from side angles)
  const trimTop = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.05, 0.04), darkMetal);
  trimTop.position.set(0, 1.985, 0.405);
  const trimBot = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.05, 0.04), darkMetal);
  trimBot.position.set(0, 0.055, 0.405);
  root.add(trimTop, trimBot);

  // Photo-textured front panel (mapped directly onto 128x128 RGB555 Bayer PNG)
  const frontPanel = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 1.92), frontMat);
  frontPanel.position.set(0, 1.02, 0.404);
  root.add(frontPanel);

  // Subtle 3D recess frame around pickup chute at bottom-center
  const chuteLip = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.035, 0.04), darkMetal);
  chuteLip.position.set(-0.04, 0.32, 0.415);
  root.add(chuteLip);

  return { scene: root, animations: [] };
}

function buildStatueBust() {
  const root = new THREE.Group();
  root.name = "statue_bust_root";
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x7c807c, roughness: 0.9 });
  const darkStone = new THREE.MeshStandardMaterial({ color: 0x545854, roughness: 0.95 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.22, 0.68), darkStone);
  plinth.position.y = 0.11;
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.95, 8), stoneMat);
  col.position.y = 0.695;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.56), darkStone);
  cap.position.y = 1.23;
  const bustTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.38, 6), stoneMat);
  bustTorso.scale.set(1.1, 1, 0.7);
  bustTorso.position.y = 1.48;
  const bustHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), stoneMat);
  bustHead.position.y = 1.78;
  root.add(plinth, col, cap, bustTorso, bustHead);

  return { scene: root, animations: [] };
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

  const chair = buildOfficeChair();
  await exportGlb(chair.scene, chair.animations, path.join(outDir, "props/office_chair.glb"));

  const tree = buildDeadTree();
  await exportGlb(tree.scene, tree.animations, path.join(outDir, "props/dead_tree.glb"));

  const statue = buildStatueBust();
  await exportGlb(statue.scene, statue.animations, path.join(outDir, "props/statue_bust.glb"));

  const vending = buildVendingMachine();
  await exportGlb(vending.scene, vending.animations, path.join(outDir, "props/vending_machine.glb"));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
