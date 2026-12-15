import { criarStore, modoDemo } from "./store.js";
import { NOME_GRUPO } from "./config.js";
import * as L from "./logica.js";

const $ = (id) => document.getElementById(id);
let estado = L.estadoInicial();
let ehAdm = false;
let store;

// Identifica este celular/computador (para mostrar o botão "Desistir" só no seu nome).
const dispositivo = localStorage.getItem("pv_dispositivo") ||
  (() => { const d = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem("pv_dispositivo", d); return d; })();

// ---------------- utilidades de interface ----------------
function toast(msg, tipo = "ok") {
  const el = document.createElement("div");
  el.className = `toast toast-${tipo}`;
  el.textContent = msg;
  const caixa = $("toasts");
  caixa.appendChild(el);
  while (caixa.children.length > 3) caixa.firstElementChild.remove();
  setTimeout(() => el.classList.add("sair"), 4200);
  setTimeout(() => el.remove(), 4700);
}

function confirmar(titulo, texto, rotuloOk = "Confirmar", perigo = false) {
  const m = $("modalConfirmar");
  $("confTitulo").textContent = titulo;
  $("confTexto").textContent = texto;
  $("confOk").textContent = rotuloOk;
  $("confOk").className = `btn ${perigo ? "btn-perigo" : "btn-primario"}`;
  m.returnValue = "";
  m.showModal();
  return new Promise((res) => m.addEventListener("close", () => res(m.returnValue === "sim"), { once: true }));
}

async function executar(fn, botao) {
  if (botao) botao.disabled = true;
  try {
    const msg = await store.transacao(fn);
    if (msg) toast(msg);
    return true;
  } catch (e) {
    toast(e.message || "Algo deu errado.", "erro");
    return false;
  } finally {
    if (botao) botao.disabled = false;
  }
}

const dadosForm = (form) => Object.fromEntries(new FormData(form).entries());

function preencherForm(form, s) {
  form.hospital.value = s.hospital || "";
  form.data.value = s.data || "";
  form.horario.value = s.horario || "";
  form.vagas.value = s.vagas || "";
  form.dataset.sujo = "";
}

// ---------------- renderização ----------------
function itemPessoa(p, i, lista) {
  const li = document.createElement("li");
  li.className = "pessoa";
  if (p.dispositivo === dispositivo) li.classList.add("minha");

  const pos = document.createElement("span");
  pos.className = "pos";
  pos.textContent = lista === "naoVou" ? "•" : i + 1;
  const nome = document.createElement("span");
  nome.className = "nome";
  nome.textContent = p.nome;
  li.append(pos, nome);

  if (p.veioDaEspera && lista === "vou") {
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = "veio da espera";
    li.append(tag);
  }
  if (p.dispositivo === dispositivo) {
    const voce = document.createElement("span");
    voce.className = "tag tag-voce";
    voce.textContent = "você";
    li.append(voce);
  }

  const aberta = estado.status === "aberta";
  if (lista !== "naoVou" && ((p.dispositivo === dispositivo && aberta) || ehAdm)) {
    const b = document.createElement("button");
    b.className = "btn-desistir";
    b.type = "button";
    b.textContent = lista === "vou" ? "Desistir" : "Sair da espera";
    b.onclick = async () => {
      const ok = await confirmar(
        lista === "vou" ? "Desistir da visita?" : "Sair da espera?",
        `${p.nome} vai para a lista de “Não vão”.` + (lista === "vou" && estado.espera.length ? " O próximo da espera entra no lugar." : ""),
        "Sim, desistir", true);
      if (ok) executar((s) => L.desistir(s, p.id, ehAdm), b);
    };
    li.append(b);
  }
  if (ehAdm) {
    const x = document.createElement("button");
    x.className = "btn-remover";
    x.type = "button";
    x.title = "Remover (ADM)";
    x.textContent = "✕";
    x.onclick = async () => {
      if (await confirmar("Remover nome?", `Remover “${p.nome}” de todas as listas?`, "Remover", true))
        executar((s) => L.remover(s, p.id), x);
    };
    li.append(x);
  }
  return li;
}

function renderLista(idLista, idCont, pessoas, lista, vazio) {
  const el = $(idLista);
  el.replaceChildren(...pessoas.map((p, i) => itemPessoa(p, i, lista)));
  if (!pessoas.length) {
    const li = document.createElement("li");
    li.className = "vazio";
    li.textContent = vazio;
    el.append(li);
  }
  $(idCont).textContent = pessoas.length;
}

const ROTULOS = { preparando: "Aguardando abertura", aberta: "Inscrições abertas", fechada: "Lista fechada" };

function render() {
  const s = estado;
  const preparando = s.status === "preparando";

  // Resumo
  const chip = $("chipStatus");
  chip.textContent = ROTULOS[s.status];
  chip.className = `chip chip-${s.status}`;
  $("resHospital").textContent = preparando ? "Nenhuma visita aberta ainda" : `🏥 ${s.hospital}`;
  $("resData").textContent = preparando
    ? "Assim que o ADM abrir a lista, você poderá se inscrever aqui."
    : `📅 ${L.formatarData(s.data)}${s.horario ? ` · ⏰ ${s.horario}` : ""}`;

  const faltam = Math.max(0, s.vagas - s.vou.length);
  const pct = s.vagas ? Math.min(100, (s.vou.length / s.vagas) * 100) : 0;
  $("vagasFaltam").textContent = preparando ? "–" : faltam;
  $("vagasTexto").textContent = preparando ? "vagas" : faltam === 0 ? "Lista completa!" : faltam === 1 ? "vaga restante" : "vagas restantes";
  $("barraFill").style.width = `${pct}%`;
  $("barraFill").classList.toggle("cheia", faltam === 0 && !preparando);
  $("vagasDetalhe").textContent = preparando ? "" :
    `${s.vou.length} de ${s.vagas} confirmados` + (s.espera.length ? ` · ${s.espera.length} na espera` : "");
  $("resumo").classList.toggle("lotado", faltam === 0 && !preparando);

  // Inscrição
  $("inscricao").hidden = s.status !== "aberta";
  $("avisoCheio").hidden = !(s.status === "aberta" && faltam === 0);
  const fechada = $("msgFechada");
  fechada.hidden = s.status !== "fechada";
  fechada.textContent = "🔒 A lista foi fechada pelo ADM. Não é mais possível se inscrever ou desistir por aqui — se precisar, fale com o ADM.";

  // Listas
  $("listas").hidden = preparando;
  renderLista("listaVou", "contVou", s.vou, "vou", "Ninguém confirmou ainda. Seja o primeiro! 🎶");
  renderLista("listaEspera", "contEspera", s.espera, "espera", "Ninguém na espera.");
  renderLista("listaNaoVou", "contNaoVou", s.naoVou, "naoVou", "Ninguém marcou.");

  // WhatsApp
  $("whatsapp").hidden = preparando;
  if (!preparando) {
    const txt = L.textoWhatsApp(s, NOME_GRUPO);
    $("textoWhats").textContent = txt;
    $("btnWhats").href = `https://wa.me/?text=${encodeURIComponent(txt)}`;
  }

  // ADM
  $("painelAdm").hidden = !ehAdm;
  $("btnAdm").hidden = ehAdm;
  if (ehAdm) {
    $("admLancar").hidden = !preparando;
    $("admGerenciar").hidden = preparando;
    const st = $("admStatus");
    st.textContent = ROTULOS[s.status];
    st.className = `chip chip-${s.status}`;
    $("btnFechar").hidden = s.status !== "aberta";
    $("btnReabrir").hidden = s.status !== "fechada";
    const f = $("formEditar");
    if (!f.dataset.sujo && !f.contains(document.activeElement)) preencherForm(f, s);
  }
}

// ---------------- eventos ----------------
function ligarEventos() {
  // Nome lembrado
  const nomeSalvo = localStorage.getItem("pv_nome");
  if (nomeSalvo) $("inputNome").value = nomeSalvo;

  $("formInscricao").addEventListener("submit", async (e) => {
    e.preventDefault();
    const tipo = e.submitter?.dataset.tipo || "vou";
    const nome = $("inputNome").value;
    localStorage.setItem("pv_nome", L.limparNome(nome));
    if (tipo === "naoVou") {
      const achado = estado.vou.find((p) => L.normalizar(p.nome) === L.normalizar(nome));
      if (achado && !(await confirmar("Desistir da visita?", `${achado.nome} está confirmado(a). Marcar “Não vou” vai liberar a vaga.`, "Sim, não vou", true))) return;
    }
    executar((s) => L.marcar(s, nome, dispositivo, tipo), e.submitter);
  });

  // Atalhos de vagas (12 / 20 / 30)
  document.querySelectorAll(".atalhos-vagas button").forEach((b) =>
    b.addEventListener("click", () => {
      const f = b.closest("form");
      f.vagas.value = b.dataset.vagas;
      f.dataset.sujo = "1";
    }));

  // Login ADM
  $("btnAdm").onclick = () => {
    $("erroLogin").hidden = true;
    $("campoEmail").hidden = modoDemo;
    $("formLogin").email.required = !modoDemo;
    $("formLogin").reset();
    $("modalLogin").showModal();
  };
  $("formLogin").addEventListener("submit", async (e) => {
    e.preventDefault();
    const { email, senha } = dadosForm(e.target);
    try {
      await store.entrar(email || "", senha);
      $("modalLogin").close();
      toast("Bem-vindo(a), ADM! 🛠️");
      $("painelAdm").scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      $("erroLogin").textContent = err.message;
      $("erroLogin").hidden = false;
    }
  });
  $("btnSair").onclick = () => store.sair();

  document.querySelectorAll("[data-fechar]").forEach((b) => (b.onclick = () => b.closest("dialog").close()));

  // Lançar lista
  $("formLancar").addEventListener("submit", (e) => {
    e.preventDefault();
    const d = dadosForm(e.target);
    executar(() => ({ s: L.novaLista(d), msg: "Lista lançada! Agora é só mandar o link no grupo. 🚀" }), e.submitter)
      .then((ok) => ok && e.target.reset());
  });

  // Editar dados
  const fe = $("formEditar");
  fe.addEventListener("input", () => (fe.dataset.sujo = "1"));
  fe.addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = dadosForm(fe);
    if (parseInt(d.vagas, 10) < estado.vou.length &&
      !(await confirmar("Diminuir vagas?", `Há ${estado.vou.length} confirmados. Os últimos inscritos vão voltar para a espera.`, "Confirmar"))) return;
    if (await executar((s) => L.editarDados(s, d), e.submitter)) { fe.dataset.sujo = ""; render(); }
  });

  // Fechar / reabrir
  $("btnFechar").onclick = async () => {
    if (await confirmar("Fechar a lista?", "Ninguém mais conseguirá se inscrever ou desistir. Você pode reabrir depois.", "Fechar lista"))
      executar((s) => { s.status = "fechada"; return { s, msg: "Lista fechada 🔒" }; }, $("btnFechar"));
  };
  $("btnReabrir").onclick = () =>
    executar((s) => { s.status = "aberta"; return { s, msg: "Lista reaberta 🔓" }; }, $("btnReabrir"));

  // Resetar
  $("btnResetar").onclick = () => {
    $("formReset").reset();
    $("erroReset").hidden = true;
    $("modalReset").showModal();
  };
  $("formReset").addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = dadosForm(e.target);
    try { L.validarDados(d); } catch (err) { $("erroReset").textContent = err.message; $("erroReset").hidden = false; return; }
    const ok = await executar(() => ({ s: L.novaLista(d), msg: `Nova lista aberta para ${d.hospital}! 🎶` }), e.submitter);
    if (ok) { $("modalReset").close(); $("formEditar").dataset.sujo = ""; preencherForm($("formEditar"), estado); }
  });

  // WhatsApp
  $("btnCopiar").onclick = async () => {
    const txt = L.textoWhatsApp(estado, NOME_GRUPO);
    try {
      await navigator.clipboard.writeText(txt);
    } catch {
      const r = document.createRange(); r.selectNodeContents($("textoWhats"));
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); document.execCommand("copy");
    }
    toast("Texto copiado! Agora é só colar no grupo 📋");
  };
}

// ---------------- início ----------------
(async function iniciar() {
  $("avisoDemo").hidden = !modoDemo;
  // O calendário não deixa escolher dias que já passaram.
  const marcarMinimo = () => document.querySelectorAll('input[type="date"]').forEach((i) => {
    const hoje = L.hojeISO();
    // Na edição, se a lista atual já é de um dia passado, deixa salvar mantendo a mesma data.
    i.min = i.form?.id === "formEditar" && estado.data && estado.data < hoje ? estado.data : hoje;
  });
  marcarMinimo();
  document.addEventListener("focusin", (e) => e.target.type === "date" && marcarMinimo());
  ligarEventos();
  try {
    store = await criarStore();
  } catch (e) {
    console.error(e);
    $("resHospital").textContent = "Não foi possível conectar 😕";
    $("resData").textContent = "Verifique sua internet e recarregue a página.";
    return;
  }
  store.aoMudarLogin((adm) => { ehAdm = adm; render(); });
  store.assinar((s) => { estado = s; render(); });
})();
