// ═══════════════════════════════════════════════════
// src/modules/relatorios.js — Fluxo de Caixa e DRE
// ═══════════════════════════════════════════════════

import { state, KEY }                          from "../utils/state.js";
import { fmtCurrency, fmtDate, monthKey }       from "../utils/format.js";
import { emptyState }                          from "../components/ui.js";

// ── FLUXO DE CAIXA ─────────────────────────────────
export function renderFluxo() {
  const mes  = document.getElementById("fluxo-mes")?.value;
  const all  = state.get(KEY.LANCAMENTOS) || [];

  const list = all
    .filter((l) => (!mes || monthKey(l.data) === mes) && l.status === "pago")
    .sort((a, b) => {
      const da = a.data?.toDate ? a.data.toDate() : new Date(a.data);
      const db = b.data?.toDate ? b.data.toDate() : new Date(b.data);
      return da - db;
    });

  const ent = list.filter((l) => l.tipo === "receita").reduce((a, l) => a + l.valor, 0);
  const sai = list.filter((l) => l.tipo === "despesa").reduce((a, l) => a + l.valor, 0);

  const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setEl("fl-entradas", fmtCurrency(ent));
  setEl("fl-saidas",   fmtCurrency(sai));
  setEl("fl-saldo",    fmtCurrency(ent - sai));

  const tbody = document.getElementById("fluxo-tbody");
  if (!tbody) return;

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="5">${emptyState("ti-chart-line", "Nenhuma movimentação paga no período")}</td></tr>`;
    return;
  }

  let saldo = 0;
  tbody.innerHTML = list.map((l) => {
    saldo += l.tipo === "receita" ? l.valor : -l.valor;
    return `
      <tr>
        <td>${fmtDate(l.data)}</td>
        <td>
          <div style="font-weight:500">${l.descricao}</div>
          <div style="font-size:11px;color:var(--text-tertiary)">${l.categoria || "—"}</div>
        </td>
        <td class="mono" style="color:var(--green)">
          ${l.tipo === "receita" ? "+" + fmtCurrency(l.valor) : "—"}
        </td>
        <td class="mono" style="color:var(--red)">
          ${l.tipo === "despesa" ? "−" + fmtCurrency(l.valor) : "—"}
        </td>
        <td class="mono">
          <strong style="color:${saldo >= 0 ? "var(--green)" : "var(--red)"}">
            ${fmtCurrency(saldo)}
          </strong>
        </td>
      </tr>
    `;
  }).join("");
}

// ── DRE ────────────────────────────────────────────
export function renderDRE() {
  const mes  = document.getElementById("dre-mes")?.value;
  const all  = state.get(KEY.LANCAMENTOS) || [];
  const list = mes ? all.filter((l) => monthKey(l.data) === mes) : all;

  const rec = list.filter((l) => l.tipo === "receita").reduce((a, l) => a + l.valor, 0);
  const des = list.filter((l) => l.tipo === "despesa").reduce((a, l) => a + l.valor, 0);
  const res = rec - des;

  // Categorias de despesa
  const catMap = {};
  list.filter((l) => l.tipo === "despesa").forEach((l) => {
    catMap[l.categoria || "Outros"] = (catMap[l.categoria || "Outros"] || 0) + l.valor;
  });

  const catRows = Object.entries(catMap)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, val]) => `
      <div class="dre-row indent">
        <span>${cat}</span>
        <span class="mono" style="color:var(--red)">−${fmtCurrency(val)}</span>
      </div>
    `).join("");

  // Receitas por categoria
  const recCatMap = {};
  list.filter((l) => l.tipo === "receita").forEach((l) => {
    recCatMap[l.categoria || "Outros"] = (recCatMap[l.categoria || "Outros"] || 0) + l.valor;
  });

  const recCatRows = Object.entries(recCatMap)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, val]) => `
      <div class="dre-row indent">
        <span>${cat}</span>
        <span class="mono" style="color:var(--green)">+${fmtCurrency(val)}</span>
      </div>
    `).join("");

  // Pendentes
  const pendRec = list.filter((l) => l.tipo === "receita" && l.status === "pendente").reduce((a, l) => a + l.valor, 0);
  const pendDes = list.filter((l) => l.tipo === "despesa" && l.status === "pendente").reduce((a, l) => a + l.valor, 0);
  const margem  = rec > 0 ? ((res / rec) * 100).toFixed(1) + "%" : "—";

  const dreEl = document.getElementById("dre-content");
  if (!dreEl) return;

  dreEl.innerHTML = `
    <div class="dre-row" style="font-weight:600">
      <span>Receita bruta</span>
      <span class="mono" style="color:var(--green)">+${fmtCurrency(rec)}</span>
    </div>
    ${recCatRows}

    <div class="dre-row" style="font-weight:600;margin-top:8px">
      <span>Total de despesas</span>
      <span class="mono" style="color:var(--red)">−${fmtCurrency(des)}</span>
    </div>
    ${catRows}

    <div class="dre-row total">
      <span>Resultado do período</span>
      <span class="mono" style="color:${res >= 0 ? "var(--green)" : "var(--red)"}">
        ${res >= 0 ? "+" : ""}${fmtCurrency(res)}
      </span>
    </div>

    <div class="dre-row">
      <span style="color:var(--text-secondary)">Margem líquida</span>
      <span class="mono">${margem}</span>
    </div>

    <div class="dre-row">
      <span style="color:var(--text-secondary)">A receber (pendente)</span>
      <span class="mono" style="color:var(--yellow)">+${fmtCurrency(pendRec)}</span>
    </div>

    <div class="dre-row">
      <span style="color:var(--text-secondary)">A pagar (pendente)</span>
      <span class="mono" style="color:var(--yellow)">−${fmtCurrency(pendDes)}</span>
    </div>
  `;
}
