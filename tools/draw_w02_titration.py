#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""W02 滴定曲線（程式繪製，取代原 AI 圖）。

原圖的問題：標成 pKa 的點不在一半的位置（約 0.46 當量，不是 0.5）；
「緩衝區」塗到 0–1.0 當量，實際只在 pKa ± 1 附近；標籤全是英文。
本圖用 0.1 M 醋酸（pKa 4.76）25 mL、以 0.1 M NaOH 滴定的真實曲線（含稀釋）：
半中和點 pH = pKa，緩衝區只畫 pKa ± 1，當量點 pH ≈ 8.7。

輸出（與 chem_fig.py 同規格）：
  assets/redrawn/w02_titration_clean.png、assets/redrawn/w02_titration_labeled.png（1672×941）
  site/assets/figures/w02_titration.jpg、site/assets/figures/labeled/w02_titration.jpg（寬 1400）
標號 ①②③ 的意義沿用 site/vi-a2/w09.html：
  ① 緩衝區內的一點、② 接近當量點前的陡升段、③ 當量點之後鹼過量的平坦段。

執行：python -X utf8 tools/draw_w02_titration.py   （只需要 Pillow；字型與畫圖工具沿用 draw_w13_glycolysis.py）
"""
import math, os
from PIL import Image, ImageDraw
from draw_w13_glycolysis import text, BG, INK, MUTED, BLUE, GREEN, RED, ORANGE, TBLUE, TGREEN, TYEL

HERE = os.path.dirname(os.path.abspath(__file__))
REDRAWN = os.path.join(HERE, "..", "assets", "redrawn")
FIGS = os.path.join(HERE, "..", "site", "assets", "figures")
W, H = 1672, 941
PKA, KW = 4.76, 1e-14
X0, X1, Y0, Y1 = 170, 1180, 120, 830          # 圖框（像素）
FMAX = 2.0                                     # 橫軸：加入的鹼（當量）0–2


def ph(f, ca0=0.1, v0=25.0, cb0=0.1):
    """加入 f 當量 NaOH 後的 pH（電荷平衡，含稀釋）。"""
    v = f * v0 * ca0 / cb0
    ca, cb = ca0 * v0 / (v0 + v), cb0 * v / (v0 + v)
    ka = 10 ** -PKA
    lo, hi = -14.0, 0.0                       # log10[H+]
    for _ in range(80):
        mid = (lo + hi) / 2
        h = 10 ** mid
        excess = h + cb - KW / h - ca * ka / (ka + h)   # 正 → [H+] 太大
        if excess > 0: hi = mid
        else: lo = mid
    return -(lo + hi) / 2


def px(f, p):
    return X0 + (X1 - X0) * f / FMAX, Y1 - (Y1 - Y0) * p / 14


def draw(labeled):
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    text(d, W / 2, 46, "弱酸的滴定曲線（醋酸，pKa 4.76）  Đường cong chuẩn độ acid yếu", 32)

    # 緩衝區：pH 在 pKa ± 1 的那一段（先畫，在曲線下面）
    fs = [i / 400 for i in range(1, 801)]
    inband = [f for f in fs if abs(ph(f) - PKA) <= 1]
    bx0, _ = px(min(inband), 0); bx1, _ = px(max(inband), 0)
    d.rectangle((bx0, Y0, bx1, Y1), fill=TGREEN)
    text(d, (bx0 + bx1) / 2, Y0 + 34, "緩衝區  vùng đệm", 26, GREEN)
    text(d, (bx0 + bx1) / 2, Y0 + 68, "pH = pKa ± 1", 22, GREEN, bold=False)

    # 格線與座標軸
    for p in range(0, 15, 2):
        _, y = px(0, p)
        d.line((X0, y, X1, y), fill="#E4DCC8", width=1)
        text(d, X0 - 22, y, str(p), 22, MUTED, anchor="r", bold=False)
    for f in [0, 0.5, 1.0, 1.5, 2.0]:
        x, _ = px(f, 0)
        d.line((x, Y1, x, Y1 + 10), fill=INK, width=3)
        text(d, x, Y1 + 32, f"{f:g}", 22, MUTED, bold=False)
    d.line((X0, Y0, X0, Y1), fill=INK, width=3); d.line((X0, Y1, X1, Y1), fill=INK, width=3)
    text(d, (X0 + X1) / 2, Y1 + 76, "加入的鹼（OH⁻），以「當量」計  Lượng base thêm vào (đương lượng)", 24)
    text(d, 60, (Y0 + Y1) / 2, "pH", 30)

    # 曲線
    pts = [px(f, ph(f)) for f in [i / 400 for i in range(0, 801)]]
    d.line(pts, fill=BLUE, width=7, joint="curve")

    # 半中和點：pH = pKa
    hx, hy = px(0.5, ph(0.5))
    d.line((X0, hy, hx, hy), fill=ORANGE, width=3)
    d.line((hx, hy, hx, Y1), fill=ORANGE, width=3)
    d.ellipse((hx - 13, hy - 13, hx + 13, hy + 13), fill=ORANGE, outline="#FFFFFF", width=3)
    text(d, X0 + 14, hy - 24, f"pH = pKa = {PKA}", 24, ORANGE, anchor="l")
    text(d, hx + 24, hy + 40, "半中和點：HA = A⁻", 24, ORANGE, anchor="l")
    text(d, hx + 24, hy + 72, "điểm trung hòa một nửa", 20, MUTED, anchor="l", bold=False)

    # 當量點
    ex, ey = px(1.0, ph(1.0))
    d.ellipse((ex - 13, ey - 13, ex + 13, ey + 13), fill=RED, outline="#FFFFFF", width=3)
    text(d, ex + 24, ey + 6, f"當量點（pH ≈ {ph(1.0):.1f}）", 24, RED, anchor="l")
    text(d, ex + 24, ey + 38, "điểm tương đương：HA 用完", 20, MUTED, anchor="l", bold=False)

    # 右側說明
    d.rounded_rectangle((1230, 150, 1640, 640), 16, fill="#FFFFFF", outline=INK, width=3)
    text(d, 1435, 186, "怎麼看這張圖", 26)
    rows = [("起點：只有 HA（弱酸）", INK), ("綠色區：HA、A⁻ 都夠多", GREEN), ("　→ 加鹼，pH 只慢慢升", GREEN),
            ("橘點：HA = A⁻，pH = pKa", ORANGE), ("紅點：HA 用完了", RED), ("　→ 再加一點，pH 跳很多", RED)]
    for k, (s, c) in enumerate(rows):
        text(d, 1256, 240 + k * 44, s, 22, c, anchor="l")
    text(d, 1435, 530, "半中和點 ≠ 當量點", 24, ORANGE)
    text(d, 1435, 566, "nửa ≠ điểm tương đương", 19, MUTED, bold=False)
    text(d, 1435, 604, "0.1 M 醋酸 + 0.1 M NaOH", 18, MUTED, bold=False)

    if labeled:
        for n, f, dy in [("①", 0.25, 52), ("②", 0.97, 0), ("③", 1.6, -46)]:
            x, y = px(f, ph(f))
            if n == "②": x -= 44
            y += dy
            d.ellipse((x - 21, y - 21, x + 21, y + 21), fill="#C62828", outline="#FFFFFF", width=3)
            text(d, x, y, n, 24, "#FFFFFF")
    return im


def main():
    os.makedirs(REDRAWN, exist_ok=True)
    os.makedirs(os.path.join(FIGS, "labeled"), exist_ok=True)
    for labeled, png, jpg in [(False, "w02_titration_clean.png", os.path.join(FIGS, "w02_titration.jpg")),
                              (True, "w02_titration_labeled.png", os.path.join(FIGS, "labeled", "w02_titration.jpg"))]:
        im = draw(labeled)
        im.save(os.path.join(REDRAWN, png))
        im.resize((1400, round(H * 1400 / W)), Image.LANCZOS).save(jpg, quality=90, optimize=True)
        print("wrote", png, os.path.relpath(jpg, os.path.join(HERE, "..")))


if __name__ == "__main__":
    for f in (0, 0.5, 1.0, 2.0): print(f, round(ph(f), 2))
    main()
