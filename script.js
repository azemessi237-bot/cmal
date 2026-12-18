const STORAGE_KEY = "ecoin_hub_v1_state";
const ADMIN_PIN = "1234"; // İstediğin şifreyle değiştirebilirsin

const defaultState = {
  coins: 120,
  streak: 0,
  lastDaily: null,
  lastSpin: null,
  lastQuiz: null,
  completedSocial: [],
  refCode: "EF-" + Math.floor(1000 + Math.random() * 9000),
  requests: []
};

const shopPackages = [
  { id: "c100", title: "100 myClub Coin", cost: 1000 },
  { id: "c300", title: "300 myClub Coin", cost: 2800 },
  { id: "c550", title: "550 myClub Coin", cost: 5000 },
  { id: "c1040", title: "1040 myClub Coin", cost: 9000 }
];

const socialTasks = [
  { id: "yt", title: "YouTube Kanalına Abone Ol", desc: "Bildirimleri açıp geri dön", reward: 50 },
  { id: "ig", title: "Instagram Sayfasını Takip Et", desc: "Güncel çekilişleri kaçırma", reward: 50 },
  { id: "tg", title: "Telegram / Discord Katıl", desc: "Topluluğa katıl ve bonus al", reward: 75 }
];

const quizBank = [
  { q: "eFootball oyununda saha içinde aynı anda kaç oyuncu oynar?", opts: ["9", "10", "11", "12"], ans: 2 },
  { q: "myClub Coin en çok ne için kullanılır?", opts: ["Özel oyuncu paketleri", "Sadece forma rengi", "Stadyum çimi", "Ses ayarı"], ans: 0 },
  { q: "Hangi pozisyon kalecinin hemen önünde savunma yapar?", opts: ["SF", "STP", "OOS", "SĞK"], ans: 1 }
];

let state = loadState();
let selectedPackage = null;

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...defaultState, ...JSON.parse(saved) } : { ...defaultState };
  } catch {
    return { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}

function switchTab(tab) {
  document.querySelectorAll(".tab-content").forEach(s => s.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("active"));
  document.getElementById("tab-" + tab).classList.add("active");
  const navBtn = document.querySelector(`.nav-item[data-tab="${tab}"]`);
  if (navBtn) navBtn.classList.add("active");
  renderAll();
}

function updateCoinsUI() {
  document.getElementById("headerCoins").textContent = state.coins.toLocaleString("tr-TR");
  document.getElementById("homeCoins").textContent = state.coins.toLocaleString("tr-TR");
  document.getElementById("streakCount").textContent = state.streak;
  document.getElementById("userRefCode").textContent = state.refCode;
  document.getElementById("refInput").value = state.refCode;

  const pct = Math.min(100, Math.round((state.coins / 1000) * 100));
  document.getElementById("goalPercent").textContent = pct + "%";
  document.getElementById("goalBar").style.width = pct + "%";
}

function renderDaily() {
  const grid = document.getElementById("dailyGrid");
  grid.innerHTML = "";
  const rewards = [25, 30, 35, 40, 50, 60, 100];
  rewards.forEach((r, idx) => {
    const day = idx + 1;
    const claimed = day <= state.streak;
    grid.innerHTML += `
      <div class="day-box ${claimed ? "claimed" : ""}">
        <span>G${day}</span>
        <strong>+${r}</strong>
      </div>
    `;
  });

  const btn = document.getElementById("claimDailyBtn");
  if (state.lastDaily === todayStr()) {
    btn.disabled = true;
    btn.textContent = "Bugünkü Bonus Alındı ✓";
  } else {
    btn.disabled = false;
    const nextReward = rewards[state.streak % 7];
    btn.textContent = `Günlük Bonusunu Al (+${nextReward} Jeton)`;
  }
}

function claimDaily() {
  if (state.lastDaily === todayStr()) return;
  const rewards = [25, 30, 35, 40, 50, 60, 100];
  const reward = rewards[state.streak % 7];
  state.streak = state.streak >= 7 ? 1 : state.streak + 1;
  state.coins += reward;
  state.lastDaily = todayStr();
  saveState();
  renderAll();
  showToast(`+${reward} Jeton kazandın!`);
}

function spinWheel() {
  if (state.lastSpin === todayStr()) {
    showToast("Bugün çarkı zaten çevirdin.");
    return;
  }
  const btn = document.getElementById("spinBtn");
  const res = document.getElementById("wheelResult");
  btn.disabled = true;
  let ticks = 0;
  const prizes = [5, 10, 15, 20, 25, 35, 50];
  const timer = setInterval(() => {
    res.textContent = "+" + prizes[Math.floor(Math.random() * prizes.length)];
    ticks++;
    if (ticks > 12) {
      clearInterval(timer);
      const win = prizes[Math.floor(Math.random() * prizes.length)];
      res.textContent = "+" + win;
      state.coins += win;
      state.lastSpin = todayStr();
      saveState();
      renderAll();
      showToast(`Tebrikler! Çarktan +${win} Jeton çıktı.`);
    }
  }, 80);
}

function renderQuiz() {
  const area = document.getElementById("quizArea");
  if (state.lastQuiz === todayStr()) {
    area.innerHTML = `<p class="muted">Bugünkü soruyu çözdün. Yarın yeni soru burada! ✓</p>`;
    return;
  }
  const idx = new Date().getDate() % quizBank.length;
  const item = quizBank[idx];
  area.innerHTML = `
    <p class="quiz-q">${item.q}</p>
    <div class="quiz-options">
      ${item.opts.map((o, i) => `<button class="quiz-opt" onclick="answerQuiz(${i}, ${item.ans})">${o}</button>`).join("")}
    </div>
  `;
}

function answerQuiz(choice, correct) {
  state.lastQuiz = todayStr();
  if (choice === correct) {
    state.coins += 20;
    showToast("Doğru cevap! +20 Jeton kazandın.");
  } else {
    showToast("Yanlış cevap, yarın tekrar dene!");
  }
  saveState();
  renderAll();
}

function renderSocialTasks() {
  const list = document.getElementById("socialTasksList");
  list.innerHTML = socialTasks.map(t => {
    const done = state.completedSocial.includes(t.id);
    return `
      <div class="task-item">
        <div>
          <h4>${t.title}</h4>
          <p>${t.desc}</p>
        </div>
        <button class="${done ? "btn-ghost" : "btn-primary"} small" ${done ? "disabled" : ""} onclick="doSocialTask('${t.id}', ${t.reward})">
          ${done ? "Alındı ✓" : `+${t.reward} Jeton`}
        </button>
      </div>
    `;
  }).join("");
}

function doSocialTask(id, reward) {
  if (state.completedSocial.includes(id)) return;
  state.completedSocial.push(id);
  state.coins += reward;
  saveState();
  renderAll();
  showToast(`Görev tamamlandı! +${reward} Jeton.`);
}

function renderShop() {
  const grid = document.getElementById("shopGrid");
  grid.innerHTML = shopPackages.map(p => `
    <div class="shop-card">
      <div class="coin-icon"><i class="fa-solid fa-gem"></i></div>
      <h3>${p.title}</h3>
      <p class="price">${p.cost.toLocaleString("tr-TR")} Jeton</p>
      <button class="btn-gold full small" onclick="openRedeem('${p.id}')">Talep Oluştur</button>
    </div>
  `).join("");
}

function openRedeem(pkgId) {
  const pkg = shopPackages.find(p => p.id === pkgId);
  if (!pkg) return;
  if (state.coins < pkg.cost) {
    showToast(`Yetersiz jeton! ${pkg.cost - state.coins} jeton daha lazım.`);
    return;
  }
  selectedPackage = pkg;
  document.getElementById("modalPackageInfo").textContent = `${pkg.title} için ${pkg.cost} jeton düşülecek.`;
  document.getElementById("playerGameId").value = "";
  document.getElementById("playerNote").value = "";
  document.getElementById("redeemModal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("redeemModal").classList.add("hidden");
}

function confirmRedeem() {
  const gameId = document.getElementById("playerGameId").value.trim();
  const note = document.getElementById("playerNote").value.trim();
  if (!gameId) {
    showToast("Lütfen eFootball ID veya e-posta gir.");
    return;
  }
  state.coins -= selectedPackage.cost;
  state.requests.unshift({
    id: "TLP-" + Math.floor(10000 + Math.random() * 90000),
    title: selectedPackage.title,
    cost: selectedPackage.cost,
    gameId,
    note: note || "-",
    date: new Date().toLocaleDateString("tr-TR"),
    status: "pending"
  });
  saveState();
  closeModal();
  renderAll();
  showToast("Talebin oluşturuldu! Profil sekmesinden takip et.");
}

function statusBadge(st) {
  if (st === "done") return `<span class="status-badge status-done">Teslim Edildi</span>`;
  if (st === "rejected") return `<span class="status-badge status-rejected">Reddedildi</span>`;
  return `<span class="status-badge status-pending">Beklemede</span>`;
}

function renderRequests() {
  const userList = document.getElementById("myRequestsList");
  const adminList = document.getElementById("adminRequestsList");

  if (state.requests.length === 0) {
    const empty = `<div class="req-item"><p class="muted">Henüz ödül talebi yok.</p></div>`;
    userList.innerHTML = empty;
    adminList.innerHTML = empty;
    return;
  }

  userList.innerHTML = state.requests.map(r => `
    <div class="req-item">
      <div class="req-top">
        <strong>${r.title}</strong>
        ${statusBadge(r.status)}
      </div>
      <p class="muted">ID: ${r.gameId} • ${r.date}</p>
    </div>
  `).join("");

  adminList.innerHTML = state.requests.map((r, i) => `
    <div class="req-item">
      <div class="req-top">
        <strong>${r.id} - ${r.title}</strong>
        ${statusBadge(r.status)}
      </div>
      <p class="muted">Oyuncu ID: <b>${r.gameId}</b></p>
      <p class="muted">Not: ${r.note} • ${r.date}</p>
      ${r.status === "pending" ? `
        <div class="admin-actions">
          <button class="btn-success" onclick="adminUpdate(${i}, 'done')">Teslim Edildi</button>
          <button class="btn-danger" onclick="adminUpdate(${i}, 'rejected')">Reddet & İade Et</button>
        </div>
      ` : ""}
    </div>
  `).join("");
}

function adminUpdate(index, newStatus) {
  const req = state.requests[index];
  if (!req || req.status !== "pending") return;
  req.status = newStatus;
  if (newStatus === "rejected") {
    state.coins += req.cost;
    showToast("Talep reddedildi, jeton iade edildi.");
  } else {
    showToast("Talep teslim edildi olarak işaretlendi.");
  }
  saveState();
  renderAll();
}

function openAdminModal() {
  const pin = prompt("Yönetici PIN kodunu gir:");
  if (pin === ADMIN_PIN) {
    switchTab("admin");
  } else if (pin !== null) {
    showToast("Hatalı PIN kodu!");
  }
}

function copyRef() {
  navigator.clipboard?.writeText(state.refCode);
  showToast("Davet kodun kopyalandı!");
}

function renderAll() {
  updateCoinsUI();
  renderDaily();
  renderQuiz();
  renderSocialTasks();
  renderShop();
  renderRequests();

  const spinBtn = document.getElementById("spinBtn");
  if (spinBtn) spinBtn.disabled = state.lastSpin === todayStr();
}

renderAll();
