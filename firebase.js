// ═══════════════════════════════════════════════════
// config/firebase.js — Inicialização do Firebase
// ═══════════════════════════════════════════════════

import { initializeApp }  from "firebase/app";
import { getAuth }        from "firebase/auth";
import { getFirestore }   from "firebase/firestore";

const firebaseConfig = {
  apiKey:            "AIzaSyC2xLGJzlLtHNyaIEB1sHpEDoX_FlLYzfI",
  authDomain:        "saasnegocio-ec138.firebaseapp.com",
  projectId:         "saasnegocio-ec138",
  storageBucket:     "saasnegocio-ec138.firebasestorage.app",
  messagingSenderId: "631149231289",
  appId:             "1:631149231289:web:c8c869fad15cceb17aaf68",
  measurementId:     "G-B34BC1BW1K"
};

export const firebaseApp = initializeApp(firebaseConfig);
export const auth        = getAuth(firebaseApp);
export const db          = getFirestore(firebaseApp);
