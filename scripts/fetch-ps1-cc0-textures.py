"""
Fetches real CC0 photo textures from Poly Haven's public API and downgrades them
to 128x128 RGB555 + Bayer-dithered PS1 textures in public/models/minigames/textures/cc0/.

Usage:
  python scripts/fetch-ps1-cc0-textures.py
"""

import json
import urllib.request
from pathlib import Path
from io import BytesIO
from PIL import Image, ImageFilter

BAYER_4X4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
]

HEADERS = {"User-Agent": "WenDu-PS1-TextureFetcher/1.0"}

# Target semantic slots -> search substrings in Poly Haven texture IDs
SLOTS = {
    "concrete_wall": ["concrete_wall", "concrete_floor", "concrete"],
    "dirty_plaster": ["plaster", "stucco", "painted_plaster"],
    "dark_wood": ["wood_table", "dark_wood", "wood_planks", "wood"],
    "rusty_metal": ["rusty_metal", "rusted_iron", "corrugated_iron", "metal"],
    "floor_tiles": ["floor_tiles", "marble_tiles", "tile_floor", "tiles"],
    "brick_wall": ["brick_wall", "red_brick", "bricks"],
    "cardboard": ["cardboard", "paper", "fabric"],
}


def fetch_json(url: str) -> dict:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read().decode("utf-8"))


def downgrade_pil(img: Image.Image, size: int = 128, dither_strength: float = 10.0) -> Image.Image:
    img = img.convert("RGB")
    img = img.filter(ImageFilter.UnsharpMask(radius=1.2, percent=120, threshold=2))
    img = img.resize((size, size), Image.Resampling.LANCZOS)
    px = img.load()
    for y in range(size):
        for x in range(size):
            r, g, b = px[x, y]
            threshold = (BAYER_4X4[y & 3][x & 3] / 16.0) - 0.5
            delta = threshold * dither_strength
            rq = max(0, min(248, int(round((r + delta) / 8.0)) * 8))
            gq = max(0, min(248, int(round((g + delta) / 8.0)) * 8))
            bq = max(0, min(248, int(round((b + delta) / 8.0)) * 8))
            px[x, y] = (rq, gq, bq)
    return img


def main() -> None:
    out_dir = Path("public/models/minigames/textures/cc0")
    out_dir.mkdir(parents=True, exist_ok=True)

    print("Fetching Poly Haven CC0 texture catalog...")
    catalog = fetch_json("https://api.polyhaven.com/assets?t=textures")
    asset_ids = sorted(catalog.keys())

    for slot_name, keywords in SLOTS.items():
        match_id = None
        for kw in keywords:
            for aid in asset_ids:
                if kw in aid:
                    match_id = aid
                    break
            if match_id:
                break

        if not match_id:
            print(f"[SKIP] No match for {slot_name}")
            continue

        files = fetch_json(f"https://api.polyhaven.com/files/{match_id}")
        diff_1k = files.get("Diffuse", {}).get("1k", {})
        img_info = diff_1k.get("jpg") or diff_1k.get("png")
        if not img_info or "url" not in img_info:
            print(f"[SKIP] No 1k Diffuse for {match_id}")
            continue

        url = img_info["url"]
        print(f"Downloading {slot_name} <- {match_id} ...")
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=20) as resp:
            raw_bytes = resp.read()

        img = Image.open(BytesIO(raw_bytes))
        ps1_img = downgrade_pil(img, size=128, dither_strength=10.0)
        out_path = out_dir / f"{slot_name}.png"
        ps1_img.save(out_path, format="PNG")
        print(f"  Saved {out_path} (128x128 RGB555 + Bayer)")


if __name__ == "__main__":
    main()

