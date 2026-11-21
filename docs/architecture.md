# 系統架構與技術設計 (Architecture)

## 1. 資料架構與單向流動原則

專案遵循嚴格的單向資料流與本地優先原則：

```
[ data/presets/ (預設食物庫) ]
              │
              ▼
[ 使用者輸入 / 拍照辨識 ] ───▶ [ LocalStorage (單一真實來源) ]
                                          │
                                          ▼
                               [ useFitnessData Hook ]
                                          │
                        ┌─────────────────┴─────────────────┐
                        ▼                                   ▼
              [ 頂部儀表板 (進度條) ]               [ 早中晚三餐清單 (UI) ]
```

### 資料儲存鍵值（LocalStorage Keys）
* `fitness_diet_logs_v1`: 單日三餐資料字典 `{ [YYYY-MM-DD]: { breakfast: [], lunch: [], dinner: [] } }`
* `fitness_diet_targets_v1`: 每日三大營養素目標 `{ carbs: 200, protein: 130, fat: 50 }`
* `fitness_diet_favorites_v1`: 常用食物庫清單陣列
* `fitness_diet_gemini_api_key_v1`: Google Gemini API Key

---

## 2. AI 雙模式提示詞策略 (Gemini Vision Prompting)

| 模式 | 適用情境 | Prompt 策略重點 | 回傳格式 |
|---|---|---|---|
| **🏷️ 營養標示模式 (label)** | 包裝食品、乳清罐、超商雞胸肉背面 | 嚴格 OCR 表格讀取。優先抓取整包/整份總和，將每 100g 依總重自動換算為單包總值。 | 純 JSON `{ name, carbs, protein, fat, calories, servingInfo }` |
| **🍱 料理外觀模式 (dish)** | 便當、自助餐、麵食、餐廳外食 | 扮演專業運動營養師。分析食材組成比例、主要肉品熟重、主食碳水來源與烹調油脂估算。 | 純 JSON `{ name, carbs, protein, fat, calories, notes }` |

API 呼叫端點採用 `gemini-2.5-flash:generateContent`，回應強制要求 `responseMimeType: "application/json"` 與低溫（`temperature: 0.2`）以確保數值精準無雜質。

---

## 3. 前端技術選型

* **核心框架**：React 18 + Vite 6
* **樣式系統**：Tailwind CSS v4（透過 `@tailwindcss/vite` 原生支援）
* **圖示組件**：`lucide-react`
* **行動端適配**：Mobile-first 響應式佈局，大按鈕、防誤觸間距、支援 PWA/加入主畫面
