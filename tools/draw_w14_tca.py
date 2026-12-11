#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""W14 檸檬酸循環全圖（程式繪製，取代原 AI 圖）。

原圖的問題：只畫了 1 個 CO₂（漏掉異檸檬酸 → α-酮戊二酸這一步的 CO₂），
琥珀醯CoA → 琥珀酸多畫了一個 NADH（圖上共 4 個 NADH，右上角卻寫 3 個），
而且全部是英文。本圖八個中間物都有，中文為主、英文為輔，只畫名稱、碳數與輔因子。

輸出（與 chem_fig.py 同規格）：
  assets/redrawn/w14_tca_clean.png、assets/redrawn/w14_tca_labeled.png（1672×941）
  site/assets/figures/w14_tca.jpg、site/assets/figures/labeled/w14_tca.jpg（寬 1400）
標號 1–4 的意義沿用 site/vi-a2/w18.html 與 teacher/w14-board.html：
  1 檸檬酸（乙醯CoA＋草醯乙酸）、2 異檸檬酸 → α-酮戊二酸的 NADH、
  3 琥珀醯CoA → 琥珀酸的 GTP、4 蘋果酸 → 草醯乙酸的 NADH。

執行：python -X utf8 tools/draw_w14_tca.py   （只需要 Pillow；字型與畫圖工具沿用 draw_w13_glycolysis.py）
"""
import os
from PIL import Image, ImageDraw
from draw_w13_glycolysis import (text, box, arrow, chip, BG, INK, MUTED, BLUE, GREEN, RED, ORANGE, PURPLE,
                                 TBLUE, TGREEN, TRED, TYEL, TPUR)

HERE = os.path.dirname(os.path.abspath(__file__))
REDRAWN = os.path.join(HERE, "..", "assets", "redrawn")
FIGS = os.path.join(HERE, "..", "site", "assets", "figures")
W, H = 1672, 941
TEAL, TTEAL = "#1F6F78", "#D6ECEC"
BW, BH = 250, 74  # 中間物方框

# 八個中間物（順時針）：(中文, 英文, 碳數, 中心座標)
NODES = [
    ("草醯乙酸", "Oxaloacetate", "4C", (640, 250)),
    ("檸檬酸", "Citrate", "6C", (1032, 250)),
    ("異檸檬酸", "Isocitrate", "6C", (1220, 405)),
    ("α-酮戊二酸", "α-Ketoglutarate", "5C", (1220, 625)),
    ("琥珀醯CoA", "Succinyl-CoA", "4C", (1032, 780)),
    ("琥珀酸", "Succinate", "4C", (640, 780)),
    ("延胡索酸", "Fumarate", "4C", (452, 625)),
    ("蘋果酸", "Malate", "4C", (452, 405)),
]


def edge_point(c, toward):
    """從方框中心 c 朝 toward 的直線與方框邊緣的交點（再往外留 8px）。"""
    (x, y), (tx, ty) = c, toward
    dx, dy = tx - x, ty - y
    sx = (BW / 2 + 8) / abs(dx) if dx else 1e9
    sy = (BH / 2 + 8) / abs(dy) if dy else 1e9
    s = min(sx, sy)
    return (x + dx * s, y + dy * s)


def link(d, i, j, color=GREEN):
    a, b = NODES[i][3], NODES[j][3]
    arrow(d, [edge_point(a, b), edge_point(b, a)], color, 6, 18)


def pair(d, x, y, left, right, fg, bg):
    """輔因子：左 → 右（靠左對齊，x 為左緣）。"""
    x = chip(d, x, y, left, fg, bg) + 6
    arrow(d, [(x, y), (x + 34, y)], fg, 3, 10)
    return chip(d, x + 40, y, right, fg, bg)


def draw(labeled):
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    text(d, W / 2, 40, "檸檬酸循環（在粒線體基質）  Chu trình acid citric · Citric acid cycle", 32)

    # 循環箭頭（先畫，方框蓋在上面）
    for i in range(1, 8):
        link(d, i, (i + 1) % 8)
    # 入口：乙醯CoA 從上方進來，和草醯乙酸結合成檸檬酸
    ax, ay = 836, 132
    box(d, ax, ay, "乙醯CoA", "Acetyl-CoA", RED, TRED, w=230, tag="2C")
    arrow(d, [(ax, ay + 39), (ax, 214), (NODES[1][3][0] - BW / 2 - 6, 238)], RED, 5, 16)
    arrow(d, [(NODES[0][3][0] + BW / 2 + 8, 250), (NODES[1][3][0] - BW / 2 - 8, 250)], GREEN, 6, 18)
    arrow(d, [(ax, 190), (ax + 70, 172)], INK, 3, 10)
    text(d, ax + 78, 170, "CoA-SH", 19, INK, anchor="l")

    for zh, en, c, (x, y) in NODES:
        box(d, x, y, zh, en, GREEN, TGREEN, w=BW, h=BH, tag=c)

    # 中心
    text(d, 836, 490, "一圈 = 1 個乙醯CoA", 26, TEAL)
    text(d, 836, 532, "草醯乙酸最後又生回來", 22, MUTED)
    text(d, 836, 566, "Oxaloacetate được tái tạo", 18, MUTED, bold=False)

    # 酵素（環內側，小字）
    enz = [("檸檬酸合成酶", 836, 298), ("順烏頭酸酶", 1120, 362, "r"), ("異檸檬酸去氫酶", 1200, 515, "r"),
           ("α-酮戊二酸去氫酶", 1100, 690, "r"), ("琥珀醯CoA合成酶", 836, 748), ("琥珀酸去氫酶", 560, 690, "l"),
           ("延胡索酸酶", 472, 515, "l"), ("蘋果酸去氫酶", 600, 336, "l")]
    for e in enz:
        text(d, e[1], e[2], e[0], 17, MUTED, anchor=e[3] if len(e) > 3 else "c", bold=False)

    # 輔因子（環外側）
    # 3 異檸檬酸 → α-酮戊二酸：NADH + CO₂
    pair(d, 1360, 488, "NAD⁺", "NADH", PURPLE, TPUR)
    chip(d, 1360, 538, "放出 CO₂", RED, TRED)
    # 4 α-酮戊二酸 → 琥珀醯CoA：NADH + CO₂
    pair(d, 1240, 724, "NAD⁺", "NADH", PURPLE, TPUR)
    chip(d, 1240, 774, "放出 CO₂", RED, TRED)
    # 5 琥珀醯CoA → 琥珀酸：GTP
    x = pair(d, 700, 860, "GDP + Pᵢ", "GTP", ORANGE, TYEL)
    text(d, x + 10, 860, "（有些組織做 ATP）", 19, MUTED, anchor="l")
    # 6 琥珀酸 → 延胡索酸：FADH₂
    pair(d, 250, 724, "FAD", "FADH₂", BLUE, TBLUE)
    # 7 延胡索酸 → 蘋果酸：加水
    chip(d, 214, 515, "+ H₂O", "#1F6F9A", "#DDEFF8")
    # 8 蘋果酸 → 草醯乙酸：NADH
    pair(d, 290, 300, "NAD⁺", "NADH", PURPLE, TPUR)

    # 左上：入口不算在循環裡
    d.rounded_rectangle((24, 84, 520, 250), 16, fill="#FFFFFF", outline=TEAL, width=2)
    text(d, 44, 112, "入口（在循環之前）· Trước chu trình", 22, TEAL, anchor="l")
    text(d, 44, 150, "丙酮酸 3C  →  乙醯CoA 2C", 23, INK, anchor="l")
    text(d, 44, 186, "丙酮酸去氫酶 PDH：放出 1 CO₂、做 1 NADH", 19, INK, anchor="l")
    text(d, 44, 222, "這些不算在「一圈」裡，要另外記帳。", 18, MUTED, anchor="l")

    # 右上：一圈的帳
    d.rounded_rectangle((1352, 84, 1648, 386), 16, fill="#FFFFFF", outline=INK, width=3)
    text(d, 1500, 112, "一圈的產物", 24, INK)
    text(d, 1500, 140, "Sản phẩm một vòng", 17, MUTED, bold=False)
    for k, (s, col) in enumerate([("3 NADH", PURPLE), ("1 FADH₂", BLUE), ("1 GTP", ORANGE), ("2 CO₂", RED)]):
        text(d, 1500, 182 + k * 40, s, 26, col)
    text(d, 1500, 352, "一個葡萄糖 = 轉兩圈", 19, TEAL)

    if labeled:
        marks = [(1, 800, 196), (2, 1550, 452), (3, 676, 860), (4, 262, 300)]
        for n, x, y in marks:
            d.ellipse((x - 19, y - 19, x + 19, y + 19), fill="#C62828", outline="#FFFFFF", width=3)
            text(d, x, y, str(n), 22, "#FFFFFF")
    return im


def main():
    os.makedirs(REDRAWN, exist_ok=True)
    os.makedirs(os.path.join(FIGS, "labeled"), exist_ok=True)
    for labeled, png, jpg in [(False, "w14_tca_clean.png", os.path.join(FIGS, "w14_tca.jpg")),
                              (True, "w14_tca_labeled.png", os.path.join(FIGS, "labeled", "w14_tca.jpg"))]:
        im = draw(labeled)
        im.save(os.path.join(REDRAWN, png))
        im.resize((1400, round(H * 1400 / W)), Image.LANCZOS).save(jpg, quality=90, optimize=True)
        print("wrote", png, os.path.relpath(jpg, os.path.join(HERE, "..")))


if __name__ == "__main__":
    main()
