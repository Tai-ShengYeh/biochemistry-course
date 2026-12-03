#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""W16「轉胺作用」：丙胺酸 + α-酮戊二酸 ⇌ 丙酮酸 + 麩胺酸（胺基搬家）。斷言分子式與反應式平衡。"""
from chem_fig import *
ALA = check("CC([NH3+])C(=O)[O-]", "C3H7NO2")
AKG = check("[O-]C(=O)CCC(=O)C(=O)[O-]", "C5H4O5-2")
PYR = check("CC(=O)C(=O)[O-]", "C3H3O3-")
GLU = check("[O-]C(=O)CCC([NH3+])C(=O)[O-]", "C5H8NO4-")
balanced([ALA, AKG], [PYR, GLU])
cv = Canvas(h=500)
cv.panel(24, 24, 1648, 476)
B = 47; n = {"[NX4+]": "blue"}; k = {"[CX3;$(C(C)(C)=O)]=O": "yellow"}
cv.row([("mol", mol_image(ALA, n, bond_px=B), "胺基酸(丙胺酸)", BLUE, "alanine"),
        ("sym", "+"),
        ("mol", mol_image(AKG, k, bond_px=B), "α-酮戊二酸", INK, "α-ketoglutarate"),
        ("arrow", 120, True),
        ("mol", mol_image(PYR, k, bond_px=B), "碳架(丙酮酸)", ORANGE, "pyruvate → 去燒"),
        ("sym", "+"),
        ("mol", mol_image(GLU, n, bond_px=B), "麩胺酸", BLUE, "glutamate(帶走胺基)")], cy=205, gap=22)
cv.save("w16_transamination")
