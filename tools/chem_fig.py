#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
chem_fig.py — 化學結構圖共用工具（2026-12-03）。

原則：每個分子都由 SMILES 經 RDKit 產生，並斷言分子式，結構上不可能畫錯。
RDKit 不會畫 Haworth 環，醣環改由 haworth_* 手動定位，取代基用表格指定並同樣斷言分子式。

畫布沿用 assets/redrawn 規格：1672 寬、底色取自既有圖檔。
輸出：assets/redrawn/<name>_clean.png 以及 site/assets/figures/<name>.jpg（長邊 1400）。
"""
import io, os, re
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Circle
from PIL import Image, ImageChops
from rdkit import Chem
from rdkit.Chem import AllChem, Draw
from rdkit.Chem.Draw import rdMolDraw2D
from rdkit.Chem.rdMolDescriptors import CalcMolFormula

plt.rcParams["font.sans-serif"] = ["Microsoft JhengHei", "DejaVu Sans"]
plt.rcParams["axes.unicode_minus"] = False

HERE = os.path.dirname(os.path.abspath(__file__))
REDRAWN = os.path.join(HERE, "..", "assets", "redrawn")
FIGS = os.path.join(HERE, "..", "site", "assets", "figures")

BG = "#FDF8EE"                 # 取樣自 w11_nucleotide_clean.png
INK = "#1F1F1F"
RED, BLUE, ORANGE, GREEN, PURPLE, OLIVE = "#D01818", "#1F5FC4", "#E06A10", "#3F7A32", "#7A4AA0", "#8A7A00"
TINT = {"orange": "#FBDDBF", "blue": "#D5E2F5", "green": "#DCEBCB", "purple": "#E4DAF0",
        "red": "#F8D0CC", "yellow": "#F6E9A8"}

def _rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i+2], 16) / 255 for i in (0, 2, 4))

def formula(smiles):
    m = Chem.MolFromSmiles(smiles)
    assert m is not None, f"bad SMILES: {smiles}"
    return CalcMolFormula(m)

def check(smiles, expected):
    """斷言 SMILES 的分子式（含電荷，例如 C3H3O3-）。"""
    f = formula(smiles)
    assert f == expected, f"{smiles}: got {f}, expected {expected}"
    return smiles

def mol_image(smiles, highlight=None, bond_px=62, template=None, labels=None, rotate=0, coords=None):
    """RDKit 畫骨架式，回傳去背裁邊後的 PIL 影像。
    highlight: {SMARTS 或 atom-index tuple: tint 名稱}，在對應原子後面畫色圓。
    template : 另一個 SMILES，用來對齊方向（共同骨架畫在同一位置）。
    """
    m = Chem.MolFromSmiles(smiles)
    assert m is not None, smiles
    # labels: {atom-map 編號: 文字}，把 [*:n] 佔位原子畫成 R、CoA、蛋白質…
    for a in m.GetAtoms():
        n = a.GetAtomMapNum()
        if n:
            assert a.GetAtomicNum() == 0 and labels and n in labels, f"unlabelled placeholder in {smiles}"
            a.SetProp("_displayLabel", labels[n]); a.SetProp("_displayLabelW", labels[n]); a.SetAtomMapNum(0)
    if template is not None:
        t = Chem.MolFromSmiles(template)
        AllChem.Compute2DCoords(t)
        from rdkit.Chem import rdFMCS
        core = Chem.MolFromSmarts(rdFMCS.FindMCS([m, t], ringMatchesRingOnly=True).smartsString)
        tm = t.GetSubstructMatch(core)
        ref = Chem.RWMol(core)
        conf = Chem.Conformer(core.GetNumAtoms())
        for i, ti in enumerate(tm):
            conf.SetAtomPosition(i, t.GetConformer().GetAtomPosition(ti))
        ref.AddConformer(conf)
        AllChem.GenerateDepictionMatching2DStructure(m, ref.GetMol())
    elif coords is not None:
        # 手動座標（單位 = 一個鍵長，y 向上）；用於 RDKit 自動排版不理想的長鏈分子
        assert len(coords) == m.GetNumAtoms(), (len(coords), m.GetNumAtoms())
        conf = Chem.Conformer(m.GetNumAtoms())
        for i, (x, y) in enumerate(coords):
            conf.SetAtomPosition(i, (x * 1.5, y * 1.5, 0))
        m.AddConformer(conf)
        for b in m.GetBonds():
            d = conf.GetAtomPosition(b.GetBeginAtomIdx()).Distance(conf.GetAtomPosition(b.GetEndAtomIdx())) / 1.5
            assert 0.9 < d < 1.1, f"bond {b.GetBeginAtomIdx()}-{b.GetEndAtomIdx()} length {d:.2f}"
    else:
        AllChem.Compute2DCoords(m)
    hl_atoms, hl_cols, hl_rad = [], {}, {}
    for key, tint in (highlight or {}).items():
        if isinstance(key, str):
            patt = Chem.MolFromSmarts(key)
            idxs = [i for match in m.GetSubstructMatches(patt) for i in match]
            assert idxs, f"highlight {key} not found in {smiles}"
        else:
            idxs = list(key)
        for i in idxs:
            hl_atoms.append(i); hl_cols[i] = _rgb(TINT[tint]); hl_rad[i] = 0.55
    W = H = 2400 if coords is not None else 1400
    d = rdMolDraw2D.MolDraw2DCairo(W, H)
    o = d.drawOptions()
    o.setBackgroundColour((*_rgb(BG), 1))
    o.fixedBondLength = bond_px
    o.bondLineWidth = 3 if coords is None else 4
    o.scaleBondWidth = False
    o.minFontSize = o.maxFontSize = int(bond_px * 0.50)
    o.padding = 0.02
    o.rotate = rotate
    o.explicitMethyl = True
    o.additionalAtomLabelPadding = 0.12
    o.updateAtomPalette({6: _rgb(INK), 7: _rgb(BLUE), 8: _rgb(RED), 15: _rgb(ORANGE),
                         16: _rgb(OLIVE), 1: _rgb(INK)})
    o.highlightBondWidthMultiplier = 1
    d.DrawMolecule(m, highlightAtoms=hl_atoms, highlightAtomColors=hl_cols,
                   highlightBonds=[], highlightAtomRadii=hl_rad)
    d.FinishDrawing()
    im = Image.open(io.BytesIO(d.GetDrawingText())).convert("RGB")
    bg = Image.new("RGB", im.size, tuple(int(c * 255) for c in _rgb(BG)))
    box = ImageChops.difference(im, bg).getbbox()
    assert box and box[0] > 2 and box[1] > 2 and box[2] < W - 2 and box[3] < H - 2, "molecule clipped"
    pad = 14
    im = im.crop((box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad))
    # 純背景像素設為透明，貼上後不會蓋住面板邊框
    diff = ImageChops.difference(im, Image.new("RGB", im.size, bg.getpixel((0, 0)))).convert("L")
    im = im.convert("RGBA"); im.putalpha(diff.point(lambda v: 0 if v == 0 else 255))
    # 每個原子在裁切後影像中的像素座標，供外部畫底色/標註用
    im.info["atoms"] = [(d.GetDrawCoords(i).x - (box[0] - pad), d.GetDrawCoords(i).y - (box[1] - pad))
                        for i in range(m.GetNumAtoms())]
    return im

def atoms(smiles_list):
    """多個 SMILES 的原子總數 + 總電荷（佔位原子 * 也算），用來檢查反應式平衡。"""
    tot = {}
    for smi in smiles_list:
        m = Chem.AddHs(Chem.MolFromSmiles(smi))
        for a in m.GetAtoms():
            tot[a.GetSymbol()] = tot.get(a.GetSymbol(), 0) + 1
        tot["charge"] = tot.get("charge", 0) + Chem.GetFormalCharge(m)
    return tot

def balanced(lhs, rhs):
    a, b = atoms(lhs), atoms(rhs)
    assert a == b, f"反應式不平衡: {a} vs {b}"

class Canvas:
    """1672 x h 畫布；座標用像素（原點左上）。"""
    def __init__(self, h=941, w=1672):
        self.w, self.h = w, h
        self.fig = plt.figure(figsize=(w / 100, h / 100), dpi=100)
        self.fig.patch.set_facecolor(BG)
        self.ax = self.fig.add_axes([0, 0, 1, 1])
        self.ax.set_xlim(0, w); self.ax.set_ylim(h, 0); self.ax.axis("off")

    def paste(self, im, cx, cy, scale=1.0):
        """把影像中心放在 (cx, cy)。回傳 (x0, y0, x1, y1)。"""
        w, h = im.size[0] * scale, im.size[1] * scale
        ext = (cx - w / 2, cx + w / 2, cy + h / 2, cy - h / 2)
        assert ext[0] >= 0 and ext[1] <= self.w and ext[3] >= 0 and ext[2] <= self.h, f"paste out of canvas {ext}"
        self.ax.imshow(im, extent=ext, zorder=2, interpolation="bilinear")
        self.ax.set_xlim(0, self.w); self.ax.set_ylim(self.h, 0)
        return ext[0], ext[3], ext[1], ext[2]

    def text(self, x, y, s, size=26, color=INK, weight="bold", ha="center", va="center", **kw):
        return self.ax.text(x, y, s, fontsize=size, color=color, fontweight=weight, ha=ha, va=va, zorder=6, **kw)

    def panel(self, x0, y0, x1, y1, tint=None, edge="#D9CFB8"):
        self.ax.add_patch(FancyBboxPatch((x0, y0), x1 - x0, y1 - y0, boxstyle="round,pad=0,rounding_size=22",
                                         fc=TINT[tint] if tint else BG, ec=edge, lw=2, zorder=0.5,
                                         alpha=0.55 if tint else 1))

    def blob(self, x, y, r, tint):
        self.ax.add_patch(Circle((x, y), r, fc=TINT[tint], ec="none", zorder=1))

    def line(self, a, b, color=INK, lw=3, ls="-", z=3):
        self.ax.plot([a[0], b[0]], [a[1], b[1]], color=color, lw=lw, ls=ls, zorder=z, solid_capstyle="round")

    def arrow(self, a, b, color=INK, lw=3, both=False):
        self.ax.annotate("", xy=b, xytext=a, zorder=5,
                         arrowprops=dict(arrowstyle="<|-|>" if both else "-|>", color=color, lw=lw,
                                         mutation_scale=26, shrinkA=0, shrinkB=0))

    def atom(self, x, y, s, color=INK, size=27, tint=None):
        self.ax.text(x, y, s, ha="center", va="center", fontsize=size, color=color, fontweight="bold", zorder=6,
                     bbox=dict(boxstyle="round,pad=0.10", fc=TINT[tint] if tint else BG, ec="none"))

    def row(self, items, cy, x0=40, x1=None, gap=34, cap_dy=34, sym_size=44):
        """橫排一列：items 為 ("mol", image, 標題, 顏色[, 副標]) 或 ("sym", 文字[, 顏色])。
        自動置中、標題放在最高分子下方。回傳每個項目的中心 x。"""
        x1 = x1 or self.w - 40
        widths = []
        for it in items:
            if it[0] == "mol":
                widths.append(it[1].size[0])
            elif it[0] == "arrow":
                widths.append(it[1])
            else:
                widths.append(sym_size * 0.62 * max(1, len(it[1].replace("$", "").replace("_", "").replace("{", "").replace("}", "").replace("^", ""))) + 8)
        total = sum(widths) + gap * (len(items) - 1)
        assert total <= x1 - x0, f"row too wide: {total:.0f} > {x1 - x0}"
        hmax = max([it[1].size[1] for it in items if it[0] == "mol"] or [0])
        x = (x0 + x1) / 2 - total / 2
        xs = []
        for it, w in zip(items, widths):
            cx = x + w / 2; xs.append(cx)
            if it[0] == "mol":
                self.paste(it[1], cx, cy)
                if len(it) > 2 and it[2]:
                    self.text(cx, cy + hmax / 2 + cap_dy, it[2], size=23, color=it[3] if len(it) > 3 and it[3] else INK)
                if len(it) > 4 and it[4]:
                    self.text(cx, cy + hmax / 2 + cap_dy + 40, it[4], size=20, color="#555555", weight="normal")
            elif it[0] == "arrow":
                self.arrow((x + 6, cy - (8 if it[2] else 0)), (x + w - 6, cy - (8 if it[2] else 0)))
                if it[2]:
                    self.arrow((x + w - 6, cy + 8), (x + 6, cy + 8))
                if len(it) > 3 and it[3]:
                    self.text(cx, cy - 44, it[3], size=20, color="#555555", weight="normal")
                if len(it) > 4 and it[4]:
                    self.text(cx, cy + 44, it[4], size=20, color="#555555", weight="normal")
            else:
                self.text(cx, cy, it[1], size=sym_size, color=it[2] if len(it) > 2 else INK)
            x += w + gap
        return xs

    def save(self, name, jpg=True):
        os.makedirs(REDRAWN, exist_ok=True)
        p = os.path.join(REDRAWN, f"{name}_clean.png")
        self.fig.savefig(p, facecolor=BG, dpi=100)
        plt.close(self.fig)
        im = Image.open(p).convert("RGB")
        assert im.size == (self.w, self.h), im.size
        if jpg:
            k = 1400 / max(im.size)
            im.resize((round(im.size[0] * k), round(im.size[1] * k)), Image.LANCZOS).save(
                os.path.join(FIGS, f"{name}.jpg"), quality=88, optimize=True)
        print("wrote", name, im.size)
        return p

# ---------- Haworth 環 ----------
def _count(groups):
    """由取代基字串清單計算原子數，例如 ['OH','H','CH2OH'] -> {'C':1,'H':5,'O':2}。"""
    tot = {}
    for g in groups:
        for el, n in re.findall(r"([A-Z][a-z]?)(\d*)", g):
            tot[el] = tot.get(el, 0) + (int(n) if n else 1)
    return tot

def _fmt(c):
    return "".join(f"{el}{c[el] if c[el] > 1 else ''}" for el in ("C", "H", "N", "O", "P", "S") if c.get(el))

def haworth_formula(n_ring_c, subs):
    """環上 n_ring_c 個碳 + 1 個環氧 + 取代基 -> 分子式字串。"""
    c = _count([g for pair in subs.values() for g in pair if g])
    c["C"] = c.get("C", 0) + n_ring_c
    c["O"] = c.get("O", 0) + 1
    return _fmt(c)

def pretty(g):
    """數字轉下標（mathtext；JhengHei 沒有 Unicode 下標字形）。"""
    return re.sub(r"(?<=[A-Za-z\)])(\d+)", lambda m: "$_{" + m.group(1) + "}$", g)

def furanose(cv, cx, cy, subs, s=1.0, hl=None, primes=True, labels=True):
    """呋喃醣 Haworth 式，方向與 w11_nucleotide 相同（O 在上、C1′ 在右）。
    subs: {'1':(上,下), '2':(上,下), '3':(上,下), '4':(上,下)}；H 可寫 'H' 或 ''（不畫）。
    hl  : {(位置, 'up'|'down'): tint}
    """
    P = {"O": (cx, cy - 78 * s), "1": (cx + 122 * s, cy - 22 * s), "2": (cx + 70 * s, cy + 78 * s),
         "3": (cx - 70 * s, cy + 78 * s), "4": (cx - 122 * s, cy - 22 * s)}
    cv.line(P["4"], P["O"], lw=3); cv.line(P["O"], P["1"], lw=3)
    cv.line(P["1"], P["2"], lw=5); cv.line(P["2"], P["3"], lw=7); cv.line(P["3"], P["4"], lw=5)
    cv.atom(*P["O"], "O", RED)
    L = 78 * s
    for pos, (up, down) in subs.items():
        x, y = P[pos]
        for g, sign, key in ((up, -1, "up"), (down, 1, "down")):
            if not g or g.startswith("("):      # '(H)'：算進分子式但不畫
                continue
            end = (x, y + sign * L)
            cv.line((x, y), end)
            col = RED if "O" in g else (BLUE if "N" in g else INK)
            txt = pretty(g)
            if g == "CH2OH":
                txt, col = pretty("HOCH2" if pos == "4" else "CH2OH"), INK
            tint = (hl or {}).get((pos, key))
            if tint:
                cv.blob(end[0], end[1] + sign * 18 * s, 46 * s, tint)
            cv.atom(end[0] - (26 * s if g == "CH2OH" and pos == "4" else 0), end[1] + sign * 18 * s, txt, col, tint=tint)
        if labels:
            dx = {"1": 30, "2": 34, "3": -34, "4": -30}[pos] * s
            dy = {"1": 6, "2": -22, "3": -22, "4": 6}[pos] * s
            cv.text(x + dx, y + dy, pos + ("′" if primes else ""), size=19, color="#555555", weight="normal")
    return P

def pyranose(cv, cx, cy, subs, s=1.0, hl=None, labels=("1", "4"), skip=()):
    """吡喃醣 Haworth 式：O 在右後、C1 在右、C4 在左、C6 接在 C5 上方。
    subs: {'1'..'5': (上, 下)}；skip: 不畫的 (位置, 'up'|'down')（給醣苷鍵用）。回傳頂點座標。
    """
    P = {"5": (cx - 58 * s, cy - 62 * s), "O": (cx + 62 * s, cy - 62 * s), "1": (cx + 132 * s, cy + 8 * s),
         "2": (cx + 62 * s, cy + 78 * s), "3": (cx - 62 * s, cy + 78 * s), "4": (cx - 132 * s, cy + 8 * s)}
    cv.line(P["4"], P["5"], lw=3); cv.line(P["5"], P["O"], lw=3); cv.line(P["O"], P["1"], lw=3)
    cv.line(P["1"], P["2"], lw=5); cv.line(P["2"], P["3"], lw=7); cv.line(P["3"], P["4"], lw=5)
    cv.atom(*P["O"], "O", RED)
    L = 66 * s
    for pos, (up, down) in subs.items():
        x, y = P[pos]
        for g, sign, key in ((up, -1, "up"), (down, 1, "down")):
            if not g or g.startswith("(") or (pos, key) in skip:
                continue
            end = (x, y + sign * L)
            cv.line((x, y), end)
            col = RED if g == "OH" else INK
            txt = pretty(g)
            if g == "CH2OH":
                txt = pretty("CH2OH")
            tint = (hl or {}).get((pos, key))
            if tint:
                cv.blob(end[0], end[1] + sign * 16 * s, 42 * s, tint)
            cv.atom(end[0] + (22 * s if g == "CH2OH" else 0), end[1] + sign * 16 * s, txt, col,
                    size=24 if s >= 0.9 else 20, tint=tint)
        if labels and pos in labels:
            dx = {"1": 24, "2": 26, "3": -26, "4": -24, "5": -24}[pos] * s
            dy = {"1": -18, "2": -20, "3": -20, "4": -18, "5": 18}[pos] * s
            cv.text(x + dx, y + dy, pos, size=17, color="#555555", weight="normal")
    return P
