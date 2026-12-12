import * as THREE from "three";
import type { RoomTheme } from "@/types/minigame";

const textureCache = new Map<string, THREE.CanvasTexture>();

function q5(v: number): number {
  return Math.max(0, Math.min(255, Math.floor(v / 16) * 16));
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvasTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  linearForDenseText = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = linearForDenseText ? THREE.LinearFilter : THREE.NearestFilter;
  tex.minFilter = linearForDenseText ? THREE.LinearFilter : THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * 64x64 procedural surface textures (no text) with 5-bit PS1 color quantization.
 */
export function getSurfaceTexture(
  kind: "wall" | "floor" | "ceiling" | "wood" | "metal" | "fabric" | "asphalt",
  theme: RoomTheme = "police_station",
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const key = `surf:${kind}:${theme}:${repeatX}:${repeatY}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const rand = seededRandom(key.split("").reduce((acc, c) => acc + c.charCodeAt(0) * 31, 7));

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const n = Math.floor((rand() - 0.5) * 26);
      let r = 80;
      let g = 84;
      let b = 82;

      if (kind === "wall") {
        const damp = y > 54 ? -18 : 0;
        const molding = y >= 41 && y <= 43;
        const lowerPanel = y > 43;
        const panelSeam = lowerPanel && x % 16 === 0;
        if (theme === "police_station") {
          if (molding) {
            r = 52 + n;
            g = 42 + n;
            b = 34 + n;
          } else if (lowerPanel) {
            r = (panelSeam ? 42 : 66) + n + damp;
            g = (panelSeam ? 34 : 52) + n + damp;
            b = (panelSeam ? 28 : 42) + n + damp;
          } else {
            r = 90 + n;
            g = 96 + n;
            b = 98 + n;
          }
        } else if (theme === "hospital") {
          const grout = x % 16 === 0 || y % 16 === 0;
          r = (grout ? 44 : 118) + n + damp;
          g = (grout ? 52 : 128) + n + damp;
          b = (grout ? 48 : 116) + n + damp;
        } else if (theme === "bookstore") {
          if (molding) {
            r = 68 + n;
            g = 48 + n;
            b = 30 + n;
          } else if (lowerPanel) {
            r = (panelSeam ? 54 : 84) + n + damp;
            g = (panelSeam ? 38 : 60) + n + damp;
            b = (panelSeam ? 24 : 40) + n + damp;
          } else {
            r = 108 + n;
            g = 88 + n;
            b = 68 + n;
          }
        } else {
          // old_apartment: faded vertical striped wallpaper + warm dark wood baseboard
          const stripe = Math.floor(x / 8) % 2 === 0 ? 10 : -4;
          if (molding) {
            r = 64 + n;
            g = 46 + n;
            b = 32 + n;
          } else if (lowerPanel) {
            r = (panelSeam ? 48 : 74) + n + damp;
            g = (panelSeam ? 36 : 56) + n + damp;
            b = (panelSeam ? 24 : 38) + n + damp;
          } else {
            r = 104 + stripe + n;
            g = 94 + stripe + n;
            b = 72 + stripe + n;
          }
        }
      } else if (kind === "asphalt") {
        const speckle = rand() > 0.88 ? 22 : rand() < 0.1 ? -14 : 0;
        const wet = Math.sin(x * 0.14) * Math.cos(y * 0.16) > 0.55 ? -10 : 0;
        const stripe = x >= 29 && x <= 34 && y % 32 < 18;
        if (stripe) {
          r = 158 + n;
          g = 128 + n;
          b = 46 + n;
        } else {
          r = 42 + n + speckle + wet;
          g = 45 + n + speckle + wet;
          b = 52 + n + speckle + wet;
        }
      } else if (kind === "floor") {
        const tile = (Math.floor(x / 16) + Math.floor(y / 16)) % 2 === 0;
        const grout = x % 16 === 0 || y % 16 === 0;
        if (theme === "old_apartment") {
          // Warm worn parquet floorboards
          const plank = Math.floor(x / 16);
          const seam = x % 16 === 0 || (y + plank * 19) % 32 === 0;
          const grain = Math.floor(Math.sin(y * 0.35 + x * 0.9) * 7);
          r = (seam ? 36 : 86 + grain + plank * 3) + n;
          g = (seam ? 24 : 58 + grain) + n;
          b = (seam ? 16 : 36 + Math.floor(grain / 2)) + n;
        } else if (theme === "bookstore") {
          // Rich dark timber planks
          const plank = Math.floor(y / 16);
          const seam = y % 16 === 0 || (x + plank * 21) % 32 === 0;
          r = (seam ? 28 : 74 + plank * 2) + n;
          g = (seam ? 18 : 46) + n;
          b = (seam ? 12 : 28) + n;
        } else if (grout) {
          r = 28;
          g = 30;
          b = 32;
        } else if (theme === "police_station") {
          const base = tile ? 74 : 52;
          r = base + n;
          g = base + 5 + n;
          b = base + 12 + n;
        } else if (theme === "hospital") {
          const base = tile ? 92 : 80;
          r = base - 4 + n;
          g = base + 8 + n;
          b = base + 2 + n;
        } else {
          const base = tile ? 74 : 62;
          r = base + n;
          g = base - 4 + n;
          b = base - 8 + n;
        }
      } else if (kind === "ceiling") {
        const seam = x % 32 === 0 || y % 32 === 0;
        const base = seam ? 32 : 52;
        r = base + n;
        g = base + n;
        b = base + 4 + n;
      } else if (kind === "wood") {
        const plank = Math.floor(x / 16);
        const seam = x % 16 === 0 || (y + plank * 23) % 48 === 0;
        const grain = Math.floor(Math.sin(y * 0.4 + x * 1.1) * 8);
        if (seam) {
          r = 30;
          g = 18;
          b = 12;
        } else {
          r = 92 + grain + n + plank * 3;
          g = 58 + grain + n;
          b = 34 + Math.floor(grain / 2) + n;
        }
      } else if (kind === "metal") {
        const rust = rand() > 0.85 ? 24 : 0;
        const rivet = (x === 4 || x === 59) && y % 16 === 8;
        const base = rivet ? 120 : 66;
        r = base + n + rust;
        g = base + n;
        b = base + 6 + n - Math.floor(rust / 2);
      } else {
        r = 62 + n;
        g = 68 + n;
        b = 84 + n;
      }

      img.data[idx] = q5(r);
      img.data[idx + 1] = q5(g);
      img.data[idx + 2] = q5(b);
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = makeCanvasTexture(canvas, repeatX, repeatY, false);
  textureCache.set(key, tex);

  // Upgrade asynchronously with real CC0 photo-texture if present in /models/minigames/textures/cc0/
  const cc0Map: Partial<Record<string, string>> = {
    "wall:police_station": "dirty_plaster.png",
    "wall:hospital": "floor_tiles.png",
    "wall:bookstore": "brick_wall.png",
    "wall:old_apartment": "cardboard.png",
    "floor:police_station": "floor_tiles.png",
    "floor:hospital": "floor_tiles.png",
    "floor:bookstore": "dark_wood.png",
    "floor:old_apartment": "dark_wood.png",
    "ceiling:police_station": "concrete_wall.png",
    "ceiling:hospital": "concrete_wall.png",
    "ceiling:bookstore": "dark_wood.png",
    "ceiling:old_apartment": "concrete_wall.png",
    wood: "dark_wood.png",
    metal: "rusty_metal.png",
  };
  const cc0File = cc0Map[`${kind}:${theme}`] ?? cc0Map[kind];
  if (cc0File && typeof Image !== "undefined") {
    const photo = new Image();
    photo.onload = () => {
      canvas.width = photo.width || 128;
      canvas.height = photo.height || 128;
      const c2 = canvas.getContext("2d");
      if (!c2) return;
      c2.drawImage(photo, 0, 0, canvas.width, canvas.height);
      tex.needsUpdate = true;
    };
    photo.src = `/models/minigames/textures/cc0/${cc0File}`;
  }

  return tex;
}

/**
 * 64x64 ornate PS1 floor rug / emblem texture.
 */
export function getCenterRugTexture(theme: RoomTheme): THREE.CanvasTexture {
  const key = `rug:${theme}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;

  const baseColor =
    theme === "police_station" ? "#263650" : theme === "bookstore" ? "#5a2222" : "#38342e";
  const borderColor =
    theme === "police_station" ? "#b89644" : theme === "bookstore" ? "#c8a050" : "#787060";

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 64, 64);

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(3, 3, 58, 58);
  ctx.lineWidth = 1;
  ctx.strokeRect(8, 8, 48, 48);

  ctx.fillStyle = borderColor;
  ctx.beginPath();
  ctx.moveTo(32, 16);
  ctx.lineTo(48, 32);
  ctx.lineTo(32, 48);
  ctx.lineTo(16, 32);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = baseColor;
  ctx.beginPath();
  ctx.arc(32, 32, 8, 0, Math.PI * 2);
  ctx.fill();

  const tex = makeCanvasTexture(canvas, 1, 1);
  textureCache.set(key, tex);
  return tex;
}

/**
 * 128x128 procedural door texture with frame, window pane, and handle.
 */
export function getDoorTexture(locked: boolean, isExit = false): THREE.CanvasTexture {
  const key = `door:${locked}:${isExit}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rand = seededRandom(locked ? 101 : 202);

  // Base metal/wood panel
  ctx.fillStyle = isExit ? "#2d4034" : "#3f3834";
  ctx.fillRect(0, 0, size, size);

  // Grime pixels
  for (let i = 0; i < 600; i++) {
    const px = Math.floor(rand() * size);
    const py = Math.floor(rand() * size);
    ctx.fillStyle = rand() > 0.5 ? "rgba(0,0,0,0.22)" : "rgba(255,255,255,0.06)";
    ctx.fillRect(px, py, 2, 2);
  }

  // Outer frame
  ctx.strokeStyle = "#1e1b18";
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, size - 8, size - 8);

  // Upper window / panel inset
  ctx.fillStyle = "#141c24";
  ctx.fillRect(26, 18, 76, 36);
  ctx.strokeStyle = "#5c534a";
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 18, 76, 36);

  // Lower inset
  ctx.strokeStyle = "#2b2520";
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 68, 80, 44);

  // Handle + status LED
  ctx.fillStyle = "#c8b070";
  ctx.fillRect(98, 66, 12, 6);
  ctx.fillStyle = locked ? "#e03838" : "#40d070";
  ctx.fillRect(102, 56, 6, 6);

  const tex = makeCanvasTexture(canvas, 1, 1, false);
  textureCache.set(key, tex);
  return tex;
}

/**
 * 256x128 high-legibility sign texture for native-language characters (Hanzi/etc.)
 * Ensures >= 7:1 contrast and crisp strokes while keeping PS1 border/grime.
 */
export function getSignTexture(
  text: string,
  style: "exit" | "warning" | "room" | "note" = "room"
): THREE.CanvasTexture {
  const key = `sign:${style}:${text}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const w = 256;
  const h = 128;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  const palette = {
    exit: { bg: "#103020", border: "#b8e0c0", fg: "#e8fff0" },
    warning: { bg: "#5c1212", border: "#f0c050", fg: "#fff8e8" },
    room: { bg: "#182028", border: "#98a8b8", fg: "#f0f4f8" },
    note: { bg: "#dcd6c4", border: "#5a5244", fg: "#181614" },
  }[style];

  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle PS1 grime ONLY along outer border
  const rand = seededRandom(text.length * 73 + style.charCodeAt(0));
  for (let i = 0; i < 160; i++) {
    const px = Math.floor(rand() * w);
    const py = rand() > 0.5 ? Math.floor(rand() * 14) : h - 1 - Math.floor(rand() * 14);
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.fillRect(px, py, 4, 4);
  }

  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  // Crisp high-contrast characters (>= 32px tall)
  const charCount = Array.from(text).length;
  const fontSize = charCount <= 2 ? 62 : charCount <= 4 ? 46 : charCount <= 6 ? 34 : 28;
  ctx.fillStyle = palette.fg;
  ctx.font = `700 ${fontSize}px "LXGW WenKai", "KaiTi", "STKaiti", "Noto Serif SC", serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, w / 2, h / 2 + 2);

  const tex = makeCanvasTexture(canvas, 1, 1, charCount >= 4);
  textureCache.set(key, tex);
  return tex;
}

export function disposeTextureCache(): void {
  textureCache.forEach((tex) => tex.dispose());
  textureCache.clear();
}

