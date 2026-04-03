/**
 * Content Script — 注入目標網頁
 * 掃描表單欄位、比對履歷資料、自動填入
 */

// ===== 工具函式 =====

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** name/id 屬性：以分隔符為邊界比對（底線、連字號、空白、字串頭尾） */
function attrMatches(attrValue, keyword) {
  if (!attrValue) return false;
  const re = new RegExp("(^|[_\\-\\s])" + escapeRegex(keyword) + "($|[_\\-\\s])", "i");
  return re.test(attrValue);
}

/** label/placeholder 文字：英文用 word boundary，中文用精確匹配 */
function labelMatches(text, keyword) {
  if (!text) return false;
  // 中文關鍵字：需要精確匹配（避免「姓」匹配到「姓名」）
  const hasChinese = /[\u4e00-\u9fff]/.test(keyword);
  if (hasChinese) {
    return text === keyword || text.startsWith(keyword + " ") || text.endsWith(" " + keyword);
  }
  // 英文關鍵字：word boundary
  const re = new RegExp("\\b" + escapeRegex(keyword) + "\\b", "i");
  return re.test(text);
}

/** 可見性檢查：處理 position: fixed/sticky 容器 */
function isVisible(el) {
  if (el.offsetWidth === 0 && el.offsetHeight === 0) {
    return false;
  }
  if (el.offsetParent === null) {
    const style = getComputedStyle(el);
    if (style.display === "none") return false;
    if (style.position !== "fixed" && style.position !== "sticky") return false;
  }
  return true;
}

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

  // 優先度 2：name / id 屬性（word-boundary 比對）
  for (const [key, rule] of Object.entries(rules)) {
    for (const keyword of rule.attrs) {
      if (attrMatches(clues.name, keyword) || attrMatches(clues.id, keyword)) {
        return key;
      }
    }
  }

  // 優先度 3：label / placeholder / aria-label 文字
  for (const [key, rule] of Object.entries(rules)) {
    for (const keyword of rule.labels) {
      if (labelMatches(clues.label, keyword) ||
          labelMatches(clues.placeholder, keyword) ||
          labelMatches(clues.ariaLabel, keyword)) {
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

  el.focus();
  el.value = value;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  el.blur();
  highlightField(el);
  return true;
}

/** 值對照表：將內部 value 展開為多種可能的顯示文字 */
const VALUE_ALIASES = {
  // 學位
  highschool: ["高中", "高中職", "high school"],
  associate: ["專科", "副學士", "associate"],
  bachelor: ["學士", "大學", "bachelor", "bs", "ba"],
  master: ["碩士", "master", "ms", "ma", "mba"],
  phd: ["博士", "phd", "ph.d", "doctorate"],
  // 性別
  male: ["男", "男性", "male"],
  female: ["女", "女性", "female"],
  other: ["其他", "other"],
  undisclosed: ["不透露", "不願透露", "prefer not to say"],
  // 公私立
  public: ["國立", "公立", "public", "national"],
  private: ["私立", "private"],
  foreign: ["國外", "海外", "foreign", "overseas"],
  // 日夜校
  day: ["日間", "日間部", "日校", "day"],
  night: ["夜間", "夜間部", "夜校", "進修部", "進修", "night", "evening"],
  // 畢業狀態
  graduated: ["畢業", "已畢業", "graduated"],
  attending: ["在學", "在學中", "就學中", "attending", "current"],
  incomplete: ["肄業", "未完成", "incomplete", "dropped"],
};

function fillSelect(el, value) {
  const valueLower = value.toLowerCase();
  // 展開所有可能的別名
  const aliases = VALUE_ALIASES[valueLower] || VALUE_ALIASES[value] || [];
  const candidates = [valueLower, ...aliases.map((a) => a.toLowerCase())];

  let matched = false;

  // 嘗試精確匹配（value 或 text）
  for (const opt of el.options) {
    const optVal = opt.value.toLowerCase();
    const optText = opt.textContent.trim().toLowerCase();
    for (const c of candidates) {
      if (optVal === c || optText === c) {
        el.value = opt.value;
        matched = true;
        break;
      }
    }
    if (matched) break;
  }

  // 嘗試部分匹配
  if (!matched) {
    for (const opt of el.options) {
      const optText = opt.textContent.trim().toLowerCase();
      const optVal = opt.value.toLowerCase();
      for (const c of candidates) {
        if (optText.includes(c) || c.includes(optText) ||
            optVal.includes(c) || c.includes(optVal)) {
          el.value = opt.value;
          matched = true;
          break;
        }
      }
      if (matched) break;
    }
  }

  if (matched) {
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    highlightField(el);
    return true;
  }
  return false;
}

function highlightField(el) {
  el.style.outline = "2px solid #4caf50";
  el.style.outlineOffset = "-1px";
  setTimeout(() => {
    el.style.outline = "";
    el.style.outlineOffset = "";
  }, 5000);
}

// ===== 帶編號欄位比對（education[0].school ↔ School1） =====

// 帶數字後綴的規則，captured group 1 = 編號
const INDEXED_EDUCATION_RULES = [
  { field: "school", patterns: [/^school(\d+)$/i] },
  { field: "major", patterns: [/^major(\d+)$/i] },
  { field: "degree", patterns: [/^education_?degree(\d+)$/i] },
  { field: "ownership", patterns: [/^degree(\d+)$/i, /^(?:edu_?)?(?:num|ownership|category)(\d+)$/i] },
  { field: "session", patterns: [/^(?:edu_?)?(?:type|session|sdn)(\d+)$/i] },
  { field: "status", patterns: [/^graduate(\d+)$/i, /^edu_?status(\d+)$/i] },
  { field: "gpa", patterns: [/^gpa(\d+)$/i] },
  { field: "expertise", patterns: [/^expertise(\d+)$/i, /^specialization(\d+)$/i, /^research_?area(\d+)$/i] },
  { field: "thesis", patterns: [/^thesis(\d+)$/i, /^paper(\d+)$/i] },
  { field: "abstract", patterns: [/^abstract(\d+)$/i, /^paper_?desc(\d+)$/i, /^thesis_?desc(\d+)$/i] },
  { field: "from", patterns: [/^education_?from(\d+)$/i, /^edu_?start(\d+)$/i] },
  { field: "to", patterns: [/^education_?to(\d+)$/i, /^edu_?end(\d+)$/i] },
];

const INDEXED_EXPERIENCE_RULES = [
  { field: "company", patterns: [/^company(\d+)$/i, /^employer(\d+)$/i] },
  { field: "title", patterns: [/^(?:job_?)?title(\d+)$/i, /^position(\d+)$/i] },
  { field: "description", patterns: [/^(?:job_?)?desc(?:ription)?(\d+)$/i, /^duty(\d+)$/i, /^duties(\d+)$/i] },
  { field: "from", patterns: [/^(?:job_?|work_?|exp_?)?(?:start|from)(\d+)$/i] },
  { field: "to", patterns: [/^(?:job_?|work_?|exp_?)?(?:end|to)(\d+)$/i] },
];

// 不帶編號的規則，預設對應第一筆（index=0）
const UNINDEXED_EDUCATION_RULES = [
  { field: "expertise", patterns: [/^p_?area$/i, /^research_?area$/i, /^specialization$/i, /^expertise$/i] },
  { field: "thesis", patterns: [/^p_?name$/i, /^thesis$/i, /^paper_?(?:name|title)?$/i, /^dissertation$/i] },
  { field: "abstract", patterns: [/^p_?desc$/i, /^paper_?(?:desc|abstract)$/i, /^thesis_?(?:desc|abstract)$/i] },
];

/**
 * 偵測帶數字後綴或固定名稱的欄位，回傳 { arrayKey, field, index } 或 null
 * 例：name="School1" → { arrayKey: "education", field: "school", index: 0 }
 * 例：name="PName"   → { arrayKey: "education", field: "thesis", index: 0 }
 */
function matchIndexedField(clues) {
  const candidates = [clues.name, clues.id];

  for (const attr of candidates) {
    if (!attr) continue;
    // 帶編號
    for (const rule of INDEXED_EDUCATION_RULES) {
      for (const re of rule.patterns) {
        const m = attr.match(re);
        if (m) return { arrayKey: "education", field: rule.field, index: parseInt(m[1]) - 1 };
      }
    }
    for (const rule of INDEXED_EXPERIENCE_RULES) {
      for (const re of rule.patterns) {
        const m = attr.match(re);
        if (m) return { arrayKey: "experience", field: rule.field, index: parseInt(m[1]) - 1 };
      }
    }
    // 不帶編號（預設 index=0）
    for (const rule of UNINDEXED_EDUCATION_RULES) {
      for (const re of rule.patterns) {
        if (re.test(attr)) return { arrayKey: "education", field: rule.field, index: 0 };
      }
    }
    for (const rule of UNINDEXED_EXPERIENCE_RULES) {
      for (const re of rule.patterns) {
        if (re.test(attr)) return { arrayKey: "experience", field: rule.field, index: 0 };
      }
    }
  }
  return null;
}

function resolveIndexedValue(match, data) {
  const arr = data[match.arrayKey];
  if (!Array.isArray(arr) || !arr[match.index]) return "";
  return arr[match.index][match.field] || "";
}

// ===== 掃描 & 填入流程 =====

function resolveValue(matchedKey, data) {
  // fullName 合併欄位
  if (matchedKey === "fullName") {
    const parts = [data.lastName, data.firstName].filter(Boolean);
    return parts.join(" ") || "";
  }

  const val = data[matchedKey];

  // 陣列欄位序列化為字串
  if (Array.isArray(val)) {
    if (matchedKey === "languages") {
      return val
        .filter((l) => l.name)
        .map((l) => (l.level ? `${l.name} (${l.level})` : l.name))
        .join(", ");
    }
    if (matchedKey === "certificates") {
      return val
        .filter((c) => c.name)
        .map((c) => (c.issuer ? `${c.name} - ${c.issuer}` : c.name))
        .join(", ");
    }
    return "";
  }

  return val || "";
}

function scanAndFill(data) {
  const elements = document.querySelectorAll(
    'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="file"]):not([type="checkbox"]):not([type="radio"]):not([type="image"]), select, textarea'
  );

  let filled = 0;
  let skipped = 0;
  const details = [];
  const filledKeys = new Set();

  elements.forEach((el) => {
    if (!isVisible(el)) return;

    const clues = getFieldClues(el);

    // 1. 先嘗試一般比對（flat fields）
    const matchedKey = matchField(clues, GENERIC_RULES);
    if (matchedKey && !filledKeys.has(matchedKey)) {
      const value = resolveValue(matchedKey, data);
      if (value) {
        const success = fillField(el, value);
        if (success) {
          filled++;
          filledKeys.add(matchedKey);
          details.push({ field: matchedKey, status: "filled" });
        } else {
          skipped++;
          details.push({ field: matchedKey, status: "skipped", reason: "fill failed" });
        }
      } else {
        skipped++;
        details.push({ field: matchedKey, status: "skipped", reason: "no data" });
      }
      return;
    }

    // 2. 嘗試帶編號欄位比對（education[i].school ↔ School1）
    const indexed = matchIndexedField(clues);
    if (indexed) {
      const idxKey = `${indexed.arrayKey}.${indexed.field}.${indexed.index}`;
      if (filledKeys.has(idxKey)) return;
      const value = resolveIndexedValue(indexed, data);
      console.log("[履歷快填] indexed:", el.name, "→", idxKey, "value:", JSON.stringify(value));
      if (value) {
        const success = fillField(el, value);
        if (success) {
          filled++;
          filledKeys.add(idxKey);
          details.push({ field: idxKey, status: "filled" });
        } else {
          skipped++;
          details.push({ field: idxKey, status: "skipped", reason: "fill failed" });
        }
      }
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
    if (!isVisible(el)) return;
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
