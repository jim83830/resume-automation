# Phase 1: Popup UI + 資料儲存 — 設計規格

## 概述

實作履歷快填助手 Chrome Extension 的第一階段：Popup 介面與 chrome.storage.local 資料儲存。此階段不包含 Content Script 或表單填入功能。

## 檔案範圍

| 檔案 | 用途 |
|------|------|
| `manifest.json` | Manifest V3 設定，僅掛載 Popup |
| `popup.html` | Popup UI 結構 |
| `popup.js` | Popup 邏輯：Tab 切換、表單收集、資料存取 |
| `popup.css` | 深色主題樣式 |
| `icons/icon16.png`, `icon48.png`, `icon128.png` | 擴充功能圖示（placeholder） |

## Popup 佈局

```
┌──────────────────────────┐
│  履歷快填助手              │  ← 標題列
├──────────────────────────┤
│ [基本資料][聯絡][學歷][經歷][其他] │  ← Tab 列
├──────────────────────────┤
│                          │
│  （當前 Tab 的表單欄位）   │  ← 可捲動內容區
│                          │
├──────────────────────────┤
│  [儲存]       [一鍵填入]  │  ← 固定底部按鈕列
└──────────────────────────┘
```

- 寬度 380px
- 標題列 + Tab 列固定在頂部
- 內容區可捲動
- 底部按鈕列固定在底部
- 「一鍵填入」按鈕在 Phase 1 先顯示但 disabled，Phase 2 再接上功能

## Tab 與欄位定義

### Tab 1: 基本資料

| 欄位 | key | 類型 | 備註 |
|------|-----|------|------|
| 姓 | `lastName` | text | |
| 名 | `firstName` | text | |
| 英文名 | `englishName` | text | |
| 性別 | `gender` | select | 選項：男/女/其他/不透露 |
| 生日 | `birthday` | date | |

### Tab 2: 聯絡方式

| 欄位 | key | 類型 | 備註 |
|------|-----|------|------|
| Email | `email` | email | |
| 電話 | `phone` | tel | |
| 地址 | `address` | text | |
| LinkedIn | `linkedin` | url | |
| GitHub | `github` | url | |

### Tab 3: 學歷（多筆）

每筆包含：

| 欄位 | key | 類型 | 備註 |
|------|-----|------|------|
| 學校 | `school` | text | |
| 學位 | `degree` | select | 高中/專科/學士/碩士/博士 |
| 科系 | `major` | text | |
| 期間 | `period` | text | 如 2018-2022 |
| GPA | `gpa` | text | |

- 預設 1 筆
- 下方「+ 新增學歷」按鈕可新增
- 每筆右上角「✕」按鈕可刪除（至少保留 1 筆）

### Tab 4: 工作經歷（多筆）

每筆包含：

| 欄位 | key | 類型 | 備註 |
|------|-----|------|------|
| 公司 | `company` | text | |
| 職稱 | `title` | text | |
| 期間 | `period` | text | 如 2022/03 - 2024/01 |
| 描述 | `description` | textarea | |

- 預設 1 筆
- 下方「+ 新增經歷」按鈕可新增
- 每筆右上角「✕」按鈕可刪除（至少保留 1 筆）

### Tab 5: 其他

| 欄位 | key | 類型 | 備註 |
|------|-----|------|------|
| 技能 | `skills` | textarea | |
| 語言 | `languages` | text | |
| 證照 | `certificates` | text | |
| 期望薪資 | `salary` | text | |
| 可到職日 | `available` | text | |
| 自傳 | `autobiography` | textarea | |

## 資料結構

```js
{
  "resumeData": {
    "lastName": "",
    "firstName": "",
    "englishName": "",
    "gender": "",
    "birthday": "",
    "email": "",
    "phone": "",
    "address": "",
    "linkedin": "",
    "github": "",
    "education": [
      { "school": "", "degree": "", "major": "", "period": "", "gpa": "" }
    ],
    "experience": [
      { "company": "", "title": "", "period": "", "description": "" }
    ],
    "skills": "",
    "languages": "",
    "certificates": "",
    "salary": "",
    "available": "",
    "autobiography": ""
  }
}
```

## 資料流

1. **Popup 開啟** → `chrome.storage.local.get("resumeData")` → 將資料填入表單，若無資料則顯示空表單
2. **使用者編輯** → 點「儲存」→ 從 DOM 收集所有欄位值（含多筆學歷/經歷）→ `chrome.storage.local.set({ resumeData })`
3. **儲存成功** → 底部顯示短暫提示「已儲存」，約 2 秒後消失

## 樣式規格

- **主題**：深色（背景 #1a1a2e 或類似深灰藍，文字 #e0e0e0）
- **寬度**：380px
- **Tab 列**：水平排列，當前 Tab 底線高亮（亮色如 #4fc3f7）
- **輸入框**：圓角 6px、半透明邊框、focus 時邊框變亮
- **按鈕**：儲存為次要樣式、一鍵填入為主要樣式（醒目顏色）
- **字體**：系統預設中文字體

## 不包含在 Phase 1

- Content Script（content.js）
- Background Service Worker（background.js）
- 欄位比對規則（rules/）
- 實際的表單填入功能（「一鍵填入」按鈕先 disabled）
- ATS 偵測
