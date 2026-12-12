
(() => {
  "use strict";

  const STORAGE_KEY = "cmnot_data_v1";

  let courses = [];
  try {
    courses = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    courses = [];
  }

  const save = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
  };

  const escapeHTML = value =>
    String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);

  const number = value => {
    const result = Number(String(value).replace(",", "."));
    return Number.isFinite(result) ? result : 0;
  };

  const average = course => {
    const totalWeight = course.grades.reduce((sum, grade) => sum + grade.weight, 0);
    if (!totalWeight) return null;

    return course.grades.reduce(
      (sum, grade) => sum + grade.value * grade.weight, 0
    ) / totalWeight;
  };

  const overallAverage = () => {
    let total = 0;
    let hours = 0;

    courses.forEach(course => {
      const avg = average(course);
      if (avg !== null) {
        total += avg * course.hours;
        hours += course.hours;
      }
    });

    return hours ? total / hours : null;
  };

  document.body.innerHTML = `
    <div id="cmnot">
      <header class="topbar">
        <div>
          <div class="brand">CmNot</div>
          <div class="subtitle">Öğrenci Not ve Ortalama Sistemi</div>
        </div>
        <div class="top-badge">NOT TAKİP</div>
      </header>

      <main class="container">
        <section class="welcome">
          <div>
            <h1>Notlarını yönet.</h1>
            <p>Derslerini ekle, notlarını hesapla, hedefini takip et.</p>
          </div>
        </section>

        <section class="stats">
          <div class="stat">
            <span>Genel Ortalama</span>
            <strong id="generalAverage">—</strong>
          </div>
          <div class="stat">
            <span>Toplam Ders</span>
            <strong id="courseCount">0</strong>
          </div>
          <div class="stat">
            <span>Girilen Not</span>
            <strong id="gradeCount">0</strong>
          </div>
        </section>

        <section class="panel">
          <div class="panel-title">
            <div>
              <h2>Derslerim</h2>
              <p>Derslerini ve haftalık saatlerini ekle.</p>
            </div>
            <button class="primary" id="addCourseBtn">+ Ders Ekle</button>
          </div>

          <div id="courseList"></div>
          <div id="emptyState" class="empty">
            Henüz ders eklemedin. İlk dersini ekleyerek başla.
          </div>
        </section>

        <section class="panel">
          <div class="panel-title">
            <div>
              <h2>Hedef Ortalama</h2>
              <p>Mevcut ortalamanı ve hedefini karşılaştır.</p>
            </div>
          </div>
          <div class="goal-row">
            <div>
              <label for="targetAverage">Hedefin</label>
              <input id="targetAverage" type="number" min="0" max="100"
                value="70" placeholder="Örn. 80">
            </div>
            <button class="primary" id="goalBtn">Hesapla</button>
          </div>
          <div id="goalResult" class="result">
            Hedefini hesaplamak için butona bas.
          </div>
        </section>
      </main>

      <div class="modal hidden" id="courseModal">
        <div class="modal-card">
          <div class="modal-head">
            <h2>Yeni Ders</h2>
            <button class="close" data-close="courseModal">×</button>
          </div>
          <form id="courseForm">
            <label>Ders adı</label>
            <input id="courseName" required maxlength="50"
              placeholder="Örn. Matematik">
            <label>Haftalık ders saati</label>
            <input id="courseHours" type="number" min="1" max="40"
              value="2" required>
            <button class="primary full" type="submit">Dersi Kaydet</button>
          </form>
        </div>
      </div>

      <div class="modal hidden" id="gradeModal">
        <div class="modal-card">
          <div class="modal-head">
            <h2>Not Ekle</h2>
            <button class="close" data-close="gradeModal">×</button>
          </div>
          <form id="gradeForm">
            <input type="hidden" id="gradeCourseId">
            <label>Not türü</label>
            <select id="gradeType">
              <option value="Yazılı">Yazılı</option>
              <option value="Sözlü">Sözlü</option>
              <option value="Performans">Performans</option>
              <option value="Proje">Proje</option>
              <option value="Uygulama">Uygulama</option>
              <option value="Diğer">Diğer</option>
            </select>
            <label>Not (0–100)</label>
            <input id="gradeValue" type="number" min="0" max="100"
              required placeholder="Örn. 85">
            <label>Ağırlık</label>
            <input id="gradeWeight" type="number" min="1" max="100"
              value="1" required>
            <button class="primary full" type="submit">Notu Kaydet</button>
          </form>
        </div>
      </div>
    </div>
  `;

  const style = document.createElement("style");
  style.textContent = `
    *{box-sizing:border-box}
    body{margin:0;background:#f3f5fa;color:#172033;font-family:Arial,sans-serif}
    #cmnot{min-height:100vh}
    .topbar{background:#151d35;color:white;padding:20px max(5%,calc((100% - 1050px)/2));display:flex;justify-content:space-between;align-items:center}
    .brand{font-size:27px;font-weight:800;letter-spacing:-1px}
    .subtitle{font-size:12px;color:#b9c2d9;margin-top:4px}
    .top-badge{font-size:10px;letter-spacing:1px;background:#293655;padding:9px 12px;border-radius:20px}
    .container{max-width:1050px;margin:auto;padding:28px 18px 60px}
    .welcome{margin-bottom:23px}
    h1{font-size:29px;margin:0 0 8px}
    .welcome p,.panel-title p{color:#7c879b;font-size:14px;margin:0}
    .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:20px}
    .stat,.panel{background:white;border:1px solid #e7eaf1;border-radius:15px;padding:20px}
    .stat span{display:block;color:#78849a;font-size:13px}
    .stat strong{display:block;font-size:29px;margin-top:10px;color:#263d77}
    .panel{margin-bottom:18px}
    .panel-title{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:20px}
    h2{font-size:19px;margin:0 0 6px}
    button{font:inherit;cursor:pointer;border:0}
    .primary{background:#315bd6;color:white;border-radius:9px;padding:12px 16px;font-weight:700}
    .primary:hover{background:#2448b4}
    .course{border:1px solid #e8ebf2;border-radius:12px;padding:16px;margin-top:12px}
    .course-head{display:flex;justify-content:space-between;align-items:center;gap:10px}
    .course-name{font-weight:700;font-size:16px}
    .course-info{font-size:12px;color:#8490a4;margin-top:5px}
    .course-average{font-size:23px;font-weight:800;color:#315bd6}
    .course-actions{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}
    .small-btn{background:#edf1fb;color:#3152a1;padding:9px 12px;border-radius:8px;font-size:12px;font-weight:700}
    .delete-btn{background:#fff0f0;color:#c43d3d}
    .grades{display:flex;gap:7px;flex-wrap:wrap;margin-top:12px}
    .grade-chip{background:#f1f4fa;border-radius:7px;padding:7px 9px;font-size:12px;color:#536078}
    .empty{text-align:center;color:#8993a6;padding:30px 10px;font-size:14px}
    .goal-row{display:flex;align-items:end;gap:12px;flex-wrap:wrap}
    label{display:block;font-size:13px;font-weight:700;margin:14px 0 7px;color:#4e5b71}
    input,select{width:100%;padding:12px;border:1px solid #dce1eb;border-radius:9px;font-size:15px;background:white;color:#172033}
    .goal-row>div{flex:1;min-width:150px}
    .result{margin-top:16px;padding:14px;border-radius:9px;background:#f1f4fb;color:#40527a;font-size:14px;line-height:1.6}
    .modal{position:fixed;inset:0;background:#10182a99;display:flex;align-items:center;justify-content:center;padding:15px;z-index:10}
    .hidden{display:none}
    .modal-card{background:white;border-radius:15px;padding:23px;width:100%;max-width:420px}
    .modal-head{display:flex;justify-content:space-between;align-items:center}
    .close{background:#eef1f6;border-radius:8px;width:32px;height:32px;font-size:22px}
    .full{width:100%;margin-top:20px}
    @media(max-width:600px){.stats{gap:8px}.stat{padding:13px}.stat strong{font-size:22px}.stat span{font-size:11px}.container{padding:22px 12px}.panel{padding:15px}.panel-title{align-items:flex-start}h1{font-size:25px}}
  `;
  document.head.appendChild(style);

  const $ = id => document.getElementById(id);
  const showModal = id => $(id).classList.remove("hidden");
  const hideModal = id => $(id).classList.add("hidden");

  function render() {
    const avg = overallAverage();

    $("generalAverage").textContent =
      avg === null ? "—" : avg.toFixed(2);

    $("courseCount").textContent = courses.length;
    $("gradeCount").textContent =
      courses.reduce((sum, course) => sum + course.grades.length, 0);

    $("emptyState").style.display = courses.length ? "none" : "block";

    $("courseList").innerHTML = courses.map(course => {
      const courseAvg = average(course);

      return `
        <article class="course">
          <div class="course-head">
            <div>
              <div class="course-name">${escapeHTML(course.name)}</div>
              <div class="course-info">${course.hours} saat / hafta · ${course.grades.length} not</div>
            </div>
            <div class="course-average">
              ${courseAvg === null ? "—" : courseAvg.toFixed(2)}
            </div>
          </div>
          <div class="grades">
            ${course.grades.map((grade, index) => `
              <span class="grade-chip">
                ${escapeHTML(grade.type)}: ${grade.value}
                <button data-delete-grade="${course.id}" data-index="${index}" aria-label="Notu sil">×</button>
              </span>
            `).join("")}
          </div>
          <div class="course-actions">
            <button class="small-btn" data-add-grade="${course.id}">+ Not Ekle</button>
            <button class="small-btn delete-btn" data-delete-course="${course.id}">Dersi Sil</button>
          </div>
        </article>
      `;
    }).join("");
  }

  $("addCourseBtn").addEventListener("click", () => {
    $("courseForm").reset();
    showModal("courseModal");
  });

  $("courseForm").addEventListener("submit", event => {
    event.preventDefault();

    const name = $("courseName").value.trim();
    const hours = number($("courseHours").value);

    if (!name || hours < 1 || hours > 40) return;

    courses.push({
      id: Date.now().toString(),
      name,
      hours,
      grades: []
    });

    save();
    render();
    hideModal("courseModal");
  });

  $("courseList").addEventListener("click", event => {
    const addButton = event.target.closest("[data-add-grade]");
    const deleteCourse = event.target.closest("[data-delete-course]");
    const deleteGrade = event.target.closest("[data-delete-grade]");

    if (addButton) {
      $("gradeForm").reset();
      $("gradeCourseId").value = addButton.dataset.addGrade;
      $("gradeWeight").value = 1;
      showModal("gradeModal");
    }

    if (deleteCourse) {
      const id = deleteCourse.dataset.deleteCourse;
      if (confirm("Bu dersi ve notlarını silmek istiyor musun?")) {
        courses = courses.filter(course => course.id !== id);
        save();
        render();
      }
    }

    if (deleteGrade) {
      const course = courses.find(c => c.id === deleteGrade.dataset.deleteGrade);
      const index = Number(deleteGrade.dataset.index);

      if (course && confirm("Bu not silinsin mi?")) {
        course.grades.splice(index, 1);
        save();
        render();
      }
    }
  });

  $("gradeForm").addEventListener("submit", event => {
    event.preventDefault();

    const course = courses.find(c => c.id === $("gradeCourseId").value);
    const value = number($("gradeValue").value);
    const weight = number($("gradeWeight").value);

    if (!course || value < 0 || value > 100 || weight < 1 || weight > 100) {
      alert("Not 0–100, ağırlık ise 1–100 arasında olmalı.");
      return;
    }

    course.grades.push({
      type: $("gradeType").value,
      value,
      weight
    });

    save();
    render();
    hideModal("gradeModal");
  });

  $("goalBtn").addEventListener("click", () => {
    const target = number($("targetAverage").value);
    const current = overallAverage();

    if (target < 0 || target > 100) {
      $("goalResult").textContent = "Hedef 0 ile 100 arasında olmalı.";
      return;
    }

    if (current === null) {
      $("goalResult").textContent = "Önce ders ve not eklemelisin.";
      return;
    }

    const difference = target - current;

    $("goalResult").textContent = difference <= 0
      ? `Mevcut ortalaman ${current.toFixed(2)}. Hedefine ulaştın!`
      : `Mevcut ortalaman ${current.toFixed(2)}. Hedefine ulaşmak için ortalamanı ${difference.toFixed(2)} puan yükseltmen gerekiyor.`;
  });

  document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => hideModal(button.dataset.close));
  });

  document.querySelectorAll(".modal").forEach(modal => {
    modal.addEventListener("click", event => {
      if (event.target === modal) hideModal(modal.id);
    });
  });

  render();
})();
