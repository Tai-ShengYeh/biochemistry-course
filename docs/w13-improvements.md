# 第 13 週教材改進（2026-12）

依《生化課第 13 週教學頁評估與改進建議》修改。學生頁面在合併到 main 之後才會上線。

## 改了什麼

| 項目 | 檔案 | 內容 |
|---|---|---|
| 乳酸與痠痛 | `site/vi-a2/w13.html`、`site/vi-a2/lessons/w13.html` | 「運動後痠＝乳酸堆積」改成「缺氧時肌肉做乳酸；隔天痠痛不是乳酸」，和手寫動畫第 4 章、解說影片一致。 |
| 糖解途徑圖 | `tools/draw_w13_glycolysis.py` → `site/assets/figures/w13_glycolysis.jpg`、`labeled/`、`assets/redrawn/` | 程式重畫：十步都有（含醛縮酶裂解、DHAP 與 TPI），Pᵢ 是 GAPDH 的反應物，收穫期是 ADP → ATP，不畫結構式。標號 1–4 沿用 w18 複習頁的意義。 |
| 互動實驗 | `site/assets/animations/w13/ledger-lab.html` | 新的「糖解帳本實驗室」：三個情境、先預測才能開始、學生自己調條件、NAD⁺ 庫存用完糖解就停、迷思回饋、應用題、作答紀錄。舊的六幕動畫保留，投影片附連結。 |
| 練習頁 | `site/vi-a2/w13.html` | 流程排序改成點卡排序並給回饋；兩題「哪一期花／賺 ATP」；O/X 四題可點選並即時回饋；解說影片下方加作答框。 |
| 版面 | `site/vi-a2/w13.html` | 中文全形標點；頁碼移到左下，不再蓋住「下一頁」箭頭（只改本週）。 |
| 手寫動畫 | `site/handwrite/w13-0*/player.html` | 拿掉紙膠帶、星星、螺旋裝飾；作答停頓時要先寫答案才能繼續，下一幕會顯示自己的答案；按「上一幕／下一幕」會直接播放，不再是空白畫面；「動手驗證」連到新實驗。 |

## 重跑工具前要注意

- `tools/build_learning_labs.cjs` 只會重寫 `w13/simulation.html`（舊版），不會動 `ledger-lab.html`。
- `tools/embed_weekly_animations.py` 現在會跳過有 `ledger-lab.html` 的週次，第 13 週的實驗頁不會被改回 `simulation.html`。
- `tools/integrate_handwrite.py` 會用原始素材包覆蓋 `site/handwrite/`，但對 `PLACEMENT` 裡的週次（13、14）會再跑 `tools/patch_handwrite_player.py`，播放器的修改會保留（2026-12-11 起）。
- `tools/build_redrawn_assets*.py` 會跳過 `DRAWN` 裡的 w13_glycolysis；請用 `python -X utf8 tools/draw_w13_glycolysis.py` 重畫。

## 每週教材檢查清單

1. 每頁一個重點；關鍵句和圖說都經過科學校對（和影片、手寫動畫說法一致）。
2. 圖：步驟完整、反應物與產物方向正確、標號與複習頁一致。
3. 互動：先預測才能操作；學生自己改變數；回饋針對迷思，不只說「再想一次」；最後有應用題。
4. 練習頁可以作答並立即回饋。
5. 中文用全形標點；越南語行保留半形。
6. 頁碼、按鈕不互相遮住；手機寬度可操作；按鈕在按下後看得出狀態。
7. 打開瀏覽器主控台，沒有錯誤訊息。

## 手寫動畫的位置（2026-12-11）

照「預測 → 操作 → 解釋」的順序，把手寫動畫從投影片最後一頁搬進課程中間：

| 位置 | 內容 |
|---|---|
| 互動實驗（`#/animation`）之後的 `#/handwrite` | 第 1、2 章：位置與兩期、ATP 與 NADH 帳（解釋剛做的實驗） |
| 「三個調控點」頁（`#/regulation`） | 第 3 章連結 |
| 「發酵的目的」頁（`#/fermentation`） | 第 4 章連結 |

- 實驗頁的「回本週課程」與實驗室內的返回按鈕都改到 `#/handwrite`（`learning-lab-route.js` 讀 `data-return-to`，其他週不受影響）。
- 第 3、4 章播放器的「回本週投影片」回到對應的那一頁。
- `tools/integrate_handwrite.py` 的 `PLACEMENT` 記下這個位置，重跑時會放回同樣的地方；其他週仍放在最後一頁。

第 14 週用同樣的做法，見 `docs/w14-improvements.md`。
