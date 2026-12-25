"""Turn the image-workbench 4x2 character sheets into compact transparent atlases.

The workbench's transparency preview is baked into these PNGs as a light checker.
We remove only neutral, edge-connected checker pixels, then fit each pose around
the largest opaque character component so all eight frames share a stable scale
and foot anchor. This runs only during asset preparation; the game remains pure
front-end and loads the finished WebP atlases directly.
"""

from pathlib import Path
import argparse
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
FRAME = 320
SHEETS = {
    "boy-adventure": ("image-1 (3).png", 220),
    "girl-adventure": ("image-1 (4).png", 220),
    "tubao-magical": ("image-1 (5).png", 214),
    "tubao-bunny": ("image-1 (6).png", 194),
    "boy-hero": ("image-1 (7).png", 220),
    "girl-hero": ("image-1 (8).png", 220),
}


def remove_checkerboard(source: Path) -> Image.Image:
    image = Image.open(source).convert("RGB")
    rgb = np.asarray(image, dtype=np.uint8)
    low, high = rgb.min(axis=2), rgb.max(axis=2)

    # The workbench preview uses two near-white neutral shades. A connected
    # component test protects similarly bright pixels inside cream clothes.
    neutral = (low >= 238) & ((high.astype(np.int16) - low.astype(np.int16)) <= 14)
    # Keep colored/detailed pixels as the silhouette core and restore nearby
    # neutral whites (eyes, sweater highlights and spell cores). Farther neutral
    # pixels are the baked checkerboard, including tiles enclosed between limbs.
    core = (~neutral) | (low < 236)
    distance = ndimage.distance_transform_edt(~core)
    foreground = core | (neutral & (distance <= 3))
    alpha = Image.fromarray(np.where(foreground, 255, 0).astype(np.uint8), "L")
    alpha = alpha.filter(ImageFilter.GaussianBlur(0.24))
    image.putalpha(alpha)
    return image


def component_bounds(alpha: np.ndarray) -> tuple[int, int, int, int]:
    labels, count = ndimage.label(alpha > 24, structure=np.ones((3, 3), dtype=np.uint8))
    if not count:
        raise ValueError("A contact-sheet cell has no visible character pixels")
    sizes = np.bincount(labels.ravel())
    sizes[0] = 0
    main = int(sizes.argmax())
    ys, xs = np.where(labels == main)
    if len(xs) < 1000:
        raise ValueError("Largest visible component is too small to be a character")
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def make_atlas(source: Path, output: Path, body_height: int) -> None:
    rgba = remove_checkerboard(source)
    width, height = rgba.size
    if width % 4 or height % 2:
        raise ValueError(f"Expected a 4x2 sheet, got {width}x{height}: {source.name}")
    cell_w, cell_h = width // 4, height // 2
    cells = []
    heights = []
    for index in range(8):
        col, row = index % 4, index // 4
        cell = rgba.crop((col * cell_w, row * cell_h, (col + 1) * cell_w, (row + 1) * cell_h))
        alpha = np.asarray(cell.getchannel("A"))
        labels, _ = ndimage.label(alpha > 24, structure=np.ones((3, 3), dtype=np.uint8))
        sizes = np.bincount(labels.ravel())
        sizes[0] = 0
        main = int(sizes.argmax())
        body = labels == main
        # Isolate the character from generated particles and stray pieces of
        # neighboring cells. Programmatic combat VFX are painted in the game.
        alpha = np.where(body, alpha, 0).astype(np.uint8)
        body_x = np.where(body.any(axis=0))[0]
        if index == 5 and len(body_x) > 40:
            # Spell beams sometimes touch the caster; trim only the thin far
            # edge so the reusable casting pose contains the hero silhouette.
            lo, hi = np.quantile(body_x, [0.012, 0.982]).astype(int)
            alpha[:, :lo] = 0
            alpha[:, hi + 1 :] = 0
        cell.putalpha(Image.fromarray(alpha, "L"))
        bounds = component_bounds(np.asarray(cell.getchannel("A")))
        cells.append((cell, bounds))
        heights.append(bounds[3] - bounds[1])

    scale = body_height / float(np.median(heights))
    atlas = Image.new("RGBA", (FRAME * 4, FRAME * 2), (0, 0, 0, 0))
    for index, (cell, (left, top, right, bottom)) in enumerate(cells):
        scaled_size = (round(cell_w * scale), round(cell_h * scale))
        scaled = cell.resize(scaled_size, Image.Resampling.LANCZOS)
        body_center_x = (left + right) * 0.5 * scale
        body_bottom = bottom * scale
        x = round(FRAME * (index % 4) + FRAME * 0.5 - body_center_x)
        y = round(FRAME * (index // 4) + FRAME - 14 - body_bottom)
        atlas.alpha_composite(scaled, (x, y))

    output.parent.mkdir(parents=True, exist_ok=True)
    atlas.save(output, "WEBP", quality=93, method=6)
    print(f"{source.name}: body heights={heights}, target={body_height}px, saved={output.name} ({output.stat().st_size:,} bytes)")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("download_dir", type=Path, help="Directory containing image-1 (3).png through image-1 (8).png")
    args = parser.parse_args()
    for name, (filename, body_height) in SHEETS.items():
        source = args.download_dir / filename
        if not source.is_file():
            raise FileNotFoundError(source)
        make_atlas(source, ROOT / "assets" / f"{name}.webp", body_height)
if __name__ == "__main__":
    main()
