// ═══════════════════════════════════════════════════
// src/modules/auth.js — Autenticação Firebase
// ═══════════════════════════════════════════════════

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  doc, getDoc, setDoc, onSnapshot, serverTimestamp,
} from "firebase/firestore";

import { auth, db }         from "../../config/firebase.js";
import { state, KEY }       from "../utils/state.js";
import { toast, setLoading } from "../components/ui.js";
import { loadEmpresa }       from "./empresa.js";
import { showScreen }        from "../utils/router.js";

// ── Escuta mudança de estado do Firebase Auth ──────
export function initAuth() {
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      state.set(KEY.USER, null);
      state.set(KEY.USER_DATA, null);
      state.set(KEY.EMPRESA, null);
      showScreen("auth");
      return;
    }

    state.set(KEY.USER, user);

    // Carrega documento do usuário
    const uRef  = doc(db, "users", user.uid);
    const uSnap = await getDoc(uRef);
    const uData = uSnap.data() || {};
    state.set(KEY.USER_DATA, uData);

    if (!uData.empresaId) {
      // Aguarda empresa ser atribuída (convite ou criação)
      showScreen("setup");
      const unsub = onSnapshot(uRef, async (snap) => {
        const d = snap.data();
        if (d?.empresaId) {
          unsub();
          state.set(KEY.USER_DATA, d);
          await loadEmpresa(d.empresaId);
        }
      });
    } else {
      await loadEmpresa(uData.empresaId);
    }
  });
}

// ── Login ──────────────────────────────────────────
export async function doLogin(email, password, btn) {
  setLoading(btn, true);
  hideError("login-error");
  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch {
    showError("login-error", "E-mail ou senha inválidos.");
    setLoading(btn, false);
  }
}

// ── Cadastro ───────────────────────────────────────
export async function doRegister(name, email, password, btn) {
  setLoading(btn, true);
  hideError("reg-error");

  if (!name || !email || !password) {
    showError("reg-error", "Preencha todos os campos.");
    setLoading(btn, false);
    return;
  }

  if (password.length < 6) {
    showError("reg-error", "Senha deve ter pelo menos 6 caracteres.");
    setLoading(btn, false);
    return;
  }

  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    await setDoc(doc(db, "users", cred.user.uid), {
      nome:       name,
      email,
      empresaId:  null,
      role:       null,
      cargo:      "",
      criadoEm:   serverTimestamp(),
    });
  } catch (err) {
    showError("reg-error", err.message);
    setLoading(btn, false);
  }
}

// ── Logout ─────────────────────────────────────────
export async function doLogout() {
  await signOut(auth);
  toast("Sessão encerrada", "info");
}

// ── Helpers de erro ────────────────────────────────
function showError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = `<i class="ti ti-alert-circle"></i> ${msg}`;
  el.style.display = "flex";
}

function hideError(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = "none";
}
