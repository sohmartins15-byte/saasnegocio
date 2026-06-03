// ═══════════════════════════════════════════════════
// src/utils/state.js — Estado global reativo (mini store)
// ═══════════════════════════════════════════════════

/**
 * Store minimalista baseada em subscribers.
 * Uso:
 *   state.set('user', { name: 'Ana' })
 *   state.get('user')
 *   state.subscribe('lancamentos', (data) => render(data))
 */
class Store {
  constructor() {
    this._data = {};
    this._subs = {};
  }

  get(key) {
    return this._data[key];
  }

  set(key, value) {
    this._data[key] = value;
    (this._subs[key] || []).forEach((fn) => fn(value));
  }

  subscribe(key, fn) {
    if (!this._subs[key]) this._subs[key] = [];
    this._subs[key].push(fn);
    // Immediately call if data already exists
    if (this._data[key] !== undefined) fn(this._data[key]);
    // Return unsubscribe fn
    return () => {
      this._subs[key] = this._subs[key].filter((f) => f !== fn);
    };
  }

  reset() {
    this._data = {};
    this._subs = {};
  }
}

export const state = new Store();

// ── Chaves canônicas do estado ──
export const KEY = {
  USER:          "user",        // { uid, displayName, email }
  USER_DATA:     "userData",    // doc do Firestore /users/{uid}
  EMPRESA:       "empresa",     // doc do Firestore /empresas/{id}
  EMPRESA_ID:    "empresaId",   // string
  ROLE:          "role",        // 'admin' | 'socio' | 'visualizador'

  LANCAMENTOS:   "lancamentos", // array
  CLIENTES:      "clientes",    // array
  FORNECEDORES:  "fornecedores",// array
  RETIRADAS:     "retiradas",   // array
  METAS:         "metas",       // array

  CURRENT_PAGE:  "currentPage", // string
  CURRENT_MONTH: "currentMonth",// 'YYYY-MM'
  THEME:         "theme",       // 'dark' | 'light'

  LANC_FILTER:   "lancFilter",  // 'todos'|'receita'|'despesa'|'pendente'
};
