// ═══════════════════════════════════════════════════
// src/modules/dashboard.js — Dashboard principal
// ═══════════════════════════════════════════════════

import { state, KEY }                            from "../utils/state.js";
import { fmtCurrency, fmtDate, monthKey, pct }   from "../utils/format.js";
import { emptyState }                            from "../components/ui.js";

export function renderDashboard() {
  const mes  = document.getElementById("dash-mes")?.value;
  const all  = state.get(KEY.LANCAMENTOS) || [];
  const list = mes ? all.filter((l) => monthKey(l.data) === mes) : all;

  const rec = list.filter((l) => l.tipo === "receita").reduce((a, l) => a + l.valor, 0);
  const des = list.filter((l) => l.tipo === "despesa").reduce((a, l) => a + l.valor, 0);
  const res = rec - des;

  // ── Stats ──
  _set("d-receitas", fmtCurrency(rec), rec > 0 ? "stat-value green mono" : "stat-value mono");
  _set("d-despesas", fmtCurrency(des), des > 0 ? "stat-value red mono"   : "stat-value mono");
  _set("d-resultado", fmtCurrency(res), `stat-value mono ${res >= 0 ? "green" : "red"}`);
  _set("d-margem", rec > 0 ? ((res / rec) * 100).toFixed(1) + "%" : "—");

  // ── Lançamentos recentes ──
  const recentEl = document.getElementById("dash-recent");
  if (recentEl) {
    const recent = all.slice(0, 6);
    recentEl.innerHTML = recent.length
      ? recent.map((l) => `
          <div class="dre-row">
            <div>
              <div style="font-size:13px;font-weight:500">${l.descricao || "—"}</div>
              <div style="font-size:11px;color:var(--text-tertiary)">${fmtDate(l.data)} · ${l.categoria || "—"}</div>
            </div>
            <strong class="mono" style="color:${l.tipo === "receita" ? "var(--green)" : "var(--red)"}">
              ${l.tipo === "receita" ? "+" : "−"}${fmtCurrency(l.valor)}
            </strong>
          </div>
        `).join("")
      : emptyState("ti-inbox", "Nenhum lançamento ainda");
  }

  // ── Categorias de despesa ──
  const catEl = document.getElementById("dash-cat-list");
  if (catEl) {
    const catMap = {};
    list.filter((l) => l.tipo === "despesa").forEach((l) => {
      catMap[l.categoria || "Outros"] = (catMap[l.categoria || "Outros"] || 0) + l.valor;
    });

    const sorted = Object.entries(catMap).sort((a, b) => b[1] - a[1]).slice(0, 6);

    catEl.innerHTML = sorted.length
      ? sorted.map(([cat, val]) => `
          <div style="margin-bottom:12px">
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px">
              <span>${cat}</span>
              <span class="mono">${fmtCurrency(val)}</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill"
                style="width:${des > 0 ? ((val / des) * 100).toFixed(0) : 0}%;background:var(--red)">
              </div>
            </div>
          </div>
        `).join("")
      : emptyState("ti-chart-pie", "Nenhuma despesa neste mês");
  }

  // ── Alertas ──
  const alertEl = document.getElementById("dash-alertas");
  if (alertEl) {
    const alerts = [];
    const pendentes = list.filter((l) => l.status === "pendente");
    const margem    = rec > 0 ? (res / rec) * 100 : null;

    if (res < 0)
      alerts.push({ t: "error",   msg: `Resultado negativo de ${fmtCurrency(Math.abs(res))} neste mês.` });
    if (margem !== null && margem < 20 && margem >= 0)
      alerts.push({ t: "warning", msg: `Margem de ${margem.toFixed(1)}% — abaixo de 20%.` });
    if (pendentes.length)
      alerts.push({ t: "info",    msg: `${pendentes.length} lançamento(s) pendente(s) no mês.` });
    if (!list.length)
      alerts.push({ t: "info",    msg: "Nenhum lançamento neste mês ainda." });
    if (margem !== null && margem >= 30)
      alerts.push({ t: "success", msg: `Margem saudável de ${margem.toFixed(1)}%! 🎉` });

    const iconMap = { error: "ti-alert-circle", warning: "ti-alert-triangle", info: "ti-info-circle", success: "ti-check" };
    alertEl.innerHTML = alerts.map((a) => `
      <div class="alert alert-${a.t}">
        <i class="ti ${iconMap[a.t]}"></i>${a.msg}
      </div>
    `).join("") || `<div class="alert alert-success"><i class="ti ti-check"></i>Tudo em ordem!</div>`;
  }

  // ── Gráfico de barras 6 meses ──
  _renderBarChart();
}

function _renderBarChart() {
  const chartEl = document.getElementById("dash-chart");
  if (!chartEl) return;

  const all  = state.get(KEY.LANCAMENTOS) || [];
  const now  = new Date();
  const cols = [];

  for (let i = 5; i >= 0; i--) {
    const d   = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
    const lbl = d.toLocaleString("pt-BR", { month: "short" }).replace(".", "");
    const r   = all.filter((l) => monthKey(l.data) === key && l.tipo === "receita").reduce((a, l) => a + l.valor, 0);
    const e   = all.filter((l) => monthKey(l.data) === key && l.tipo === "despesa").reduce((a, l) => a + l.valor, 0);
    cols.push({ lbl, r, e });
  }

  const maxV = Math.max(...cols.flatMap((c) => [c.r, c.e]), 1);

  chartEl.innerHTML = cols.map((c) => `
    <div class="bar-col">
      <div class="bar-pair">
        <div class="bar" style="background:var(--green);opacity:0.8;height:${((c.r / maxV) * 80).toFixed(0)}px" title="Receita: ${fmtCurrency(c.r)}"></div>
        <div class="bar" style="background:var(--red);opacity:0.7;height:${((c.e / maxV) * 80).toFixed(0)}px" title="Despesa: ${fmtCurrency(c.e)}"></div>
      </div>
      <div class="bar-label">${c.lbl}</div>
    </div>
  `).join("");
}

function _set(id, text, className) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = text;
  if (className) el.className = className;
}
