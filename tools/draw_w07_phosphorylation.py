#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""W07「開關:磷酸化」：蛋白質上的 —OH ⇌ —O—PO3²⁻。斷言：ATP 給出一個磷酸基（+PO3、−H，電荷 −2）。"""
from chem_fig import *
OFF = "[*:1]CO"; ON = "[*:1]COP(=O)([O-])[O-]"
a, b = atoms([OFF]), atoms([ON])
assert (b["P"], b["O"] - a["O"], a["H"] - b["H"], b["charge"]) == (1, 3, 1, -2)
cv = Canvas(h=520)
cv.panel(24, 24, 1648, 496)
L = {1: "Protein"}
cv.row([("mol", mol_image(OFF, {"[OX2H]": "yellow"}, bond_px=80, labels=L), "沒有磷酸", BLUE, "—OH"),
        ("arrow", 310, True, "加磷酸 (ATP → ADP)", "拿掉磷酸 (→ P$_i$)"),
        ("mol", mol_image(ON, {"[PX4]": "orange", "[OX1]": "orange", "[OX1-]": "orange"}, bond_px=80, labels=L),
         "磷酸化  phosphorylated", ORANGE, "—O—PO$_3$$^{2-}$")], cy=215, gap=60)
cv.save("w07_phosphorylation")
