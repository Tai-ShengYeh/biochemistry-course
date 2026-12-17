#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
fix_w15_w17_figures.py — 修正 W15、W17 三張圖的科學錯誤（只改局部，標號位置不動）。

w15_chemiosmosis
  - 刪除 Q 上方的 H⁺ 泵箭頭（只有 I、III、IV 泵 H⁺）
  - 「Energy coupling」左箭頭由 FADH2/複合體 II（不泵 H⁺）改指複合體 I
  - FADH2 → FAD 補上箭頭
w15_etc
  - 複合體 IV 下方 2 H⁺ 改為「進入」（½O2 + 2H⁺ + 2e⁻ → H2O）
  - 圖例刪除「(from matrix to intermembrane space)」，因為 ATP 合成酶的紅箭頭方向相反
w17_fed_fasted
  - 腦：酮體使用 ↓ 改 ↑；早期葡萄糖使用 ↓ 改 ↔；葡萄糖線補箭頭
  - 飽食肝臟：刪除「→ Glucose」（飽食時肝臟不放出葡萄糖）
  - 飽食肌肉、脂肪：葡萄糖／FA 箭頭改為進入組織
  - 飢餓肌肉：游離脂肪酸、酮體箭頭改為由血液進入肌肉

輸入：assets/redrawn/_<圖名>_orig_{clean,labeled}.png（首次執行時備份）
輸出：assets/redrawn/<圖名>_{clean,labeled}.png、site/assets/figures/[labeled/]<圖名>.jpg
"""
import shutil
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
RED, FIG = ROOT / "assets/redrawn", ROOT / "site/assets/figures"
BLACK, ORANGE, ORANGE2 = (12, 12, 12), (222, 104, 8), (217, 92, 6)


def erase(im, box, left_only=False):
    """用方框左右兩側的底色內插補平，並加上細微紙紋。"""
    x0, y0, x1, y1 = box
    a = np.asarray(im).astype(float)
    k = 6
    def edge(c):  # 每列邊緣色，沿 y 平滑
        e = np.median(a[y0:y1, c:c + k], axis=1)
        p = np.pad(e, ((4, 4), (0, 0)), "edge")
        return np.stack([p[i:i + 9].mean(0) for i in range(len(e))])
    l = edge(x0 - k)
    r = l if left_only else edge(x1)
    t = np.linspace(0, 1, x1 - x0)[None, :, None]
    n = np.random.default_rng(1).normal(0, 1.0, (y1 - y0, x1 - x0, 1))
    out = np.clip(l[:, None] * (1 - t) + r[:, None] * t + n, 0, 255).astype("uint8")
    im.paste(Image.fromarray(out), (x0, y0))


def flip(im, box, how):
    im.paste(how(im.crop(box)), box[:2])


def shape(im, fn, z=4):
    """4 倍超取樣畫向量圖形。"""
    layer = Image.new("RGBA", (im.width * z, im.height * z))
    fn(ImageDraw.Draw(layer), z)
    layer = layer.resize(im.size, Image.LANCZOS)
    im.paste(layer, (0, 0), layer)


def head(d, z, tip, ang, size, col, half=None):
    """箭頭：tip 為尖端，ang 為前進方向（度，0=右、90=下）。"""
    half = half or size * .42
    c, s = np.cos(np.radians(ang)), np.sin(np.radians(ang))
    bx, by = tip[0] - size * c, tip[1] - size * s
    d.polygon([(tip[0] * z, tip[1] * z), ((bx - half * s) * z, (by + half * c) * z),
               ((bx + half * s) * z, (by - half * c) * z)], fill=col)


def chemiosmosis(im):
    src = im.copy()
    erase(im, (458, 317, 483, 397))
    # 膜內那一段：搬右邊相鄰兩個磷脂頭之間的一條過來
    w, h, dx = 12, 46, 23
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).rectangle((2, 0, w - 3, h), fill=255)
    im.paste(src.crop((463 + dx, 395, 463 + dx + w, 395 + h)), (463, 395),
             mask.filter(ImageFilter.GaussianBlur(1)))
    erase(im, (320, 668, 461, 752), left_only=True)  # 右邊緊貼文字框

    def draw(d, z):
        d.line([(464.5 * z, 442 * z), (470.5 * z, 442 * z)], fill=(38, 52, 84), width=2 * z)  # Q 外框上的紅點
        p0, p1, p2 = np.array((461, 748)), np.array((283, 738)), np.array((273, 590))
        for t in np.linspace(0, 1, 900):
            x, y = (1 - t) ** 2 * p0 + 2 * t * (1 - t) * p1 + t * t * p2
            d.ellipse(((x - 1.6) * z, (y - 1.6) * z, (x + 1.6) * z, (y + 1.6) * z), fill=ORANGE)
        head(d, z, (272, 573), 266, 19, ORANGE, 8.5)
        head(d, z, (427, 621), 80, 17, BLACK, 7)
    shape(im, draw)


def etc(im):
    flip(im, (1147, 518, 1168, 616), ImageOps.flip)
    erase(im, (1150, 517, 1165, 521))
    erase(im, (1434, 808, 1624, 858))


def fed_fasted(im):
    erase(im, (414, 256, 568, 286))
    flip(im, (470, 460, 524, 481), ImageOps.mirror)
    flip(im, (479, 660, 525, 682), ImageOps.mirror)
    for y in (591, 635):
        flip(im, (1029, y, 1071, y + 20), ImageOps.mirror)
    flip(im, (1199, 782, 1217, 800), ImageOps.flip)
    erase(im, (1200, 755, 1216, 775))

    def draw(d, z):
        d.line([(1203 * z, 765 * z), (1213 * z, 765 * z)], fill=ORANGE2, width=2 * z)
        head(d, z, (1199.5, 765), 180, 6, ORANGE2, 4)
        head(d, z, (1216.5, 765), 0, 6, ORANGE2, 4)
        head(d, z, (1063, 743.5), 0, 13, ORANGE2, 6.5)
    shape(im, draw)


def main():
    for name, fn in [("w15_chemiosmosis", chemiosmosis), ("w15_etc", etc), ("w17_fed_fasted", fed_fasted)]:
        for kind in ("clean", "labeled"):
            png, orig = RED / f"{name}_{kind}.png", RED / f"_{name}_orig_{kind}.png"
            if not orig.exists():
                shutil.copy2(png, orig)
            im = Image.open(orig).convert("RGB")
            fn(im)
            im.save(png, optimize=True)
            jpg = FIG / ("labeled" if kind == "labeled" else "") / f"{name}.jpg"
            im.resize((1400, 788), Image.LANCZOS).save(jpg, quality=90, optimize=True)
            print("wrote", png.name, jpg.relative_to(ROOT))


if __name__ == "__main__":
    main()
