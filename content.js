/**
 * Content Script — 注入目標網頁
 * 掃描表單欄位、比對履歷資料、自動填入
 */

// ===== 欄位線索蒐集 =====

function getFieldClues(el) {
  const label = findLabel(el);
  return {
    autocomplete: (el.getAttribute("autocomplete") || "").toLowerCase().trim(),
    name: (el.name || "").toLowerCase(),
    id: (el.id || "").toLowerCase(),
    placeholder: (el.placeholder || "").toLowerCase(),
    label: label ? label.textContent.toLowerCase().trim() : "",
    ariaLabel: (el.getAttribute("aria-label") || "").toLowerCase(),
    type: (el.type || "").toLowerCase(),
    tagName: el.tagName.toLowerCase(),
  };
}

function findLabel(el) {
  // 1. 透過 id 找 <label for="...">
  if (el.id) {
    const label = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
    if (label) return label;
  }
  // 2. 找包裹的 <label>
  const parent = el.closest("label");
  if (parent) return parent;
  // 3. 前一個兄弟元素
  const prev = el.previousElementSibling;
  if (prev && prev.tagName === "LABEL") return prev;
  return null;
}

// ===== 比對邏輯 =====

function matchField(clues, rules) {
  // 優先度 1：autocomplete 屬性
  for (const [key, rule] of Object.entries(rules)) {
    if (clues.autocomplete && rule.autocomplete.includes(clues.autocomplete)) {
      return key;
    }
  }

  // 優先度 2：name / id 屬性
  for (const [key, rule] of Object.entries(rules)) {
    const nameId = clues.name + " " + clues.id;
    for (const keyword of rule.attrs) {
      if (nameId.includes(keyword)) {
        return key;
      }
    }
  }

  // 優先度 3：label / placeholder / aria-label 文字
  for (const [key, rule] of Object.entries(rules)) {
    const text = clues.label + " " + clues.placeholder + " " + clues.ariaLabel;
    for (const keyword of rule.labels) {
      if (text.includes(keyword)) {
        return key;
      }
    }
  }

  return null;
}

// ===== 填入欄位 =====

function fillField(el, value) {
  if (!value) return false;

  if (el.tagName === "SELECT") {
    return fillSelect(el, value);
  }

  el.value = value;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  highlightField(el);
  return true;
}

function fillSelect(el, value) {
  const valueLower = value.toLowerCase();
  // 嘗試直接 value 匹配
  for (const opt of el.options) {
    if (opt.value.toLowerCase() === valueLower || opt.textContent.trim().toLowerCase() === valueLower) {
      el.value = opt.value;
      el.dispatchEvent(new Event("change", { bubbles: true }));
      highlightField(el);
      return true;
    }
  }
  // 嘗試部分匹配
  for (const opt of el.options) {
    const optText = opt.textContent.trim().toLowerCase();
    const optVal = opt.value.toLowerCase();
    if (optText.includes(valueLower) || valueLower.includes(optText) ||
        optVal.includes(valueLower) || valueLower.includes(optVal)) {
      el.value = opt.value;
      el.dispatchEvent(new Event("change", { bubbles: true }));
      highlightField(el);
      return true;
    }
  }
  return false;
}

function highlightField(el) {
  el.style.outline = "2px solid #4caf50";
  el.style.outlineOffset = "-1px";
  setTimeout(() => {
    el.style.outline = "";
    el.style.outlineOffset = "";
  }, 3000);
}

// ===== 掃描 & 填入流程 =====

function scanAndFill(data) {
  const elements = document.querySelectorAll(
    'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="file"]):not([type="checkbox"]):not([type="radio"]):not([type="image"]), select, textarea'
  );

  let filled = 0;
  let skipped = 0;
  const details = [];

  elements.forEach((el) => {
    // 跳過隱藏欄位
    if (el.offsetParent === null && el.type !== "hidden") return;

    const clues = getFieldClues(el);
    const matchedKey = matchField(clues, GENERIC_RULES);

    if (matchedKey && data[matchedKey]) {
      const success = fillField(el, data[matchedKey]);
      if (success) {
        filled++;
        details.push({ field: matchedKey, status: "filled" });
      } else {
        skipped++;
        details.push({ field: matchedKey, status: "skipped", reason: "fill failed" });
      }
    } else if (matchedKey) {
      skipped++;
      details.push({ field: matchedKey, status: "skipped", reason: "no data" });
    }
  });

  return { filled, skipped, details };
}

function scanForm() {
  const elements = document.querySelectorAll(
    'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="file"]):not([type="checkbox"]):not([type="radio"]):not([type="image"]), select, textarea'
  );

  const fields = [];
  elements.forEach((el) => {
    if (el.offsetParent === null) return;
    const clues = getFieldClues(el);
    const matched = matchField(clues, GENERIC_RULES);
    fields.push({
      tagName: el.tagName.toLowerCase(),
      clues: `${clues.name || clues.id || clues.placeholder || clues.label}`,
      matched: matched || null,
    });
  });

  return fields;
}

// ===== 訊息監聽 =====

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "fillForm") {
    const result = scanAndFill(msg.data);
    sendResponse({ status: "done", ...result });
  } else if (msg.action === "scanForm") {
    const fields = scanForm();
    sendResponse({ status: "scanned", fields });
  }
  return true;
});
