#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""W08「單醣 → 雙醣」：2 個 α-葡萄糖 → 麥芽糖 + H2O（α1→4 醣苷鍵）。
Haworth 環由 chem_fig.pyranose 手動定位；斷言葡萄糖 C6H12O6、麥芽糖 = 2 葡萄糖 − H2O = C12H22O11。"""
from chem_fig import *
GLC = {"1": ("(H)", "OH"), "2": ("(H)", "OH"), "3": ("OH", "(H)"), "4": ("(H)", "OH"), "5": ("CH2OH", "(H)")}
G = "OC[C@H]1O[C@H](O)[C@H](O)[C@@H](O)[C@@H]1O"
assert haworth_formula(5, GLC) == formula(G) == "C6H12O6"
MALTOSE = "OC[C@H]1O[C@H](O[C@H]2[C@H](O)[C@@H](O)[C@@H](O)O[C@@H]2CO)[C@H](O)[C@@H](O)[C@@H]1O"
assert formula(MALTOSE) == "C12H22O11"
balanced([G, G], [MALTOSE, "O"])

cv = Canvas(h=560)
cv.panel(24, 24, 1648, 536)
S, Y = 0.78, 225
pyranose(cv, 190, Y, GLC, s=S, hl={("1", "down"): "yellow"})
cv.text(365, Y, "+", size=44)
pyranose(cv, 540, Y, GLC, s=S, hl={("4", "down"): "yellow"})
cv.arrow((715, Y), (815, Y))
cv.text(190, 420, "α-葡萄糖", size=24, color=BLUE); cv.text(540, 420, "α-葡萄糖", size=24, color=BLUE)
cv.text(365, 470, "glucose + glucose", size=21, color="#555555", weight="normal")
# 麥芽糖：左環 C1 與右環 C4 共用一個 O
xl, gap = 985, 330
A = pyranose(cv, xl, Y, GLC, s=S, skip={("1", "down")})
B = pyranose(cv, xl + gap, Y, GLC, s=S, skip={("4", "down")})
ox, oy = (A["1"][0] + B["4"][0]) / 2, A["1"][1] + 66 * S
cv.blob(ox, oy, 38, "yellow")
cv.line(A["1"], (A["1"][0], oy)); cv.line((A["1"][0], oy), (ox, oy))
cv.line(B["4"], (B["4"][0], oy)); cv.line((B["4"][0], oy), (ox, oy))
cv.atom(ox, oy, "O", RED, tint="yellow")
cv.text(ox, 420, "麥芽糖  maltose", size=24, color=GREEN)
cv.text(ox, 470, "α1→4 醣苷鍵  glycosidic bond", size=22, color=RED)
cv.text(1555, Y, "+ H$_2$O", size=36)
cv.save("w08_glycosidic")
