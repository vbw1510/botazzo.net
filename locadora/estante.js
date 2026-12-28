const EMBUTIDOS = [{ id: "chuva-de-pedra", nome: "Chuva de Pedra", url: "jogos/chuva-de-pedra.sfc", ext: "sfc", fixo: true }];
const CORES = ["#b3402a", "#2b5d9b", "#6b3f8f", "#2f7a4b", "#9a5b12", "#8b2f58", "#2a6f78"];
let jogos = [], atual = null, esperando = null, urls = [];

const recado = t => { const r = $("#recado"); r.textContent = t; r.hidden = false; clearTimeout(recado.t); recado.t = setTimeout(() => r.hidden = true, 3800); };
const corDe = s => CORES[[...s].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7) % CORES.length];
const quando = t => new Date(t).toLocaleDateString("pt-BR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

async function montar() {
  const salvos = await lerTudo("jogos");
  jogos = [...EMBUTIDOS, ...salvos.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))];
  urls.forEach(URL.revokeObjectURL); urls = [];
  const frag = document.createDocumentFragment();
  for (const j of jogos) {
    j.auto = await ler("saves", j.id + ":auto");
    j.capa = j.auto?.foto ? URL.createObjectURL(j.auto.foto) : null;
    if (j.capa) urls.push(j.capa);
    const li = document.createElement("li"), b = document.createElement("button");
    b.className = "fita"; b.dataset.id = j.id;
    b.innerHTML = '<span class="casco"><span class="rotulo"><i></i></span></span><strong></strong><small></small>';
    const r = $(".rotulo", b);
    r.style.setProperty("--cor", corDe(j.id));
    if (j.capa) { r.style.backgroundImage = `url(${j.capa})`; $("i", b).remove(); } else $("i", b).textContent = j.nome;
    $("strong", b).textContent = j.nome;
    $("small", b).textContent = j.auto ? "Parou em " + quando(j.auto.data) : "Ainda não jogado";
    b.onclick = () => abrirJogo(j);
    li.append(b); frag.append(li);
  }
  $("#estante").replaceChildren(frag);
}

function abrirJogo(j) {
  atual = j;
  $("#jNome").textContent = j.nome;
  $("#jInfo").textContent = j.auto ? "Parou em " + quando(j.auto.data) + "." : j.fixo ? "Jogo de teste. Mostra na tela cada botão que você aperta." : "Super Nintendo";
  $("#jCapa").hidden = !j.capa; if (j.capa) $("#jCapa").src = j.capa;
  $("#jCont").hidden = !j.auto;
  $("#jNovo").textContent = j.auto ? "Ligar do início" : "Jogar";
  $("#jNovo").classList.toggle("forte", !j.auto);
  $("#jEdit").hidden = !!j.fixo;
  $("#jDel").textContent = "Remover";
  $("#dJogo").showModal();
}

// ---------- abrir a tela do jogo ----------
async function jogar(continuar) {
  $("#dJogo").close();
  try {
    if (!matchMedia("(display-mode: fullscreen)").matches) await document.documentElement.requestFullscreen({ navigationUI: "hide" });
  } catch {}
  const f = document.createElement("iframe");
  f.id = "palco"; f.title = "Jogo"; f.allow = "autoplay; fullscreen; gamepad; screen-wake-lock";
  f.src = `jogar.html?id=${encodeURIComponent(atual.id)}${continuar ? "&continuar=1" : ""}`;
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
  await montar();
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
$("#arq").onchange = async e => {
  let ok = 0, ruim = [];
  for (const f of e.target.files) {
    const ext = f.name.split(".").pop().toLowerCase();
    if (!["sfc", "smc", "zip"].includes(ext) || f.size > 20e6 || f.size < 1000) { ruim.push(f.name); continue; }
    const nome = f.name.replace(/\.[^.]+$/, "").replace(/\s*[([].*?[)\]]/g, "").replace(/_/g, " ").trim() || f.name;
    try {
      await gravar("jogos", { id: "j" + Date.now().toString(36) + ok, nome, ext, dados: new Blob([await f.arrayBuffer()]) });
      ok++;
    } catch { ruim.push(f.name); }
  }
  e.target.value = "";
  if (ok) { navigator.storage?.persist?.(); await montar(); }
  recado(ruim.length ? `Não deu para adicionar: ${ruim.join(", ")}. Use arquivos .sfc, .smc ou .zip.` : ok === 1 ? "Jogo adicionado" : ok + " jogos adicionados");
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
const ROTULO = { CIMA: "Cima", BAIXO: "Baixo", ESQ: "Esquerda", DIR: "Direita", SELECT: "Select", START: "Start" };
function pintarMapa() {
  const m = mapaAtual();
  $("#cLista").replaceChildren(...Object.keys(MAPA_PADRAO).map(k => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.dataset.k = k; b.innerHTML = "<b></b><span></span>";
    $("b", b).textContent = ROTULO[k] || k;
    $("span", b).textContent = NOME_PS[m[k]] || "Botão " + m[k];
    b.onclick = () => {
      if (!controles().length) return recado("Conecte um controle para trocar os botões");
      pintarMapa(); esperando = k; esperando_solto = false;
      const n = $(`#cLista [data-k="${k}"]`); n.classList.add("espera"); $("span", n).textContent = "Aperte o novo";
    };
    li.append(b); return li;
  }));
}
let esperando_solto = false;
function ajustes() {
  $("#pTam").value = prefs.tamanho; $("#oTam").textContent = prefs.tamanho + "%";
  $("#pOpa").value = prefs.opacidade; $("#oOpa").textContent = prefs.opacidade + "%";
  $("#pVib").checked = prefs.vibrar;
}
$("#bCtl").onclick = () => { esperando = null; pintarMapa(); ajustes(); $("#dCtl").showModal(); };
$("#pTam").oninput = e => { prefs.tamanho = +e.target.value; guardarPrefs(); ajustes(); };
$("#pOpa").oninput = e => { prefs.opacidade = +e.target.value; guardarPrefs(); ajustes(); };
$("#pVib").onchange = e => { prefs.vibrar = e.target.checked; guardarPrefs(); };
$("#cPadrao").onclick = () => { prefs.mapa = {}; guardarPrefs(); pintarMapa(); recado("Botões restaurados"); };

// ---------- controle fisico nos menus ----------
let antes = new Set(), textoAntes = "", repete = 0;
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
    else if (esperando_solto) { prefs.mapa[esperando] = n; guardarPrefs(); esperando = null; pintarMapa(); }
    antes = lerControle(g); return;
  }
  const dlg = $("dialog[open]");
  if (dlg?.id === "dCtl") document.querySelectorAll("#cLista button").forEach(b => b.classList.toggle("on", agora.has(b.dataset.k)));
  // Dentro da tela de teste, o direcional so testa; cruz e bola continuam valendo no resto
  if (dlg?.id !== "dCtl") {
    for (const d of ["CIMA", "BAIXO", "ESQ", "DIR"]) if (agora.has(d) && (!antes.has(d) || ++repete > 22)) { if (antes.has(d)) repete = 14; else repete = 0; moverFoco(dlg || $("#loja"), d); }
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
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
montar().catch(() => recado("O navegador bloqueou o armazenamento. Saia da aba anônima e tente de novo."));
