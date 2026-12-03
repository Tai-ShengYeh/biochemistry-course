#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""W10「磷脂」：磷脂醯膽鹼（兩條 C16 飽和尾，DPPC）。
RDKit 自動排版會把長鏈攤開，改用手動座標；斷言分子式 C40H80NO8P、兩個酯鍵（兩條尾）、淨電荷 0。"""
from chem_fig import *
PC = check("CCCCCCCCCCCCCCCC(=O)OCC(COP(=O)([O-])OCC[N+](C)(C)C)OC(=O)CCCCCCCCCCCCCCC", "C40H80NO8P")
m = Chem.MolFromSmiles(PC)
assert len(m.GetSubstructMatches(Chem.MolFromSmarts("C(=O)O[CX4]"))) == 2 and Chem.GetFormalCharge(m) == 0
D = 0.866
xy = {}
# 尾 1（sn-1）：C15 是羰基碳，往右鋸齒到 C0
for k in range(16):
    xy[15 - k] = (1.732 + k * D, -2.0 + (0.5 if k % 2 else 0.0))
xy[16] = (1.732, -3.0)                    # =O
xy[17] = (0.866, -1.5)                    # 酯 O
xy[18], xy[19], xy[20] = (0, -1), (0, 0), (0, 1)        # 甘油 C1 C2 C3
xy[21] = (-0.866, 1.5); xy[22] = (-1.866, 1.5)          # O, P
xy[23] = (-1.866, 2.5); xy[24] = (-1.866, 0.5)          # P=O, P–O⁻
xy[25] = (-2.866, 1.5)
xy[26] = (-3.732, 1.0); xy[27] = (-4.598, 1.5); xy[28] = (-5.464, 1.0)   # CH2 CH2 N+
xy[29] = (-6.330, 1.5); xy[30] = (-5.464, 0.0); xy[31] = (-6.330, 0.5)   # 3 個 CH3
xy[32] = (1.0, 0.0)                       # 酯 O（sn-2）
xy[33] = (1.866, 0.5); xy[34] = (1.866, 1.5)            # 羰基 C, =O
for k in range(1, 16):
    xy[34 + k] = (1.866 + k * D, 0.5 - (0.5 if k % 2 else 0.0))
assert len(xy) == m.GetNumAtoms() == 50
im = mol_image(PC, bond_px=45, coords=[xy[i] for i in range(50)])
cv = Canvas(h=630)
sc = 1.0; assert im.size[0] < 1600, im.size
x0, y0, x1, y1 = cv.paste(im, 836, 235, scale=sc)
ax = lambda i: x0 + im.info["atoms"][i][0] * sc           # 原子 i 在畫布上的 x
head_r = (ax(21) + ax(20)) / 2                            # 磷酸 O 與甘油 C3 之間
tail_l = (ax(17) + ax(15)) / 2                            # 酯 O 與羰基碳之間
assert head_r < ax(18) <= ax(20) + 1 < tail_l             # 甘油骨架在頭與尾之間
cv.panel(x0 - 10, y0 - 14, head_r, y1 + 14, tint="blue", edge="none")
cv.panel(tail_l, y0 - 14, x1 + 10, y1 + 14, tint="yellow", edge="none")
hx, tx, gx = (x0 + head_r) / 2, (tail_l + x1) / 2, (head_r + tail_l) / 2
cv.text(hx, y1 + 62, "親水的頭", size=28, color=BLUE)
cv.text(hx, y1 + 104, "hydrophilic head", size=22, color=BLUE)
cv.text(hx, y1 + 144, "磷酸 + 膽鹼,帶電", size=20, color="#555555", weight="normal")
cv.text(tx, y1 + 62, "疏水的尾  × 2", size=28, color=OLIVE)
cv.text(tx, y1 + 104, "hydrophobic tails", size=22, color=OLIVE)
cv.text(tx, y1 + 144, "兩條脂肪酸,只有 C 和 H", size=20, color="#555555", weight="normal")
cv.text(gx, y1 + 62, "甘油", size=24, color="#555555"); cv.text(gx, y1 + 104, "glycerol", size=20, color="#555555", weight="normal")
cv.save("w10_phospholipid")
