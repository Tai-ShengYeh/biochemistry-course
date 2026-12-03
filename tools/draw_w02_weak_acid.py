#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""W02「弱酸」：醋酸 ⇌ 醋酸根 + H⁺（HA ⇌ A⁻ + H⁺）。斷言：HA 與 A⁻ 只差一個 H⁺。"""
from chem_fig import *
HA = check("CC(=O)O", "C2H4O2")
A = check("CC(=O)[O-]", "C2H3O2-")
balanced([HA], [A, "[H+]"])
cv = Canvas(h=560)
cv.panel(24, 24, 1648, 536)
cv.row([("mol", mol_image(HA, {"[OX2H]": "yellow"}, bond_px=92), "醋酸  acetic acid", RED, "HA(弱酸)"),
        ("arrow", 170, True),
        ("mol", mol_image(A, {"[OX1-]": "yellow"}, bond_px=92), "醋酸根  acetate", BLUE, "A$^-$(共軛鹼)"),
        ("sym", "+"),
        ("sym", "H$^+$", RED)], cy=230, gap=60)
cv.save("w02_weak_acid")
