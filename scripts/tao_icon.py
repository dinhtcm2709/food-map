"""Tạo icon PNG cho app (Android/iOS cần PNG). Chạy lại khi đổi màu/logo.

    python scripts/tao_icon.py

Cần: pip install pillow
"""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "app" / "icons"
ORANGE = (232, 89, 12)
WHITE = (255, 255, 255)


def draw_icon(size: int, maskable: bool = False) -> Image.Image:
    s = 4  # vẽ to rồi thu nhỏ cho mượt
    S = size * s
    img = Image.new("RGB", (S, S), ORANGE) if maskable else Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if not maskable:
        d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22), fill=ORANGE)

    # maskable: thu nhỏ hình vào vùng an toàn 80%
    k = 0.8 if maskable else 1.0
    def p(v):  # toạ độ theo hệ 512
        return (S / 2) + (v - 256) * k * S / 512

    # ghim bản đồ: hình tròn + tam giác nhọn
    r = 126
    cx, cy = 256, 222
    d.ellipse([p(cx - r), p(cy - r), p(cx + r), p(cy + r)], fill=WHITE)
    d.polygon([(p(150), p(290)), (p(362), p(290)), (p(256), p(424))], fill=WHITE)
    r2 = 58
    d.ellipse([p(cx - r2), p(cy - r2), p(cx + r2), p(cy + r2)], fill=ORANGE)
    w = max(1, int(10 * k * S / 512))
    for x in (232, 256, 280):
        d.line([(p(x), p(196)), (p(x), p(248))], fill=WHITE, width=w)
    return img.resize((size, size), Image.LANCZOS)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    draw_icon(192).save(OUT / "icon-192.png")
    draw_icon(512).save(OUT / "icon-512.png")
    draw_icon(512, maskable=True).save(OUT / "icon-maskable-512.png")
    # iOS không hỗ trợ nền trong suốt -> dùng bản nền đầy
    draw_icon(180, maskable=True).save(OUT / "apple-touch-icon.png")
    print("OK - icons:", OUT)


if __name__ == "__main__":
    main()
