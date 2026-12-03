#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""W03「雙硫鍵」：2 Cys(—SH) → 胱胺酸(—S—S—)。斷言：2 Cys = 胱胺酸 + 2 H（氧化）。"""
from chem_fig import *
CYS = check("[NH3+]C(CS)C(=O)[O-]", "C3H7NO2S")
CYSS = check("[NH3+]C(CSSCC([NH3+])C(=O)[O-])C(=O)[O-]", "C6H12N2O4S2")
balanced([CYS, CYS], [CYSS, "[H]", "[H]"])
cv = Canvas(h=500)
cv.panel(24, 24, 1648, 476)
c = mol_image(CYS, {"[SX2H]": "yellow"}, bond_px=46)
cv.row([("mol", c, "半胱胺酸  Cys", BLUE, "有 —SH"), ("sym", "+"), ("mol", c, "半胱胺酸  Cys", BLUE, "有 —SH"),
        ("arrow", 150, False, "氧化", "$-$2 H"),
        ("mol", mol_image(CYSS, {"[SX2]": "yellow"}, bond_px=46), "雙硫鍵  disulfide bond  (—S—S—)", RED, "共價鍵,很強")],
       cy=200, gap=22)
cv.save("w03_disulfide")
