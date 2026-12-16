#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""W13 糖解十步驟（程式繪製，取代原 AI 圖）。

原圖的問題：只畫了 9 個箭頭，漏掉 DHAP 與磷酸三碳糖異構酶（第 5 步）；
GAPDH 一步把 Pi 畫成產物（實際上 Pi 是反應物）；收穫期方框寫成 ATP → ADP；
部分結構式不正確。本圖只畫名稱、碳數與輔因子，不畫結構式。

輸出（與 chem_fig.py 同規格）：
  assets/redrawn/w13_glycolysis_clean.png、assets/redrawn/w13_glycolysis_labeled.png（1672×941）
  site/assets/figures/w13_glycolysis.jpg、site/assets/figures/labeled/w13_glycolysis.jpg（寬 1400）
標號 1–4 的意義沿用 site/vi-a2/w18.html：1 投資期、2 收穫期、3 丙酮酸、4 淨產物。

執行：python -X utf8 tools/draw_w13_glycolysis.py   （只需要 Pillow）
"""
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
REDRAWN = os.path.join(HERE, "..", "assets", "redrawn")
FIGS = os.path.join(HERE, "..", "site", "assets", "figures")
W, H = 1672, 941
BG = "#FDF8EE"; INK = "#1F1F1F"; MUTED = "#5A5A5A"
BLUE, GREEN, RED, ORANGE, PURPLE = "#1F5FC4", "#3F7A32", "#D01818", "#C2580A", "#7A4AA0"
TBLUE, TGREEN, TRED, TYEL, TPUR = "#D5E2F5", "#DCEBCB", "#F8D0CC", "#F6E9A8", "#E4DAF0"

CJK_FONTS = [r"C:\Windows\Fonts\msjhbd.ttc", r"C:\Windows\Fonts\msjh.ttc",
             "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
             "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc"]
LAT_FONTS = [r"C:\Windows\Fonts\arialbd.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]
LAT_REG = [r"C:\Windows\Fonts\arial.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]

def _find(paths):
    for p in paths:
        if os.path.exists(p):
            return p
    raise SystemExit("找不到字型：" + " / ".join(paths))

CJK, LAT, LATR = _find(CJK_FONTS), _find(LAT_FONTS), _find(LAT_REG)
_cache = {}
def font(path, size):
    k = (path, size)
    if k not in _cache:
        _cache[k] = ImageFont.truetype(path, size)
    return _cache[k]

def is_cjk(ch):
    o = ord(ch)
    return 0x2E80 <= o <= 0x9FFF or 0xF900 <= o <= 0xFAFF or 0xFF00 <= o <= 0xFFEF or 0x3000 <= o <= 0x303F

def runs(s, size, bold=True):
    out = []
    for ch in s:
        f = font(CJK, size) if is_cjk(ch) else font(LAT if bold else LATR, size)
        if out and out[-1][1] is f:
            out[-1][0] += ch
        else:
            out.append([ch, f])
    return out

def text_w(s, size, bold=True):
    return sum(f.getlength(t) for t, f in runs(s, size, bold))

def text(d, x, y, s, size=26, color=INK, anchor="c", bold=True):
    """anchor: c 置中、l 靠左、r 靠右；y 為文字中線。"""
    w = text_w(s, size, bold)
    x0 = x - w / 2 if anchor == "c" else (x if anchor == "l" else x - w)
    for t, f in runs(s, size, bold):
        d.text((x0, y), t, font=f, fill=color, anchor="lm")
        x0 += f.getlength(t)

def box(d, cx, cy, zh, en, edge, tint, w=330, h=70, tag=None):
    d.rounded_rectangle((cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), 12, fill=tint, outline=edge, width=3)
    text(d, cx, cy - 13, zh, 26)
    text(d, cx, cy + 17, en, 18, MUTED, bold=False)
    if tag:
        tw = text_w(tag, 20) + 18
        x1 = cx + w / 2 - 6
        d.rounded_rectangle((x1 - tw, cy - h / 2 - 14, x1, cy - h / 2 + 14), 10, fill=edge)
        text(d, x1 - tw / 2, cy - h / 2, tag, 20, "#FFFFFF")

def arrow(d, pts, color=INK, width=4, head=14):
    d.line(pts, fill=color, width=width, joint="curve")
    (x0, y0), (x1, y1) = pts[-2], pts[-1]
    import math
    a = math.atan2(y1 - y0, x1 - x0)
    p1 = (x1 - head * math.cos(a - 0.45), y1 - head * math.sin(a - 0.45))
    p2 = (x1 - head * math.cos(a + 0.45), y1 - head * math.sin(a + 0.45))
    d.polygon([(x1, y1), p1, p2], fill=color)

def step(d, x, y0, y1, n, enzyme, color, side=None):
    """直向反應箭頭：左邊寫步驟號與酵素，右邊寫輔因子。"""
    arrow(d, [(x, y0), (x, y1)], color)
    ym = (y0 + y1) / 2
    d.ellipse((x - 290, ym - 15, x - 260, ym + 15), fill=color)
    text(d, x - 275, ym, str(n), 19, "#FFFFFF")
    text(d, x - 20, ym, enzyme, 21, INK, anchor="r")
    if side:
        side(d, x + 22, ym)

def chip(d, x, y, s, fg, bg):
    w = text_w(s, 21) + 20
    d.rounded_rectangle((x, y - 16, x + w, y + 16), 9, fill=bg, outline=fg, width=2)
    text(d, x + w / 2, y, s, 21, fg)
    return x + w

def cof(*items):
    """輔因子列：('ATP','ADP') 之類的 (左, 右, 顏色) 依序畫出 左 → 右。"""
    def f(d, x, y):
        for left, right, fg, bg in items:
            if left:
                x = chip(d, x, y, left, fg, bg) + 6
                arrow(d, [(x, y), (x + 34, y)], fg, 3, 10)
                x += 40
            x = chip(d, x, y, right, fg, bg) + 14
    return f

def draw(labeled):
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    text(d, W / 2, 42, "糖解作用：十步驟（在細胞質）  Đường phân · Glycolysis", 34)

    # 兩期底板
    d.rounded_rectangle((24, 84, 812, 760), 18, fill="#F3F7FD", outline=BLUE, width=2)
    d.rounded_rectangle((842, 84, 1648, 812), 18, fill="#F4F9EF", outline=GREEN, width=2)
    text(d, 50, 112, "投資期 · GĐ đầu tư（第 1–5 步）", 25, BLUE, anchor="l")
    text(d, 868, 112, "收穫期 · GĐ thu hồi（第 6–10 步，每步 ×2）", 25, GREEN, anchor="l")

    # ---- 投資期 ----
    X = 470
    ys = [175, 295, 415, 535]
    box(d, X, ys[0], "葡萄糖", "Glucose", BLUE, TBLUE, tag="6C")
    box(d, X, ys[1], "葡萄糖-6-磷酸", "Glucose 6-phosphate", BLUE, TBLUE)
    box(d, X, ys[2], "果糖-6-磷酸", "Fructose 6-phosphate", BLUE, TBLUE)
    box(d, X, ys[3], "果糖-1,6-雙磷酸", "Fructose 1,6-bisphosphate", BLUE, TBLUE, tag="6C")
    atp_in = cof(("ATP", "ADP", RED, TRED))
    step(d, X, ys[0] + 37, ys[1] - 37, 1, "己糖激酶", BLUE, atp_in)
    step(d, X, ys[1] + 37, ys[2] - 37, 2, "異構酶", BLUE)
    step(d, X, ys[2] + 37, ys[3] - 37, 3, "PFK-1（主要閥門）", BLUE, atp_in)
    # 第 4 步：裂成兩個三碳
    yb = 680
    xd, xg = 215, 600
    arrow(d, [(X, ys[3] + 37), (X, 600), (xd, 600), (xd, yb - 37)], BLUE)
    arrow(d, [(X, 600), (xg, 600), (xg, yb - 37)], BLUE)
    d.ellipse((X - 15, 585, X + 15, 615), fill=BLUE)
    text(d, X, 600, "4", 19, "#FFFFFF")
    text(d, X, 628, "醛縮酶：6C 裂成兩個 3C", 20, INK)
    box(d, xd, yb, "DHAP", "磷酸二羥丙酮", BLUE, TBLUE, w=250, h=64, tag="3C")
    box(d, xg, yb, "甘油醛-3-磷酸", "Glyceraldehyde 3-P", BLUE, TBLUE, w=270, h=64, tag="3C")
    # 第 5 步：TPI 互換
    arrow(d, [(xd + 128, yb - 8), (xg - 138, yb - 8)], BLUE, 3, 11)
    arrow(d, [(xg - 138, yb + 8), (xd + 128, yb + 8)], BLUE, 3, 11)
    d.ellipse((322, yb + 35, 352, yb + 65), fill=BLUE)
    text(d, 337, yb + 50, "5", 19, "#FFFFFF")
    text(d, 362, yb + 50, "異構酶 TPI（DHAP ⇌ G3P）", 19, INK, anchor="l")

    # 轉到收穫期
    arrow(d, [(xg + 136, yb), (830, yb), (830, 175), (980, 175)], GREEN, 4)
    text(d, 826, 400, "×2", 30, GREEN, anchor="r")

    # ---- 收穫期 ----
    X2 = 1150
    y2 = [175, 295, 415, 535, 655, 775]
    names = [("甘油醛-3-磷酸 ×2", "Glyceraldehyde 3-phosphate"),
             ("1,3-雙磷酸甘油酸 ×2", "1,3-Bisphosphoglycerate"),
             ("3-磷酸甘油酸 ×2", "3-Phosphoglycerate"),
             ("2-磷酸甘油酸 ×2", "2-Phosphoglycerate"),
             ("磷酸烯醇丙酮酸 ×2", "Phosphoenolpyruvate (PEP)"),
             ("丙酮酸 ×2", "Pyruvate")]
    for (zh, en), y in zip(names, y2):
        box(d, X2, y, zh, en, GREEN, TGREEN, tag="3C" if y in (175, 775) else None)
    step(d, X2, y2[0] + 37, y2[1] - 37, 6, "GAPDH", GREEN,
         cof(("", "+ Pᵢ", INK, "#FFFFFF"), ("NAD⁺", "NADH + H⁺", PURPLE, TPUR)))
    atp_out = cof(("ADP", "ATP", ORANGE, TYEL))
    step(d, X2, y2[1] + 37, y2[2] - 37, 7, "磷酸甘油酸激酶", GREEN, atp_out)
    step(d, X2, y2[2] + 37, y2[3] - 37, 8, "變位酶", GREEN)
    step(d, X2, y2[3] + 37, y2[4] - 37, 9, "烯醇化酶", GREEN, cof(("", "− H₂O", "#1F6F9A", "#DDEFF8")))
    step(d, X2, y2[4] + 37, y2[5] - 37, 10, "丙酮酸激酶", GREEN, atp_out)

    # 帳本
    text(d, 50, 738, "投入 2 ATP", 24, RED, anchor="l")
    text(d, 1385, 762, "生成 4 ATP", 24, ORANGE, anchor="l")
    text(d, 1385, 794, "＋ 2 NADH", 24, PURPLE, anchor="l")
    d.rounded_rectangle((24, 838, 1648, 922), 14, fill="#FFFFFF", outline=INK, width=3)
    text(d, 48, 864, "淨反應 Ròng：", 24, INK, anchor="l")
    text(d, 48, 900, "投入 2 ATP，生成 4 ATP → 淨得 2 ATP ＋ 2 NADH", 21, MUTED, anchor="l")
    text(d, 230, 864, "葡萄糖 + 2 NAD⁺ + 2 ADP + 2 Pᵢ  →  2 丙酮酸 + 2 NADH + 2 H⁺ + 2 ATP + 2 H₂O", 23, INK, anchor="l")

    if labeled:
        marks = [(1, 780, 112), (2, 1615, 112), (3, 1342, 760), (4, 1610, 880)]
        for n, x, y in marks:
            d.ellipse((x - 19, y - 19, x + 19, y + 19), fill="#C62828", outline="#FFFFFF", width=3)
            text(d, x, y, str(n), 22, "#FFFFFF")
    return im

def main():
    os.makedirs(REDRAWN, exist_ok=True)
    os.makedirs(os.path.join(FIGS, "labeled"), exist_ok=True)
    for labeled, png, jpg in [(False, "w13_glycolysis_clean.png", os.path.join(FIGS, "w13_glycolysis.jpg")),
                              (True, "w13_glycolysis_labeled.png", os.path.join(FIGS, "labeled", "w13_glycolysis.jpg"))]:
        im = draw(labeled)
        im.save(os.path.join(REDRAWN, png))
        im.resize((1400, round(H * 1400 / W)), Image.LANCZOS).save(jpg, quality=90, optimize=True)
        print("wrote", png, os.path.relpath(jpg, os.path.join(HERE, "..")))

if __name__ == "__main__":
    main()
