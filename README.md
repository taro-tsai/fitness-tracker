# 健身飲食紀錄 — 個人宏量營養與熱量追蹤系統

> 🌐 **免開電腦線上網址 (GitHub Pages)**：[https://taro-tsai.github.io/fitness-tracker/](https://taro-tsai.github.io/fitness-tracker/)

資料來源：使用者手動輸入、常用食物庫、Google Gemini Vision 雙模圖片辨識。目標是讓健身新手清晰掌握每日碳水、蛋白質、脂肪攝取與熱量赤字/盈餘，建立系統性飲食控制習慣。

## 目錄說明

| 目錄 / 檔案 | 用途 | 可否手動修改 |
|---|---|---|
| `GEMINI.md` / `CLAUDE.md` | **工作邏輯核心**：核心原則、資料結構規格、操作規範與 UI 規則 | 可 |
| `docs/requirements.md` | 需求說明：三大營養素目標、分餐分流、雙模拍照規格清單 | 可 |
| `docs/architecture.md` | 技術架構：LocalStorage 單向資料流、Gemini Vision 提示詞工程 | 可 |
| `data/presets/default_foods.json` | 台灣常見超商與健身食物預設清單（雞胸肉、茶葉蛋、地瓜、豆漿等） | 可 |
| `data/schema/models.json` | 核心資料結構規格定義（FoodItem、DayLog、Targets） | 可 |
| `scripts/` | 維運工具：本地伺服器、Cloudflare HTTPS 穿透通道腳本 | 可 |
| `src/` | 前端 React 應用程式原始碼（Components、Hooks、Services） | 可 |
| `dist/` | 正式環境編譯產物，由建置工具自動產生 | 否，由腳本重建 |
| `啟動.bat` | 根目錄雙擊啟動捷徑 | 否 |

## 流程

```
[ data/presets/ ] ──┐
                    ├──▶ [ LocalStorage (核心資料庫) ] ──▶ [ React 儀表板 & 三餐卡片 (衍生畫面) ]
[ 手動 / AI 拍照 ] ──┘
```

完整工作邏輯見 `GEMINI.md`。

---

## 快速啟動

### 方式 1：Windows 雙擊啟動
直接雙擊根目錄的 **`啟動.bat`** 即可自動開啟本地開發伺服器。

### 方式 2：終端機指令
```bash
# 安裝依賴
npm install

# 啟動開發伺服器
npm run dev

# 專案打包建置
npm run build

# 啟動手機專用 Cloudflare HTTPS 加密通道
powershell -ExecutionPolicy Bypass -File scripts/run_tunnel.ps1
```
