// ═══════════════════════════════════════════════════
// src/utils/format.js — Funções de formatação
// ═══════════════════════════════════════════════════

/**
 * Formata número como moeda BRL.
 * @param {number} value
 * @returns {string}  "R$ 1.234,56"
 */
export function fmtCurrency(value = 0) {
  return "R$ " + (value || 0).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Formata número compacto para cards (ex: R$ 12k, R$ 1,5M).
 */
export function fmtCompact(value = 0) {
  if (Math.abs(value) >= 1_000_000) return "R$ " + (value / 1_000_000).toFixed(1) + "M";
  if (Math.abs(value) >= 1_000)     return "R$ " + (value / 1_000).toFixed(1)     + "k";
  return fmtCurrency(value);
}

/**
 * Formata Timestamp do Firestore ou string ISO para data pt-BR.
 */
export function fmtDate(value) {
  if (!value) return "—";
  const d = value?.toDate ? value.toDate() : new Date(value);
  if (isNaN(d)) return "—";
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

/**
 * Retorna string "YYYY-MM" do mês atual.
 */
export function currentMonth() {
  const n = new Date();
  return n.getFullYear() + "-" + String(n.getMonth() + 1).padStart(2, "0");
}

/**
 * Retorna string "YYYY-MM-DD" de hoje.
 */
export function today() {
  return new Date().toISOString().split("T")[0];
}

/**
 * Extrai "YYYY-MM" de um Timestamp ou Date.
 */
export function monthKey(value) {
  const d = value?.toDate ? value.toDate() : new Date(value);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
}

/**
 * Retorna iniciais de um nome (ex: "João Silva" → "JS").
 */
export function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");
}

/**
 * Gera código de convite numérico de 6 dígitos.
 */
export function genInviteCode() {
  return Math.floor(100_000 + Math.random() * 900_000).toString();
}

/**
 * Formata CNPJ: "00000000000100" → "00.000.000/0001-00"
 */
export function fmtCNPJ(value = "") {
  const n = value.replace(/\D/g, "").slice(0, 14);
  if (n.length <= 2)  return n;
  if (n.length <= 5)  return `${n.slice(0,2)}.${n.slice(2)}`;
  if (n.length <= 8)  return `${n.slice(0,2)}.${n.slice(2,5)}.${n.slice(5)}`;
  if (n.length <= 12) return `${n.slice(0,2)}.${n.slice(2,5)}.${n.slice(5,8)}/${n.slice(8)}`;
  return `${n.slice(0,2)}.${n.slice(2,5)}.${n.slice(5,8)}/${n.slice(8,12)}-${n.slice(12)}`;
}

/**
 * Clamp número entre min e max.
 */
export function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

/**
 * Retorna porcentagem com 1 casa decimal.
 */
export function pct(partial, total) {
  if (!total) return "—";
  return ((partial / total) * 100).toFixed(1) + "%";
}
