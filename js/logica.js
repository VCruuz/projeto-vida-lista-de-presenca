// Regras da lista de presença (funções puras: recebem o estado e devolvem o novo estado).

export function estadoInicial() {
  return {
    status: "preparando", // preparando | aberta | fechada
    hospital: "",
    data: "",
    horario: "",
    vagas: 0,
    vou: [],
    naoVou: [],
    espera: [],
    atualizadoEm: 0,
  };
}

export const normalizar = (nome) =>
  String(nome || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

export const limparNome = (nome) => String(nome || "").replace(/\s+/g, " ").trim().slice(0, 40);

const novoId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

/** Sobe pessoas da espera enquanto houver vaga; se sobrar gente, devolve os últimos para a espera. */
export function ajustarVagas(s) {
  const promovidos = [];
  while (s.vou.length < s.vagas && s.espera.length) {
    const p = s.espera.shift();
    p.veioDaEspera = true;
    s.vou.push(p);
    promovidos.push(p.nome);
  }
  while (s.vou.length > s.vagas) {
    s.espera.unshift(s.vou.pop());
  }
  return promovidos;
}

function exigirAberta(s) {
  if (s.status === "preparando") throw new Error("A lista ainda não foi aberta pelo ADM.");
  if (s.status === "fechada") throw new Error("A lista está fechada. Fale com o ADM.");
}

function acharPorNome(s, nome) {
  const n = normalizar(nome);
  for (const lista of ["vou", "espera", "naoVou"]) {
    const i = s[lista].findIndex((p) => normalizar(p.nome) === n);
    if (i >= 0) return { lista, i, pessoa: s[lista][i] };
  }
  return null;
}

/** Pessoa marca "vou" ou "naoVou". Retorna mensagem para mostrar. */
export function marcar(s, nomeBruto, dispositivo, tipo) {
  exigirAberta(s);
  const nome = limparNome(nomeBruto);
  if (nome.length < 2) throw new Error("Digite seu nome (pelo menos 2 letras).");

  const achado = acharPorNome(s, nome);
  if (achado) {
    if (tipo === "vou" && achado.lista === "vou") return { s, msg: `${nome}, você já está confirmado(a)! 🎶` };
    if (tipo === "vou" && achado.lista === "espera")
      return { s, msg: `${nome}, você já está na espera (posição ${achado.i + 1}).` };
    if (tipo === "naoVou" && achado.lista === "naoVou") return { s, msg: `${nome}, você já marcou que não vai.` };
    s[achado.lista].splice(achado.i, 1);
  }

  const pessoa = { id: novoId(), nome, dispositivo, em: Date.now() };
  let msg;
  if (tipo === "vou") {
    if (s.vou.length < s.vagas) {
      s.vou.push(pessoa);
      msg = `Presença confirmada, ${nome}! 🎉`;
    } else {
      s.espera.push(pessoa);
      msg = `A lista está cheia. ${nome}, você entrou na ESPERA (posição ${s.espera.length}).`;
    }
  } else {
    s.naoVou.push(pessoa);
    msg = `Tudo bem, ${nome}. Anotamos que você não vai desta vez. 💙`;
  }
  const promovidos = ajustarVagas(s);
  if (promovidos.length) msg += ` ${promovidos.join(", ")} saiu da espera e entrou na lista.`;
  return { s, msg };
}

/** Desistência: sai da lista (ou da espera) e vai para "não vão". O próximo da espera sobe. */
export function desistir(s, id, ehAdm = false) {
  if (!ehAdm) exigirAberta(s);
  for (const lista of ["vou", "espera"]) {
    const i = s[lista].findIndex((p) => p.id === id);
    if (i >= 0) {
      const [p] = s[lista].splice(i, 1);
      delete p.veioDaEspera;
      p.em = Date.now();
      s.naoVou.push(p);
      const promovidos = ajustarVagas(s);
      let msg = `${p.nome} desistiu.`;
      if (promovidos.length) msg += ` ${promovidos.join(", ")} saiu da espera e entrou na lista! 🎉`;
      return { s, msg };
    }
  }
  throw new Error("Essa pessoa não está mais na lista.");
}

/** ADM: remove a pessoa de qualquer lista (ex.: nome duplicado ou errado). */
export function remover(s, id) {
  for (const lista of ["vou", "espera", "naoVou"]) {
    const i = s[lista].findIndex((p) => p.id === id);
    if (i >= 0) {
      const [p] = s[lista].splice(i, 1);
      const promovidos = ajustarVagas(s);
      let msg = `${p.nome} foi removido(a).`;
      if (promovidos.length) msg += ` ${promovidos.join(", ")} saiu da espera e entrou na lista.`;
      return { s, msg };
    }
  }
  throw new Error("Pessoa não encontrada.");
}

/** Data de hoje no fuso do aparelho, no formato AAAA-MM-DD. */
export function hojeISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function validarDados({ hospital, data, vagas }, dataAtual = null) {
  hospital = String(hospital || "").trim();
  vagas = parseInt(vagas, 10);
  if (hospital.length < 2) throw new Error("Informe o nome do hospital.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(data || ""))) throw new Error("Informe a data.");
  // Não deixa marcar visita em dia que já passou (mantém a data atual da lista se ela não foi mudada).
  if (data < hojeISO() && data !== dataAtual)
    throw new Error(`Essa data já passou. Escolha hoje (${formatarData(hojeISO(), false)}) ou uma data futura.`);
  if (!Number.isFinite(vagas) || vagas < 1 || vagas > 200) throw new Error("Informe a quantidade de vagas (de 1 a 200).");
  return { hospital: hospital.slice(0, 80), data, vagas };
}

/** ADM: altera hospital / data / horário / vagas da lista atual. */
export function editarDados(s, dados) {
  const v = validarDados(dados, s.data);
  Object.assign(s, v, { horario: String(dados.horario || "").slice(0, 20) });
  const promovidos = ajustarVagas(s);
  let msg = "Dados atualizados!";
  if (promovidos.length) msg += ` ${promovidos.join(", ")} saiu da espera e entrou na lista.`;
  return { s, msg };
}

/** ADM: lança a lista (primeira vez) ou começa um novo dia (reset). Sempre exige os dados novos. */
export function novaLista(dados) {
  const v = validarDados(dados);
  return {
    ...estadoInicial(),
    ...v,
    horario: String(dados.horario || "").slice(0, 20),
    status: "aberta",
  };
}

export function formatarData(iso, longo = true) {
  if (!iso) return "";
  const [a, m, d] = iso.split("-").map(Number);
  const dt = new Date(a, m - 1, d);
  if (!longo) return dt.toLocaleDateString("pt-BR");
  const txt = dt.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });
  return txt.charAt(0).toUpperCase() + txt.slice(1);
}

export function textoWhatsApp(s, nomeGrupo) {
  const L = [];
  L.push(`🎶 *${nomeGrupo} — Lista de Presença* 🎶`);
  L.push("");
  L.push(`🏥 *Hospital:* ${s.hospital}`);
  L.push(`📅 *Data:* ${formatarData(s.data)}`);
  if (s.horario) L.push(`⏰ *Horário:* ${s.horario}`);
  const faltam = Math.max(0, s.vagas - s.vou.length);
  L.push(`👥 *Vagas:* ${s.vou.length}/${s.vagas}` + (faltam ? ` (faltam ${faltam})` : " (lista completa ✅)"));
  if (s.status === "fechada") L.push("🔒 *Lista encerrada*");
  L.push("");
  L.push(`✅ *VÃO (${s.vou.length})*`);
  s.vou.forEach((p, i) => L.push(`${i + 1}. ${p.nome}`));
  if (!s.vou.length) L.push("_ninguém ainda_");
  if (s.espera.length) {
    L.push("");
    L.push(`⏳ *ESPERA (${s.espera.length})*`);
    s.espera.forEach((p, i) => L.push(`${i + 1}. ${p.nome}`));
  }
  if (s.naoVou.length) {
    L.push("");
    L.push(`❌ *NÃO VÃO (${s.naoVou.length})*`);
    s.naoVou.forEach((p) => L.push(`• ${p.nome}`));
  }
  L.push("");
  L.push("💙 Obrigado a todos que levam música e esperança! 💙");
  return L.join("\n");
}
