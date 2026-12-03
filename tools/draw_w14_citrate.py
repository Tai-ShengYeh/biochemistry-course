#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""W14 循環入口：乙醯CoA(2C) + 草醯乙酸(4C) → 檸檬酸(6C) + CoA-SH。
斷言：分子式、碳數 2+4=6、整條反應式（含 H2O）原子與電荷平衡。"""
from chem_fig import *
ACCOA = "CC(=O)S[*:1]"; COASH = "S[*:1]"
OAA = check("[O-]C(=O)CC(=O)C(=O)[O-]", "C4H2O5-2")
CIT = check("[O-]C(=O)CC(O)(CC(=O)[O-])C(=O)[O-]", "C6H5O7-3")
balanced([ACCOA, OAA, "O"], [CIT, COASH, "[H+]"])
assert atoms([ACCOA])["C"] + atoms([OAA])["C"] == atoms([CIT])["C"] == 6
cv = Canvas(h=500)
cv.panel(24, 24, 1648, 476)
L = {1: "CoA"}; B = 47
cv.row([("mol", mol_image(ACCOA, {(0, 1): "yellow"}, bond_px=B, labels=L), "乙醯CoA  acetyl-CoA", ORANGE, "2 C"),
        ("sym", "+"),
        ("mol", mol_image(OAA, bond_px=B), "草醯乙酸  oxaloacetate", BLUE, "4 C"),
        ("arrow", 120, False),
        ("mol", mol_image(CIT, {(6, 7): "yellow"}, bond_px=B), "檸檬酸  citrate", GREEN, "6 C"),
        ("sym", "+"),
        ("mol", mol_image(COASH, bond_px=B, labels=L), "CoA", INK)], cy=215, gap=18)
cv.save("w14_citrate")
