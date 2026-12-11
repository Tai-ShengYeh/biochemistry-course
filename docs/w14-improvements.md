# 第 14 週教材改進（2026-12）

照第 13 週的做法檢查第 14 週：科學正確性、互動實驗、練習頁、手寫動畫位置、版面與標點。學生頁面在合併到 main 之後才會上線。

## 改了什麼

| 項目 | 檔案 | 內容 |
|---|---|---|
| 檸檬酸循環圖 | `tools/draw_w14_tca.py` → `site/assets/figures/w14_tca.jpg`、`labeled/`、`assets/redrawn/` | 原圖只畫 1 個 CO₂（少了異檸檬酸 → α-酮戊二酸那一個），又在琥珀醯CoA → 琥珀酸多畫一個 NADH（箭頭 4 個，框內寫 3 個），而且全英文。改成程式重畫：中文＋英文、八個中間物和碳數、兩步放 CO₂、三步 NADH、1 FADH₂、1 GTP（有些組織做 ATP）；入口（PDH）另外畫在左上，標明「不算在一圈裡」。標號 1–4 沿用 w18 複習頁的意義。 |
| 互動實驗 | `site/assets/animations/w14/ledger-lab.html` | 新的「循環帳本實驗室」：三個情境（一個葡萄糖的總帳、缺氧的心肌、做胺基酸的肝細胞），先預測才能開始，學生自己調氧氣、乙醯CoA 供應、拿中間物與回補；NAD⁺ 或草醯乙酸用完循環就停；迷思回饋、應用題、作答紀錄（`localStorage` 的 `tcaLog`）。舊的六幕動畫保留，投影片與實驗室都附連結。 |
| 投影片內容 | `site/vi-a2/w14.html` | 「故事接下去」加入口反應（放 1 CO₂、做 1 NADH）；「一圈的產物」箭頭改成＋（四樣東西是同一圈做的，不是一個變成下一個）；「整條路線盤點」加 FADH₂、CO₂ 欄與合計列（10 NADH、2 FADH₂、2 ATP＋2 GTP、6 CO₂＝葡萄糖的 6 個碳）。 |
| 練習頁 | `site/vi-a2/w14.html` | 「盤點」原本三個空白卡無法作答，改成三格數字＋核對與迷思回饋；O/X 四題可點選（「乙醯CoA 有 2 個碳」改成「帶進 2 個碳」，第 4 題改考「循環不直接用 O₂」）；「想一想」獨立一頁，兩題選擇；解說影片下方加作答框。 |
| 版面 | `site/vi-a2/w14.html` | 中文全形標點；頁碼移到左下（只改本週）。 |
| 手寫動畫 | `site/handwrite/w14-0*/player.html`、`site/handwrite/w14.html` | 和第 13 週一樣：拿掉裝飾、作答停頓要先寫答案、上一幕／下一幕直接播放；「動手驗證」與目錄頁連到新實驗。 |
| 互動講義 | `site/vi-a2/lessons/w14.html` | 中間物配對與排序補上漏掉的琥珀醯CoA。 |
| 其他 | `site/animations.html`、`site/teacher/w14-board.html` | 總覽頁的 W14 改放新實驗；教師板書「圖右上框」的文字改成新圖的「一圈的產物」。 |

## 手寫動畫的位置

| 位置 | 內容 |
|---|---|
| 互動實驗（`#/animation`）之後的 `#/handwrite` | 第 1、2 章：入口（丙酮酸 → 乙醯CoA）、一圈怎麼轉 |
| 「為什麼叫循環」頁（`#/cycle`） | 第 4 章連結（中間物抽用、回補與氧氣） |
| 「整條路線盤點」頁（`#/ledger`） | 第 3 章連結（每圈產物與每葡萄糖總帳） |

第 3、4 章播放器的「回本週投影片」回到對應的那一頁。

## 重跑工具前要注意

- `tools/integrate_handwrite.py`：`PLACEMENT` 加了第 14 週；`NOTES` 放每週 `#/handwrite` 頁的講者備註。對 `PLACEMENT` 裡的週次，複製原始播放器後會跑 `tools/patch_handwrite_player.py`，所以重跑不會把播放器改回去。這個修補可以重複跑（第二次不會再改）。
- `tools/embed_weekly_animations.py` 會跳過有 `ledger-lab.html` 的週次，第 14 週的實驗頁不會被改回 `simulation.html`。`site/animations.html` 的 W14 是手改的。
- `tools/build_redrawn_assets*.py` 會跳過 `DRAWN` 裡的 w14_tca；請用 `python -X utf8 tools/draw_w14_tca.py` 重畫（需要 CJK 字型，例如 Noto Sans CJK 或文泉驛正黑）。

## 測試

- jsdom：實驗室三個情境的成功與失敗路徑、應用題、作答紀錄、窄版版面；投影片的盤點、O/X、想一想與影片作答框；投影片裡的本機連結與 `#/` 錨點都存在。
- 播放器修補：套在第 13 週修改前的播放器上，結果和現在的第 13 週播放器完全相同（導覽列除外）。
- 這次沒有在真的瀏覽器裡看過投影片版面與手機寬度，請上線前在瀏覽器檢查一次（檢查清單見 `docs/w13-improvements.md`）。
