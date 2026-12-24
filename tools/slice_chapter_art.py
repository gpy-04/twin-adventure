from pathlib import Path
import argparse
from PIL import Image

NAMES = (
    "forest", "creek", "workshop",
    "cloud", "crystal", "sunset",
    "garden", "hollow", "moon",
)

parser = argparse.ArgumentParser(description="Crop the Canvas 3x3 chapter-art sheet into optimized game backgrounds.")
parser.add_argument("source", type=Path)
parser.add_argument("--output", type=Path, default=Path(__file__).resolve().parents[1] / "assets")
args = parser.parse_args()

with Image.open(args.source) as source:
    if source.size != (3840, 2160):
        raise SystemExit(f"Expected the Canvas 4K sheet to be 3840x2160, received {source.width}x{source.height}")
    source = source.convert("RGB")
    cell_w, cell_h = source.width // 3, source.height // 3
    gutter = 10
    args.output.mkdir(parents=True, exist_ok=True)
    for index, name in enumerate(NAMES):
        row, col = divmod(index, 3)
        box = (col * cell_w + gutter, row * cell_h + gutter, (col + 1) * cell_w - gutter, (row + 1) * cell_h - gutter)
        tile = source.crop(box).resize((1440, 810), Image.Resampling.LANCZOS)
        output = args.output / f"chapter-{name}.jpg"
        tile.save(output, format="JPEG", quality=92, optimize=True, progressive=True, subsampling=0)
        print(f"{output.name}: {box[2] - box[0]}x{box[3] - box[1]} -> 1440x810, {output.stat().st_size:,} bytes")
