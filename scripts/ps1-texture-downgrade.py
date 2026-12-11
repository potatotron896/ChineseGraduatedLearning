"""
PS1 Texture Downgrade Tool (RGB555 + 4x4 Ordered Bayer Dithering + Pre-Sharpen).
Converts orthographic front-view photos/renders into authentic PS1 textures.

Usage:
  python scripts/ps1-texture-downgrade.py <input_path> <output_path> [--size 128] [--dither 10]
"""

import argparse
from pathlib import Path
from PIL import Image, ImageFilter

BAYER_4X4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
]


def downgrade_ps1(input_path: Path, output_path: Path, size: int = 128, dither_strength: float = 10.0) -> None:
    img = Image.open(input_path).convert("RGB")
    # Mild sharpen before downscaling so fine mechanical/label details survive
    img = img.filter(ImageFilter.UnsharpMask(radius=1.2, percent=120, threshold=2))
    img = img.resize((size, size), Image.Resampling.LANCZOS)

    px = img.load()
    for y in range(size):
        for x in range(size):
            r, g, b = px[x, y]
            # Normalized Bayer threshold in [-0.5, +0.5]
            threshold = (BAYER_4X4[y & 3][x & 3] / 16.0) - 0.5
            delta = threshold * dither_strength

            # 15-bit RGB555 quantization (32 levels per channel, step = 8)
            rq = max(0, min(248, int(round((r + delta) / 8.0)) * 8))
            gq = max(0, min(248, int(round((g + delta) / 8.0)) * 8))
            bq = max(0, min(248, int(round((b + delta) / 8.0)) * 8))
            px[x, y] = (rq, gq, bq)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(output_path, format="PNG")
    print(f"PS1 texture saved: {output_path} ({size}x{size}, RGB555 + Bayer)")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--size", type=int, default=128)
    parser.add_argument("--dither", type=float, default=10.0)
    args = parser.parse_args()
    downgrade_ps1(args.input, args.output, args.size, args.dither)


if __name__ == "__main__":
    main()

