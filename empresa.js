// ═══════════════════════════════════════════════════
// src/modules/empresa.js — Gestão da empresa
// ═══════════════════════════════════════════════════

import {
  doc, getDoc, addDoc, updateDoc, collection,
  query, where, getDocs, onSnapshot, serverTimestamp,
} from "firebase/firestore";

import { db }              from "../../config/firebase.js";
import { state, KEY }      from "../utils/state.js";
import { toast }           from "../components/ui.js";
import { genInviteCode }   from "../utils/format.js";
import { showScreen }      from "../utils/router.js";
import { initListeners }   from "./listeners.js";
import { renderSidebar }   from "../components/sidebar.js";

// ── Carrega empresa e inicia o app ─────────────────
export async function loadEmpresa(empresaId) {
  const eSnap = await getDoc(doc(db, "empresas", empresaId));
  if (!eSnap.exists()) {
    // Empresa foi removida — volta ao setup
    showScreen("setup");
    return;
  }

  const empresa = eSnap.data();
  const userData = state.get(KEY.USER_DATA);

  state.set(KEY.EMPRESA_ID, empresaId);
  state.set(KEY.EMPRESA,    empresa);
  state.set(KEY.ROLE,       userData?.role || "visualizador");

  renderSidebar();
  initListeners(empresaId);
  showScreen("app");

  // Escuta mudanças em tempo real da empresa
  onSnapshot(doc(db, "empresas", empresaId), (snap) => {
    if (snap.exists()) {
      state.set(KEY.EMPRESA, snap.data());
      renderSidebar();
    }
  });
}

// ── Criar nova empresa ─────────────────────────────
export async function criarEmpresa({ emoji, nome, cnpj, ramo, cargo }, btn) {
  if (!nome.trim()) { toast("Informe o nome da empresa", "warning"); return; }

  btn && btn.setAttribute("disabled", true);
  try {
    const user   = state.get(KEY.USER);
    const code   = genInviteCode();

    const empRef = await addDoc(collection(db, "empresas"), {
      emoji:          emoji || "🏢",
      nome:           nome.trim(),
      cnpj:           cnpj.trim(),
      ramo,
      codigoConvite:  code,
      adminId:        user.uid,
      membros: [{
        uid:    user.uid,
        nome:   user.displayName,
        email:  user.email,
        role:   "admin",
        cargo:  cargo.trim() || "Fundador",
        pct:    100,
      }],
      criadoEm: serverTimestamp(),
    });

    await updateDoc(doc(db, "users", user.uid), {
      empresaId: empRef.id,
      role:      "admin",
      cargo:     cargo.trim() || "Fundador",
    });

    toast("Empresa criada!", "success");
  } catch (err) {
    toast("Erro: " + err.message, "error");
    btn && btn.removeAttribute("disabled");
  }
}

// ── Entrar com código de convite ───────────────────
export async function entrarComConvite(code) {
  if (!code || code.length !== 6) {
    toast("Código deve ter 6 dígitos", "warning");
    return;
  }

  try {
    const q    = query(collection(db, "empresas"), where("codigoConvite", "==", code));
    const snap = await getDocs(q);

    if (snap.empty) { toast("Código inválido ou expirado", "error"); return; }

    const empDoc = snap.docs[0];
    const emp    = empDoc.data();
    const user   = state.get(KEY.USER);

    // Evita duplicar membro
    const jaMembro = (emp.membros || []).some((m) => m.uid === user.uid);
    if (jaMembro) { toast("Você já é membro desta empresa", "info"); return; }

    const novoMembro = {
      uid:   user.uid,
      nome:  user.displayName,
      email: user.email,
      role:  "socio",
      cargo: "Sócio",
      pct:   0,
    };

    await updateDoc(doc(db, "empresas", empDoc.id), {
      membros: [...(emp.membros || []), novoMembro],
    });

    await updateDoc(doc(db, "users", user.uid), {
      empresaId: empDoc.id,
      role:      "socio",
      cargo:     "Sócio",
    });

    toast("Você entrou na empresa! 🎉", "success");
  } catch (err) {
    toast("Erro: " + err.message, "error");
  }
}

// ── Salvar configurações da empresa ───────────────
export async function salvarConfigEmpresa({ emoji, nome, cnpj, ramo }) {
  const empresaId = state.get(KEY.EMPRESA_ID);
  if (!empresaId) return;

  try {
    await updateDoc(doc(db, "empresas", empresaId), { emoji, nome, cnpj, ramo });
    toast("Configurações salvas", "success");
  } catch (err) {
    toast("Erro ao salvar: " + err.message, "error");
  }
}
