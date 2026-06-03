// ═══════════════════════════════════════════════════
// src/modules/lancamentos.js — Lançamentos financeiros
// ═══════════════════════════════════════════════════

import {
  collection, addDoc, deleteDoc, doc, serverTimestamp,
} from "firebase/firestore";

import { db }                           from "../../config/firebase.js";
import { state, KEY }                   from "../utils/state.js";
import { fmtCurrency, fmtDate, monthKey, today } from "../utils/format.js";
import { toast, closeModal, emptyState }         from "../components/ui.js";
import { CATEGORIAS_RECEITA, CATEGORIAS_DESPESA } from "../../config/constants.js";

// ── Render tabela ──────────────────────────────────
export function renderLancamentos() {
  const mes    = document.getElementById("lanc-mes")?.value;
  const filter = state.get(KEY.LANC_FILTER) || "todos";
  let   list   = state.get(KEY.LANCAMENTOS) || [];

  // Filtro de mês
  if (mes) list = list.filter((l) => monthKey(l.data) === mes);

  // Filtro de tipo/status
  if (filter === "receita")  list = list.filter((l) => l.tipo === "receita");
  if (filter === "despesa")  list = list.filter((l) => l.tipo === "despesa");
  if (filter === "pendente") list = list.filter((l) => l.status === "pendente");

  const tbody = document.getElementById("lanc-tbody");
  if (!tbody) return;

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="7">${emptyState("ti-inbox", "Nenhum lançamento no período")}</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map((l) => `
    <tr>
      <td>${fmtDate(l.data)}</td>
      <td>
        <div style="font-weight:500">${l.descricao || "—"}</div>
        ${l.recorrente && l.recorrente !== "nao"
          ? `<div style="font-size:11px;color:var(--text-tertiary)">↻ ${l.recorrente}</div>`
          : ""}
      </td>
      <td><span class="badge badge-gray">${l.categoria || "—"}</span></td>
      <td>
        <span class="badge ${l.tipo === "receita" ? "badge-green" : "badge-red"}">
          ${l.tipo === "receita" ? "↑ Receita" : "↓ Despesa"}
        </span>
      </td>
      <td class="mono" style="color:${l.tipo === "receita" ? "var(--green)" : "var(--red)"}">
        <strong>${l.tipo === "receita" ? "+" : "−"}${fmtCurrency(l.valor)}</strong>
      </td>
      <td>
        <span class="badge ${l.status === "pago" ? "badge-green" : "badge-yellow"}">
          ${l.status === "pago" ? "Pago" : "Pendente"}
        </span>
      </td>
      <td>
        <button class="btn btn-ghost btn-sm btn-icon" onclick="window.__deleteLanc('${l.id}')">
          <i class="ti ti-trash"></i>
        </button>
      </td>
    </tr>
  `).join("");

  // Expose delete function globally (para onclick inline)
  window.__deleteLanc = deletarLancamento;
}

// ── Salvar lançamento ──────────────────────────────
export async function salvarLancamento() {
  const desc   = document.getElementById("lanc-desc")?.value.trim();
  const valor  = parseFloat(document.getElementById("lanc-valor")?.value);
  const data   = document.getElementById("lanc-data")?.value;
  const tipo   = document.getElementById("lanc-tipo")?.value;
  const cat    = document.getElementById("lanc-cat")?.value;
  const status = document.getElementById("lanc-status")?.value;
  const rec    = document.getElementById("lanc-rec")?.value;
  const cliId  = document.getElementById("lanc-cliente")?.value;

  if (!desc || !valor || !data) {
    toast("Preencha descrição, valor e data", "warning");
    return;
  }

  const empresaId = state.get(KEY.EMPRESA_ID);
  const user      = state.get(KEY.USER);

  await addDoc(collection(db, "transacoes"), {
    empresaId,
    userId:     user.uid,
    tipo,
    descricao:  desc,
    valor,
    data:       new Date(data + "T12:00:00"),
    categoria:  cat,
    status,
    recorrente: rec,
    clienteId:  cliId || null,
    criadoEm:   serverTimestamp(),
  });

  closeModal("modal-lancamento");
  resetLancForm();
  toast("Lançamento salvo!", "success");
}

// ── Deletar lançamento ─────────────────────────────
export async function deletarLancamento(id) {
  if (!confirm("Remover este lançamento?")) return;
  await deleteDoc(doc(db, "transacoes", id));
  toast("Lançamento removido", "info");
}

// ── Popular selects do modal ───────────────────────
export function updateLancCats() {
  const tipo = document.getElementById("lanc-tipo")?.value;
  const cats = tipo === "receita" ? CATEGORIAS_RECEITA : CATEGORIAS_DESPESA;

  const catEl = document.getElementById("lanc-cat");
  if (catEl) catEl.innerHTML = cats.map((c) => `<option>${c}</option>`).join("");

  // Popula clientes
  const cliEl = document.getElementById("lanc-cliente");
  if (cliEl) {
    const clientes = state.get(KEY.CLIENTES) || [];
    cliEl.innerHTML = `<option value="">— Nenhum —</option>` +
      clientes.map((c) => `<option value="${c.id}">${c.nome}</option>`).join("");
  }
}

function resetLancForm() {
  ["lanc-desc", "lanc-valor"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  const dataEl = document.getElementById("lanc-data");
  if (dataEl) dataEl.value = today();
}
