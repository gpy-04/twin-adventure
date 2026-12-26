"""Create a labelled contact sheet and alpha/frame metrics for wonder atlases."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
NAMES = ["boy-wonder", "girl-wonder", "tubao-wonder", "tubao-bunny-wonder"]
CELL = 320
LABELS = ["idle", "run A", "run B", "run C", "jump", "cast", "land", "panic"]

def main():
    sheet = Image.new("RGB", (4 * 164, len(NAMES) * 365), "#242d3d")
    draw = ImageDraw.Draw(sheet)
    report = []
    for row, name in enumerate(NAMES):
        path = ROOT / "assets" / f"{name}.webp"
        image = Image.open(path).convert("RGBA")
        assert image.size == (1280, 640), f"{name}: expected 4x2 320px cells, got {image.size}"
        alpha = np.asarray(image)[:, :, 3]
        assert alpha.min() == 0 and alpha.max() == 255, f"{name}: missing transparency or full opacity"
        entries = []
        for frame in range(8):
            x, y = frame % 4 * CELL, frame // 4 * CELL
            pixels = alpha[y:y + CELL, x:x + CELL]
            yy, xx = np.where(pixels > 24)
            assert len(xx) > 1500, f"{name}: frame {frame} is empty or too small"
            box = (int(xx.min()), int(yy.min()), int(xx.max()) + 1, int(yy.max()) + 1)
            edge_alpha = int(max(pixels[0].max(), pixels[-1].max(), pixels[:, 0].max(), pixels[:, -1].max()))
            entries.append((frame, box, edge_alpha))
            # Scale down each isolated source cell against a neutral checker so
            # transparent edges and whole-pose differences remain easy to inspect.
            frame_image = image.crop((x, y, x + CELL, y + CELL)).resize((160, 160), Image.Resampling.LANCZOS)
            tile = Image.new("RGBA", (160, 160), "#465166")
            tile.alpha_composite(frame_image)
            px, py = (frame % 4) * 164, row * 365 + 25 + (frame // 4) * 160
            sheet.paste(tile.convert("RGB"), (px, py))
            draw.text((px + 4, py + 4), f"{frame}: {LABELS[frame]}", fill="#ffffff")
        # Baseline should be shared to within anti-aliasing/trim noise. Large
        # outliers suggest atlas crop or render-alignment trouble.
        bottoms = [e[1][3] for e in entries]
        assert max(bottoms) - min(bottoms) <= 2, f"{name}: foot baseline drift {bottoms}"
        assert all(edge == 0 for _, _, edge in entries), f"{name}: non-transparent cell boundary"
        report.append(f"{name}: 1280x640 RGBA; frame boxes={[(i, b) for i, b, _ in entries]}; baseline spread={max(bottoms)-min(bottoms)}; cell-edge alpha=0")
        draw.text((0, row * 365 + 4), name, fill="#fff0bb")
    output = ROOT / "screenshots" / "wonder-atlas-contact.png"
    output.parent.mkdir(exist_ok=True)
    sheet.save(output)
    print("\n".join(report))
    print(f"contact sheet: {output}")

if __name__ == "__main__":
    main()
