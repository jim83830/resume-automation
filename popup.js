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
});
