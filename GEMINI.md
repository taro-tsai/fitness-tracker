# 健身飲食紀錄 — 工作邏輯

個人宏量營養素與熱量追蹤系統。
目標：讓健身新手以最簡潔、直覺的方式掌握每日碳水化合物、蛋白質、脂肪與總熱量攝取，並藉由 AI 影像辨識大幅降低飲食記錄門檻。
使用者是健身新手，溝通與說明一律使用繁體中文（台灣習慣用語）。

## 核心原則

0. **需求討論與前置對齊機制**：當使用者提出任何想法、意見或任務時，**切勿直接動工**。必須先闡述理解、對齊雙方想法，並在事前清楚說明需要使用者提供的東西（帳號、授權、前置設定等），確認無誤後方可執行。
1. **單一真實來源是瀏覽器 LocalStorage**。所有三餐飲食記錄、自訂常用食物庫、每日目標與 API Key 皆安全保存在個人本機瀏覽器中。
2. **資料單向流動**，不可逆向修改：

   ```
   data/presets/ (預設庫)  ┐
                           ├─▶  LocalStorage (核心真實來源)  ─▶  React UI / 儀表板 (衍生展示)
   手動輸入 / AI 拍照辨識  ┘
   ```
3. **衍生物可隨時刪除重建**：`dist/` 打包產物並非資料來源，隨時可透過 `npm run build` 重建。
4. **常用庫自動沉澱**：新食物輸入時預設勾選「存入常用清單」，之後在首頁可「一鍵秒加入」，消滅重複打字的摩擦力。
5. **雙模 AI 影像專注度**：拍照前讓使用者切換「標籤模式」或「料理外觀模式」，由專屬提示詞分別處理 OCR 表格提取或外食熱量估算。
6. **本機隱私保證**：純前端架構，使用者填入的 Google Gemini API Key 僅留存於本機 LocalStorage，呼叫直接發往 Google 官方 API，不經過任何第三方中繼主機。

## 目錄說明

| 路徑 | 內容 | 可否手動修改 |
|---|---|---|
| `GEMINI.md` | 本專案核心工作邏輯與規範文檔 | 可 |
| `CLAUDE.md` | 與 GEMINI.md 同步的工作邏輯文檔 | 可 |
| `README.md` | 專案簡介、目錄表、資料流向與快速啟動指南 | 可 |
| `docs/requirements.md` | 需求規格、功能清單與設計決策 | 可 |
| `docs/architecture.md` | 系統架構、LocalStorage 鍵值規範與 Gemini Vision 提示詞工程 | 可 |
| `data/presets/default_foods.json` | 台灣常見健身食物預設清單（舒肥雞胸、茶葉蛋、地瓜、乳清等） | 可，新增預設常用食物改這裡 |
| `data/schema/models.json` | 核心資料結構 JSON Schema 定義 | 可，資料欄位調整時同步更新 |
| `scripts/run_tunnel.ps1` | Cloudflare Quick Tunnel 安全加密通道啟動腳本 | 可 |
| `scripts/dev_server.bat` | 本地伺服器啟動腳本 | 可 |
| `啟動.bat` | 根目錄雙擊啟動捷徑 | 否，指向 scripts 腳本 |
| `src/components/` | React 介面組件（Header、MealSection、Modal 等） | 可 |
| `src/hooks/useFitnessData.js` | 核心狀態管理與 LocalStorage 同步 Hook | 可 |
| `src/services/geminiVision.js` | Gemini Vision API 雙模式呼叫服務 | 可 |
| `dist/` | Vite 生產環境編譯產物 | 否，由 `npm run build` 產生 |

## 核心資料格式規格

### 食物品項（`FoodItem`）
每項記錄於三餐中的食物物件：

| 欄位 | 類型 | 說明 |
|---|---|---|
| `id` | 字串 | 唯一識別碼，格式為 `food-{timestamp}-{random}` |
| `name` | 字串 | 食物品項名稱（例如：超商經典黑胡椒雞胸肉） |
| `protein` | 浮點數 | 蛋白質克數 (g)，計算熱量時 × 4 kcal |
| `carbs` | 浮點數 | 碳水化合物克數 (g)，計算熱量時 × 4 kcal |
| `fat` | 浮點數 | 脂肪克數 (g)，計算熱量時 × 9 kcal |
| `calories` | 整數 | 總熱量 (kcal)，公式：`碳水×4 + 蛋白質×4 + 脂肪×9` |
| `notes` | 字串 | 備註說明（例如：去皮、半糖、AI 估算食材組成） |
| `addedAt` | ISO 時間 | 加入紀錄的時間戳記 |

### 單日飲食紀錄（`DayLog`）
LocalStorage 鍵值 `fitness_diet_logs_v1` 下以日期為鍵（`YYYY-MM-DD`）：
```json
{
  "breakfast": [ /* FoodItem[] */ ],
  "lunch": [ /* FoodItem[] */ ],
  "dinner": [ /* FoodItem[] */ ]
}
```

### 每日目標設定（`Targets`）
LocalStorage 鍵值 `fitness_diet_targets_v1`：
```json
{
  "carbs": 200,
  "protein": 130,
  "fat": 50
}
```
目標總熱量由程式動態衍生：`targets.carbs * 4 + targets.protein * 4 + targets.fat * 9`。

## 操作流程

```bash
# 1. 本地開發與熱重載
npm run dev

# 2. 正式環境編譯打包（產出至 dist/）
npm run build

# 3. 預覽正式打包結果
npm run preview

# 4. 手機專屬 HTTPS 加密通道（透過 Cloudflare 穿透）
powershell -ExecutionPolicy Bypass -File scripts/run_tunnel.ps1
```

## 介面與功能規則

1. **色彩語意統一**：
   * 🥩 **蛋白質**：活力紅 / 玫瑰色（`rose-500`）
   * 🍚 **碳水化合物**：溫暖黃 / 金黃色（`amber-500`）
   * 🥑 **脂肪**：健康綠 / 青綠色（`emerald-500`）
   * 🔥 **總熱量**：活力橘 / 對比漸層（`orange-500` / `slate-900`）
2. **手機單手操作優先**：
   * 常用食物標籤橫向滑動列置於各餐小計下方，單手點擊直接入帳。
   * 日期切換按鈕間距寬敞，防誤觸。
3. **無冗餘文字**：介面以純粹的數字、進度條與清晰色彩傳達狀態，不添加過多冗長說明。
4. **即時微調彈性**：無論是手動新增還是 AI 辨識，所有數值在送出前皆可直接點擊修改，系統並自動連動熱量計算。
