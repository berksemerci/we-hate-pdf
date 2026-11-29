from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUTPUT_DIR = ROOT / "assets"
STATIC_DIR = ROOT / "src" / "we_hate_pdf" / "static"
CANVAS_SIZE = 1024


def scaled(value: int) -> int:
    return value * CANVAS_SIZE // 64


def create_icon() -> Image.Image:
    image = Image.new("RGBA", (CANVAS_SIZE, CANVAS_SIZE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)

    draw.rounded_rectangle(
        (0, 0, CANVAS_SIZE - 1, CANVAS_SIZE - 1),
        radius=scaled(14),
        fill="#151612",
    )
    draw.polygon(
        [
            (scaled(16), scaled(8)),
            (scaled(41), scaled(8)),
            (scaled(50), scaled(17)),
            (scaled(50), scaled(56)),
            (scaled(16), scaled(56)),
        ],
        fill="#fffefa",
    )
    draw.polygon(
        [
            (scaled(41), scaled(8)),
            (scaled(41), scaled(18)),
            (scaled(50), scaled(18)),
        ],
        fill="#dedbd1",
    )

    line_width = scaled(4)
    for start, end in ((23, 43), (23, 39)):
        y = scaled(26 if end == 43 else 33)
        x0, x1 = scaled(start), scaled(end)
        radius = line_width // 2
        draw.rectangle((x0, y - radius, x1, y + radius), fill="#151612")
        draw.ellipse((x0 - radius, y - radius, x0 + radius, y + radius), fill="#151612")
        draw.ellipse((x1 - radius, y - radius, x1 + radius, y + radius), fill="#151612")

    draw.rounded_rectangle(
        (scaled(22), scaled(41), scaled(45), scaled(50)),
        radius=scaled(2),
        fill="#ff513e",
    )
    return image


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    image = create_icon()
    image.save(OUTPUT_DIR / "app-icon.png", format="PNG", optimize=True)
    image.save(
        OUTPUT_DIR / "app-icon.ico",
        format="ICO",
        sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
    )
    image.save(OUTPUT_DIR / "app-icon.icns", format="ICNS")
    small = image.resize((256, 256), Image.Resampling.LANCZOS)
    small.save(OUTPUT_DIR / "app-icon-256.png", format="PNG", optimize=True)
    # Window/taskbar icon used by the Linux (Qt/GTK) webview at runtime.
    small.save(STATIC_DIR / "app-icon.png", format="PNG", optimize=True)


if __name__ == "__main__":
    main()
