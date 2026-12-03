#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
draw_w11_dna_vs_rna.py — W11「DNA vs RNA:三個差別」的化學結構圖。

左：去氧核糖 vs 核糖（差別只在 2′：H vs OH）
右：胸腺嘧啶 T vs 尿嘧啶 U（差別只在 C5 的 CH3）
斷言：核糖比去氧核糖多 1 個 O；T = U + CH2。
輸出：assets/redrawn/w11_dna_vs_rna_clean.png、site/assets/figures/w11_dna_vs_rna.jpg
"""
from chem_fig import *

DEOXY = {"1": ("OH", "(H)"), "2": ("(H)", "H"), "3": ("(H)", "OH"), "4": ("CH2OH", "(H)")}
RIBO  = {"1": ("OH", "(H)"), "2": ("(H)", "OH"), "3": ("(H)", "OH"), "4": ("CH2OH", "(H)")}
assert haworth_formula(4, DEOXY) == formula("OC[C@H]1O[C@@H](O)C[C@@H]1O") == "C5H10O4"
assert haworth_formula(4, RIBO) == formula("OC[C@H]1O[C@@H](O)[C@H](O)[C@@H]1O") == "C5H10O5"
assert {k for k in DEOXY if DEOXY[k] != RIBO[k]} == {"2"}          # 只有 2′ 不同

T = check("CC1=CNC(=O)NC1=O", "C5H6N2O2")
U = check("O=C1C=CNC(=O)N1", "C4H4N2O2")

H = 700
cv = Canvas(h=H)
cv.panel(24, 24, 824, H - 24); cv.panel(848, 24, 1648, H - 24)
cv.text(424, 70, "醣  Sugar", size=30); cv.text(1248, 70, "鹼基  Base", size=30)
for x, name, col in ((224, "DNA", BLUE), (624, "RNA", GREEN), (1048, "DNA", BLUE), (1448, "RNA", GREEN)):
    cv.text(x, 135, name, size=34, color=col)
cv.line((424, 110), (424, H - 60), color="#D9CFB8", lw=2, ls="--")
cv.line((1248, 110), (1248, H - 60), color="#D9CFB8", lw=2, ls="--")

furanose(cv, 240, 345, DEOXY, s=0.95, hl={("2", "down"): "yellow"})
furanose(cv, 640, 345, RIBO, s=0.95, hl={("2", "down"): "yellow"})
cv.text(224, 600, "去氧核糖  deoxyribose", size=24, color=BLUE)
cv.text(624, 600, "核糖  ribose", size=24, color=GREEN)
cv.text(224, 645, "2′ 是 H(少一個 O)", size=21, color="#555555", weight="normal")
cv.text(624, 645, "2′ 是 OH", size=21, color="#555555", weight="normal")

t = mol_image(T, highlight={"[CH3]": "yellow"}, bond_px=54)
u = mol_image(U, template=T, bond_px=54)
bt = cv.paste(t, 1050, 345)
cv.paste(u, 1450 - (t.size[0] - u.size[0]) / 2, 345 + (t.size[1] - u.size[1]) / 2)
cv.text(1048, 600, "胸腺嘧啶  thymine (T)", size=24, color=BLUE)
cv.text(1448, 600, "尿嘧啶  uracil (U)", size=24, color=GREEN)
cv.text(1048, 645, "有 CH$_3$", size=21, color="#555555", weight="normal")
cv.text(1448, 645, "沒有 CH$_3$", size=21, color="#555555", weight="normal")
cv.save("w11_dna_vs_rna")
