// ═══════════════════════════════════════════════════
// src/modules/analytics.js — Firebase Analytics (opcional)
// ═══════════════════════════════════════════════════

import { getAnalytics, logEvent } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-analytics.js";
import { firebaseApp } from "../../config/firebase.js";

let _analytics = null;

function getAn() {
  if (!_analytics) {
    try { _analytics = getAnalytics(firebaseApp); } catch { /* bloqueado por ad-blocker */ }
  }
  return _analytics;
}

/**
 * Registra um evento de navegação de página.
 */
export function trackPage(pageId) {
  const an = getAn();
  if (!an) return;
  logEvent(an, 'page_view', { page_title: pageId });
}

/**
 * Registra um evento de ação do usuário.
 * @param {string} action   ex: 'lancamento_criado'
 * @param {object} params   parâmetros extras
 */
export function trackAction(action, params = {}) {
  const an = getAn();
  if (!an) return;
  logEvent(an, action, params);
}
