// ═══════════════════════════════════════════════════
// src/components/sidebar.js — Renderiza a sidebar
// ═══════════════════════════════════════════════════

import { state, KEY }  from "../utils/state.js";
import { doLogout }    from "../modules/auth.js";
import { goPage }      from "../utils/router.js";
import { toggleTheme } from "./ui.js";
import { initials }    from "../utils/format.js";
import { ROLE_LABELS } from "../../config/constants.js";

const NAV_ITEMS = [
  {
    group: "Principal",
    items: [
      { id: "dashboard",    label: "Dashboard",       icon: "ti-layout-dashboard" },
      { id: "lancamentos",  label: "Lançamentos",     icon: "ti-arrows-exchange"  },
      { id: "fluxo",        label: "Fluxo de Caixa",  icon: "ti-chart-line"       },
      { id: "dre",          label: "DRE",             icon: "ti-report-analytics" },
    ],
  },
  {
    group: "Empresa",
    items: [
      { id: "socios",       label: "Sócios",           icon: "ti-users"       },
      { id: "retiradas",    label: "Retiradas",        icon: "ti-coin"        },
      { id: "clientes",     label: "Clientes",         icon: "ti-address-book"},
      { id: "fornecedores", label: "Fornecedores",     icon: "ti-truck"       },
    ],
  },
  {
    group: "Planejamento",
    items: [
      { id: "metas",        label: "Metas & OKRs",     icon: "ti-target"      },
    ],
  },
];

export function renderSidebar() {
  const empresa  = state.get(KEY.EMPRESA)   || {};
  const userData = state.get(KEY.USER_DATA) || {};
  const user     = state.get(KEY.USER)      || {};
  const role     = state.get(KEY.ROLE)      || "visualizador";
  const current  = state.get(KEY.CURRENT_PAGE) || "dashboard";

  const nav = NAV_ITEMS.map(({ group, items }) => `
    <div class="nav-group">
      <span class="nav-group-label">${group}</span>
      ${items.map(({ id, label, icon }) => `
        <button
          class="nav-item ${current === id ? "active" : ""}"
          data-page="${id}"
        >
          <i class="ti ${icon}"></i>
          ${label}
        </button>
      `).join("")}
    </div>
  `).join("");

  document.getElementById("sidebar").innerHTML = `
    <!-- Logo -->
    <div class="sidebar-header">
      <div class="logo-mark">💼</div>
      <div>
        <div class="logo-text-primary">SaaS Negócios</div>
      </div>
    </div>

    <!-- Empresa chip -->
    <button class="empresa-chip" data-page="configuracoes">
      <span class="empresa-emoji">${empresa.emoji || "🏢"}</span>
      <div style="flex:1;overflow:hidden">
        <div class="empresa-name">${empresa.nome || "Empresa"}</div>
        <div class="empresa-role">${ROLE_LABELS[role] || role}</div>
      </div>
      <i class="ti ti-settings" style="font-size:13px;color:var(--text-tertiary)"></i>
    </button>

    <!-- Nav -->
    <nav class="sidebar-nav">${nav}</nav>

    <!-- Footer -->
    <div class="sidebar-footer">
      <button class="theme-toggle" id="btn-theme" title="Alternar tema">
        <i class="ti ti-sun"></i>
      </button>
      <div class="user-menu" id="btn-logout" title="Sair">
        <div class="avatar">${initials(user.displayName || "U")}</div>
        <div style="flex:1;overflow:hidden">
          <div class="user-name">${user.displayName || "Usuário"}</div>
          <div class="user-email">${user.email || ""}</div>
        </div>
        <i class="ti ti-logout" style="font-size:15px;color:var(--text-tertiary)"></i>
      </div>
    </div>
  `;

  // Events
  document.querySelectorAll(".nav-item[data-page], .empresa-chip[data-page]").forEach((btn) => {
    btn.addEventListener("click", () => goPage(btn.dataset.page));
  });

  document.getElementById("btn-logout")?.addEventListener("click", doLogout);
  document.getElementById("btn-theme")?.addEventListener("click", toggleTheme);
}

/** Atualiza o item ativo na sidebar sem re-renderizar tudo. */
export function setActivePage(pageId) {
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.page === pageId);
  });
}
