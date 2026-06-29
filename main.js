/* ============================================================
   PORTFOLIO — main.js
   Vanilla JavaScript only
   ============================================================ */

/* ── Utilities ─────────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

const AUTH_KEY = "portfolioAuth";
const AUTH_EMAIL_KEY = "portfolioUserEmail";
let auth = { isLoggedIn: false, email: "" };

function loadAuthState() {
  const isLoggedIn = localStorage.getItem(AUTH_KEY) === "true";
  const email = isLoggedIn ? localStorage.getItem(AUTH_EMAIL_KEY) || "" : "";
  auth = { isLoggedIn, email };
}

function saveAuthState(isLoggedIn, email = "") {
  localStorage.setItem(AUTH_KEY, isLoggedIn ? "true" : "false");
  if (isLoggedIn) {
    localStorage.setItem(AUTH_EMAIL_KEY, email);
  } else {
    localStorage.removeItem(AUTH_EMAIL_KEY);
  }
  auth = { isLoggedIn, email };
  updateAuthUI();
}

function logout() {
  saveAuthState(false);
  renderProjects();
  alert("로그아웃 되었습니다.");
}

function updateEditableState(enabled) {
  $$(".editable").forEach((el) => {
    if (enabled) {
      el.setAttribute("contenteditable", "true");
      el.classList.remove("disabled");
    } else {
      el.removeAttribute("contenteditable");
      el.classList.add("disabled");
      if (document.activeElement === el) el.blur();
    }
  });
}

function protectUploadControls(enabled) {
  const avatarInput = $("#avatarUpload");
  const resumeInput = $("#resumeUpload");
  const avatarLabel = document.querySelector(".avatar-label");
  if (avatarInput) avatarInput.disabled = !enabled;
  if (resumeInput) resumeInput.disabled = !enabled;
  if (avatarLabel) avatarLabel.classList.toggle("disabled", !enabled);
}

function updateAuthUI() {
  const authNavLink = $("#authNavLink");
  const authMobileLink = $("#authMobileLink");
  if (authNavLink) {
    authNavLink.textContent = auth.isLoggedIn ? "로그아웃" : "로그인";
    authNavLink.href = auth.isLoggedIn ? "#" : "login.html";
  }
  if (authMobileLink) {
    authMobileLink.textContent = auth.isLoggedIn ? "로그아웃" : "로그인";
    authMobileLink.href = auth.isLoggedIn ? "#" : "login.html";
  }
  updateEditableState(auth.isLoggedIn);
  const addBtn = $("#addProjectBtn");
  if (addBtn) {
    addBtn.disabled = false;
    addBtn.classList.toggle("disabled", !auth.isLoggedIn);
    addBtn.setAttribute("aria-disabled", auth.isLoggedIn ? "false" : "true");
    addBtn.title = auth.isLoggedIn
      ? "새 프로젝트 추가"
      : "로그인 후 프로젝트를 추가할 수 있습니다.";
  }
  protectUploadControls(auth.isLoggedIn);
}

function attachAuthLinkHandlers() {
  const authNavLink = $("#authNavLink");
  const authMobileLink = $("#authMobileLink");
  [authNavLink, authMobileLink].forEach((link) => {
    if (!link) return;
    link.addEventListener("click", (e) => {
      if (auth.isLoggedIn) {
        e.preventDefault();
        logout();
      }
    });
  });
}

/* ============================================================
   1. NAVBAR: scroll shadow + hamburger
   ============================================================ */
const navbar = $("#navbar");
const hamburger = $("#hamburger");
const mobileMenu = $("#mobileMenu");

window.addEventListener(
  "scroll",
  () => {
    navbar.classList.toggle("scrolled", window.scrollY > 20);
  },
  { passive: true },
);

hamburger.addEventListener("click", () => {
  mobileMenu.classList.toggle("open");
});

// Close mobile menu on link click
$$(".mobile-link").forEach((link) => {
  link.addEventListener("click", () => mobileMenu.classList.remove("open"));
});

/* ============================================================
   2. SCROLL FADE-IN  (Intersection Observer)
   ============================================================ */
const fadeObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        fadeObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
);

function observeFadeElements() {
  $$(".fade-up").forEach((el) => fadeObserver.observe(el));
}

/* ============================================================
   3. PROJECT DATA & RENDER
   ============================================================ */
const EMOJIS = ["🚀", "✨", "🎨", "🤖", "📱", "💡", "🌐", "🛠️", "⚡", "🎯"];
const BG_COLORS = {
  lavender: "var(--lavender)",
  mint: "var(--mint)",
  peach: "var(--peach)",
  sky: "var(--sky)",
};

let projects = [
  {
    id: 1,
    name: "Logitics ERP Pub",
    desc: "기업용 ERP 퍼블리싱 프로젝트로, 데이터 시각화와 UI 구성에 집중한 반응형 대시보드를 구현했습니다.",
    tags: ["HTML", "CSS", "JavaScript"],
    link: "https://github.com/riheun/logitics_erp_pub.git",
    color: "lavender",
    emoji: "📊",
    image: "images/1.PNG",
  },
  {
    id: 2,
    name: "Pizza Cards",
    desc: "피자 주문 UI를 카드형으로 구성한 프로젝트로, 인터랙티브한 메뉴 선택과 모바일 최적화를 구현했습니다.",
    tags: ["React", "CSS", "UI"],
    link: "https://github.com/riheun/PizzaCards.git",
    color: "mint",
    emoji: "🍕",
    image: "images/2.PNG",
  },
  {
    id: 3,
    name: "Lium Garden",
    desc: "정원 관리 웹 서비스 프로젝트로, 사용자 친화적인 정보 구성과 시각적 디자인을 중심으로 개발했습니다.",
    tags: ["JavaScript", "UI", "Responsive"],
    link: "https://github.com/riheun/liumgarden.git",
    color: "sky",
    emoji: "🌿",
    image: "images/3.PNG",
  },
];

function buildTagsHTML(tags) {
  return tags
    .map((t) => `<span class="project-tag">${escapeHTML(t)}</span>`)
    .join("");
}

function escapeHTML(str) {
  return String(str).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}

function renderProjects() {
  const grid = $("#projectGrid");
  grid.innerHTML = "";

  projects.forEach((p, idx) => {
    const card = document.createElement("div");
    card.className = "project-card fade-up";
    card.style.background = BG_COLORS[p.color] || BG_COLORS.lavender;
    card.style.transitionDelay = `${idx * 0.08}s`;
    card.dataset.id = p.id;

    const actionButtons = auth.isLoggedIn
      ? `
      <div class="project-top">
        <span class="project-emoji">${p.emoji}</span>
        <div style="display:flex;gap:6px">
          <button class="project-edit-btn" data-edit="${p.id}" title="수정">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4z"/></svg>
            수정
          </button>
          <button class="project-edit-btn" data-delete="${p.id}" title="삭제" style="color:#E05A5A">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
            삭제
          </button>
        </div>
      </div>
      `
      : `
      <div class="project-top">
        <span class="project-emoji">${p.emoji}</span>
      </div>
      `;

    const imageMarkup = p.image
      ? `<div class="project-image"><img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)} 프로젝트 이미지" /></div>`
      : "";

    card.innerHTML = `
      ${actionButtons}
      ${imageMarkup}
      <p class="project-name">${escapeHTML(p.name)}</p>
      <p class="project-desc">${escapeHTML(p.desc)}</p>
      <div class="project-tags">${buildTagsHTML(p.tags)}</div>
      ${
        p.link
          ? `
      <a href="${escapeHTML(p.link)}" target="_blank" rel="noopener" class="project-link">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.4.6.1.82-.26.82-.58v-2c-3.34.72-4.04-1.6-4.04-1.6-.54-1.38-1.33-1.74-1.33-1.74-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.48 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 016 0C17.3 4.7 18.3 5 18.3 5c.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.8 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.3c0 .32.22.7.83.58C20.56 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z"/></svg>
        GitHub
      </a>`
          : ""
      }
    `;

    grid.appendChild(card);
  });

  // Wire edit/delete buttons
  $$("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openModal(parseInt(btn.dataset.edit));
    });
  });
  $$("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      deleteProject(parseInt(btn.dataset.delete));
    });
  });

  observeFadeElements();
}

function deleteProject(id) {
  if (!confirm("정말 삭제하시겠습니까?")) return;
  projects = projects.filter((p) => p.id !== id);
  renderProjects();
}

/* ============================================================
   4. PROJECT MODAL
   ============================================================ */
const backdrop = $("#modalBackdrop");
const modalCancel = $("#modalCancel");
const modalClose = $("#modalClose");
const modalSave = $("#modalSave");
let editingId = null;
let selectedColor = "lavender";

function openModal(id = null) {
  editingId = id;
  selectedColor = "lavender";

  if (id !== null) {
    const p = projects.find((p) => p.id === id);
    if (!p) return;
    $("#mName").value = p.name;
    $("#mDesc").value = p.desc;
    $("#mTags").value = p.tags.join(", ");
    $("#mLink").value = p.link || "";
    $("#mImage").value = p.image || "";
    selectedColor = p.color || "lavender";
    $(".modal-title").textContent = "프로젝트 수정";
  } else {
    $("#mName").value = "";
    $("#mDesc").value = "";
    $("#mTags").value = "";
    $("#mLink").value = "";
    $("#mImage").value = "";
    selectedColor = "lavender";
    $(".modal-title").textContent = "프로젝트 추가";
  }

  backdrop.classList.remove("hidden");
  requestAnimationFrame(() => backdrop.classList.add("visible"));
  setTimeout(() => $("#mName").focus(), 50);
}

function closeModal() {
  backdrop.classList.remove("visible");
  setTimeout(() => backdrop.classList.add("hidden"), 250);
}

modalCancel.addEventListener("click", closeModal);
modalClose.addEventListener("click", closeModal);
backdrop.addEventListener("click", (e) => {
  if (e.target === backdrop) closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

// Color picker
$$(".color-opt").forEach((opt) => {
  opt.addEventListener("click", () => {
    $$(".color-opt").forEach((o) => o.classList.remove("selected"));
    opt.classList.add("selected");
    selectedColor = opt.dataset.color;
  });
});

modalSave.addEventListener("click", () => {
  if (!auth.isLoggedIn) {
    alert("로그인한 사용자만 프로젝트를 수정하거나 추가할 수 있습니다.");
    closeModal();
    return;
  }
  const name = $("#mName").value.trim();
  const desc = $("#mDesc").value.trim();
  if (!name || !desc) {
    alert("프로젝트명과 설명을 입력해 주세요.");
    return;
  }

  const rawTags = $("#mTags").value;
  const tags = rawTags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const link = $("#mLink").value.trim();
  const image = $("#mImage").value.trim();
  const emoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];

  if (editingId !== null) {
    const idx = projects.findIndex((p) => p.id === editingId);
    if (idx !== -1) {
      projects[idx] = {
        ...projects[idx],
        name,
        desc,
        tags,
        link,
        image,
        color: selectedColor,
      };
    }
  } else {
    const newId = Date.now();
    projects.push({
      id: newId,
      name,
      desc,
      tags,
      link,
      image,
      color: selectedColor,
      emoji,
    });
  }

  closeModal();
  setTimeout(renderProjects, 260);
});

$("#addProjectBtn").addEventListener("click", () => {
  if (!auth.isLoggedIn) {
    alert(
      "로그인해야 프로젝트를 추가할 수 있습니다. 로그인 페이지로 이동합니다.",
    );
    window.location.href = "login.html";
    return;
  }
  openModal(null);
});

/* ============================================================
   5. AVATAR UPLOAD
   ============================================================ */
$("#avatarUpload").addEventListener("change", function () {
  const file = this.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    alert("이미지 파일만 선택 가능합니다.");
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    $("#avatarImg").src = e.target.result;
  };
  reader.readAsDataURL(file);
});

/* ============================================================
   6. RESUME UPLOAD
   ============================================================ */
$("#resumeUpload").addEventListener("change", function () {
  const file = this.files[0];
  const nameEl = $("#resumeFileName");
  const statusEl = $("#resumeStatus");
  if (!file) return;

  const allowedTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];
  if (!allowedTypes.includes(file.type)) {
    alert("PDF 또는 Word 파일만 첨부 가능합니다.");
    return;
  }

  const sizeMB = (file.size / 1024 / 1024).toFixed(2);
  nameEl.textContent = file.name;

  statusEl.innerHTML = `
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="display:inline;vertical-align:-2px;margin-right:5px"><polyline points="20 6 9 17 4 12"/></svg>
    첨부 완료: <strong>${escapeHTML(file.name)}</strong> (${sizeMB} MB)
  `;
  statusEl.classList.remove("hidden");
});

/* ============================================================
   7. CONTACT SEND (simulated)
   ============================================================ */
function handleSend(e) {
  const btn = e.currentTarget;
  btn.disabled = true;
  btn.textContent = "전송 중...";

  setTimeout(() => {
    btn.textContent = "✓ 전송 완료!";
    btn.style.background = "#2D7A6A";
    setTimeout(() => {
      btn.disabled = false;
      btn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
        전송하기
      `;
      btn.style.background = "";
    }, 2500);
  }, 1200);
}

/* ============================================================
   8. HERO TYPING ANIMATION
   ============================================================ */
function typewriterEffect(el, text, speed = 55) {
  el.textContent = "";
  let i = 0;
  const timer = setInterval(() => {
    if (i < text.length) {
      el.textContent += text[i++];
    } else {
      clearInterval(timer);
    }
  }, speed);
}

/* ============================================================
   9. ACTIVE NAV LINK (scroll spy)
   ============================================================ */
const sections = $$("section[id]");
const navLinks = $$(".nav-links a, .mobile-link");

const spyObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach((a) => {
          const active = a.getAttribute("href") === `#${id}`;
          a.style.color = active ? "var(--ink)" : "";
          a.style.fontWeight = active ? "700" : "";
        });
      }
    });
  },
  { threshold: 0.4 },
);

sections.forEach((s) => spyObserver.observe(s));

/* ============================================================
   10. SMOOTH BACK-TO-TOP on logo click
   ============================================================ */
$(".nav-logo").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  loadAuthState();
  updateAuthUI();
  attachAuthLinkHandlers();
  renderProjects();
  observeFadeElements();

  // Typewriter on hero title highlight
  const highlight = $(".hero-highlight");
  if (highlight) {
    const originalText = highlight.textContent;
    setTimeout(() => typewriterEffect(highlight, originalText, 60), 600);
  }
});
