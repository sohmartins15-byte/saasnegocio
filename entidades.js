// ═══════════════════════════════════════════════════
// src/modules/entidades.js — Clientes, Fornecedores,
//   Retiradas, Metas, Sócios
// ═══════════════════════════════════════════════════

import {
  collection, addDoc, deleteDoc, doc, serverTimestamp,
} from "firebase/firestore";

import { db }                          from "../../config/firebase.js";
import { state, KEY }                  from "../utils/state.js";
import { fmtCurrency, fmtDate }        from "../utils/format.js";
import { toast, closeModal, emptyState } from "../components/ui.js";
import { TIPOS_RETIRADA, TIPOS_META, ROLE_LABELS } from "../../config/constants.js";

// ════════════════════════════════════════════════════
//  CLIENTES
// ════════════════════════════════════════════════════
export function renderClientes() {
  const list  = state.get(KEY.CLIENTES) || [];
  const tbody = document.getElementById("cli-tbody");
  if (!tbody) return;

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="6">${emptyState("ti-address-book", "Nenhum cliente cadastrado")}</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map((c) => `
    <tr>
      <td>
        <div style="font-weight:500">${c.nome}</div>
        ${c.documento ? `<div style="font-size:11px;color:var(--text-tertiary)">${c.documento}</div>` : ""}
      </td>
      <td>${c.email || "—"}</td>
      <td>${c.telefone || "—"}</td>
      <td class="mono" style="color:var(--green)">${fmtCurrency(c.totalRecebido || 0)}</td>
      <td class="mono" style="color:var(--yellow)">${fmtCurrency(c.totalPendente || 0)}</td>
      <td>
        <button class="btn btn-ghost btn-sm btn-icon"
          onclick="window.__deleteEntidade('clientes','${c.id}')">
          <i class="ti ti-trash"></i>
        </button>
      </td>
    </tr>
  `).join("");
}

export async function salvarCliente() {
  const nome  = document.getElementById("cli-nome")?.value.trim();
  const email = document.getElementById("cli-email")?.value.trim();
  const tel   = document.getElementById("cli-tel")?.value.trim();
  const doc2  = document.getElementById("cli-doc")?.value.trim();

  if (!nome) { toast("Informe o nome", "warning"); return; }

  await addDoc(collection(db, "clientes"), {
    empresaId:     state.get(KEY.EMPRESA_ID),
    nome, email,
    telefone:      tel,
    documento:     doc2,
    totalRecebido: 0,
    totalPendente: 0,
    criadoEm:      serverTimestamp(),
  });

  closeModal("modal-cliente");
  _resetFields(["cli-nome", "cli-email", "cli-tel", "cli-doc"]);
  toast("Cliente salvo!", "success");
}

// ════════════════════════════════════════════════════
//  FORNECEDORES
// ════════════════════════════════════════════════════
export function renderFornecedores() {
  const list  = state.get(KEY.FORNECEDORES) || [];
  const tbody = document.getElementById("forn-tbody");
  if (!tbody) return;

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="6">${emptyState("ti-truck", "Nenhum fornecedor cadastrado")}</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map((f) => `
    <tr>
      <td><div style="font-weight:500">${f.nome}</div></td>
      <td><span class="badge badge-gray">${f.categoria || "—"}</span></td>
      <td class="mono">
        ${fmtCurrency(f.valorMensal || 0)}
        <span style="font-size:10px;color:var(--text-tertiary)">/mês</span>
      </td>
      <td>Dia ${f.diaVencimento || "—"}</td>
      <td class="mono">${fmtCurrency(f.totalPago || 0)}</td>
      <td>
        <button class="btn btn-ghost btn-sm btn-icon"
          onclick="window.__deleteEntidade('fornecedores','${f.id}')">
          <i class="ti ti-trash"></i>
        </button>
      </td>
    </tr>
  `).join("");
}

export async function salvarFornecedor() {
  const nome  = document.getElementById("forn-nome")?.value.trim();
  const cat   = document.getElementById("forn-cat")?.value;
  const valor = parseFloat(document.getElementById("forn-valor")?.value) || 0;
  const dia   = parseInt(document.getElementById("forn-dia")?.value) || 1;

  if (!nome) { toast("Informe o nome", "warning"); return; }

  await addDoc(collection(db, "fornecedores"), {
    empresaId:     state.get(KEY.EMPRESA_ID),
    nome, categoria: cat,
    valorMensal:   valor,
    diaVencimento: dia,
    totalPago:     0,
    criadoEm:      serverTimestamp(),
  });

  closeModal("modal-fornecedor");
  _resetFields(["forn-nome", "forn-valor", "forn-dia"]);
  toast("Fornecedor salvo!", "success");
}

// ════════════════════════════════════════════════════
//  RETIRADAS
// ════════════════════════════════════════════════════
export function renderRetiradas() {
  const list  = state.get(KEY.RETIRADAS) || [];
  const tbody = document.getElementById("ret-tbody");
  if (!tbody) return;

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="6">${emptyState("ti-coin", "Nenhuma retirada registrada")}</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map((r) => `
    <tr>
      <td>${fmtDate(r.data)}</td>
      <td>
        <div style="font-weight:500">${r.nomeUsuario || "—"}</div>
        ${r.observacao ? `<div style="font-size:11px;color:var(--text-tertiary)">${r.observacao}</div>` : ""}
      </td>
      <td><span class="badge badge-purple">${TIPOS_RETIRADA[r.tipo] || r.tipo}</span></td>
      <td class="mono"><strong>${fmtCurrency(r.valor)}</strong></td>
      <td><span class="badge badge-green">Registrado</span></td>
      <td>
        <button class="btn btn-ghost btn-sm btn-icon"
          onclick="window.__deleteEntidade('retiradas','${r.id}')">
          <i class="ti ti-trash"></i>
        </button>
      </td>
    </tr>
  `).join("");
}

export async function salvarRetirada() {
  const tipo  = document.getElementById("ret-tipo")?.value;
  const valor = parseFloat(document.getElementById("ret-valor")?.value);
  const data  = document.getElementById("ret-data")?.value;
  const obs   = document.getElementById("ret-obs")?.value.trim();

  if (!valor || !data) { toast("Preencha valor e data", "warning"); return; }

  const user = state.get(KEY.USER);

  await addDoc(collection(db, "retiradas"), {
    empresaId:   state.get(KEY.EMPRESA_ID),
    userId:      user.uid,
    nomeUsuario: user.displayName || "",
    tipo, valor,
    data:        new Date(data + "T12:00:00"),
    observacao:  obs,
    criadoEm:    serverTimestamp(),
  });

  closeModal("modal-retirada");
  _resetFields(["ret-valor", "ret-obs"]);
  toast("Retirada registrada!", "success");
}

// ════════════════════════════════════════════════════
//  METAS & OKRs
// ════════════════════════════════════════════════════
export function renderMetas() {
  const list = state.get(KEY.METAS) || [];
  const grid = document.getElementById("metas-grid");
  if (!grid) return;

  if (!list.length) {
    grid.innerHTML = `<div style="grid-column:1/-1">${emptyState("ti-target", "Nenhuma meta criada ainda")}</div>`;
    return;
  }

  grid.innerHTML = list.map((m) => {
    const def   = TIPOS_META[m.tipo] || TIPOS_META.okr;
    const pct   = m.valorAlvo > 0 ? Math.min(((m.valorAtual || 0) / m.valorAlvo) * 100, 100).toFixed(0) : 0;
    const color = def.color;

    return `
      <div class="meta-card">
        <div class="meta-card-header">
          <div class="meta-icon" style="background:${color}18;color:${color}">
            <i class="ti ${def.icon}"></i>
          </div>
          <div style="flex:1;overflow:hidden">
            <div style="font-size:14px;font-weight:600;font-family:var(--font-display)">${m.titulo}</div>
            <div style="font-size:11px;color:var(--text-tertiary);margin-top:2px">
              ${def.label} · Prazo: ${m.prazo ? new Date(m.prazo).toLocaleDateString("pt-BR") : "—"}
            </div>
          </div>
          <button class="btn btn-ghost btn-sm btn-icon"
            onclick="window.__deleteEntidade('metas','${m.id}')">
            <i class="ti ti-trash"></i>
          </button>
        </div>

        <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-secondary);margin-bottom:6px">
          <span>Progresso</span>
          <span class="mono">${fmtCurrency(m.valorAtual || 0)} / ${fmtCurrency(m.valorAlvo || 0)}</span>
        </div>

        <div class="progress-bar">
          <div class="progress-fill" style="width:${pct}%;background:${color}"></div>
        </div>

        <div style="font-size:11px;text-align:right;margin-top:4px;color:var(--text-tertiary)">${pct}%</div>

        ${m.descricao ? `<div style="font-size:12px;color:var(--text-secondary);margin-top:10px;line-height:1.5">${m.descricao}</div>` : ""}
      </div>
    `;
  }).join("");
}

export async function salvarMeta() {
  const titulo = document.getElementById("meta-titulo")?.value.trim();
  const tipo   = document.getElementById("meta-tipo")?.value;
  const alvo   = parseFloat(document.getElementById("meta-alvo")?.value) || 0;
  const prazo  = document.getElementById("meta-prazo")?.value;
  const desc   = document.getElementById("meta-desc")?.value.trim();

  if (!titulo) { toast("Informe o título", "warning"); return; }

  await addDoc(collection(db, "metas"), {
    empresaId:  state.get(KEY.EMPRESA_ID),
    titulo, tipo,
    valorAlvo:  alvo,
    valorAtual: 0,
    prazo, descricao: desc,
    ativa:      true,
    criadoEm:   serverTimestamp(),
  });

  closeModal("modal-meta");
  _resetFields(["meta-titulo", "meta-alvo", "meta-desc"]);
  toast("Meta criada!", "success");
}

// ════════════════════════════════════════════════════
//  SÓCIOS
// ════════════════════════════════════════════════════
export function renderSocios() {
  const empresa = state.get(KEY.EMPRESA) || {};
  const membros = empresa.membros || [];
  const role    = state.get(KEY.ROLE);

  const listEl = document.getElementById("socios-list");
  if (listEl) {
    listEl.innerHTML = membros.length
      ? membros.map((m) => `
          <div class="socio-card">
            <div class="socio-avatar" style="background:var(--accent)">
              ${(m.nome || "?")[0].toUpperCase()}
            </div>
            <div class="socio-info">
              <div class="socio-name">${m.nome || m.uid}</div>
              <div class="socio-meta">
                <span class="badge ${m.role === "admin" ? "badge-blue" : m.role === "visualizador" ? "badge-gray" : "badge-green"}">
                  ${ROLE_LABELS[m.role] || m.role}
                </span>
                · ${m.cargo || "—"}
                ${m.email ? `· <span style="color:var(--text-tertiary)">${m.email}</span>` : ""}
              </div>
            </div>
            <div style="text-align:right;flex-shrink:0">
              <div class="socio-pct">${m.pct || 0}%</div>
              <div style="font-size:11px;color:var(--text-tertiary)">participação</div>
            </div>
          </div>
        `).join("")
      : emptyState("ti-users", "Nenhum sócio cadastrado");
  }

  // Exibe code de convite
  _renderInviteCode();

  // Mostra botão de convidar só para admin
  const btnInvite = document.getElementById("btn-invite-socio");
  if (btnInvite) btnInvite.style.display = role === "admin" ? "inline-flex" : "none";
}

export function renderInviteModal() {
  _renderInviteCode("modal-invite-code");
}

function _renderInviteCode(targetId = "invite-code-display") {
  const empresa = state.get(KEY.EMPRESA) || {};
  const code    = empresa.codigoConvite || "——————";
  const el      = document.getElementById(targetId);
  if (!el) return;

  el.innerHTML = `
    <div class="invite-code-block">
      <div class="invite-code-number">${code}</div>
      <div class="invite-code-hint">Compartilhe este código com o novo sócio</div>
    </div>
  `;
}

// ════════════════════════════════════════════════════
//  DELETE GENÉRICO
// ════════════════════════════════════════════════════
export async function deleteEntidade(colecao, id) {
  if (!confirm("Remover este item permanentemente?")) return;
  await deleteDoc(doc(db, colecao, id));
  toast("Item removido", "info");
}

// Expostos globalmente para onclick inline
window.__deleteEntidade = deleteEntidade;

// ── Helpers ────────────────────────────────────────
function _resetFields(ids) {
  ids.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
}
