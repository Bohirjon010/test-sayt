// ─────────────────────────────
//  DATA LAYER (localStorage)
// ─────────────────────────────
const DB = {
  getTests: () => JSON.parse(localStorage.getItem("testhub_tests") || "[]"),
  saveTests: (arr) =>
    localStorage.setItem("testhub_tests", JSON.stringify(arr)),
  getResults: () => JSON.parse(localStorage.getItem("testhub_results") || "[]"),
  saveResults: (arr) =>
    localStorage.setItem("testhub_results", JSON.stringify(arr)),
};

// ─────────────────────────────
//  AUTH
// ─────────────────────────────
const CREDS = { username: "admin", password: "parol123" };

function doLogin() {
  const u = document.getElementById("inp-user").value.trim();
  const p = document.getElementById("inp-pass").value;
  const err = document.getElementById("login-error");
  if (u === CREDS.username && p === CREDS.password) {
    err.classList.remove("show");
    showScreen("admin");
    adminTab("add", document.querySelector("#screen-admin .nav-tab"));
  } else {
    err.classList.add("show");
    setTimeout(() => err.classList.remove("show"), 3000);
  }
}

document.addEventListener("keydown", (e) => {
  if (
    e.key === "Enter" &&
    document.getElementById("screen-login").classList.contains("active")
  )
    doLogin();
});

function switchToUser() {
  showScreen("user");
}
function logout() {
  showScreen("login");
}

// ─────────────────────────────
//  SCREEN SWITCHING
// ─────────────────────────────
function showScreen(name) {
  document
    .querySelectorAll(".screen")
    .forEach((s) => s.classList.remove("active"));
  document.getElementById("screen-" + name).classList.add("active");
  if (name === "admin") renderAll();
  if (name === "user") renderUserHome();
}

// ─────────────────────────────
//  LOADING
// ─────────────────────────────
window.addEventListener("load", () => {
  setTimeout(() => showScreen("login"), 2600);
});

// ─────────────────────────────
//  ADMIN TABS
// ─────────────────────────────
function adminTab(name, el) {
  document
    .querySelectorAll("#screen-admin .nav-tab")
    .forEach((t) => t.classList.remove("active"));
  document
    .querySelectorAll("#screen-admin .tab-panel")
    .forEach((p) => p.classList.remove("active"));
  if (el) el.classList.add("active");
  document.getElementById("atab-" + name).classList.add("active");
  if (name === "list") renderTestList();
  if (name === "results") renderResults();
}

// ─────────────────────────────
//  ADD TEST
// ─────────────────────────────
function addTest() {
  const q = document.getElementById("q-text").value.trim();
  const a = document.getElementById("opt-a").value.trim();
  const b = document.getElementById("opt-b").value.trim();
  const c = document.getElementById("opt-c").value.trim();
  const d = document.getElementById("opt-d").value.trim();
  const correct = document.getElementById("correct-ans").value;

  if (!q || !a || !b || !c || !d || !correct) {
    alert("Barcha maydonlarni to'ldiring!");
    return;
  }

  const tests = DB.getTests();
  tests.push({
    id: Date.now(),
    question: q,
    options: { A: a, B: b, C: c, D: d },
    correct,
  });
  DB.saveTests(tests);

  // Reset
  ["q-text", "opt-a", "opt-b", "opt-c", "opt-d"].forEach(
    (id) => (document.getElementById(id).value = ""),
  );
  document.getElementById("correct-ans").value = "";

  const toast = document.getElementById("add-success");
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}

// ─────────────────────────────
//  RENDER TEST LIST
// ─────────────────────────────
function renderTestList() {
  const tests = DB.getTests();
  const c = document.getElementById("tests-container");
  const lbl = document.getElementById("test-count-label");
  lbl.textContent = `Jami ${tests.length} ta test`;

  if (!tests.length) {
    c.innerHTML = `<div class="empty-state"><div class="empty-icon">📭</div><h3>Testlar yo'q</h3><p>Hali hech qanday test qo'shilmagan</p></div>`;
    return;
  }

  c.innerHTML = tests
    .map(
      (t, i) => `
    <div class="test-item" id="ti-${t.id}">
      <div class="test-item-info">
        <div class="test-item-q">${i + 1}. ${escHtml(t.question)}</div>
        <div class="test-item-opts">
          ${Object.entries(t.options)
            .map(
              ([k, v]) =>
                `<span class="opt-chip ${k === t.correct ? "correct" : ""}">
              ${k}: ${escHtml(v)}${k === t.correct ? " ✓" : ""}
            </span>`,
            )
            .join("")}
        </div>
      </div>
      <button class="btn-delete" onclick="deleteTest(${t.id})">🗑 O'chirish</button>
    </div>
  `,
    )
    .join("");
}

function deleteTest(id) {
  if (!confirm("Bu testni o'chirmoqchimisiz?")) return;
  DB.saveTests(DB.getTests().filter((t) => t.id !== id));
  renderTestList();
  document.getElementById("test-count-label").textContent =
    `Jami ${DB.getTests().length} ta test`;
}

// ─────────────────────────────
//  RENDER RESULTS
// ─────────────────────────────
function renderResults() {
  const results = DB.getResults();
  const sr = document.getElementById("stats-row");
  const rc = document.getElementById("results-container");

  const total = results.length;
  const avgScore = total
    ? Math.round(results.reduce((s, r) => s + r.pct, 0) / total)
    : 0;
  const best = total ? Math.max(...results.map((r) => r.pct)) : 0;

  sr.innerHTML = `
    <div class="stat-card"><div class="stat-val" style="color:var(--accent)">${total}</div><div class="stat-lbl">Jami urinish</div></div>
    <div class="stat-card"><div class="stat-val" style="color:var(--accent3)">${avgScore}%</div><div class="stat-lbl">O'rtacha ball</div></div>
    <div class="stat-card"><div class="stat-val" style="color:#ffc864">${best}%</div><div class="stat-lbl">Eng yuqori</div></div>
  `;

  if (!results.length) {
    rc.innerHTML = `<div class="empty-state"><div class="empty-icon">📊</div><h3>Natijalar yo'q</h3><p>Foydalanuvchilar hali test ishlamagan</p></div>`;
    return;
  }

  const sorted = [...results].reverse();
  rc.innerHTML = sorted
    .map((r) => {
      const cls = r.pct >= 70 ? "high" : r.pct >= 40 ? "mid" : "low";
      return `
      <div class="result-card">
        <div class="result-meta">
          <div class="result-name">👤 ${escHtml(r.name)}</div>
          <div class="result-date">🕐 ${r.date}</div>
        </div>
        <div class="result-score">
          <span class="score-detail">${r.correct}/${r.total} to'g'ri</span>
          <span class="score-pill ${cls}">${r.pct}%</span>
        </div>
      </div>
    `;
    })
    .join("");
}

function renderAll() {
  renderTestList();
  renderResults();
}

// ─────────────────────────────
//  USER SIDE
// ─────────────────────────────
function renderUserHome() {
  const count = DB.getTests().length;
  const el = document.getElementById("home-test-count");
  if (el)
    el.textContent = count
      ? `${count} ta test tayyor!`
      : "Hali test qo'shilmagan";
  userTab("home", document.querySelector("#screen-user .nav-tab"));
}

function userTab(name, el) {
  document
    .querySelectorAll("#screen-user .nav-tab")
    .forEach((t) => t.classList.remove("active"));
  document
    .querySelectorAll("#screen-user .tab-panel")
    .forEach((p) => p.classList.remove("active"));
  if (el) el.classList.add("active");
  document.getElementById("utab-" + name).classList.add("active");
}

// ─────────────────────────────
//  QUIZ ENGINE
// ─────────────────────────────
let quizState = null;

function startQuiz() {
  const name = document.getElementById("user-fullname").value.trim();
  const err = document.getElementById("home-error");
  if (!name) {
    err.classList.add("show");
    setTimeout(() => err.classList.remove("show"), 2500);
    return;
  }

  const tests = DB.getTests();
  if (!tests.length) {
    alert("Hali test qo'shilmagan! Admin panel orqali test qo'shing.");
    return;
  }

  quizState = {
    name,
    tests: shuffle([...tests]),
    current: 0,
    answers: {},
    submitted: false,
  };

  userTab("quiz", document.querySelectorAll("#screen-user .nav-tab")[1]);
  renderQuiz();
}

function renderQuiz() {
  const area = document.getElementById("quiz-area");
  const { tests, current, answers, submitted, name } = quizState;

  if (submitted) {
    const correct = tests.filter((t, i) => answers[i] === t.correct).length;
    const pct = Math.round((correct / tests.length) * 100);
    const cls = pct >= 70 ? "high" : pct >= 40 ? "mid" : "low";
    const emoji = pct >= 70 ? "🏆" : pct >= 40 ? "👍" : "💪";
    const msg =
      pct >= 70
        ? "Ajoyib natija!"
        : pct >= 40
          ? "Yaxshi urinish!"
          : "Ko'proq mashq qiling!";

    // Save result
    const results = DB.getResults();
    results.push({
      name,
      correct,
      total: tests.length,
      pct,
      date: new Date().toLocaleString("uz-UZ"),
    });
    DB.saveResults(results);

    area.innerHTML = `
      <div class="result-screen">
        <div class="result-circle ${cls}">
          <div class="result-pct">${pct}%</div>
          <div class="result-sub">${correct}/${tests.length}</div>
        </div>
        <h3>${emoji} ${msg}</h3>
        <p class="result-detail">
          Siz <strong>${tests.length}</strong> ta savoldan <strong>${correct}</strong> tasiga to'g'ri javob berdingiz.<br>
          Umumiy ball: <strong>${pct}%</strong>
        </p>
        <button class="btn-retry" onclick="retryQuiz()">🔄 Qayta ishlash</button>
      </div>
    `;
    return;
  }

  const t = tests[current];
  const progress = Math.round(((current + 1) / tests.length) * 100);
  const selected = answers[current];
  const keys = ["A", "B", "C", "D"];

  area.innerHTML = `
    <div class="quiz-wrap">
      <div class="quiz-header">
        <div class="quiz-progress-text">Savol ${current + 1} / ${tests.length}</div>
        <div style="font-size:.85rem;color:var(--accent);">${progress}% bajarildi</div>
      </div>
      <div class="quiz-progress-bar-wrap">
        <div class="quiz-progress-bar" style="width:${progress}%"></div>
      </div>
      <div class="quiz-question-card">
        <div class="q-num">Savol ${current + 1}</div>
        <div class="q-text">${escHtml(t.question)}</div>
      </div>
      <div class="options-list">
        ${keys
          .map(
            (k) => `
          <button class="option-btn ${selected === k ? "selected" : ""}"
            onclick="selectAnswer('${k}')">
            <span class="opt-key">${k}</span>
            ${escHtml(t.options[k])}
          </button>
        `,
          )
          .join("")}
      </div>
      <div class="quiz-nav">
        <button class="btn-nav" onclick="quizNav(-1)" ${current === 0 ? "disabled" : ""}>← Oldingi</button>
        ${
          current === tests.length - 1
            ? `<button class="btn-submit" onclick="submitQuiz()">Yakunlash ✓</button>`
            : `<button class="btn-nav" onclick="quizNav(1)">Keyingi →</button>`
        }
      </div>
    </div>
  `;
}

function selectAnswer(key) {
  quizState.answers[quizState.current] = key;
  renderQuiz();
}

function quizNav(dir) {
  quizState.current = Math.max(
    0,
    Math.min(quizState.tests.length - 1, quizState.current + dir),
  );
  renderQuiz();
}

function submitQuiz() {
  const { tests, answers } = quizState;
  const answered = Object.keys(answers).length;
  if (answered < tests.length) {
    if (
      !confirm(
        `${tests.length - answered} ta savolga javob bermagansiz. Baribir yakunlaysizmi?`,
      )
    )
      return;
  }
  quizState.submitted = true;
  renderQuiz();
}

function retryQuiz() {
  userTab("home", document.querySelector("#screen-user .nav-tab"));
  quizState = null;
  document.getElementById("user-fullname").value = "";
  renderUserHome();
}

// ─────────────────────────────
//  UTILS
// ─────────────────────────────
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
