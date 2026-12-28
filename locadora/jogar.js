const q = new URLSearchParams(location.search), ID = q.get("id");
let gm = null, pausado = false, rapido = false, som = true, saindo = false;

const aviso = t => { const a = $("#aviso"); a.textContent = t; a.hidden = false; clearTimeout(aviso.t); aviso.t = setTimeout(() => a.hidden = true, 2200); };
function falhou(t) {
  $("#carga").hidden = false;
  $("#carga").innerHTML = '<span></span><button class="b forte">Voltar para a estante</button>';
  $("#carga span").textContent = t;
  $("#carga button").onclick = () => parent.postMessage("sair", location.origin);
}

// ---------- ligar o emulador ----------
(async () => {
  let arquivo;
  if (ID === "chuva-de-pedra") {
    const r = await fetch("jogos/chuva-de-pedra.sfc"); if (!r.ok) throw 0;
    arquivo = new File([await r.arrayBuffer()], "chuva-de-pedra.sfc");
  } else {
    const j = await ler("jogos", ID); if (!j) throw 0;
    arquivo = new File([j.dados], `${ID}.${j.ext}`);
  }
  Object.assign(window, {
    EJS_player: "#jogo", EJS_core: "snes9x", EJS_gameUrl: arquivo, EJS_gameName: ID,
    EJS_pathtodata: "emulador/", EJS_DEBUG_XX: true, EJS_startOnLoaded: true, EJS_threads: false,
    EJS_language: "en-US", EJS_disableAutoLang: false, EJS_backgroundColor: "#0b0c10", EJS_volume: 1,
    EJS_defaultControls: { 0: {}, 1: {}, 2: {}, 3: {} },
    EJS_ready: () => { EJS_emulator.debug = false; },
    EJS_onGameStart: ligou,
  });
  const s = document.createElement("script"); s.src = "emulador/loader.js"; document.body.append(s);
  const vigia = setInterval(() => {
    if (gm) return clearInterval(vigia);
    if (window.EJS_emulator?.failedToStart) { clearInterval(vigia); falhou("Este arquivo não abriu. Confira se é mesmo um jogo de Super Nintendo."); }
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
addEventListener("message", e => { if (e.origin === location.origin && e.data === "pausa") pausar(!pausado); });

// ---------- entradas: toque + controle + teclado viram um estado so ----------
const fontes = { toque: new Set(), pad0: new Set(), pad1: new Set(), tecla: new Set() };
const enviado = [new Set(), new Set()];
function enviar() {
  if (!gm) return;
  const quer = [new Set(), fontes.pad1];
  if (!pausado) for (const f of ["toque", "pad0", "tecla"]) fontes[f].forEach(k => quer[0].add(k));
  for (const p of [0, 1]) for (const k in SNES) {
    const sim = quer[p].has(k) && !pausado;
    if (sim !== enviado[p].has(k)) { gm.functions.simulateInput(p, SNES[k], sim ? 1 : 0); sim ? enviado[p].add(k) : enviado[p].delete(k); }
  }
}
function soltarTudo() { dedos.clear(); fontes.toque = new Set(); fontes.tecla = new Set(); enviar(); pintar(); }

// Toque
const toque = $("#toque"), cruz = $("#cruz"), botoes = [...document.querySelectorAll(".t")], dedos = new Map();
function lerToque() {
  const s = new Set();
  for (const d of dedos.values()) {
    if (d.cruz) {
      const r = cruz.getBoundingClientRect(), x = d.x - r.left - r.width / 2, y = d.y - r.top - r.height / 2;
      if (Math.hypot(x, y) > r.width * .1) {
        const a = Math.atan2(y, x) / Math.PI * 8; // 16 fatias: diagonais com folga
        if (Math.abs(a) < 2.9) s.add("DIR"); if (Math.abs(a) > 5.1) s.add("ESQ");
        if (a > 1.1 && a < 6.9) s.add("BAIXO"); if (a < -1.1 && a > -6.9) s.add("CIMA");
      }
    } else for (const b of botoes) {
      const r = b.getBoundingClientRect(), g = b.classList.contains("f") ? r.width * .22 : 10;
      // a folga deixa apertar dois botoes vizinhos com o mesmo dedo
      if (d.x > r.left - g && d.x < r.right + g && d.y > r.top - g && d.y < r.bottom + g &&
        (!b.classList.contains("f") || Math.hypot(d.x - r.left - r.width / 2, d.y - r.top - r.height / 2) < r.width * .72)) s.add(b.dataset.k);
    }
  }
  let novo = false; s.forEach(k => { if (!fontes.toque.has(k)) novo = true; });
  if (novo && prefs.vibrar) navigator.vibrate?.(12);
  fontes.toque = s; enviar(); pintar();
}
function pintar() {
  const s = fontes.toque;
  botoes.forEach(b => b.classList.toggle("on", s.has(b.dataset.k)));
  ["CIMA", "BAIXO", "ESQ", "DIR"].forEach((k, i) => cruz.children[i].classList.toggle("on", s.has(k)));
}
toque.addEventListener("pointerdown", e => {
  e.preventDefault(); toque.setPointerCapture(e.pointerId);
  const r = cruz.getBoundingClientRect(), g = r.width * .22;
  dedos.set(e.pointerId, { x: e.clientX, y: e.clientY, cruz: e.clientX > r.left - g && e.clientX < r.right + g && e.clientY > r.top - g && e.clientY < r.bottom + g });
  lerToque();
});
toque.addEventListener("pointermove", e => { const d = dedos.get(e.pointerId); if (d) { d.x = e.clientX; d.y = e.clientY; lerToque(); } });
for (const n of ["pointerup", "pointercancel"]) toque.addEventListener(n, e => { if (dedos.delete(e.pointerId)) lerToque(); });
addEventListener("contextmenu", e => e.preventDefault());

// Teclado (para testar no computador)
const TECLAS = { ArrowUp: "CIMA", ArrowDown: "BAIXO", ArrowLeft: "ESQ", ArrowRight: "DIR", KeyX: "A", KeyZ: "B", KeyS: "X", KeyA: "Y", KeyQ: "L", KeyW: "R", Enter: "START", ShiftRight: "SELECT" };
addEventListener("keydown", e => {
  if (e.code === "Escape") return pausar(!pausado);
  if (!pausado && gm && TECLAS[e.code]) { e.preventDefault(); fontes.tecla.add(TECLAS[e.code]); enviar(); }
}, true);
addEventListener("keyup", e => { if (fontes.tecla.delete(TECLAS[e.code])) enviar(); }, true);

// Controle fisico
let tinha = null, menuAntes = new Set(), psAntes = false, segura = 0;
function ciclo() {
  requestAnimationFrame(ciclo);
  const cs = controles();
  if (!!cs.length !== tinha) {
    if (tinha && gm) { pausar(true); aviso("Controle desconectado"); }
    else if (cs.length && tinha === false) aviso(nomeControle(cs[0]) + " conectado");
    tinha = !!cs.length; layout();
  }
  const s = cs[0] ? lerControle(cs[0]) : new Set();
  // Pausa: botao PS, ou Create + Options juntos por meio segundo
  const ps = !!cs[0]?.buttons[16]?.pressed;
  segura = s.has("SELECT") && s.has("START") ? segura + 1 : 0;
  if ((ps && !psAntes) || segura === 30) pausar(!pausado);
  psAntes = ps;
  if (pausado) {
    for (const d of ["CIMA", "BAIXO", "ESQ", "DIR"]) if (s.has(d) && !menuAntes.has(d)) moverFoco($("#pausa"), d);
    if (s.has("B") && !menuAntes.has("B")) document.activeElement?.click?.();
    else if (s.has("A") && !menuAntes.has("A")) pausar(false);
    fontes.pad0 = new Set(); fontes.pad1 = new Set();
    segurados = new Set(s);
  } else {
    // o botao usado no menu so volta a valer depois de solto
    segurados.forEach(k => { if (!s.has(k)) segurados.delete(k); });
    fontes.pad0 = new Set([...s].filter(k => !segurados.has(k)));
    fontes.pad1 = cs[1] ? lerControle(cs[1]) : new Set();
  }
  menuAntes = s; enviar();
}
let segurados = new Set();

// ---------- posicao da imagem e dos botoes ----------
function por(el, x, y) { el.style.left = x - el.offsetWidth / 2 + "px"; el.style.top = y - el.offsetHeight / 2 + "px"; }
function layout() {
  const L = innerWidth, A = innerHeight, comPad = !!tinha, pe = A > L;
  toque.hidden = comPad;
  toque.style.setProperty("--esc", prefs.tamanho / 100); toque.style.setProperty("--opa", prefs.opacidade / 100);
  const topo = pe && !comPad ? 56 : 0, alt = pe && !comPad ? Math.min(L * .75, A * .5) : A;
  Object.assign($("#tela").style, { top: topo + "px", bottom: "auto", height: alt + "px" });
  const p = $("#bPausa"); p.style.top = pe || comPad ? "8px" : 66 * prefs.tamanho / 100 + "px"; p.style.left = comPad ? "8px" : pe ? L / 2 - 24 + "px" : "10px"; p.style.opacity = comPad ? .35 : .8;
  if (!comPad) {
    const e = prefs.tamanho / 100, raio = 54 * e, m = pe ? 14 : 16;
    const lado = pe ? L / 2 : Math.max((L - A * 4 / 3) / 2, 180 * e + m);
    const meio = v => Math.max(v, 88 * e + 4);
    const cy = pe ? topo + alt + (A - topo - alt) * .5 : A * .56;
    const dx = meio(lado / 2), fx = L - dx;
    por(cruz, dx, cy);
    por($('[data-k="X"]'), fx, cy - raio); por($('[data-k="B"]'), fx, cy + raio);
    por($('[data-k="Y"]'), fx - raio, cy); por($('[data-k="A"]'), fx + raio, cy);
    const oy = pe ? topo + alt + 36 * e : 34 * e + 4;
    por($('[data-k="L"]'), pe ? 56 * e + m : dx, oy); por($('[data-k="R"]'), pe ? L - 56 * e - m : fx, oy);
    if (pe) { por($('[data-k="SELECT"]'), L / 2 - 48, A - 44); por($('[data-k="START"]'), L / 2 + 48, A - 44); }
    else { por($('[data-k="SELECT"]'), dx, A - 28); por($('[data-k="START"]'), fx, A - 28); }
  }
  window.EJS_emulator?.handleResize?.();
}
addEventListener("resize", layout);
layout(); ciclo();
