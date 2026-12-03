# Biochemistry redrawn figures W02-W17 (v2)

Canvas 1672x941, background #FDF8E8.
v2: number markers are placed in EMPTY background near each structure, connected by a thin
grey leader line, and never overlap drawn content. Every topic has both _clean and _labeled;
the labeled file is the clean base plus the marker layer only, so they are pixel-identical
except where markers/leaders sit.

## 化學結構圖（2026-12-03 新增，程式繪製）

`tools/chem_fig.py` + `tools/draw_w*_*.py`：分子由 SMILES 經 RDKit 產生並斷言分子式／反應式平衡，
Haworth 醣環手動定位並同樣斷言。只有 `_clean.png`（無標號版、不進標圖牆）；高度依內容而定，寬 1672。
w02_weak_acid、w03_zwitterion、w03_disulfide、w07_phosphorylation、w08_glycosidic、
w10_phospholipid、w11_dna_vs_rna、w14_citrate、w16_ketone_bodies、w16_transamination。
重畫：`cd tools && python draw_w11_dna_vs_rna.py`（會同時輸出 site/assets/figures 的 JPG）。
