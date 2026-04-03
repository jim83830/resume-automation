# CLAUDE.md — 履歷快填助手 Chrome Extension

## 專案概述

一個 Chrome Extension，讓使用者填寫一次履歷資料後，能在任何公司招募頁面一鍵自動填入表單欄位。解決求職者重複填寫相同資料的痛點。

## 技術架構

- **類型**：Chrome Extension（Manifest V3）
- **語言**：原生 HTML + CSS + JavaScript，不使用框架，不需要 npm 或任何 build 工具
- **儲存**：chrome.storage.local（純本地，無後端）
- **通訊**：Popup ↔ Content Script 透過 chrome.runtime.sendMessage / chrome.tabs.sendMessage

## 專案結構

```
resume-filler/
├── manifest.json          # Extension 設定檔（Manifest V3）
├── popup.html             # 彈出視窗 UI
├── popup.js               # Popup 邏輯：履歷編輯、儲存、觸發填入
├── popup.css              # Popup 樣式
├── content.js             # 注入目標網頁：掃描表單、比對欄位、自動填入
├── background.js          # Service Worker
├── rules/                 # 欄位比對規則
│   └── generic.js         # 通用比對規則（name/label/placeholder 關鍵字）
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── CLAUDE.md
└── README.md
```

## 核心功能模組

### 1. Popup（popup.html + popup.js + popup.css）

使用者介面，負責：
- 履歷資料的填寫與編輯（分組：基本資料、聯絡方式、學歷、工作經歷、技能）
- 資料存取 chrome.storage.local
- 觸發自動填入（透過 chrome.tabs.sendMessage 通知 Content Script）
- 顯示填入結果（成功幾個、失敗幾個）

### 2. Content Script（content.js）

注入目標網頁，負責：
- 接收 Popup 的訊息（chrome.runtime.onMessage）
- 掃描頁面上所有 input / select / textarea 元素
- 蒐集每個欄位的線索（name, id, autocomplete, placeholder, 對應 label 文字）
- 依比對規則判斷欄位身份
- 填入對應的履歷資料
- 回報填入結果給 Popup

### 3. 欄位比對邏輯（rules/）

分層比對策略：
1. **autocomplete 屬性**（最精準）：標準化值如 given-name, email, tel
2. **name / id 屬性**：以分隔符為邊界的 word-boundary 比對（避免 school_name 誤判為 name）
3. **label / placeholder 文字**：英文用 word boundary，中文用精確匹配（避免「姓」匹配「姓名」）
4. **帶編號欄位**：偵測 School1、Major2 等帶數字後綴的欄位，自動對應到 education/experience 陣列的對應 index
5. **不帶編號欄位**：偵測 PName、PArea 等固定名稱欄位，預設對應第一筆（index=0）
6. **Select 值對照**：內部值（如 bachelor）透過 VALUE_ALIASES 展開為多種顯示文字（學士、大學、bachelor）進行匹配

關鍵字涵蓋中英文：
- 姓：last_name, family_name, surname, 姓, 姓氏
- 名：first_name, given_name, 名
- 姓名（合併）：full_name, fullname, 姓名
- 信箱：email, e-mail, 電子郵件, 信箱
- 電話：phone, tel, mobile, 手機, 電話, 聯絡電話
- 地址：address, 地址, 通訊地址, 聯絡地址

### 4. ATS 偵測（尚未實作）

未來計畫透過頁面特徵辨識 ATS 系統，套用專屬比對規則：
- **Greenhouse**：URL 含 `boards.greenhouse.io`
- **Lever**：URL 含 `jobs.lever.co`
- **Workday**：DOM 含 `data-automation-id` 屬性
- **Taleo**：URL 含 `taleo.net`
- 目前所有頁面統一使用通用規則

## 資料結構

```js
// chrome.storage.local 中的履歷資料
{
  "resumeData": {
    // 基本資料
    "lastName": "",
    "firstName": "",
    "englishName": "",
    "gender": "",
    "birthday": "",

    // 聯絡方式
    "email": "",
    "phone": "",
    "address": "",
    "linkedin": "",
    "github": "",

    // 學歷（支援多筆）
    "education": [
      {
        "school": "",
        "degree": "",
        "ownership": "",
        "major": "",
        "session": "",
        "status": "",
        "from": "",
        "to": "",
        "gpa": "",
        "expertise": "",
        "thesis": "",
        "abstract": ""
      }
    ],

    // 工作經歷（支援多筆）
    "experience": [
      {
        "company": "",
        "title": "",
        "from": "",
        "to": "",
        "description": ""
      }
    ],

    // 技能與其他
    "skills": "",
    "languages": [
      { "name": "", "level": "" }
    ],
    "certificates": [
      { "name": "", "issuer": "", "date": "", "expiry": "" }
    ],
    "salary": "",
    "available": "",
    "autobiography": ""
  }
}
```

## 通訊協議

```js
// Popup → Content Script：觸發填入
{ action: "fillForm", data: resumeData }

// Content Script → Popup：回報結果
{ status: "done", filled: 8, skipped: 2, details: [...] }

// Popup → Content Script：掃描頁面（預覽有哪些欄位可填）
{ action: "scanForm" }

// Content Script → Popup：回報掃描結果
{ status: "scanned", fields: [{ element: "input", clues: "email", matched: "email" }, ...] }
```

## 開發注意事項

- Manifest V3 的 Service Worker 不常駐，不要在 background.js 存狀態
- Content Script 改完後要同時重新整理目標網頁才會生效
- Workday 等 SPA 頁面的 DOM 是動態載入的，需要用 MutationObserver 等元素出現再填入
- Taleo 使用 iframe，manifest.json 的 content_scripts 要加 `"all_frames": true`
- `sendResponse` 如果要非同步回覆，`onMessage` listener 必須 `return true`
- 表單的 input 事件要手動觸發 `input` 和 `change` 事件，否則某些 React/Vue 表單不會偵測到值的變化：
  ```js
  input.value = "value";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
  ```

## 開發指令

```bash
# 無需安裝任何東西，直接在 Chrome 載入：
# 1. 打開 chrome://extensions
# 2. 開啟「開發人員模式」
# 3. 點「載入未封裝項目」選擇本資料夾
# 4. 修改後點擴充功能的重新整理按鈕
```

## 設計原則

- UI 風格：深色主題，簡潔乾淨，中文介面
- Popup 寬度限制 380px（Chrome 的彈出視窗寬度上限約 800px，但太寬體驗不好）
- 優先保證常見欄位（姓名、信箱、電話）的填入準確率
- 填入後高亮已填欄位（加邊框顏色提示），讓使用者知道哪些被填了
- 無法辨識的欄位不要亂填，寧可跳過讓使用者手動處理
