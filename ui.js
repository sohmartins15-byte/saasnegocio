// ═══════════════════════════════════════════════════
// src/components/ui.js — Componentes de UI reutilizáveis
// ═══════════════════════════════════════════════════

// ── Toast ──────────────────────────────────────────
let _toastTimer = null;

export function toast(msg, type = "default", duration = 3500) {
  const el = document.getElementById("toast");
  if (!el) return;

  const icons = {
    default: "ti-check",
    success: "ti-check",
    error:   "ti-alert-circle",
    warning: "ti-alert-triangle",
    info:    "ti-info-circle",
  };

  const colors = {
    default: "var(--text-primary)",
    success: "var(--green)",
    error:   "var(--red)",
    warning: "var(--yellow)",
    info:    "var(--accent)",
  };

  el.innerHTML = `
    <i class="ti ${icons[type]}" style="color:${colors[type]};font-size:16px;flex-shrink:0"></i>
    <span>${msg}</span>
  `;

  el.classList.add("show");
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => el.classList.remove("show"), duration);
}

// ── Modal helpers ──────────────────────────────────
export function openModal(id) {
  document.getElementById(id)?.classList.add("open");
}

export function closeModal(id) {
  document.getElementById(id)?.classList.remove("open");
}

export function closeAllModals() {
  document.querySelectorAll(".modal-overlay.open").forEach((m) =>
    m.classList.remove("open")
  );
}

// Close modal when clicking overlay background
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal-overlay")) {
    e.target.classList.remove("open");
  }
});

// ── Loading button state ───────────────────────────
export function setLoading(btnEl, loading) {
  if (!btnEl) return;
  if (loading) {
    btnEl._originalHTML = btnEl.innerHTML;
    btnEl.innerHTML = `<div class="spinner"></div>`;
    btnEl.disabled = true;
  } else {
    btnEl.innerHTML = btnEl._originalHTML || btnEl.innerHTML;
    btnEl.disabled = false;
  }
}

// ── Empty state HTML ───────────────────────────────
export function emptyState(icon, message) {
  return `
    <div class="empty-state">
      <i class="ti ${icon}"></i>
      <p>${message}</p>
    </div>
  `;
}

// ── Confirm dialog (native, substitua por modal próprio se quiser) ──
export function confirm(msg) {
  return window.confirm(msg);
}

// ── Theme toggle ───────────────────────────────────
export function initTheme() {
  const saved = localStorage.getItem("sn-theme") || "dark";
  applyTheme(saved);
}

export function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("sn-theme", theme);
}

export function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "dark";
  applyTheme(current === "dark" ? "light" : "dark");
}
