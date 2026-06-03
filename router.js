// ═══════════════════════════════════════════════════
// src/utils/router.js — Roteamento SPA centralizado
// ═══════════════════════════════════════════════════

import { state, KEY }          from "./state.js";
import { currentMonth, today } from "./format.js";

/** Callbacks registrados por módulos externos */
const _hooks = {};

/**
 * Registra um hook chamado quando uma página é aberta.
 * Uso: registerPageHook('dashboard', renderDashboard)
 */
export function registerPageHook(pageId, fn) {
  _hooks[pageId] = fn;
}

/**
 * Navega para uma página pelo ID.
 */
export function goPage(pageId) {
  // Esconde todas as páginas
  document.querySelectorAll('.page').forEach((p) => p.classList.remove('active'));

  // Mostra a página alvo
  const page = document.getElementById('page-' + pageId);
  if (page) page.classList.add('active');

  // Atualiza estado
  state.set(KEY.CURRENT_PAGE, pageId);

  // Atualiza nav ativo
  document.querySelectorAll('.nav-item[data-page]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.page === pageId);
  });

  // Inicializa inputs de mês com o mês atual (se ainda não preenchido)
  const cm = currentMonth();
  const td = today();

  const monthMap = {
    dashboard:   'dash-mes',
    lancamentos: 'lanc-mes',
    fluxo:       'fluxo-mes',
    dre:         'dre-mes',
  };

  if (monthMap[pageId]) {
    const el = document.getElementById(monthMap[pageId]);
    if (el && !el.value) el.value = cm;
  }

  // Inicializa inputs de data com hoje
  ['lanc-data', 'ret-data', 'meta-prazo'].forEach((id) => {
    const el = document.getElementById(id);
    if (el && !el.value) el.value = td;
  });

  // Preenche config se necessário
  if (pageId === 'configuracoes') {
    const emp = state.get(KEY.EMPRESA) || {};
    _setVal('cfg-emoji', emp.emoji || '');
    _setVal('cfg-nome',  emp.nome  || '');
    _setVal('cfg-cnpj',  emp.cnpj  || '');
    _setVal('cfg-ramo',  emp.ramo  || '');
  }

  // Executa hook registrado para esta página
  if (_hooks[pageId]) _hooks[pageId]();
}

/**
 * Controla qual tela de alto nível está visível:
 * 'auth' | 'setup' | 'app'
 */
export function showScreen(name) {
  const screens = ['auth', 'setup', 'app'];
  screens.forEach((s) => {
    const el = document.getElementById('screen-' + s);
    if (el) el.style.display = s === name ? 'flex' : 'none';
  });

  if (name === 'app') {
    goPage('dashboard');
  }
}

function _setVal(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val;
}
