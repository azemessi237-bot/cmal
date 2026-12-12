
(() => {
  "use strict";

  const KEY = "cmnot_professional_v1";

  const freshData = () => ({
    version: 1,
    student: { name: "", grade: "9. Sınıf", term: "1. Dönem" },
    courses: [],
    settings: { target: 70 }
  });

  let data = freshData();

  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && Array.isArray(saved.courses)) {
      data = { ...freshData(), ...saved };
    }
  } catch (e) {
    console.warn("CmNot kayıtları okunamadı.", e);
  }

  const uid = () =>
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  const $ = (selector, root = document) =>
    root.querySelector(selector);

  const escapeHTML = value =>
    String(value ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;",
      '"': "&quot;", "'": "&#39;"
    })[c]);

  const num = value => {
    const n = Number(String(value).replace(",", "."));
    return Number.isFinite(n) ? n : 0;
  };

  const fmt = value =>
    value === null || !Number.isFinite(value)
      ? "—"
      : value.toLocaleString("tr-TR", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        });

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      alert("Kayıt yapılamadı. Cihazında depolama alanı dolu olabilir.");
      return false;
    }
  }

  function courseAverage(course) {
    const grades = course.grades || [];
    const totalWeight = grades.reduce((s, g) => s + g.weight, 0);

    if (!totalWeight) return null;

    return grades.reduce(
      (s, g) => s + g.value * g.weight, 0
    ) / totalWeight;
  }

  function generalAverage() {
    let total = 0;
    let hours = 0;

    data.courses.forEach(course => {
      const avg = courseAverage(course);
      if (avg !== null) {
        total += avg * course.hours;
        hours += course.hours;
      }
    });

    return hours ? total / hours : null;
  }

  function gradeCount() {
    return data.courses.reduce(
      (s, c) => s + c.grades.length, 0
    );
  }

  function injectApp() {
    document.title = "CmNot | Öğrenci Paneli";

    document.body.innerHTML = `
      <div id="cmnot">
        <header class="header">
          <div class="brand-area">
            <div class="brand-icon">C</div>
            <div>
              <div class="brand-name">CmNot<span>.</span></div>
              <div class="brand-sub">AKILLI NOT YÖNETİMİ</div>
            </div>
          </div>
          <button class="profile-button" data-action="profile">
            <span>⚙</span>
          </button>
        </header>

        <main class="main">
          <section id="page-home" class="page"></section>
          <section id="page-courses" class="page hidden"></section>
          <section id="page-add" class="page hidden"></section>
          <section id="page-calculations" class="page hidden"></section>
          <section id="page-profile" class="page hidden"></section>
          <section id="page-detail" class="page hidden"></section>
        </main>

        <nav class="bottom-nav">
          <button data-page="home" class="nav-item active">
            <span>⌂</span><small>Ana Sayfa</small>
          </button>
          <button data-page="courses" class="nav-item">
            <span>▤</span><small>Derslerim</small>
          </button>
          <button data-page="calculations" class="nav-item">
            <span>∑</span><small>Hesaplama</small>
          </button>
          <button data-page="profile" class="nav-item">
            <span>◉</span><small>Profil</small>
          </button>
        </nav>

        <div id="modal-root"></div>
        <input type="file" id="import-file" accept=".json,application/json" hidden>
      </div>
    `;

    const style = document.createElement("style");
    style.id = "cmnot-style";
    style.textContent = `
      *{box-sizing:border-box}
      body{margin:0;background:#f5f6fa;color:#20283b;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif}
      button,input,select{font:inherit}
      button{cursor:pointer}
      #cmnot{min-height:100vh;padding-bottom:88px}
      .header{height:75px;background:#fff;border-bottom:1px solid #e9ebf1;display:flex;align-items:center;justify-content:space-between;padding:0 max(5%,calc((100% - 1100px)/2))}
      .brand-area{display:flex;align-items:center;gap:11px}
      .brand-icon{width:39px;height:39px;border-radius:12px;background:#3158d8;color:white;display:grid;place-items:center;font-weight:900;font-size:23px}
      .brand-name{font-size:22px;font-weight:850;letter-spacing:-1px}
      .brand-name span{color:#3158d8}
      .brand-sub{font-size:9px;letter-spacing:1.5px;color:#8992a5;margin-top:2px}
      .profile-button{width:39px;height:39px;border:1px solid #e8eaf0;border-radius:12px;background:#fff;font-size:19px}
      .main{max-width:1100px;margin:auto;padding:28px 20px}
      .page{animation:appear .2s ease}
      .hidden{display:none!important}
      @keyframes appear{from{opacity:.5;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
      .welcome{display:flex;justify-content:space-between;align-items:center;gap:15px;margin-bottom:24px}
      .eyebrow{font-size:11px;color:#3158d8;font-weight:800;letter-spacing:1.2px}
      h1{font-size:29px;letter-spacing:-1px;margin:7px 0}
      h2{font-size:19px;margin:0}
      h3{font-size:15px;margin:0}
      .muted{color:#8992a5;font-size:13px;line-height:1.6}
      .primary{background:#3158d8;color:white;border:0;border-radius:11px;padding:12px 17px;font-weight:750}
      .primary:hover{background:#2547b8}
      .secondary{background:#eef2ff;color:#3158d8;border:0;border-radius:10px;padding:11px 14px;font-weight:700}
      .danger{background:#fff0f0;color:#c03939;border:0;border-radius:10px;padding:10px 13px;font-weight:700}
      .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:19px}
      .stat{background:white;border:1px solid #e9ebf2;border-radius:16px;padding:19px}
      .stat-label{font-size:12px;color:#8992a5}
      .stat-value{font-size:27px;font-weight:850;margin-top:9px;letter-spacing:-1px}
      .stat-note{font-size:11px;color:#9aa3b3;margin-top:5px}
      .blue{color:#3158d8}
      .panel{background:white;border:1px solid #e9ebf2;border-radius:16px;padding:21px;margin-bottom:17px}
      .panel-heading{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:17px}
      .course-list{display:grid;gap:11px}
      .course-card{background:white;border:1px solid #e7eaf1;border-radius:14px;padding:17px}
      .course-card-top{display:flex;align-items:center;justify-content:space-between;gap:12px}
      .course-title{font-weight:800;font-size:15px}
      .course-meta{font-size:12px;color:#8992a5;margin-top:5px}
      .course-score{font-size:23px;font-weight:850;color:#3158d8}
      .course-card-bottom{display:flex;align-items:center;justify-content:space-between;margin-top:14px;gap:10px}
      .progress{height:6px;background:#edf0f6;border-radius:10px;overflow:hidden;margin-top:12px}
      .progress span{height:100%;display:block;background:#3158d8;border-radius:10px}
      .empty{padding:35px 15px;text-align:center;color:#8a93a5;font-size:13px;border:1px dashed #dce1ec;border-radius:13px}
      .empty strong{display:block;font-size:15px;color:#3b465d;margin-bottom:8px}
      .add-page-card{background:white;border:1px solid #e8ebf2;border-radius:18px;padding:25px;max-width:650px;margin:10px auto}
      .add-symbol{width:54px;height:54px;border-radius:16px;background:#edf1ff;color:#3158d8;display:grid;place-items:center;font-size:30px;margin-bottom:18px}
      .field{margin:16px 0}
      label{display:block;font-size:12px;font-weight:750;color:#58647a;margin-bottom:8px}
      input,select{width:100%;padding:13px 14px;border:1px solid #dfe3ec;border-radius:10px;background:white;color:#20283b;outline:none}
      input:focus,select:focus{border-color:#3158d8;box-shadow:0 0 0 3px #3158d81a}
      .form-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
      .full{width:100%}
      .add-page-actions{display:flex;gap:10px;margin-top:22px}
      .add-page-actions button{flex:1}
      .grade-list{display:grid;gap:8px;margin-top:14px}
      .grade-row{display:flex;align-items:center;justify-content:space-between;gap:10px;background:#f7f8fc;padding:11px 13px;border-radius:10px;font-size:12px}
      .grade-row strong{font-size:14px}
      .section-title{font-size:12px;font-weight:800;color:#8992a5;letter-spacing:1px;margin:21px 0 10px}
      .calc-result{background:#f0f3ff;border-radius:13px;padding:17px;margin-top:15px;color:#304d9e;font-size:13px;line-height:1.7}
      .info-box{background:#f7f8fc;border:1px solid #eceef4;border-radius:12px;padding:14px;font-size:12px;color:#758096;line-height:1.6}
      .bottom-nav{position:fixed;z-index:5;bottom:0;left:0;right:0;height:72px;background:#fff;border-top:1px solid #e9ebf1;display:flex;justify-content:center;gap:0;padding-bottom:env(safe-area-inset-bottom)}
      .nav-item{border:0;background:transparent;color:#929bad;flex:1;max-width:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}
      .nav-item span{font-size:21px}
      .nav-item small{font-size:10px;font-weight:700}
      .nav-item.active{color:#3158d8}
      .floating-add{position:fixed;right:max(22px,calc((100% - 1050px)/2));bottom:91px;width:58px;height:58px;border-radius:18px;background:#3158d8;color:#fff;border:0;font-size:29px;box-shadow:0 7px 20px #3158d84d;z-index:4}
      .modal-backdrop{position:fixed;inset:0;background:#10182a99;z-index:10;display:grid;place-items:center;padding:15px}
      .modal{background:white;border-radius:17px;padding:23px;width:100%;max-width:440px;max-height:90vh;overflow:auto}
      .modal-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:17px}
      .close{border:0;background:#f0f2f7;border-radius:9px;width:34px;height:34px;font-size:20px}
      .modal-buttons{display:flex;gap:9px;margin-top:19px}
      .modal-buttons button{flex:1}
      .detail-actions{display:flex;gap:8px;flex-wrap:wrap}
      .backup-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .backup-actions button{width:100%}
      @media(max-width:650px){
        .main{padding:22px 13px}
        .header{padding:0 16px}
        .welcome{align-items:flex-start;flex-direction:column}
        .welcome .primary{width:100%}
        .stats{gap:8px}
        .stat{padding:13px 10px}
        .stat-value{font-size:21px}
        .stat-label{font-size:10px}
        .stat-note{font-size:9px}
        h1{font-size:25px}
        .panel{padding:16px}
        .add-page-card{padding:19px}
        .floating-add{right:17px}
      }
      @media(max-width:360px){
        .form-grid{grid-template-columns:1fr}
        .stat-value{font-size:18px}
      }
    `;
    document.head.appendChild(style);
  }

  let currentPage = "home";
  let selectedCourse = null;

  function page(name) {
    currentPage = name;
    document.querySelectorAll(".page").forEach(p =>
      p.classList.add("hidden")
    );
    const target = $("#page-" + name);
    if (target) target.classList.remove("hidden");

    document.querySelectorAll(".nav-item").forEach(btn =>
      btn.classList.toggle("active", btn.dataset.page === name)
    );

    renderPage();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function courseCard(course) {
    const avg = courseAverage(course);
    const score = avg === null ? "—" : fmt(avg);

    return `
      <article class="course-card">
        <div class="course-card-top">
          <div>
            <div class="course-title">${escapeHTML(course.name)}</div>
            <div class="course-meta">${course.hours} haftalık saat · ${course.grades.length} not</div>
          </div>
          <div class="course-score">${score}</div>
        </div>
        <div class="progress">
          <span style="width:${avg === null ? 0 : Math.max(0, Math.min(100, avg))}%"></span>
        </div>
        <div class="course-card-bottom">
          <span class="muted">${avg === null ? "Henüz not girilmedi" : "Ders ortalaması"}</span>
          <button class="secondary" data-action="detail" data-id="${course.id}">Detayları Gör →</button>
        </div>
      </article>
    `;
  }

  function homePage() {
    const avg = generalAverage();

    $("#page-home").innerHTML = `
      <div class="welcome">
        <div>
          <div class="eyebrow">ÖĞRENCİ PANELİ</div>
          <h1>Merhaba${data.student.name ? ", " + escapeHTML(data.student.name) : ""} 👋</h1>
          <p class="muted">${escapeHTML(data.student.grade)} · ${escapeHTML(data.student.term)}</p>
        </div>
        <button class="primary" data-action="add-page">＋ Ders Ekle</button>
      </div>

      <div class="stats">
        <div class="stat">
          <div class="stat-label">Genel Ortalama</div>
          <div class="stat-value blue">${fmt(avg)}</div>
          <div class="stat-note">Ders saatlerine göre</div>
        </div>
        <div class="stat">
          <div class="stat-label">Toplam Ders</div>
          <div class="stat-value">${data.courses.length}</div>
          <div class="stat-note">Eklenen ders sayısı</div>
        </div>
        <div class="stat">
          <div class="stat-label">Girilen Not</div>
          <div class="stat-value">${gradeCount()}</div>
          <div class="stat-note">Tüm değerlendirmeler</div>
        </div>
      </div>

      <section class="panel">
        <div class="panel-heading">
          <div>
            <h2>Son Derslerin</h2>
            <div class="muted">Derslerini buradan takip edebilirsin.</div>
          </div>
          <button class="secondary" data-page="courses">Tümünü Gör</button>
        </div>
        ${data.courses.length
          ? `<div class="course-list">${data.courses.slice(0, 4).map(courseCard).join("")}</div>`
          : `<div class="empty"><strong>Henüz ders eklenmedi</strong>Başlamak için ayrı Ders Ekle ekranını kullan.</div>`
        }
      </section>

      <section class="panel">
        <div class="panel-heading">
          <div><h2>Hedefin</h2><div class="muted">Belirlediğin ortalamaya ne kadar yakınsın?</div></div>
          <strong class="blue">${data.settings.target}</strong>
        </div>
        <div class="progress"><span style="width:${avg === null ? 0 : Math.min(100, avg / Math.max(1, data.settings.target) * 100)}%"></span></div>
        <p class="muted">${avg === null ? "Notlarını eklediğinde hedef takibin başlayacak." : `Mevcut ortalaman ${fmt(avg)}.`}</p>
        <button class="secondary" data-page="calculations">Hedef Hesapla →</button>
      </section>

      <button class="floating-add" data-action="add-page" aria-label="Ders ekle">＋</button>
    `;
  }

  function coursesPage() {
    $("#page-courses").innerHTML = `
      <div class="welcome">
        <div><div class="eyebrow">DERS YÖNETİMİ</div><h1>Derslerim</h1><p class="muted">Eklediğin dersler ve notların.</p></div>
        <button class="primary" data-action="add-page">＋ Ders Ekle</button>
      </div>
      ${data.courses.length
        ? `<div class="course-list">${data.courses.map(courseCard).join("")}</div>`
        : `<div class="empty"><strong>Ders listesi boş</strong>İlk dersini ekleyerek başlayabilirsin.</div>`
      }
    `;
  }

  function addPage() {
    $("#page-add").innerHTML = `
      <div class="eyebrow">YENİ DERS</div>
      <h1>Ders Ekle</h1>
      <p class="muted">Ders bilgilerini girerek kendi ders listeni oluştur.</p>

      <div class="add-page-card">
        <div class="add-symbol">＋</div>
        <h2>Yeni ders oluştur</h2>
        <p class="muted">Dersin adı ve haftalık ders saati yeterli.</p>
        <form id="add-course-form">
          <div class="field">
            <label for="new-course-name">Ders adı</label>
            <input id="new-course-name" maxlength="60" required placeholder="Örn. Matematik">
          </div>
          <div class="field">
            <label for="new-course-hours">Haftalık ders saati</label>
            <input id="new-course-hours" type="number" min="1" max="40" value="2" required>
          </div>
          <div class="add-page-actions">
            <button type="button" class="secondary" data-page="courses">Vazgeç</button>
            <button type="submit" class="primary">Dersi Kaydet</button>
          </div>
        </form>
      </div>
    `;
  }

  function calculationsPage() {
    const avg = generalAverage();

    $("#page-calculations").innerHTML = `
      <div class="eyebrow">AKILLI HESAPLAMALAR</div>
      <h1>Hesaplamalar</h1>
      <p class="muted">Ortalamanı ve hedefini takip et.</p>

      <section class="panel">
        <h2>Genel Ortalama</h2>
        <div class="stat-value blue">${fmt(avg)}</div>
        <p class="muted">Ders saatleri ağırlık olarak kullanılır.</p>
      </section>

      <section class="panel">
        <h2>Hedef Ortalama</h2>
        <p class="muted">Hedefini belirle ve mevcut ortalamanla karşılaştır.</p>
        <div class="field">
          <label for="target-input">Hedef ortalama</label>
          <input id="target-input" type="number" min="0" max="100" value="${data.settings.target}">
        </div>
        <button class="primary full" data-action="save-target">Hedefi Kaydet</button>
        <div id="target-result" class="calc-result">
          ${avg === null ? "Önce ders ve not eklemelisin." :
            `Mevcut ortalaman: ${fmt(avg)} · Hedefin: ${data.settings.target}`}
        </div>
      </section>

      <section class="panel">
        <h2>Tek Ders Not Hesaplama</h2>
        <p class="muted">Notların ve ağırlıklarınla örnek ortalama hesapla.</p>
        <div class="field"><label>1. Not</label><input id="calc-a" type="number" min="0" max="100" placeholder="Not"></div>
        <div class="field"><label>1. Not ağırlığı</label><input id="weight-a" type="number" min="1" value="1"></div>
        <div class="field"><label>2. Not</label><input id="calc-b" type="number" min="0" max="100" placeholder="Not"></div>
        <div class="field"><label>2. Not ağırlığı</label><input id="weight-b" type="number" min="1" value="1"></div>
        <button class="primary full" data-action="calculate-example">Hesapla</button>
        <div id="example-result" class="calc-result">Sonuç burada gösterilecek.</div>
      </section>

      <div class="info-box">Bu hesaplamalar kişisel takip amaçlıdır. Resmî dönem sonucu; okulun değerlendirme kuralları ve ilgili mevzuata göre farklılık gösterebilir.</div>
    `;
  }

  function profilePage() {
    $("#page-profile").innerHTML = `
      <div class="eyebrow">KİŞİSEL AYARLAR</div>
      <h1>Profil ve Hafıza</h1>
      <p class="muted">Bilgilerini düzenle ve verilerini yedekle.</p>

      <section class="panel">
        <h2>Öğrenci Bilgileri</h2>
        <div class="field"><label>Adın</label><input id="student-name" maxlength="50" value="${escapeHTML(data.student.name)}" placeholder="Adını yaz"></div>
        <div class="field"><label>Sınıf</label>
          <select id="student-grade">
            ${["9. Sınıf","10. Sınıf","11. Sınıf","12. Sınıf","Diğer"].map(x =>
              `<option ${data.student.grade === x ? "selected" : ""}>${x}</option>`
            ).join("")}
          </select>
        </div>
        <div class="field"><label>Dönem</label>
          <select id="student-term">
            ${["1. Dönem","2. Dönem"].map(x =>
              `<option ${data.student.term === x ? "selected" : ""}>${x}</option>`
            ).join("")}
          </select>
        </div>
        <button class="primary full" data-action="save-profile">Bilgileri Kaydet</button>
      </section>

      <section class="panel">
        <h2>Veri Hafızası</h2>
        <p class="muted">Derslerin ve notların bu cihazda otomatik saklanır.</p>
        <div class="info-box">Kayıtlı ders: ${data.courses.length}<br>Kayıtlı not: ${gradeCount()}<br>Depolama: Bu tarayıcının yerel hafızası</div>
        <div class="section-title">YEDEKLEME</div>
        <div class="backup-actions">
          <button class="secondary" data-action="export">↓ Yedek İndir</button>
          <button class="secondary" data-action="import">↑ Yedek Yükle</button>
        </div>
      </section>

      <section class="panel">
        <h2>Uygulama Bilgisi</h2>
        <p class="muted">CmNot · Öğrenci Not Yönetimi<br>Sürüm 2.0</p>
        <div class="info-box">Tarayıcı verilerini silersen kayıtların kaybolabilir. Bu nedenle düzenli yedek al. Başka cihazlarda kullanmak için yedek dosyasını aktarabilir veya ileride bulut hesabı ekleyebilirsin.</div>
      </section>
    `;
  }

  function detailPage() {
    const course = data.courses.find(c => c.id === selectedCourse);
    if (!course) {
      page("courses");
      return;
    }

    const avg = courseAverage(course);

    $("#page-detail").innerHTML = `
      <button class="secondary" data-page="courses">← Derslere Dön</button>
      <div class="eyebrow" style="margin-top:23px">DERS DETAYI</div>
      <h1>${escapeHTML(course.name)}</h1>
      <p class="muted">Haftalık ${course.hours} saat</p>

      <section class="panel">
        <div class="stat-label">Ders Ortalaması</div>
        <div class="stat-value blue">${fmt(avg)}</div>
        <p class="muted">${course.grades.length} değerlendirme kaydı</p>
        <button class="primary" data-action="add-grade" data-id="${course.id}">＋ Not Ekle</button>
      </section>

      <section class="panel">
        <div class="panel-heading"><h2>Notlarım</h2></div>
        ${course.grades.length
          ? `<div class="grade-list">${course.grades.map((g, i) => `
              <div class="grade-row">
                <div><strong>${escapeHTML(g.type)}</strong><br><span class="muted">Ağırlık: ${g.weight}</span></div>
                <div><strong>${fmt(g.value)}</strong></div>
                <div class="detail-actions">
                  <button class="secondary" data-action="edit-grade" data-id="${course.id}" data-index="${i}">Düzenle</button>
                  <button class="danger" data-action="delete-grade" data-id="${course.id}" data-index="${i}">Sil</button>
                </div>
              </div>
            `).join("")}</div>`
          : `<div class="empty">Henüz not eklenmedi.</div>`
        }
      </section>

      <section class="panel">
        <h2>Ders İşlemleri</h2>
        <p class="muted">Ders bilgilerini değiştirebilir veya dersi silebilirsin.</p>
        <div class="detail-actions">
          <button class="secondary" data-action="edit-course" data-id="${course.id}">Dersi Düzenle</button>
          <button class="danger" data-action="delete-course" data-id="${course.id}">Dersi Sil</button>
        </div>
      </section>
    `;
  }

  function renderPage() {
    if (currentPage === "home") homePage();
    if (currentPage === "courses") coursesPage();
    if (currentPage === "add") addPage();
    if (currentPage === "calculations") calculationsPage();
    if (currentPage === "profile") profilePage();
    if (currentPage === "detail") detailPage();
  }

  function modal(title, body) {
    $("#modal-root").innerHTML = `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="modal" role="dialog" aria-modal="true">
          <div class="modal-top"><h2>${title}</h2><button class="close" data-action="close-modal">×</button></div>
          ${body}
        </div>
      </div>
    `;
  }

  function openGradeModal(courseId, index = -1) {
    const course = data.courses.find(c => c.id === courseId);
    if (!course) return;

    const old = index >= 0 ? course.grades[index] : null;

    modal(old ? "Notu Düzenle" : "Yeni Not Ekle", `
      <form id="grade-form">
        <div class="field"><label>Not türü</label>
          <select id="grade-type">
            ${["Yazılı","Sözlü","Performans","Proje","Uygulama","Diğer"].map(t =>
              `<option ${old?.type === t ? "selected" : ""}>${t}</option>`
            ).join("")}
          </select>
        </div>
        <div class="field"><label>Not (0–100)</label>
          <input id="grade-value" type="number" min="0" max="100" required value="${old ? old.value : ""}" placeholder="Örn. 85">
        </div>
        <div class="field"><label>Ağırlık</label>
          <input id="grade-weight" type="number" min="1" max="100" required value="${old ? old.weight : 1}">
        </div>
        <div class="modal-buttons">
          <button type="button" class="secondary" data-action="close-modal">Vazgeç</button>
          <button type="submit" class="primary">Kaydet</button>
        </div>
      </form>
    `);

    $("#grade-form").addEventListener("submit", event => {
      event.preventDefault();

      const valueText = $("#grade-value").value;
      const weightText = $("#grade-weight").value;
      const value = num(valueText);
      const weight = num(weightText);

      if (valueText === "" || value < 0 || value > 100 ||
          weightText === "" || weight < 1 || weight > 100) {
        alert("Not 0–100, ağırlık 1–100 arasında olmalı.");
        return;
      }

      const grade = {
        type: $("#grade-type").value,
        value,
        weight
      };

      if (old) course.grades[index] = grade;
      else course.grades.push(grade);

      save();
      $("#modal-root").innerHTML = "";
      renderPage();
    });
  }

  function exportData() {
    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "CmNot-Yedek.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function importData(file) {
    const reader = new FileReader();

    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);

        if (!imported || !Array.isArray(imported.courses)) {
          throw new Error("Geçersiz yedek");
        }

        const valid = imported.courses.every(c =>
          typeof c.name === "string" &&
          Number(c.hours) >= 1 &&
          Array.isArray(c.grades) &&
          c.grades.every(g =>
            Number(g.value) >= 0 && Number(g.value) <= 100 &&
            Number(g.weight) >= 1
          )
        );

        if (!valid) throw new Error("Hatalı veri");

        if (confirm("Mevcut verilerin yerine yedek dosyasındaki veriler yüklensin mi?")) {
          data = { ...freshData(), ...imported };
          save();
          page("home");
          alert("Yedek başarıyla yüklendi.");
        }
      } catch {
        alert("Bu dosya geçerli bir CmNot yedeği değil.");
      }
    };

    reader.readAsText(file);
  }

  document.addEventListener("click", event => {
    const pageButton = event.target.closest("[data-page]");
    if (pageButton) {
      page(pageButton.dataset.page);
      return;
    }

    const button = event.target.closest("[data-action]");
    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === "close-modal") {
      if (event.target === button || button.classList.contains("close")) {
        $("#modal-root").innerHTML = "";
      }
    }

    if (action === "profile") page("profile");
    if (action === "add-page") page("add");

    if (action === "detail") {
      selectedCourse = id;
      page("detail");
    }

    if (action === "add-grade") openGradeModal(id);

    if (action === "edit-grade") {
      openGradeModal(id, Number(button.dataset.index));
    }

    if (action === "delete-grade") {
      const course = data.courses.find(c => c.id === id);
      const index = Number(button.dataset.index);

      if (course && confirm("Bu not silinsin mi?")) {
        course.grades.splice(index, 1);
        save();
        renderPage();
      }
    }

    if (action === "delete-course") {
      if (confirm("Bu ders ve içindeki bütün notlar silinsin mi?")) {
        data.courses = data.courses.filter(c => c.id !== id);
        save();
        page("courses");
      }
    }

    if (action === "edit-course") {
      const course = data.courses.find(c => c.id === id);
      if (!course) return;

      modal("Dersi Düzenle", `
        <form id="edit-course-form">
          <div class="field"><label>Ders adı</label><input id="edit-name" maxlength="60" required value="${escapeHTML(course.name)}"></div>
          <div class="field"><label>Haftalık ders saati</label><input id="edit-hours" type="number" min="1" max="40" required value="${course.hours}"></div>
          <div class="modal-buttons"><button type="button" class="secondary" data-action="close-modal">Vazgeç</button><button class="primary">Kaydet</button></div>
        </form>
      `);

      $("#edit-course-form").addEventListener("submit", e => {
        e.preventDefault();
        const hours = num($("#edit-hours").value);
        const name = $("#edit-name").value.trim();

        if (!name || hours < 1 || hours > 40) return;

        course.name = name;
        course.hours = hours;
        save();
        $("#modal-root").innerHTML = "";
        renderPage();
      });
    }

    if (action === "save-target") {
      const input = $("#target-input");
      const target = num(input.value);

      if (input.value === "" || target < 0 || target > 100) {
        alert("Hedef 0–100 arasında olmalı.");
        return;
      }

      data.settings.target = target;
      save();

      const avg = generalAverage();
      $("#target-result").textContent = avg === null
        ? "Notlarını eklediğinde hedefini takip edebilirsin."
        : avg >= target
          ? `Tebrikler! Mevcut ortalaman ${fmt(avg)} ve hedefini yakaladın.`
          : `Mevcut ortalaman ${fmt(avg)}. Hedefin ${fmt(target)}. Aradaki fark ${fmt(target - avg)} puan.`;
    }

    if (action === "calculate-example") {
      const aText = $("#calc-a").value;
      const bText = $("#calc-b").value;
      const waText = $("#weight-a").value;
      const wbText = $("#weight-b").value;
      const a = num(aText), b = num(bText);
      const wa = num(waText), wb = num(wbText);

      if (aText === "" || bText === "" || a < 0 || a > 100 ||
          b < 0 || b > 100 || wa < 1 || wb < 1) {
        $("#example-result").textContent = "Geçerli notlar ve pozitif ağırlıklar gir.";
        return;
      }

      $("#example-result").textContent =
        "Hesaplanan ortalama: " + fmt((a * wa + b * wb) / (wa + wb));
    }

    if (action === "save-profile") {
      data.student.name = $("#student-name").value.trim();
      data.student.grade = $("#student-grade").value;
      data.student.term = $("#student-term").value;
      save();
      alert("Profil bilgileri kaydedildi.");
      renderPage();
    }

    if (action === "export") exportData();
    if (action === "import") $("#import-file").click();
  });

  document.addEventListener("submit", event => {
    if (event.target.id !== "add-course-form") return;

    event.preventDefault();

    const name = $("#new-course-name").value.trim();
    const hours = num($("#new-course-hours").value);

    if (!name || hours < 1 || hours > 40) {
      alert("Ders adı ve haftalık saat bilgilerini kontrol et.");
      return;
    }

    data.courses.push({
      id: uid(),
      name,
      hours,
      grades: []
    });

    save();
    page("courses");
  });

  $("#import-file")?.addEventListener("change", event => {
    const file = event.target.files?.[0];
    if (file) importData(file);
    event.target.value = "";
  });

  injectApp();
  page("home");

})();
