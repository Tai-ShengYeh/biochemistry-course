#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""W16「酮體」：乙醯乙酸、β-羥丁酸、丙酮。斷言分子式；前兩個帶 COO⁻（是酸），丙酮不是。"""
from chem_fig import *
AA = check("CC(=O)CC(=O)[O-]", "C4H5O3-")
BHB = check("CC(O)CC(=O)[O-]", "C4H7O3-")
ACE = check("CC(C)=O", "C3H6O")
balanced([AA, "[H]", "[H]"], [BHB]); balanced([AA, "[H+]"], [ACE, "O=C=O"])
cv = Canvas(h=500)
cv.panel(24, 24, 1648, 476)
hl = {"[CX3](=O)[O-]": "red"}; B = 68
cv.row([("mol", mol_image(AA, hl, bond_px=B), "乙醯乙酸  acetoacetate", RED, "酸"),
        ("mol", mol_image(BHB, hl, bond_px=B), "β-羥丁酸  β-hydroxybutyrate", RED, "酸"),
        ("mol", mol_image(ACE, bond_px=B), "丙酮  acetone", INK, "從呼吸排出")], cy=205, gap=80)
cv.save("w16_ketone_bodies")
