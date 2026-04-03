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

  // --- Dynamic Entries ---

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function createEducationEntry(data = {}) {
    const card = document.createElement("div");
    card.className = "entry-card";
    card.innerHTML = `
      <button type="button" class="remove-btn">&times;</button>
      <div class="form-group">
        <label>學校</label>
        <input type="text" name="edu-school" value="${escapeHtml(data.school || "")}">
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
        <input type="text" name="edu-major" value="${escapeHtml(data.major || "")}">
      </div>
      <div class="form-group">
        <label>期間</label>
        <input type="text" name="edu-period" value="${escapeHtml(data.period || "")}" placeholder="例：2018 - 2022">
      </div>
      <div class="form-group">
        <label>GPA</label>
        <input type="text" name="edu-gpa" value="${escapeHtml(data.gpa || "")}">
      </div>
      <div class="form-group">
        <label>論文名稱</label>
        <input type="text" name="edu-thesis" value="${escapeHtml(data.thesis || "")}" placeholder="選填">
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
        <input type="text" name="exp-company" value="${escapeHtml(data.company || "")}">
      </div>
      <div class="form-group">
        <label>職稱</label>
        <input type="text" name="exp-title" value="${escapeHtml(data.title || "")}">
      </div>
      <div class="form-group">
        <label>期間</label>
        <input type="text" name="exp-period" value="${escapeHtml(data.period || "")}" placeholder="例：2022/03 - 2024/01">
      </div>
      <div class="form-group">
        <label>描述</label>
        <textarea name="exp-description" rows="3">${escapeHtml(data.description || "")}</textarea>
      </div>
    `;
    card.querySelector(".remove-btn").addEventListener("click", () => {
      if (document.querySelectorAll("#experience-list .entry-card").length > 1) {
        card.remove();
      }
    });
    return card;
  }

  function createLanguageEntry(data = {}) {
    const card = document.createElement("div");
    card.className = "entry-card entry-card--inline";
    card.innerHTML = `
      <button type="button" class="remove-btn">&times;</button>
      <div class="form-group">
        <label>語言</label>
        <input type="text" name="lang-name" value="${escapeHtml(data.name || "")}" placeholder="例：英文">
      </div>
      <div class="form-group">
        <label>程度</label>
        <input type="text" name="lang-level" value="${escapeHtml(data.level || "")}" placeholder="例：TOEIC 900">
      </div>
    `;
    card.querySelector(".remove-btn").addEventListener("click", () => {
      if (document.querySelectorAll("#language-list .entry-card").length > 1) {
        card.remove();
      }
    });
    return card;
  }

  function createCertificateEntry(data = {}) {
    const card = document.createElement("div");
    card.className = "entry-card entry-card--inline";
    card.innerHTML = `
      <button type="button" class="remove-btn">&times;</button>
      <div class="form-group">
        <label>證照名稱</label>
        <input type="text" name="cert-name" value="${escapeHtml(data.name || "")}">
      </div>
      <div class="form-group">
        <label>發證單位</label>
        <input type="text" name="cert-issuer" value="${escapeHtml(data.issuer || "")}">
      </div>
      <div class="form-group">
        <label>發照日期</label>
        <input type="date" name="cert-date" value="${escapeHtml(data.date || "")}">
      </div>
      <div class="form-group">
        <label>到期日</label>
        <input type="date" name="cert-expiry" value="${escapeHtml(data.expiry || "")}" placeholder="無期限可留空">
      </div>
    `;
    card.querySelector(".remove-btn").addEventListener("click", () => {
      if (document.querySelectorAll("#certificate-list .entry-card").length > 1) {
        card.remove();
      }
    });
    return card;
  }

  // Initialize with one empty entry each
  const eduList = document.getElementById("education-list");
  const expList = document.getElementById("experience-list");
  const langList = document.getElementById("language-list");
  const certList = document.getElementById("certificate-list");
  eduList.appendChild(createEducationEntry());
  expList.appendChild(createExperienceEntry());
  langList.appendChild(createLanguageEntry());
  certList.appendChild(createCertificateEntry());

  document.getElementById("add-education").addEventListener("click", () => {
    eduList.appendChild(createEducationEntry());
  });

  document.getElementById("add-experience").addEventListener("click", () => {
    expList.appendChild(createExperienceEntry());
  });

  document.getElementById("add-language").addEventListener("click", () => {
    langList.appendChild(createLanguageEntry());
  });

  document.getElementById("add-certificate").addEventListener("click", () => {
    certList.appendChild(createCertificateEntry());
  });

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
        thesis: card.querySelector('[name="edu-thesis"]').value.trim(),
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

    const languages = [];
    document.querySelectorAll("#language-list .entry-card").forEach((card) => {
      languages.push({
        name: card.querySelector('[name="lang-name"]').value.trim(),
        level: card.querySelector('[name="lang-level"]').value.trim(),
      });
    });

    const certificates = [];
    document.querySelectorAll("#certificate-list .entry-card").forEach((card) => {
      certificates.push({
        name: card.querySelector('[name="cert-name"]').value.trim(),
        issuer: card.querySelector('[name="cert-issuer"]').value.trim(),
        date: card.querySelector('[name="cert-date"]').value.trim(),
        expiry: card.querySelector('[name="cert-expiry"]').value.trim(),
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
      languages,
      certificates,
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

    // Languages
    langList.innerHTML = "";
    const langEntries = data.languages && Array.isArray(data.languages) && data.languages.length > 0
      ? data.languages
      : [{}];
    langEntries.forEach((entry) => {
      langList.appendChild(createLanguageEntry(entry));
    });

    // Certificates
    certList.innerHTML = "";
    const certEntries = data.certificates && Array.isArray(data.certificates) && data.certificates.length > 0
      ? data.certificates
      : [{}];
    certEntries.forEach((entry) => {
      certList.appendChild(createCertificateEntry(entry));
    });
  }

  // --- Fill ---

  const btnFill = document.getElementById("btn-fill");
  btnFill.disabled = false;

  btnFill.addEventListener("click", () => {
    const resumeData = collectFormData();

    // 先儲存再填入
    chrome.storage.local.set({ resumeData }, () => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (!tabs[0]) {
          showToast("找不到目標頁面");
          return;
        }
        chrome.tabs.sendMessage(
          tabs[0].id,
          { action: "fillForm", data: resumeData },
          (response) => {
            if (chrome.runtime.lastError) {
              showToast("無法連線，請重新整理頁面");
              return;
            }
            if (response && response.status === "done") {
              showToast(`已填入 ${response.filled} 個欄位，跳過 ${response.skipped} 個`);
            }
          }
        );
      });
    });
  });

  // --- Load ---

  // Load on startup
  chrome.storage.local.get("resumeData", (result) => {
    loadFormData(result.resumeData);
  });
});
