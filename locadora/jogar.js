
let gm = null, dedos = new Map(), segurados = new Set(), tinha = null, pausado = false, rapido = false, som = true, saindo = false;

const aviso = t => { const a = $("#aviso"); a.textContent = t; a.hidden = false; clearTimeout(aviso.t); aviso.t = setTimeout(() => a.hidden = true, 2200); };
function falhou(t) {
  $("#carga").hidden = false;
  $("#carga").innerHTML = '<span></span><button class="b forte">Voltar para a estante</button>';
  $("#carga span").textContent = t;
  $("#carga button").onclick = () => parent.postMessage("sair", location.origin);
}

// ---------- ligar o emulador ----------
if (!SO_EDITAR) (async () => {
  const fixo = EMBUTIDOS.find(j => j.id === ID), extras = {};
  let arquivo;
  if (fixo) {
    const r = await fetch(fixo.url); if (!r.ok) throw 0;
    arquivo = new File([await r.arrayBuffer()], `${ID}.${fixo.ext}`);
  } else {
    const j = await ler("jogos", ID); if (!j) throw 0;
    arquivo = new File([j.dados], `${ID}.${j.ext}`);
    for (const p of j.partes || []) extras["/" + p.nome] = p.dados; // faixas do CD
  }
  if (CON === "psx") { const b = await ler("saves", "bios:psx"); if (b) extras["/scph5501.bin"] = b; }
  Object.assign(window, {
    EJS_player: "#jogo", EJS_core: CONSOLES[CON].ejs, EJS_gameUrl: arquivo, EJS_gameName: ID, EJS_externalFiles: extras,
    EJS_pathtodata: "emulador/", EJS_DEBUG_XX: true, EJS_startOnLoaded: true, EJS_threads: false,
    EJS_language: "en-US", EJS_disableAutoLang: false, EJS_backgroundColor: "#0b0c10", EJS_volume: 1,
    EJS_defaultControls: { 0: {}, 1: {}, 2: {}, 3: {} },
    EJS_ready: () => { EJS_emulator.debug = false; },
    EJS_onGameStart: ligou,
  });
  const s = document.createElement("script"); s.src = "emulador/loader.js"; document.body.append(s);
  const vigia = setInterval(() => {
    if (gm) return clearInterval(vigia);
    if (window.EJS_emulator?.failedToStart) { clearInterval(vigia); falhou("Este arquivo não abriu. Confira se é mesmo um jogo de " + CONSOLES[CON].nome + "."); }
  }, 500);
})().catch(() => falhou("Não encontrei este jogo no aparelho."));

async function ligou() {
  EJS_emulator.gamepad.terminate(); // quem le o controle somos nos
  gm = EJS_emulator.gameManager;
  if (q.get("continuar")) {
    const s = await ler("saves", ID + ":auto");
    await new Promise(r => setTimeout(r, 250));
    if (s) gm.loadState(new Uint8Array(await s.estado.arrayBuffer()));
  }
  $("#carga").hidden = true;
  $("#mCarrega").disabled = !(await ler("saves", ID + ":manual"));
  acordado();
}

// ---------- salvar ----------
async function foto() {
  try {
    const png = await Promise.race([gm.screenshot(), new Promise((_, x) => setTimeout(x, 1500))]);
    return new Blob([png], { type: "image/png" });
  } catch { return null; }
}
async function salvar(tipo, comFoto = true) {
  if (!gm) return;
  const estado = new Blob([gm.getState()]);
  const velho = comFoto ? null : (await ler("saves", ID + ":" + tipo))?.foto;
  await gravar("saves", { estado, data: Date.now(), foto: velho || null }, `${ID}:${tipo}`); // garante o save antes da foto
  if (!comFoto) return;
  const f = await foto();
  if (f) await gravar("saves", { estado, data: Date.now(), foto: f }, `${ID}:${tipo}`);
}
// Se o celular apagar a tela ou trocar de app, o progresso fica salvo
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { if (gm && !saindo) { salvar("auto", false).catch(() => {}); pausar(true); } }
  else acordado();
});

let trava;
async function acordado() { try { trava = await navigator.wakeLock?.request("screen"); } catch {} }

// ---------- pausa ----------
function pausar(sim) {
  if (!gm || saindo || sim === pausado) return;
  pausado = sim; soltarTudo();
  $("#pausa").hidden = !sim;
  gm.toggleMainLoop(sim ? 0 : 1);
  if (sim) focar($("#mVolta")); else { document.activeElement?.blur(); EJS_emulator.setVolume(som ? 1 : 0); }
}
$("#bPausa").onclick = () => pausar(true);
$("#mVolta").onclick = () => pausar(false);
// O emulador precisa estar rodando para gerar o save e a foto
const rodando = async fn => { gm.toggleMainLoop(1); try { return await fn(); } finally { if (pausado) gm.toggleMainLoop(0); } };
$("#mSalva").onclick = async () => {
  try { await rodando(() => salvar("manual")); $("#mCarrega").disabled = false; pausar(false); aviso("Jogo salvo"); }
  catch { aviso("Não deu para salvar. Veja se o celular tem espaço livre."); }
};
$("#mCarrega").onclick = async () => {
  const s = await ler("saves", ID + ":manual"); if (!s) return;
  const d = new Uint8Array(await s.estado.arrayBuffer());
  pausar(false); gm.loadState(d); aviso("Save carregado");
};
$("#mRapido").onclick = e => {
  rapido = !rapido; gm.toggleFastForward(rapido ? 1 : 0);
  e.target.textContent = "Acelerar: " + (rapido ? "sim" : "não");
};
$("#mSom").onclick = e => { som = !som; EJS_emulator.setVolume(som ? 1 : 0); e.target.textContent = "Som: " + (som ? "sim" : "não"); };
$("#mReset").onclick = () => { pausar(false); gm.restart(); };
$("#mSai").onclick = async () => {
  if (saindo) return; 
  $("#mSai").textContent = "Salvando…";
  try { await rodando(() => salvar("auto")); }
  catch { $("#mSai").textContent = "Salvar e sair"; return aviso("Não deu para salvar. Veja se o celular tem espaço livre."); }
  saindo = true;
  try { gm.saveSaveFiles(); } catch {}
  setTimeout(() => parent.postMessage("sair", location.origin), 150);
};
$("#mEdita").onclick = () => editar(true);
addEventListener("message", e => {
  if (e.origin !== location.origin || e.data !== "pausa") return;
  if (editando) editar(false); else pausar(!pausado);
});

// ---------- entradas: toque + controle + teclado viram um estado so ----------
const fontes = { toque: new Set(), pad0: new Set(), pad1: new Set(), tecla: new Set() };
const enviado = [new Set(), new Set()], eixos = [[0, 0], [0, 0]];
let mancheToque = [0, 0];
function enviar() {
  if (!gm) return;
  const quer = [new Set(), fontes.pad1];
  for (const f of ["toque", "pad0", "tecla"]) fontes[f].forEach(k => quer[0].add(k));
  for (const p of [0, 1]) {
    for (const k in RETRO) {
      const sim = quer[p].has(k) && !pausado;
      if (sim !== enviado[p].has(k)) { gm.functions.simulateInput(p, RETRO[k], sim ? (RETRO[k] > 15 ? 0x7fff : 1) : 0); sim ? enviado[p].add(k) : enviado[p].delete(k); }
    }
    if (!CONSOLES[CON].analogico) continue;
    const pad = fontes["pad" + p].analogico || [0, 0];
    let v = p === 0 && (mancheToque[0] || mancheToque[1]) ? mancheToque : pad;
    if (pausado) v = [0, 0];
    v.forEach((n, i) => {
      if (Math.abs(n - eixos[p][i]) < .004) return;
      eixos[p][i] = n;
      gm.functions.simulateInput(p, 16 + i * 2, Math.round(Math.max(0, n) * 0x7fff));
      gm.functions.simulateInput(p, 17 + i * 2, Math.round(Math.max(0, -n) * 0x7fff));
    });
  }
}
function soltarTudo() { dedos.clear(); fontes.toque = new Set(); fontes.tecla = new Set(); mancheToque = [0, 0]; enviar(); pintar(); }

// Teclado (para testar no computador)
const TECLAS = { ArrowUp: "CIMA", ArrowDown: "BAIXO", ArrowLeft: "ESQ", ArrowRight: "DIR", KeyX: "A", KeyZ: "B", KeyS: "X", KeyA: "Y", KeyQ: "L", KeyW: "R", Digit1: "L2", Digit2: "R2", KeyI: "CC", KeyK: "CB", KeyJ: "CE", KeyL: "CD", Enter: "START", ShiftRight: "SELECT" };
addEventListener("keydown", e => {
  if (e.code === "Escape") return editando ? editar(false) : pausar(!pausado);
  if (!pausado && gm && TECLAS[e.code]) { e.preventDefault(); fontes.tecla.add(TECLAS[e.code]); enviar(); }
}, true);
addEventListener("keyup", e => { if (fontes.tecla.delete(TECLAS[e.code])) enviar(); }, true);

// Controle fisico
const lerSoltos = new Set(Object.keys(RETRO));
let navAntes = lerSoltos, psAntes = false, segura = 0;
function ciclo() {
  requestAnimationFrame(ciclo);
  const cs = controles();
  if (!!cs.length !== tinha) {
    if (tinha && gm) { pausar(true); aviso("Controle desconectado"); }
    else if (cs.length && tinha === false) aviso(nomeControle(cs[0]) + " conectado");
    tinha = !!cs.length; layout();
  }
  const s = cs[0] ? lerControle(cs[0], CON) : new Set();
  // Pausa: botao PS, ou Create + Options juntos por meio segundo
  const ps = !!cs[0]?.buttons[16]?.pressed;
  segura = s.has("SELECT") && s.has("START") ? segura + 1 : 0;
  if (!editando && ((ps && !psAntes) || segura === 30)) pausar(!pausado);
  psAntes = ps;
  if (pausado || editando) {
    // nos menus vale sempre cruz = escolher e bola = voltar
    const n = cs[0] ? lerControle(cs[0]) : new Set();
    for (const d of DIRS) if (n.has(d) && !navAntes.has(d)) moverFoco(editando ? $("#editor") : $("#pausa"), d);
    if (n.has("B") && !navAntes.has("B")) document.activeElement?.click?.();
    else if (n.has("A") && !navAntes.has("A")) editando ? editar(false) : pausar(false);
    navAntes = n;
    fontes.pad0 = new Set(); fontes.pad1 = new Set();
    segurados = new Set(s);
  } else {
    // o botao usado no menu so volta a valer depois de solto
    segurados.forEach(k => { if (!s.has(k)) segurados.delete(k); });
    navAntes = lerSoltos;
    fontes.pad0 = new Set([...s].filter(k => !segurados.has(k))); fontes.pad0.analogico = s.analogico;
    fontes.pad1 = cs[1] ? lerControle(cs[1], CON) : new Set();
  }
  enviar();
}
addEventListener("resize", layout);
montarBotoes(); layout(); ciclo();
if (SO_EDITAR) { $("#carga").hidden = true; $("#bPausa").hidden = true; editar(true); }
