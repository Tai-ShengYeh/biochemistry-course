#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""W03「要畫成兩性離子」：中性式(錯) vs 兩性離子(對)。斷言：同分子式、兩性離子淨電荷 0。"""
from chem_fig import *
N = "[*:1]C(N)C(=O)O"; Z = "[*:1]C([NH3+])C(=O)[O-]"
assert atoms([N]) == atoms([Z]) and atoms([Z])["charge"] == 0
cv = Canvas(h=640)
cv.panel(24, 24, 824, 616); cv.panel(848, 24, 1648, 616)
cv.text(424, 80, "錯:中性式", size=32, color=RED); cv.text(1248, 80, "對:兩性離子  zwitterion", size=32, color=GREEN)
hl = {"[NX3;H2]": "blue", "[OX2H]": "red"}
cv.paste(mol_image(N, hl, bond_px=96, labels={1: "R"}), 424, 320)
cv.paste(mol_image(Z, {"[NX4+]": "blue", "[OX1-]": "red"}, bond_px=96, labels={1: "R"}), 1248, 320)
cv.text(424, 560, "—NH$_2$  和  —COOH", size=26, color="#555555")
cv.text(1248, 560, "—NH$_3$$^+$  和  —COO$^-$   (pH 7)", size=26, color="#555555")
cv.save("w03_zwitterion")
