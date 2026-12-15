// Onde a lista fica guardada: Firebase (modo real, compartilhado) ou navegador (modo demonstração).
import { FIREBASE_CONFIG, ADMIN_EMAILS, SENHA_DEMO } from "./config.js";
import { estadoInicial } from "./logica.js";

export const modoDemo = !FIREBASE_CONFIG.apiKey || FIREBASE_CONFIG.apiKey.startsWith("COLE");

const clonar = (o) => JSON.parse(JSON.stringify(o));
const completar = (d) => ({ ...estadoInicial(), ...(d || {}) });

export async function criarStore() {
  return modoDemo ? storeDemo() : storeFirebase();
}

// ---------------- MODO DEMONSTRAÇÃO (localStorage) ----------------
function storeDemo() {
  const CHAVE = "pv_lista_demo";
  const ouvintes = new Set();
  const ouvintesAuth = new Set();
  let adm = sessionStorage.getItem("pv_adm_demo") === "1";

  const ler = () => completar(JSON.parse(localStorage.getItem(CHAVE) || "null"));
  const avisar = () => ouvintes.forEach((cb) => cb(ler()));
  window.addEventListener("storage", (e) => e.key === CHAVE && avisar());

  return {
    assinar(cb) { ouvintes.add(cb); cb(ler()); },
    async transacao(fn) {
      const { s, msg } = fn(clonar(ler()));
      s.atualizadoEm = Date.now();
      localStorage.setItem(CHAVE, JSON.stringify(s));
      avisar();
      return msg;
    },
    aoMudarLogin(cb) { ouvintesAuth.add(cb); cb(adm); },
    async entrar(_email, senha) {
      if (senha !== SENHA_DEMO) throw new Error("Senha incorreta.");
      adm = true; sessionStorage.setItem("pv_adm_demo", "1");
      ouvintesAuth.forEach((cb) => cb(adm));
    },
    async sair() {
      adm = false; sessionStorage.removeItem("pv_adm_demo");
      ouvintesAuth.forEach((cb) => cb(adm));
    },
  };
}

// ---------------- MODO REAL (Firebase) ----------------
async function storeFirebase() {
  const V = "10.12.2";
  const base = `https://www.gstatic.com/firebasejs/${V}`;
  const { initializeApp } = await import(`${base}/firebase-app.js`);
  const { getFirestore, doc, onSnapshot, runTransaction } = await import(`${base}/firebase-firestore.js`);
  const { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } = await import(`${base}/firebase-auth.js`);

  const app = initializeApp(FIREBASE_CONFIG);
  const db = getFirestore(app);
  const auth = getAuth(app);
  const ref = doc(db, "listas", "atual");
  const emailsAdm = ADMIN_EMAILS.map((e) => e.toLowerCase());

  const traduzir = (e) => {
    const c = e?.code || "";
    if (c.includes("invalid-credential") || c.includes("wrong-password") || c.includes("user-not-found"))
      return new Error("E-mail ou senha incorretos.");
    if (c.includes("permission-denied")) return new Error("Sem permissão. A lista pode estar fechada.");
    if (c.includes("too-many-requests")) return new Error("Muitas tentativas. Espere um pouco.");
    if (c.includes("unavailable")) return new Error("Sem conexão com a internet.");
    return e instanceof Error ? e : new Error(String(e));
  };

  return {
    assinar(cb) {
      onSnapshot(ref, (snap) => cb(completar(snap.exists() ? snap.data() : null)),
        (e) => console.error("Erro ao ler a lista", e));
    },
    async transacao(fn) {
      let msg;
      try {
        await runTransaction(db, async (tx) => {
          const snap = await tx.get(ref);
          const r = fn(clonar(completar(snap.exists() ? snap.data() : null)));
          r.s.atualizadoEm = Date.now();
          msg = r.msg;
          tx.set(ref, r.s);
        });
      } catch (e) { throw traduzir(e); }
      return msg;
    },
    aoMudarLogin(cb) {
      onAuthStateChanged(auth, (u) => cb(!!u && emailsAdm.includes((u.email || "").toLowerCase())));
    },
    async entrar(email, senha) {
      try {
        const { user } = await signInWithEmailAndPassword(auth, email.trim(), senha);
        if (!emailsAdm.includes((user.email || "").toLowerCase())) {
          await signOut(auth);
          throw new Error("Este e-mail não está cadastrado como ADM.");
        }
      } catch (e) { throw traduzir(e); }
    },
    async sair() { await signOut(auth); },
  };
}
