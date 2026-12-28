const CORES = ["#b3402a", "#2b5d9b", "#6b3f8f", "#2f7a4b", "#9a5b12", "#8b2f58", "#2a6f78"];
let jogos = [], atual = null, esperando = null, urls = [], filtro = "";
const conDe = j => CONSOLES[j.con] ? j.con : "snes";

const recado = (t, ms = 3800) => { const r = $("#recado"); r.textContent = t; r.hidden = false; clearTimeout(recado.t); recado.t = setTimeout(() => r.hidden = true, ms); };
const corDe = s => CORES[[...s].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7) % CORES.length];
const quando = t => new Date(t).toLocaleDateString("pt-BR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

async function montar() {
  const salvos = await lerTudo("jogos");
  jogos = [...EMBUTIDOS, ...salvos.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))];
  urls.forEach(URL.revokeObjectURL); urls = [];
  const usados = Object.keys(CONSOLES).filter(c => jogos.some(j => conDe(j) === c));
  if (!usados.includes(filtro)) filtro = "";
  $("#filtros").hidden = usados.length < 2;
  $("#filtros").replaceChildren(...["", ...usados].map(c => {
    const b = document.createElement("button"); b.className = "chip"; b.textContent = c ? CONSOLES[c].curto : "Todos";
    b.setAttribute("aria-pressed", c === filtro); b.onclick = async () => { filtro = c; await montar(); $('#filtros [aria-pressed=true]').focus(); };
    return b;
  }));
  const frag = document.createDocumentFragment();
  for (const j of jogos) {
    if (filtro && conDe(j) !== filtro) continue;
    const con = CONSOLES[conDe(j)];
    j.auto = await ler("saves", j.id + ":auto");
    j.capa = j.auto?.foto ? URL.createObjectURL(j.auto.foto) : null;
    if (j.capa) urls.push(j.capa);
    const li = document.createElement("li"), b = document.createElement("button");
    b.className = "fita"; b.dataset.id = j.id;
    b.innerHTML = '<span class="casco"><span class="rotulo"><i></i></span></span><strong></strong><small></small>';
    b.style.setProperty("--casco", con.cor); if (conDe(j) === "psx") b.classList.add("cd");
    const r = $(".rotulo", b);
    r.style.setProperty("--cor", corDe(j.id));
    if (j.capa) { r.style.backgroundImage = `url(${j.capa})`; $("i", b).remove(); } else $("i", b).textContent = j.nome;
    $("strong", b).textContent = j.nome;
    $("small", b).textContent = con.nome;
    b.onclick = () => abrirJogo(j);
    li.append(b); frag.append(li);
  }
  $("#estante").replaceChildren(frag);
}

function abrirJogo(j) {
  atual = j;
  $("#jNome").textContent = j.nome;
  $("#jInfo").textContent = CONSOLES[conDe(j)].nome + ". " + (j.auto ? "Parou em " + quando(j.auto.data) + "." : j.info || "");
  $("#jBios").hidden = conDe(j) !== "psx";
  ler("saves", "bios:psx").then(b => $("#jBios").textContent = b ? "Trocar BIOS do PS1" : "Colocar BIOS do PS1 (opcional)");
  $("#jCapa").hidden = !j.capa; if (j.capa) $("#jCapa").src = j.capa;
  $("#jCont").hidden = !j.auto;
  $("#jNovo").textContent = j.auto ? "Ligar do início" : "Jogar";
  $("#jNovo").classList.toggle("forte", !j.auto);
  $("#jEdit").hidden = !!j.fixo;
  $("#jDel").textContent = "Remover";
  $("#dJogo").showModal();
}

// ---------- abrir a tela do jogo ----------
const jogar = continuar => abrirPalco(`jogar.html?id=${encodeURIComponent(atual.id)}&con=${conDe(atual)}${continuar ? "&continuar=1" : ""}`);
async function abrirPalco(url) {
  document.querySelectorAll("dialog[open]").forEach(d => d.close());
  try {
    if (!matchMedia("(display-mode: fullscreen)").matches) await document.documentElement.requestFullscreen({ navigationUI: "hide" });
  } catch {}
  const f = document.createElement("iframe");
  f.id = "palco"; f.title = "Jogo"; f.allow = "autoplay; fullscreen; gamepad; screen-wake-lock";
  f.src = url;
  f.onload = () => f.contentWindow.focus();
  $("#loja").inert = true;
  document.body.style.overflow = "hidden";
  document.body.append(f);
  history.pushState({ jogo: 1 }, "");
}
async function fecharJogo() {
  $("#palco")?.remove();
  $("#loja").inert = false;
  document.body.style.overflow = "";
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  try { prefs = { ...PADRAO, ...JSON.parse(localStorage.getItem("locadora:prefs") || "{}") }; } catch {}
  await montar();
  if (voltarCtl) { voltarCtl = false; abrirControles(); }
}
// O botao voltar do Android abre a pausa em vez de perder o jogo
addEventListener("popstate", () => {
  const p = $("#palco");
  if (p) { history.pushState({ jogo: 1 }, ""); p.contentWindow.postMessage("pausa", location.origin); }
});
addEventListener("message", async e => {
  if (e.origin !== location.origin || e.source !== $("#palco")?.contentWindow) return;
  if (e.data === "sair") { await fecharJogo(); history.back(); }
});

// ---------- adicionar, renomear, remover ----------
$("#bAdd").onclick = () => $("#arq").click();
const limpar = n => n.replace(/\.[^.]+$/, "").replace(/\s*[([].*?[)\]]/g, "").replace(/_/g, " ").trim() || n;
function perguntar(nome) {
  return new Promise(ok => {
    const d = $("#dQual"); let r = null;
    $("#qNome").textContent = nome;
    $("#qLista").replaceChildren(...Object.keys(CONSOLES).map(c => {
      const b = document.createElement("button"); b.className = "b"; b.textContent = CONSOLES[c].nome; b.onclick = () => { r = c; d.close(); }; return b;
    }));
    d.onclose = () => ok(r); d.showModal();
  });
}
let contador = 0;
const novoId = () => "j" + Date.now().toString(36) + (contador++).toString(36);
async function guardar(j) {
  const { quota, usage } = await navigator.storage?.estimate?.() || {};
  const tam = j.dados.size + (j.partes || []).reduce((a, p) => a + p.dados.size, 0);
  if (quota && tam > quota - usage) throw new Error("não cabe no espaço livre do celular");
  await gravar("jogos", j);
  fetch(`emulador/cores/${CONSOLES[j.con].nucleo}-wasm.data`).catch(() => {}); // deixa o emulador guardado para jogar sem internet
}
$("#arq").onchange = async e => {
  const todos = [...e.target.files], ruim = []; let ok = 0;
  recado("Guardando no celular…");
  // Jogos de CD com .cue: junta as faixas .bin que vieram na mesma escolha
  const usados = new Set();
  for (const f of todos.filter(f => extDe(f.name) === "cue")) {
    usados.add(f);
    let texto = await f.text(), falta = null; const partes = [];
    texto = texto.replace(/FILE\s+"?(.+?)"?\s+(BINARY|WAVE|MP3)/gi, (tudo, nome, tipo) => {
      const alvo = nome.split(/[\\/]/).pop().toLowerCase(), b = todos.find(x => x.name.toLowerCase() === alvo);
      if (!b) { falta = nome; return tudo; }
      usados.add(b); const n = `faixa${partes.length + 1}.${extDe(b.name)}`; partes.push({ nome: n, dados: b });
      return `FILE "${n}" ${tipo}`;
    });
    if (falta || !partes.length) { ruim.push(`${f.name} (escolha junto o arquivo ${falta || ".bin"})`); continue; }
    try { await guardar({ id: novoId(), nome: limpar(f.name), con: "psx", ext: "cue", dados: new Blob([texto]), partes }); ok++; }
    catch (x) { ruim.push(`${f.name} (${x.message || "erro ao guardar"})`); }
  }
  for (const f of todos) {
    if (usados.has(f)) continue;
    const ext = extDe(f.name);
    if (!["zip", "7z", "bin"].includes(ext) && !consoleDaExt(ext)) { ruim.push(`${f.name} (tipo de arquivo não reconhecido)`); continue; }
    let con = await descobrir(f).catch(() => null);
    if (con === "ps2") { ruim.push(`${f.name} (parece jogo de PS2: use o app ARMSX2)`); continue; }
    if (!con) con = await perguntar(f.name);
    if (!con) continue;
    try { await guardar({ id: novoId(), nome: limpar(f.name), con, ext, dados: f }); ok++; }
    catch (x) { ruim.push(`${f.name} (${x.message || "erro ao guardar"})`); }
  }
  e.target.value = "";
  if (ok) { navigator.storage?.persist?.(); await montar(); }
  if (ruim.length) recado("Não entrou: " + ruim.join("; "), 9000);
  else if (ok) recado(ok === 1 ? "Jogo adicionado" : ok + " jogos adicionados");
  else $("#recado").hidden = true;
};
$("#jBios").onclick = () => $("#arqBios").click();
$("#arqBios").onchange = async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  if (f.size !== 524288) return recado("Isso não parece uma BIOS de PS1. O arquivo tem exatamente 512 KB.");
  await gravar("saves", new Blob([await f.arrayBuffer()]), "bios:psx");
  $("#jBios").textContent = "Trocar BIOS do PS1"; recado("BIOS guardada");
};
$("#jRen").onclick = async () => {
  const n = prompt("Nome do jogo", atual.nome)?.trim(); if (!n) return;
  const j = await ler("jogos", atual.id); j.nome = n; await gravar("jogos", j);
  $("#jNome").textContent = n; await montar();
};
$("#jDel").onclick = async e => {
  if (e.target.textContent === "Remover") return void (e.target.textContent = "Apagar com os saves?");
  await apagar("jogos", atual.id); await apagar("saves", atual.id + ":auto"); await apagar("saves", atual.id + ":manual");
  $("#dJogo").close(); await montar(); recado("Jogo removido");
};
$("#jCont").onclick = () => jogar(true);
$("#jNovo").onclick = () => jogar(false);
document.querySelectorAll("[data-fecha]").forEach(b => b.onclick = () => b.closest("dialog").close());

// ---------- tela de controles ----------
let conCtl = "snes", voltarCtl = false, esperando_solto = false;
// Miniatura do modelo: direcional a esquerda, botoes a direita
function miniatura(m) {
  const M = MODELOS[m], c = M.limpo ? "none" : "#4a4a58", t = 'stroke="#c9c9d6" stroke-width="1.5"';
  const dir = { cruz: `<path d="M17 8h10v10h10v10H27v10H17V28H7V18h10z" fill="${c}" ${t}/>`,
    setas: [[17, 7], [17, 29], [6, 18], [28, 18]].map(p => `<rect x="${p[0]}" y="${p[1]}" width="10" height="10" rx="3" fill="${c}" ${t}/>`).join(""),
    disco: `<circle cx="22" cy="23" r="16" fill="#24242c" ${t}/><path d="M22 11v24M10 23h24" ${t}/>`,
    manche: `<circle cx="22" cy="23" r="16" fill="#1d1d24" ${t}/><circle cx="22" cy="23" r="8" fill="${m === "arcade" ? "#c92a2a" : "#77778a"}"/>` }[M.dir];
  const bola = (k, x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${M.limpo ? "none" : M.cores[k] || M.cores["*"] || "#3b3b47"}" ${t}/>` + (m === "ps" ? `<text x="${x}" y="${y + 3.5}" font-size="9" text-anchor="middle" fill="${M.texto[k]}">${FORMAS[k]}</text>` : "");
  const bot = m === "atari" ? bola("B", 78, 23, 13) : ["nes", "gb"].includes(m) ? bola("B", 68, 27, 9) + bola("A", 90, 21, 9) : m === "md" ? bola("Y", 60, 29, 7) + bola("B", 77, 25, 7) + bola("A", 94, 21, 7)
    : bola("X", 78, 10, 7) + bola("B", 78, 36, 7) + bola("Y", 65, 23, 7) + bola("A", 91, 23, 7);
  return `<svg viewBox="0 0 106 46" aria-hidden="true">${dir}${bot}</svg>`;
}
function pintarControles() {
  $("#cCons").replaceChildren(...Object.keys(CONSOLES).map(c => {
    const b = document.createElement("button"); b.className = "chip"; b.textContent = CONSOLES[c].curto; b.setAttribute("aria-pressed", c === conCtl);
    b.onclick = () => { conCtl = c; esperando = null; pintarControles(); $("#cCons [aria-pressed=true]").focus(); }; return b;
  }));
  const at = modeloDe(conCtl);
  $("#cMods").replaceChildren(...Object.keys(MODELOS).map(m => {
    const b = document.createElement("button"); b.className = "mod"; b.setAttribute("aria-pressed", m === at);
    b.innerHTML = miniatura(m) + "<span></span>"; $("span", b).textContent = MODELOS[m].nome;
    b.onclick = () => { prefs.modelos[conCtl] = m; guardarPrefs(); pintarControles(); $("#cMods [aria-pressed=true]").focus(); }; return b;
  }));
  $("#cTitB").textContent = "Controle Bluetooth no " + CONSOLES[conCtl].nome;
  const m = mapaAtual(conCtl);
  $("#cLista").replaceChildren(...[...Object.keys(CONSOLES[conCtl].botoes).filter(k => !ehC(k)), ...DIRS].map(k => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.dataset.k = k; b.innerHTML = "<b></b><span></span>";
    $("b", b).textContent = NOME_DIR[k] || CONSOLES[conCtl].botoes[k] || "Tiro";
    $("span", b).textContent = NOME_PS[m[k]] || "Botão " + m[k];
    b.onclick = () => {
      if (!controles().length) return recado("Conecte um controle para trocar os botões");
      pintarControles(); esperando = k; esperando_solto = false;
      const n = $(`#cLista [data-k="${k}"]`); n.classList.add("espera"); $("span", n).textContent = "Aperte o novo"; n.focus({ preventScroll: true });
    };
    li.append(b); return li;
  }));
}
function ajustes() {
  $("#pTam").value = prefs.tamanho; $("#oTam").textContent = prefs.tamanho + "%";
  $("#pOpa").value = prefs.opacidade; $("#oOpa").textContent = prefs.opacidade + "%";
  $("#pVib").checked = prefs.vibrar;
}
function abrirControles() { esperando = null; pintarControles(); ajustes(); $("#dCtl").showModal(); $("#cCons [aria-pressed=true]").scrollIntoView({ block: "nearest", inline: "center" }); }
$("#bCtl").onclick = abrirControles;
$("#cEditar").onclick = () => { voltarCtl = true; abrirPalco("jogar.html?editar=1&con=" + conCtl); };
$("#pTam").oninput = e => { prefs.tamanho = +e.target.value; guardarPrefs(); ajustes(); };
$("#pOpa").oninput = e => { prefs.opacidade = +e.target.value; guardarPrefs(); ajustes(); };
$("#pVib").onchange = e => { prefs.vibrar = e.target.checked; guardarPrefs(); };
$("#cPadrao").onclick = () => { delete prefs.mapas[conCtl]; prefs.mapa = {}; guardarPrefs(); pintarControles(); recado("Botões do controle restaurados"); };

// ---------- controle fisico nos menus ----------
let bolaSegura = 0, antes = new Set(), textoAntes = "", repete = 0;
function ciclo() {
  requestAnimationFrame(ciclo);
  if ($("#palco") || document.hidden) return;
  const cs = controles();
  const txt = cs.length ? `<b>${nomeControle(cs[0])} conectado.</b>${cs[1] ? " Segundo jogador também." : ""}` : "Nenhum controle conectado. Pareie pelo Bluetooth e aperte qualquer botão, ou jogue pelos botões da tela.";
  if (txt !== textoAntes) { textoAntes = txt; $("#estado").innerHTML = txt; $("#cEstado").innerHTML = cs.length ? txt + " Aperte os botões para testar. Toque em um item para trocar." : txt; }
  if (!cs.length) { antes = new Set(); return; }
  const g = cs[0], agora = lerControle(g);
  if (esperando) {
    const n = g.buttons.findIndex(b => b.pressed);
    if (n < 0) esperando_solto = true;
    else if (esperando_solto) { prefs.mapas[conCtl] = { ...(prefs.mapas[conCtl] || prefs.mapa), [esperando]: n }; guardarPrefs(); esperando = null; pintarControles(); }
    antes = lerControle(g); return;
  }
  const dlg = $("dialog[open]");
  if (dlg?.id === "dCtl") { const v = lerControle(g, conCtl); document.querySelectorAll("#cLista button").forEach(b => b.classList.toggle("on", v.has(b.dataset.k))); }
  // Com o foco na lista de teste, os botoes so testam (segure bola ou use o dedo para sair)
  const testando = dlg?.id === "dCtl" && document.activeElement?.closest("#cLista");
  bolaSegura = testando && agora.has("A") ? bolaSegura + 1 : 0;
  if (bolaSegura === 45) dlg.close();
  if (!testando) {
    for (const d of DIRS) if (agora.has(d) && (!antes.has(d) || ++repete > 22)) { repete = antes.has(d) ? 16 : 0; moverFoco(dlg || $("#loja"), d); }
    if (agora.has("B") && !antes.has("B")) document.activeElement?.click?.();
    if (agora.has("A") && !antes.has("A") && dlg) dlg.close();
  }
  antes = agora;
}
ciclo();

// ---------- instalar como app ----------
let convite;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); convite = e; $("#bInst").hidden = false; });
$("#bInst").onclick = async () => { await convite.prompt(); $("#bInst").hidden = true; };
addEventListener("appinstalled", () => $("#bInst").hidden = true);
if ("serviceWorker" in navigator) {
  const tinhaVersao = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js").catch(() => {});
  // Chegou versao nova: recarrega, mas nunca no meio de um jogo
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (tinhaVersao && !$("#palco") && !$("dialog[open]")) location.reload(); });
}
montar().catch(() => recado("O navegador bloqueou o armazenamento. Saia da aba anônima e tente de novo."));
