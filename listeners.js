// ═══════════════════════════════════════════════════
// src/modules/listeners.js — Listeners Firestore em tempo real
// ═══════════════════════════════════════════════════

import {
  collection, query, where, orderBy, onSnapshot,
} from "firebase/firestore";

import { db }         from "../../config/firebase.js";
import { state, KEY } from "../utils/state.js";

let _unsubs = [];

/** Para todos os listeners ativos (usado no logout). */
export function stopListeners() {
  _unsubs.forEach((fn) => fn());
  _unsubs = [];
}

/**
 * Inicia todos os listeners em tempo real para a empresa.
 * Cada mudança no Firestore atualiza o estado global,
 * que por sua vez dispara os renders das páginas abertas.
 */
export function initListeners(empresaId) {
  stopListeners();

  // ── Transações ──
  _unsubs.push(
    onSnapshot(
      query(
        collection(db, "transacoes"),
        where("empresaId", "==", empresaId),
        orderBy("data", "desc")
      ),
      (snap) => {
        state.set(KEY.LANCAMENTOS, snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    )
  );

  // ── Clientes ──
  _unsubs.push(
    onSnapshot(
      query(collection(db, "clientes"), where("empresaId", "==", empresaId)),
      (snap) => {
        state.set(KEY.CLIENTES, snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    )
  );

  // ── Fornecedores ──
  _unsubs.push(
    onSnapshot(
      query(collection(db, "fornecedores"), where("empresaId", "==", empresaId)),
      (snap) => {
        state.set(KEY.FORNECEDORES, snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    )
  );

  // ── Retiradas ──
  _unsubs.push(
    onSnapshot(
      query(
        collection(db, "retiradas"),
        where("empresaId", "==", empresaId),
        orderBy("data", "desc")
      ),
      (snap) => {
        state.set(KEY.RETIRADAS, snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    )
  );

  // ── Metas ──
  _unsubs.push(
    onSnapshot(
      query(collection(db, "metas"), where("empresaId", "==", empresaId)),
      (snap) => {
        state.set(KEY.METAS, snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    )
  );
}
