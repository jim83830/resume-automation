# 📋 履歷快填助手 — Resume Auto-Filler

> ⚠️ **開發中（Work in Progress）** — 功能尚未穩定，尚未發布。

一個 Chrome Extension，讓你只需填寫一次履歷資料，就能在各公司招募頁面一鍵自動填入表單。

## 痛點

每次到不同公司的招募系統（Greenhouse、Workday、Lever、104⋯⋯）都要重新填一次姓名、信箱、電話、學歷、經歷，內容幾乎一模一樣。

## 解決方式

1. 在擴充功能裡填好你的履歷資料（只需一次）
2. 打開任何公司的招募頁面
3. 點擴充功能 icon → 一鍵填入
4. 確認結果，手動補齊少數無法自動辨識的欄位

## 安裝（本地開發）

```bash
git clone <repo-url>
cd resume-filler
```

1. 打開 Chrome，網址列輸入 `chrome://extensions`
2. 右上角開啟 **開發人員模式**
3. 點 **載入未封裝項目**，選擇 `resume-filler` 資料夾
4. 完成！工具列會出現擴充功能 icon

> 不需要 `npm install`，不需要任何 build 步驟。

## 使用方式

### 填寫履歷
點擊工具列的擴充功能 icon → 填寫你的資料 → 儲存

### 自動填入
開啟任何公司的招募頁面 → 點擊 icon → 點「一鍵填入」→ 完成

### 支援的招募系統
- ✅ 一般 HTML 表單（通用比對規則）
- ✅ 帶編號欄位的自建系統（如 School1、Major1）
- 🔲 Greenhouse（計畫中）
- 🔲 Lever（計畫中）
- 🔲 Workday（計畫中）
- 🔲 Taleo / Oracle（計畫中）

## 專案結構

```
resume-filler/
├── manifest.json       # Extension 設定（Manifest V3）
├── popup.html          # 彈出視窗 UI
├── popup.js            # Popup 邏輯
├── popup.css           # Popup 樣式
├── content.js          # 注入目標網頁，執行表單掃描與填入
├── background.js       # Service Worker
├── rules/
│   └── generic.js      # 通用比對規則
├── icons/
├── CLAUDE.md           # Claude Code 開發指引
└── README.md
```

## 技術細節

- **Manifest V3**：Chrome Extension 最新標準
- **純原生 JS**：無框架、無依賴、無 build 步驟
- **本地儲存**：chrome.storage.local，資料不會上傳到任何地方
- **欄位比對策略**：autocomplete → name/id → label/placeholder → 帶編號欄位（School1→education[0]）→ 不帶編號欄位（PName→education[0]）
- **Select 自動對照**：內部值自動展開為中英文別名匹配目標頁面選項（如 bachelor → 學士/大學）

## 開發

修改程式碼後：
1. 到 `chrome://extensions` 點擴充功能的 🔄 重新整理按鈕
2. 如果改了 content.js，需要同時重新整理目標網頁

### 除錯
- **Popup**：在彈出視窗上按右鍵 → 檢查
- **Content Script**：目標網頁按 F12，console 會顯示 content.js 的 log
- **Background**：`chrome://extensions` 頁面上點「Service Worker」連結

## 隱私

- 所有資料僅存在你的瀏覽器本地（chrome.storage.local）
- 不連線任何外部伺服器
- 不蒐集任何使用數據
- 原始碼完全公開

## 未來規劃

- [ ] 支援多組履歷（針對不同職位客製）
- [ ] 手動指定欄位對應（點欄位 + 選資料）
- [ ] 匯出 / 匯入履歷資料（JSON）
- [ ] 填入歷史紀錄（哪天填了哪家公司）
- [ ] 支援上傳履歷 PDF 的自動偵測

## License

MIT
