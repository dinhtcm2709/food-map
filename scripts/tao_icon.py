"""Tạo icon app (tô nóng + đôi đũa + hơi bốc). Chạy lại khi đổi màu/logo.

    python scripts/tao_icon.py

Cần: pip install pillow. Tạo cả PNG (Android/iOS) và icon.svg (trình duyệt).
"""
import math
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "app" / "icons"
BG = (238, 106, 53)        # #ee6a35 - Cam đào
BG_HEX = "#ee6a35"
WHITE = (255, 255, 255)
CREAM = (255, 226, 207)    # màu hơi nóng, nhạt hơn nền

# Hình học trên khung 512 (dùng chung cho PNG và SVG)
BOWL_CX, BOWL_TOP, BOWL_R = 256, 268, 158      # nửa hình tròn dưới
FOOT = (206, 418, 306, 446)                    # chân tô
STICKS = [((292, 236), (424, 104)), ((326, 244), (452, 134))]
STEAM_X = [176, 226]                           # 2 làn hơi bên trái
STEAM_Y0, STEAM_Y1, STEAM_AMP = 226, 120, 13
STROKE = 20
CY = 275  # tâm dọc của hình vẽ (để căn giữa)


def steam_points(x0, n=40):
    pts = []
    for i in range(n + 1):
        t = i / n
        y = STEAM_Y0 + (STEAM_Y1 - STEAM_Y0) * t
        x = x0 + STEAM_AMP * math.sin(t * 2 * math.pi)
        pts.append((x, y))
    return pts


def draw_icon(size: int, maskable: bool = False) -> Image.Image:
    s = 4  # vẽ to rồi thu nhỏ cho mượt
    S = size * s
    img = Image.new("RGBA", (S, S), BG + (255,) if maskable else (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if not maskable:
        d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.23), fill=BG)

    k = 0.74 if maskable else 0.9  # maskable: thu vào vùng an toàn
    def P(x, y):
        return ((S / 2) + (x - 256) * k * S / 512, (S / 2) + (y - CY) * k * S / 512)
    def L(v):
        return v * k * S / 512

    def line(a, b, w, color):
        d.line([P(*a), P(*b)], fill=color, width=int(L(w)))
        for pt in (a, b):  # đầu tròn
            cx, cy = P(*pt); r = L(w) / 2
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=color)

    # hơi nóng
    for x0 in STEAM_X:
        pts = steam_points(x0)
        for a, b in zip(pts, pts[1:]):
            line(a, b, STROKE, CREAM)
    # đũa
    for a, b in STICKS:
        line(a, b, STROKE, WHITE)
    # tô
    x0, y0 = P(BOWL_CX - BOWL_R, BOWL_TOP - BOWL_R)
    x1, y1 = P(BOWL_CX + BOWL_R, BOWL_TOP + BOWL_R)
    d.pieslice([x0, y0, x1, y1], 0, 180, fill=WHITE)
    # miệng tô (viền dày hơi tràn ra 2 bên)
    line((BOWL_CX - BOWL_R - 6, BOWL_TOP), (BOWL_CX + BOWL_R + 6, BOWL_TOP), 22, WHITE)
    # chân tô
    fx0, fy0 = P(FOOT[0], FOOT[1]); fx1, fy1 = P(FOOT[2], FOOT[3])
    d.rounded_rectangle([fx0, fy0, fx1, fy1], radius=int(L(12)), fill=WHITE)

    out = img.resize((size, size), Image.LANCZOS)
    return out.convert("RGB") if maskable else out


def svg() -> str:
    def path(pts):
        return "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts)
    steam = "".join(
        f'<path d="{path(steam_points(x0, 24))}" stroke="#ffe2cf" stroke-width="{STROKE}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
        for x0 in STEAM_X)
    sticks = "".join(
        f'<path d="M{a[0]} {a[1]} L{b[0]} {b[1]}" stroke="#fff" stroke-width="{STROKE}" stroke-linecap="round"/>'
        for a, b in STICKS)
    l, r = BOWL_CX - BOWL_R, BOWL_CX + BOWL_R
    bowl = f'<path d="M{l} {BOWL_TOP} A{BOWL_R} {BOWL_R} 0 0 0 {r} {BOWL_TOP} Z" fill="#fff"/>'
    rim = f'<path d="M{l - 6} {BOWL_TOP} L{r + 6} {BOWL_TOP}" stroke="#fff" stroke-width="22" stroke-linecap="round"/>'
    foot = f'<rect x="{FOOT[0]}" y="{FOOT[1]}" width="{FOOT[2] - FOOT[0]}" height="{FOOT[3] - FOOT[1]}" rx="12" fill="#fff"/>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'
            f'<rect width="512" height="512" rx="118" fill="{BG_HEX}"/>'
            f'<g transform="translate(256 256) scale(0.9) translate(-256 -{CY})">{steam}{sticks}{bowl}{rim}{foot}</g></svg>\n')


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    draw_icon(192).save(OUT / "icon-192.png")
    draw_icon(512).save(OUT / "icon-512.png")
    draw_icon(512, maskable=True).save(OUT / "icon-maskable-512.png")
    draw_icon(180, maskable=True).save(OUT / "apple-touch-icon.png")  # iOS cần nền đầy
    (OUT / "icon.svg").write_text(svg(), encoding="utf-8")
    print("OK - icons:", OUT)


if __name__ == "__main__":
    main()
