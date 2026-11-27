#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
fix_w12_atp_adp.py — 修正 W12 ATP 循環圖：ADP 少畫一個磷酸。

2026-11-19：原 AI 圖下方的「ADP」只有一個磷酸（核糖-CH2-O-P(=O)(O⁻)-O⁻），
那其實是 AMP。正確的 ADP 是 核糖-CH2-O-P(=O)(O⁻)-O-P(=O)(O⁻)-O⁻。

修法（不重畫整張圖，只動 ADP 和 Pi 那一列）：
  1. 用 ADP 自己的筆觸拼出一個「P(=O)(O⁻)–O–」單元（P 那一段 + 橋接 O 那一段），
     接在 ADP 的橋接 O 和原本的 P 之間。不用上方 ATP 的磷酸，因為 ATP 那列字比較大。
  2. 原本 ADP 的末端「P(=O)(O⁻)–O⁻」整段右移一個單元。
  3. 「+」和「Pi」一起右移，讓出空間；ATP 水解箭頭不動。
  4. 自我檢查：ATP 3 個 P、ADP 2 個 P、Pi 1 個 P（數橘色的 P 字）。

標號語意沿用 w18 標圖牆（不改題庫）：
  ① 高能磷酸鍵（ATP 末端磷酸）  ② ADP  ③ 異化作用產生 ATP  ④ ATP 水解驅動的化學功
  原圖 ① 的引線指在核糖附近，這次改指 ATP 最後兩個磷酸之間的鍵。

輸入：assets/redrawn/_w12_atp_cycle_orig_clean.png（首次執行時從 clean 版備份）
輸出：assets/redrawn/w12_atp_cycle_clean.png / _labeled.png (1672x941)
      site/assets/figures/w12_atp_cycle.jpg / labeled/w12_atp_cycle.jpg (1400x788)
"""
import math, os, shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
RED  = os.path.join(ROOT, "assets", "redrawn")
FIG  = os.path.join(ROOT, "site", "assets", "figures")
ORIG = os.path.join(RED, "_w12_atp_cycle_orig_clean.png")
CLEAN = os.path.join(RED, "w12_atp_cycle_clean.png")
LABEL = os.path.join(RED, "w12_atp_cycle_labeled.png")

# ---- 版面量測（1672x941 原圖，ADP 那列） ----
# 橋接 O 在 x≈767–782，P 在 x≈815–825，末端 O⁻ 在 x≈862–880；
# CH2–O 鍵的轉角在 x≈750，所以 O 段從 752 起裁才不會帶到核糖。
SPLIT = 797                          # 橋接 O 與 P 之間（O–P 鍵的中點）
Y0, Y1 = 640, 772                    # ADP 磷酸列的上下範圍（含 =O 與 O⁻）
P_SEG = (SPLIT, Y0, 843, Y1)         # 「–P(=O)(O⁻)–」：半個鍵 + P + 半個鍵
O_SEG = (752, Y0, SPLIT, Y1)         # 「–O–」：半個鍵 + 橋接 O + 半個鍵
UNIT = (P_SEG[2] - P_SEG[0]) + (O_SEG[2] - O_SEG[0])   # 一個磷酸單元寬 = 91
TAIL = (SPLIT, Y0, 892, Y1)          # ADP 原本末端 P(=O)(O⁻)-O⁻
PLUS = (938, 712, 978, 748)
PI_GRP = (1008, 642, 1132, 872)      # Pi 結構 + 「Pi」字（不含上方箭頭）
SHIFT = 85                           # 「+」與 Pi 右移量

def bg_of(im):
    return tuple(int(v) for v in np.median(np.asarray(im)[860:930, 300:1200].reshape(-1, 3), axis=0))

def build_clean(src):
    im = src.copy()
    bg = bg_of(src)
    d = ImageDraw.Draw(im)
    pseg = src.crop(P_SEG)
    oseg = src.crop(O_SEG)
    tail = src.crop(TAIL)
    plus = src.crop(PLUS)
    pig  = src.crop(PI_GRP)
    # 清掉 ADP 末端、+、Pi（箭頭在 y<640，不動）
    d.rectangle((SPLIT, 640, PI_GRP[2] + SHIFT + 4, 872), fill=bg)
    # 貼回：新的 P 段 + O 段 → 原末端右移一個單元 → + 與 Pi 右移
    im.paste(pseg, (SPLIT, Y0))
    im.paste(oseg, (SPLIT + pseg.width, Y0))
    im.paste(tail, (SPLIT + UNIT, Y0))
    im.paste(plus, (PLUS[0] + SHIFT, PLUS[1]))
    im.paste(pig,  (PI_GRP[0] + SHIFT, PI_GRP[1]))
    # 接縫：O 段左邊帶來的 CH2–O 鍵在 y=710，比 P–O 鍵（y=708）低 2px，會出現小折角。
    # 把新 P 和新 O 之間那段鍵擦掉，照原圖鍵的三列灰階（上淡、中深、下淡）重畫成直線。
    e0 = SPLIT + 30                          # 擦除範圍：新 P 字右緣之後
    e1 = SPLIT + pseg.width + (767 - O_SEG[0]) - 1   # 到新 O 字左緣之前
    x0, x1 = e0 + 5, e1 - 4                  # 重畫的鍵兩端留白，跟原圖其他鍵一樣不碰字
    a = np.asarray(im).copy()
    a[700:716, e0:e1] = bg
    for y, v in ((707, 96), (708, 20), (709, 152)):
        a[y, x0:x1] = (v, v, v)
    return Image.fromarray(a)

def count_P(im, box):
    a = np.asarray(im.crop(box).convert("RGB")).astype(int)
    m = (a[:, :, 0] > 200) & (a[:, :, 1] > 100) & (a[:, :, 1] < 180) & (a[:, :, 2] < 80)
    cols = m.any(0); n = 0; prev = False
    for c in cols:
        if c and not prev: n += 1
        prev = c
    return n

# ---- 標號（沿用 build_redrawn_assets_v2.py 的避讓圓標） ----
RADIUS, RING, LEADER = 17, 5, (102, 102, 102)

def _is_bg(px, bg, tol=16):
    return all(abs(px[i] - bg[i]) <= tol for i in range(3))

def _clear(px, W, H, cx, cy, r, bg):
    rr = r + RING
    if cx-rr < 4 or cy-rr < 4 or cx+rr >= W-4 or cy+rr >= H-4: return False
    for dx in range(-rr, rr+1, 3):
        for dy in range(-rr, rr+1, 3):
            if dx*dx + dy*dy > rr*rr: continue
            if not _is_bg(px[cx+dx, cy+dy], bg): return False
    return True

def find_spot(im, ax, ay, r, bg):
    px = im.load(); W, H = im.size
    for dist in range(r + 14, 300, 10):
        best = None
        for ang in range(0, 360, 18):
            a = math.radians(ang)
            cx, cy = round(ax + dist*math.cos(a)), round(ay + dist*math.sin(a))
            if _clear(px, W, H, cx, cy, r, bg):
                score = cy + abs(cx - ax)*0.2
                if best is None or score < best[0]: best = (score, cx, cy)
        if best: return best[1], best[2], dist
    return None

ANCHORS = [
    (1017, 152),   # ① 高能磷酸鍵：ATP 第 2、3 個磷酸之間的 O
    (650, 700),    # ② ADP（核糖附近，整個分子）
    (250, 452),    # ③ 異化作用（左側綠框）
    (1371, 452),   # ④ ATP 水解驅動的化學功（燒瓶）
]

def add_markers(im, bg):
    out = im.copy(); d = ImageDraw.Draw(out)
    fp = r"C:\Windows\Fonts\arialbd.ttf"
    font = ImageFont.truetype(fp, 21) if os.path.exists(fp) else ImageFont.load_default()
    for idx, (ax, ay) in enumerate(ANCHORS, 1):
        spot = find_spot(out, ax, ay, RADIUS, bg)
        assert spot, f"#{idx} 找不到空白放標號"
        cx, cy, dist = spot
        if dist > RADIUS + 22:
            vx, vy = ax-cx, ay-cy; L = math.hypot(vx, vy) or 1
            d.line((cx + vx/L*(RADIUS+RING), cy + vy/L*(RADIUS+RING), ax, ay), fill=LEADER, width=2)
        d.ellipse((cx-RADIUS-RING, cy-RADIUS-RING, cx+RADIUS+RING, cy+RADIUS+RING), fill="white")
        d.ellipse((cx-RADIUS, cy-RADIUS, cx+RADIUS, cy+RADIUS), fill=(211, 39, 48), outline=(148, 15, 24), width=2)
        b = d.textbbox((0, 0), str(idx), font=font)
        d.text((cx-(b[2]-b[0])/2, cy-(b[3]-b[1])/2-2), str(idx), font=font, fill="white")
    return out

def to_site_jpg(png, jpg):
    Image.open(png).convert("RGB").resize((1400, 788), Image.LANCZOS).save(jpg, quality=92)
    print("wrote", jpg)

def main():
    if not os.path.exists(ORIG):
        shutil.copyfile(CLEAN, ORIG)
        print("original backup ->", ORIG)
    src = Image.open(ORIG).convert("RGB")
    assert count_P(src, (600, 640, 1000, 780)) == 1, "原圖 ADP 應該只有 1 個 P（不然不是這張錯圖）"

    clean = build_clean(src)
    # 自我檢查：ATP 3 個、ADP 2 個、Pi 1 個
    assert count_P(clean, (780, 89, 1140, 216)) == 3, "ATP 應有 3 個 P"
    assert count_P(clean, (600, 640, 1010, 780)) == 2, "ADP 應有 2 個 P"
    assert count_P(clean, (1100, 640, 1240, 780)) == 1, "Pi 應有 1 個 P"
    clean.save(CLEAN, optimize=True); print("wrote", CLEAN)
    add_markers(clean, bg_of(src)).save(LABEL, optimize=True); print("wrote", LABEL)

    to_site_jpg(CLEAN, os.path.join(FIG, "w12_atp_cycle.jpg"))
    to_site_jpg(LABEL, os.path.join(FIG, "labeled", "w12_atp_cycle.jpg"))

if __name__ == "__main__":
    main()
