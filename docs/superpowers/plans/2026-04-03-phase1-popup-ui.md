# Phase 1: Popup UI + 資料儲存 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Chrome Extension popup interface where users can edit, save, and load resume data from chrome.storage.local.

**Architecture:** Manifest V3 Chrome Extension with a single popup page. No frameworks — vanilla HTML/CSS/JS. Data persisted in chrome.storage.local. Tab-based UI with 5 sections.

**Tech Stack:** HTML, CSS, JavaScript (vanilla), Chrome Extension APIs (Manifest V3, chrome.storage.local)

**Note:** This is a Chrome Extension with no build tools or test runner. Verification is done by loading the extension in Chrome and manually testing. Each task ends with a commit.

---

## File Structure

| File | Responsibility |
|------|---------------|
| `manifest.json` | Manifest V3 config: name, version, permissions, popup entry point, icons |
| `popup.html` | Static HTML structure: header, tab bar, 5 tab content panels, footer buttons |
| `popup.css` | All styling: dark theme, layout (fixed header/footer, scrollable content), tab states, form elements |
| `popup.js` | All logic: tab switching, dynamic education/experience entries, collect form → save to storage, load from storage → populate form, toast notification |
| `icons/icon16.png` | 16x16 placeholder icon |
| `icons/icon48.png` | 48x48 placeholder icon |
| `icons/icon128.png` | 128x128 placeholder icon |

---

### Task 1: manifest.json + placeholder icons

**Files:**
- Create: `manifest.json`
- Create: `icons/icon16.png`, `icons/icon48.png`, `icons/icon128.png`

- [ ] **Step 1: Create manifest.json**

```json
{
  "manifest_version": 3,
  "name": "履歷快填助手",
  "version": "1.0.0",
  "description": "填寫一次履歷資料，一鍵自動填入任何招募頁面表單",
  "permissions": ["storage"],
  "action": {
    "default_popup": "popup.html",
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  }
}
```

- [ ] **Step 2: Create placeholder icon files**

Generate minimal valid PNG files for `icons/icon16.png`, `icons/icon48.png`, `icons/icon128.png`. These are simple solid-color squares as placeholders.

- [ ] **Step 3: Verify in Chrome**

Load the extension at `chrome://extensions` (Developer mode → Load unpacked). Confirm:
- Extension appears in the list with name「履歷快填助手」
- No errors on the extensions page

- [ ] **Step 4: Commit**

```bash
git add manifest.json icons/
git commit -m "feat: add manifest.json and placeholder icons"
```

---

### Task 2: popup.html — static structure

**Files:**
- Create: `popup.html`

- [ ] **Step 1: Create popup.html with full HTML structure**

The HTML contains all 5 tab panels statically defined. Only the first tab (`basic`) is visible by default (others hidden via CSS class).

```html
<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="popup.css">
</head>
<body>
  <header class="header">
    <h1>履歷快填助手</h1>
  </header>

  <nav class="tab-bar">
    <button class="tab-btn active" data-tab="basic">基本資料</button>
    <button class="tab-btn" data-tab="contact">聯絡</button>
    <button class="tab-btn" data-tab="education">學歷</button>
    <button class="tab-btn" data-tab="experience">經歷</button>
    <button class="tab-btn" data-tab="other">其他</button>
  </nav>

  <main class="content">
    <!-- Tab 1: 基本資料 -->
    <section class="tab-panel active" id="tab-basic">
      <div class="form-group">
        <label for="lastName">姓</label>
        <input type="text" id="lastName" name="lastName">
      </div>
      <div class="form-group">
        <label for="firstName">名</label>
        <input type="text" id="firstName" name="firstName">
      </div>
      <div class="form-group">
        <label for="englishName">英文名</label>
        <input type="text" id="englishName" name="englishName">
      </div>
      <div class="form-group">
        <label for="gender">性別</label>
        <select id="gender" name="gender">
          <option value="">請選擇</option>
          <option value="male">男</option>
          <option value="female">女</option>
          <option value="other">其他</option>
          <option value="undisclosed">不透露</option>
        </select>
      </div>
      <div class="form-group">
        <label for="birthday">生日</label>
        <input type="date" id="birthday" name="birthday">
      </div>
    </section>

    <!-- Tab 2: 聯絡方式 -->
    <section class="tab-panel" id="tab-contact">
      <div class="form-group">
        <label for="email">Email</label>
        <input type="email" id="email" name="email">
      </div>
      <div class="form-group">
        <label for="phone">電話</label>
        <input type="tel" id="phone" name="phone">
      </div>
      <div class="form-group">
        <label for="address">地址</label>
        <input type="text" id="address" name="address">
      </div>
      <div class="form-group">
        <label for="linkedin">LinkedIn</label>
        <input type="url" id="linkedin" name="linkedin">
      </div>
      <div class="form-group">
        <label for="github">GitHub</label>
        <input type="url" id="github" name="github">
      </div>
    </section>

    <!-- Tab 3: 學歷 -->
    <section class="tab-panel" id="tab-education">
      <div id="education-list">
        <!-- Education entries rendered by JS -->
      </div>
      <button type="button" class="add-btn" id="add-education">+ 新增學歷</button>
    </section>

    <!-- Tab 4: 工作經歷 -->
    <section class="tab-panel" id="tab-experience">
      <div id="experience-list">
        <!-- Experience entries rendered by JS -->
      </div>
      <button type="button" class="add-btn" id="add-experience">+ 新增經歷</button>
    </section>

    <!-- Tab 5: 其他 -->
    <section class="tab-panel" id="tab-other">
      <div class="form-group">
        <label for="skills">技能</label>
        <textarea id="skills" name="skills" rows="3"></textarea>
      </div>
      <div class="form-group">
        <label for="languages">語言</label>
        <input type="text" id="languages" name="languages">
      </div>
      <div class="form-group">
        <label for="certificates">證照</label>
        <input type="text" id="certificates" name="certificates">
      </div>
      <div class="form-group">
        <label for="salary">期望薪資</label>
        <input type="text" id="salary" name="salary">
      </div>
      <div class="form-group">
        <label for="available">可到職日</label>
        <input type="text" id="available" name="available">
      </div>
      <div class="form-group">
        <label for="autobiography">自傳</label>
        <textarea id="autobiography" name="autobiography" rows="6"></textarea>
      </div>
    </section>
  </main>

  <footer class="footer">
    <button type="button" class="btn btn-secondary" id="btn-save">儲存</button>
    <button type="button" class="btn btn-primary" id="btn-fill" disabled>一鍵填入</button>
  </footer>

  <div class="toast" id="toast"></div>

  <script src="popup.js"></script>
</body>
</html>
```

- [ ] **Step 2: Commit**

```bash
git add popup.html
git commit -m "feat: add popup.html with tab structure and all form fields"
```

---

### Task 3: popup.css — dark theme styling

**Files:**
- Create: `popup.css`

- [ ] **Step 1: Create popup.css with complete styling**

```css
/* === Reset & Base === */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  width: 380px;
  height: 540px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft JhengHei", sans-serif;
  background: #1a1a2e;
  color: #e0e0e0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* === Header === */
.header {
  padding: 12px 16px;
  background: #16213e;
  border-bottom: 1px solid #2a2a4a;
}

.header h1 {
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
}

/* === Tab Bar === */
.tab-bar {
  display: flex;
  background: #16213e;
  border-bottom: 1px solid #2a2a4a;
  padding: 0 8px;
  flex-shrink: 0;
}

.tab-btn {
  flex: 1;
  padding: 8px 4px;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  color: #8888aa;
  font-size: 12px;
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s;
}

.tab-btn:hover {
  color: #c0c0e0;
}

.tab-btn.active {
  color: #4fc3f7;
  border-bottom-color: #4fc3f7;
}

/* === Content Area === */
.content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.tab-panel {
  display: none;
}

.tab-panel.active {
  display: block;
}

/* === Form Elements === */
.form-group {
  margin-bottom: 12px;
}

.form-group label {
  display: block;
  font-size: 12px;
  color: #8888aa;
  margin-bottom: 4px;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 8px 10px;
  background: #0f3460;
  border: 1px solid rgba(79, 195, 247, 0.2);
  border-radius: 6px;
  color: #e0e0e0;
  font-size: 13px;
  font-family: inherit;
  outline: none;
  transition: border-color 0.2s;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #4fc3f7;
}

.form-group select {
  cursor: pointer;
}

.form-group textarea {
  resize: vertical;
}

/* === Multi-Entry (Education / Experience) === */
.entry-card {
  position: relative;
  background: rgba(15, 52, 96, 0.5);
  border: 1px solid #2a2a4a;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 12px;
}

.entry-card .remove-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  background: none;
  border: none;
  color: #ff6b6b;
  font-size: 16px;
  cursor: pointer;
  line-height: 1;
  padding: 2px 6px;
  border-radius: 4px;
}

.entry-card .remove-btn:hover {
  background: rgba(255, 107, 107, 0.15);
}

.add-btn {
  width: 100%;
  padding: 8px;
  background: rgba(79, 195, 247, 0.1);
  border: 1px dashed rgba(79, 195, 247, 0.3);
  border-radius: 6px;
  color: #4fc3f7;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.2s;
}

.add-btn:hover {
  background: rgba(79, 195, 247, 0.2);
}

/* === Footer === */
.footer {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  background: #16213e;
  border-top: 1px solid #2a2a4a;
  flex-shrink: 0;
}

.btn {
  flex: 1;
  padding: 10px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
}

.btn:hover {
  opacity: 0.85;
}

.btn-secondary {
  background: #2a2a4a;
  color: #e0e0e0;
}

.btn-primary {
  background: #4fc3f7;
  color: #1a1a2e;
}

.btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* === Toast === */
.toast {
  position: fixed;
  bottom: 60px;
  left: 50%;
  transform: translateX(-50%);
  background: #4caf50;
  color: #fff;
  padding: 8px 20px;
  border-radius: 20px;
  font-size: 13px;
  opacity: 0;
  transition: opacity 0.3s;
  pointer-events: none;
}

.toast.show {
  opacity: 1;
}

/* === Scrollbar === */
.content::-webkit-scrollbar {
  width: 6px;
}

.content::-webkit-scrollbar-track {
  background: transparent;
}

.content::-webkit-scrollbar-thumb {
  background: #2a2a4a;
  border-radius: 3px;
}

.content::-webkit-scrollbar-thumb:hover {
  background: #3a3a5a;
}
```

- [ ] **Step 2: Verify in Chrome**

Reload the extension. Click the extension icon. Confirm:
- Dark theme popup appears at 380px wide
- Tab bar shows 5 tabs, 「基本資料」is highlighted
- Form fields are visible with dark styling
- Only the basic info tab content is visible
- Footer shows 儲存 and 一鍵填入 buttons (一鍵填入 is dimmed/disabled)

- [ ] **Step 3: Commit**

```bash
git add popup.css
git commit -m "feat: add dark theme styling for popup"
```

---

### Task 4: popup.js — tab switching

**Files:**
- Create: `popup.js`

- [ ] **Step 1: Create popup.js with tab switching logic**

```js
document.addEventListener("DOMContentLoaded", () => {
  // --- Tab Switching ---
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabBtns.forEach((b) => b.classList.remove("active"));
      tabPanels.forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
    });
  });
});
```

- [ ] **Step 2: Verify in Chrome**

Reload the extension and click the icon. Click each tab button. Confirm:
- Clicking a tab highlights it (blue underline) and shows its content panel
- Previous tab content hides
- All 5 tabs switch correctly

- [ ] **Step 3: Commit**

```bash
git add popup.js
git commit -m "feat: add tab switching logic"
```

---

### Task 5: popup.js — dynamic education/experience entries

**Files:**
- Modify: `popup.js`

- [ ] **Step 1: Add education entry rendering functions**

Add the following inside the `DOMContentLoaded` callback, after the tab switching code:

```js
  // --- Dynamic Entries ---

  function createEducationEntry(data = {}) {
    const card = document.createElement("div");
    card.className = "entry-card";
    card.innerHTML = `
      <button type="button" class="remove-btn">&times;</button>
      <div class="form-group">
        <label>學校</label>
        <input type="text" name="edu-school" value="${data.school || ""}">
      </div>
      <div class="form-group">
        <label>學位</label>
        <select name="edu-degree">
          <option value="">請選擇</option>
          <option value="highschool"${data.degree === "highschool" ? " selected" : ""}>高中</option>
          <option value="associate"${data.degree === "associate" ? " selected" : ""}>專科</option>
          <option value="bachelor"${data.degree === "bachelor" ? " selected" : ""}>學士</option>
          <option value="master"${data.degree === "master" ? " selected" : ""}>碩士</option>
          <option value="phd"${data.degree === "phd" ? " selected" : ""}>博士</option>
        </select>
      </div>
      <div class="form-group">
        <label>科系</label>
        <input type="text" name="edu-major" value="${data.major || ""}">
      </div>
      <div class="form-group">
        <label>期間</label>
        <input type="text" name="edu-period" value="${data.period || ""}" placeholder="例：2018 - 2022">
      </div>
      <div class="form-group">
        <label>GPA</label>
        <input type="text" name="edu-gpa" value="${data.gpa || ""}">
      </div>
    `;
    card.querySelector(".remove-btn").addEventListener("click", () => {
      if (document.querySelectorAll("#education-list .entry-card").length > 1) {
        card.remove();
      }
    });
    return card;
  }

  function createExperienceEntry(data = {}) {
    const card = document.createElement("div");
    card.className = "entry-card";
    card.innerHTML = `
      <button type="button" class="remove-btn">&times;</button>
      <div class="form-group">
        <label>公司</label>
        <input type="text" name="exp-company" value="${data.company || ""}">
      </div>
      <div class="form-group">
        <label>職稱</label>
        <input type="text" name="exp-title" value="${data.title || ""}">
      </div>
      <div class="form-group">
        <label>期間</label>
        <input type="text" name="exp-period" value="${data.period || ""}" placeholder="例：2022/03 - 2024/01">
      </div>
      <div class="form-group">
        <label>描述</label>
        <textarea name="exp-description" rows="3">${data.description || ""}</textarea>
      </div>
    `;
    card.querySelector(".remove-btn").addEventListener("click", () => {
      if (document.querySelectorAll("#experience-list .entry-card").length > 1) {
        card.remove();
      }
    });
    return card;
  }

  // Initialize with one empty entry each
  const eduList = document.getElementById("education-list");
  const expList = document.getElementById("experience-list");
  eduList.appendChild(createEducationEntry());
  expList.appendChild(createExperienceEntry());

  document.getElementById("add-education").addEventListener("click", () => {
    eduList.appendChild(createEducationEntry());
  });

  document.getElementById("add-experience").addEventListener("click", () => {
    expList.appendChild(createExperienceEntry());
  });
```

- [ ] **Step 2: Verify in Chrome**

Reload the extension. Go to 學歷 tab. Confirm:
- One empty education card is shown with 學校/學位/科系/期間/GPA fields
- Clicking 「+ 新增學歷」adds another card
- Clicking ✕ removes a card (but cannot remove the last one)
- Same behavior for 經歷 tab with 公司/職稱/期間/描述

- [ ] **Step 3: Commit**

```bash
git add popup.js
git commit -m "feat: add dynamic education and experience entry management"
```

---

### Task 6: popup.js — save to chrome.storage.local

**Files:**
- Modify: `popup.js`

- [ ] **Step 1: Add collectFormData and save logic**

Add the following inside the `DOMContentLoaded` callback:

```js
  // --- Save ---

  function collectFormData() {
    const val = (id) => document.getElementById(id).value.trim();

    const education = [];
    document.querySelectorAll("#education-list .entry-card").forEach((card) => {
      education.push({
        school: card.querySelector('[name="edu-school"]').value.trim(),
        degree: card.querySelector('[name="edu-degree"]').value,
        major: card.querySelector('[name="edu-major"]').value.trim(),
        period: card.querySelector('[name="edu-period"]').value.trim(),
        gpa: card.querySelector('[name="edu-gpa"]').value.trim(),
      });
    });

    const experience = [];
    document.querySelectorAll("#experience-list .entry-card").forEach((card) => {
      experience.push({
        company: card.querySelector('[name="exp-company"]').value.trim(),
        title: card.querySelector('[name="exp-title"]').value.trim(),
        period: card.querySelector('[name="exp-period"]').value.trim(),
        description: card.querySelector('[name="exp-description"]').value.trim(),
      });
    });

    return {
      lastName: val("lastName"),
      firstName: val("firstName"),
      englishName: val("englishName"),
      gender: val("gender"),
      birthday: val("birthday"),
      email: val("email"),
      phone: val("phone"),
      address: val("address"),
      linkedin: val("linkedin"),
      github: val("github"),
      education,
      experience,
      skills: val("skills"),
      languages: val("languages"),
      certificates: val("certificates"),
      salary: val("salary"),
      available: val("available"),
      autobiography: val("autobiography"),
    };
  }

  function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2000);
  }

  document.getElementById("btn-save").addEventListener("click", () => {
    const resumeData = collectFormData();
    chrome.storage.local.set({ resumeData }, () => {
      showToast("已儲存");
    });
  });
```

- [ ] **Step 2: Verify in Chrome**

Reload the extension. Fill in some fields across tabs. Click 儲存. Confirm:
- Toast「已儲存」appears at bottom and fades after 2 seconds
- Open DevTools on the popup (right-click popup → Inspect), run in Console: `chrome.storage.local.get("resumeData", (d) => console.log(d))` — confirm the data object matches what was typed

- [ ] **Step 3: Commit**

```bash
git add popup.js
git commit -m "feat: add save resume data to chrome.storage.local"
```

---

### Task 7: popup.js — load from chrome.storage.local

**Files:**
- Modify: `popup.js`

- [ ] **Step 1: Add loadFormData function and call it on startup**

Add the following inside the `DOMContentLoaded` callback, after the save code:

```js
  // --- Load ---

  function loadFormData(data) {
    if (!data) return;

    const set = (id, value) => {
      const el = document.getElementById(id);
      if (el && value) el.value = value;
    };

    set("lastName", data.lastName);
    set("firstName", data.firstName);
    set("englishName", data.englishName);
    set("gender", data.gender);
    set("birthday", data.birthday);
    set("email", data.email);
    set("phone", data.phone);
    set("address", data.address);
    set("linkedin", data.linkedin);
    set("github", data.github);
    set("skills", data.skills);
    set("languages", data.languages);
    set("certificates", data.certificates);
    set("salary", data.salary);
    set("available", data.available);
    set("autobiography", data.autobiography);

    // Education
    eduList.innerHTML = "";
    const eduEntries = data.education && data.education.length > 0
      ? data.education
      : [{}];
    eduEntries.forEach((entry) => {
      eduList.appendChild(createEducationEntry(entry));
    });

    // Experience
    expList.innerHTML = "";
    const expEntries = data.experience && data.experience.length > 0
      ? data.experience
      : [{}];
    expEntries.forEach((entry) => {
      expList.appendChild(createExperienceEntry(entry));
    });
  }

  // Load on startup
  chrome.storage.local.get("resumeData", (result) => {
    loadFormData(result.resumeData);
  });
```

- [ ] **Step 2: Verify in Chrome**

Reload the extension. Open popup — previously saved data should appear in all fields. Close and reopen popup — data persists. Close Chrome entirely, reopen, click extension — data still there.

- [ ] **Step 3: Commit**

```bash
git add popup.js
git commit -m "feat: load saved resume data on popup open"
```
