# 課堂教學遊戲（Phaser 3）· 架構與 OhMyGame 接手流程

建立：2026-12-17。網址：`site/assets/games/index.html`（首頁「🕹 課堂教學遊戲」與第 1–8、13–17 週格子的「🕹 教學遊戲」）。共 13 款：W01–W08、W13–W17（W09 期中考週、W10–W12 未做）。

## 分工

| 角色 | 負責 | 現況 |
|---|---|---|
| Phaser 3（3.90.0，jsDelivr CDN 鎖版本） | canvas 內 2D 運作、動畫、觸控、碰撞 | 已完成 |
| Claude Code | 生化正確性（事實只取自該週投影片）、雙語文字、評量配分、成績上傳、網站整合 | 已完成；成績上傳已實作但**未在正式站測試** |
| OhMyGame | 場景、角色、美術 | **尚未接上**：這台電腦沒有安裝 OhMyGame，目前美術全部是程式繪製的幾何圖形 |
| GitHub Pages | 發布 | 檔案在 `site/` 內，推上 main 就會部署（尚未推送） |

## 檔案

```
site/assets/games/
  index.html            遊戲總覽（雙語卡片）
  kit/game-kit.js       共用核心：DOM 雙語介面、題目、結算、音效、成績雙寫
  kit/game-kit.css
  w01/ … w08/, w13/ … w17/  每週一款：index.html、game.js、art/manifest.json
  w14/tca-dispatcher.html  先前的非 Phaser 原型（保留，總覽頁底部有連結）
```

- 句子、題目、回饋一律放 DOM（中文換行與字型穩定），canvas 只放短標籤。
- 設計畫面：720×960 直立，手機優先；電腦/投影機置中顯示。
- 每款三關、約 4 分鐘、總分 100，結尾列出 4 條「今天記住」。

## 成績紀錄

沿用互動課程層 `bio_engine.js` 的雙寫契約：Firestore `biochem_results` + Supabase `interactions`（course_code `biochem-vi`），
`session_id = biovi_wNN_YYYYMMDD`、`game_id = wNN_game`、`game_name = 遊戲：<名稱>`、`client_meta.kind = phaser-game`。
教師儀表板以 `^w(\d+)` 判週，所以會自動出現在對應週次。

**測試模式**：網址加 `?nolog=1`，或在 localhost / file:// 開啟時自動不上傳（結算畫面顯示「🧪 測試模式」）。
其他測試參數：`?debug=1`（右下角狀態）、`?level=2`／`?level=3`（直接跳關）。

## 接上 OhMyGame（美術替換）

1. 安裝 OhMyGame（https://ohmygame.ai/download/windows ；Windows 版未簽章，SmartScreen 會警告），首次啟動接上模型提供者。
2. 在 OhMyGame：Settings → **MCP Server** 打開 → Connect，複製它給的 `claude mcp add ohmygame-studio …` 指令，在終端機執行；
   把它顯示的 Skill 資料夾複製到 Claude Code 的 skills。之後 Claude Code 就能呼叫 OhMyGame 的生圖、畫布與試玩工具。
3. 換圖方式（不用改程式）：把 PNG 放進該週 `art/`，檔名用遊戲裡的貼圖 key，並把 key 加進 `art/manifest.json`（例如 `["glucose","atp"]`）。
   `kit.artKey(scene,key,w,h,draw)` 會優先用 PNG，沒有才用程式繪圖。**目前各週 game.js 還沒有改用 artKey**；接上 OhMyGame 後，
   需要把要換圖的物件改成 `this.add.image(x,y,kit.artKey(...))`，並在 scene 的 `preload()` 呼叫 `kit.preloadArt(this,[keys])`。
4. 注意：AI 產圖可能有化學錯誤（見 W02 氫鍵的前例）。分子結構類的圖仍建議程式繪製；OhMyGame 適合角色、背景、按鈕等不帶化學資訊的美術。

## 離線備份（選用）

CDN 失敗時會改載 `kit/vendor/phaser.min.js`。若教室網路不穩，可放一份 Phaser 3.90.0 的 `phaser.min.js` 到該位置（約 1.2 MB）。

## 已知需人工確認

- 各遊戲的越南語由 AI 翻譯（投影片沒有的句子），建議請越南助教快速看過。
- 遊戲機制數字（計時、刻度、扣分）是設計值，不是課程事實；生化數字都取自投影片。
- W14 第 1 關只在兩次去羧步驟顯示 NADH（第三個 NADH、FADH₂、GTP 在第 2 關帳本出現），投影片沒有標出每一步的位置。
- W06 第 2 關受質卡上的「＋H/－H」標籤是遊戲化表示（投影片只說形狀、電荷、氫鍵要對得上）。
- 成績上傳（Firestore `biochem_results` + Supabase `interactions`）程式已寫好，但本機測試一律 nolog，從未真的寫入過。第一次上線後請先自己玩一場，再到老師儀表板確認有 `wNN_game` 紀錄。
- W02 第 2 關節奏慢，隨機自動測試沒跑完（非當機）；其餘 12 款都以隨機點擊跑到結算畫面、無錯誤。

## 測試時修掉的錯誤

- W14：提示文字索引錯位（6C→5C 顯示成 5C→4C；最後一步答錯會當機）。
- W06：第 1 關快速連點兩下會跳兩步而當機；第 3 關點到已消失的物件會當機。
- W05：第 2 關卡片做完後，肌紅素/血紅素按鈕仍可點而當機。
