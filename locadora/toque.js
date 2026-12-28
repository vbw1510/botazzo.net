// Botoes da tela: desenho, posicao, toque e editor
const q = new URLSearchParams(location.search), ID = q.get("id"), CON = CONSOLES[q.get("con")] ? q.get("con") : "snes";
const SO_EDITAR = q.has("editar");
const toque = $("#toque"), C = CONSOLES[CON];
let itens = {}, editando = false, sel = null, historia = [];

const deitado = () => innerWidth >= innerHeight ? "de" : "pe";
const ajustesTela = () => ((prefs.telas[CON] ||= {})[deitado()] ||= {});

function montarBotoes() {
  const m = modeloDe(CON), M = MODELOS[m];
  toque.replaceChildren(); itens = {};
  toque.classList.toggle("limpo", !!M.limpo);
  const dir = (k, tipo) => {
    const d = document.createElement("div");
    d.className = "dir d-" + tipo; d.innerHTML = "<i>▲</i><i>▼</i><i>◀</i><i>▶</i><b></b>";
    if (m === "arcade") d.style.setProperty("--bola", "#c92a2a");
    itens[k] = { el: d, tipo: "dir", manche: tipo === "manche" }; toque.append(d);
  };
  if (C.analogico) dir("MANCHE", "manche");
  dir("CRUZ", C.analogico && M.dir === "manche" ? "cruz" : M.dir);
  for (const k in C.botoes) {
    const b = document.createElement("div"), face = FACE.includes(k) || ehC(k) || C.grupo === "seis" && (k === "L" || k === "R");
    b.className = "t" + (face && !(k === "X" && C.grupo === "dois") ? "" : " ret");
    b.textContent = rotuloDe(CON, k, m); b.dataset.k = k;
    const cor = M.cores[k] || (face && M.cores["*"]); if (cor && !b.classList.contains("ret")) b.style.setProperty("--c", cor);
    if (M.texto?.[k] && C.grupo === "losango") { b.style.color = M.texto[k]; b.dataset.forma = 1; }
    itens[k] = { el: b, tipo: "bot" }; toque.append(b);
  }
  if (editando) { const p = document.createElement("div"); p.className = "t ret"; p.textContent = "❚❚"; itens.PAUSA = { el: p, tipo: "bot" }; toque.append(p); }
}

// Posicao de fabrica: [x, y, largura, altura]
function padrao() {
  const L = innerWidth, A = innerHeight, pe = A > L, r = {};
  const topo = pe ? 56 : 0, alt = pe ? Math.min(L * .75, A * .5) : A;
  const lado = pe ? L / 2 : Math.max((L - A * 4 / 3) / 2, 184);
  const dx = Math.max(lado / 2, 88), fx = L - dx, cy = pe ? topo + alt + (A - topo - alt) * .5 : A * .56;
  const f = (k, x, y, t) => r[k] = [fx + x, cy + y, t, t];
  const g = C.grupo;
  r.CRUZ = [dx, cy, 158, 158];
  if (g === "losango") { f("B", 0, 54, 62); f("X", 0, -54, 62); f("Y", -54, 0, 62); f("A", 54, 0, 62); }
  if (g === "dois") { f("B", -40, 24, 72); f("A", 40, -14, 72); }
  if (g === "um") f("B", 0, 0, 104);
  if (g === "seis") { f("Y", -58, 40, 56); f("B", 0, 30, 56); f("A", 58, 20, 56); f("L", -58, -26, 48); f("X", 0, -36, 48); f("R", 58, -46, 48); }
  if (g === "n64") {
    f("CC", 32, -84, 42); f("CB", 32, -16, 42); f("CE", -2, -50, 42); f("CD", 66, -50, 42); f("Y", -52, 12, 60); f("B", -8, 62, 64);
    r.MANCHE = [dx, pe ? cy - 58 : cy - 38, 134, 134]; r.CRUZ = [dx, pe ? cy + 78 : cy + 88, 112, 112];
  }
  const oy = pe ? topo + alt + 38 : 32;
  if (C.botoes.L2 !== undefined && C.botoes.R2 !== undefined) {
    const a = 42, w = 78;
    r.L2 = [dx - a, oy, w, 46]; r.L = [dx + a, oy, w, 46]; r.R = [fx - a, oy, w, 46]; r.R2 = [fx + a, oy, w, 46];
  } else if (C.botoes.L !== undefined && g !== "seis") {
    r.L = [pe ? 68 : dx, oy, 88, 46]; r.R = [pe ? L - 68 : fx, oy, 88, 46];
    if (C.botoes.L2 !== undefined) r.L2 = pe ? [L / 2, oy, 88, 46] : [dx + 28, oy + 54, 88, 46];
  }
  const by = pe ? A - 42 : A - 26, n = ["SELECT", "START"].filter(k => C.botoes[k] !== undefined);
  if (pe) n.forEach((k, i) => r[k] = [L / 2 + (n.length > 1 ? (i ? 48 : -48) : 0), by, 78, 38]);
  else { if (n.includes("SELECT")) r.SELECT = [dx, by, 78, 38]; r.START = [fx, by, 78, 38]; }
  if (CON === "a78") r.X = pe ? [L / 2, by - 50, 78, 38] : [fx, 32, 78, 38];
  r.PAUSA = pe ? [L / 2, 30, 48, 44] : [34, 86, 48, 44];
  return r;
}

function layout() {
  const L = innerWidth, A = innerHeight, comPad = !!tinha && !editando, pe = A > L;
  toque.hidden = comPad;
  toque.style.setProperty("--opa", prefs.opacidade / 100);
  Object.assign($("#tela").style, pe && !comPad ? { top: "56px", bottom: "auto", height: Math.min(L * .75, A * .5) + "px" } : { top: 0, bottom: 0, height: "" });
  const base = padrao(), meu = ajustesTela(), geral = prefs.tamanho / 100;
  const caixa = k => {
    const [x, y, w, h] = base[k], a = meu[k] || {}, e = (a.s || 1) * (k === "PAUSA" ? 1 : geral);
    const lw = w * e, lh = h * e, cx = a.x === undefined ? x : a.x * L, cy = a.y === undefined ? y : a.y * A;
    return { w: lw, h: lh, x: Math.max(lw / 2, Math.min(L - lw / 2, cx)), y: Math.max(lh / 2, Math.min(A - lh / 2, cy)), some: !!a.o };
  };
  for (const k in itens) {
    const i = itens[k], c = caixa(k), s = i.el.style; i.c = c;
    Object.assign(s, { left: c.x - c.w / 2 + "px", top: c.y - c.h / 2 + "px", width: c.w + "px", height: c.h + "px" });
    s.setProperty("--w", c.w + "px");
    if (i.tipo === "bot") s.fontSize = (i.el.classList.contains("ret") ? Math.min(c.h * .42, c.w * .2) : c.h * (i.el.dataset.forma ? .5 : .38)) + "px";
    s.display = c.some && !editando ? "none" : "";
    i.el.classList.toggle("some", c.some); i.el.classList.toggle("sel", editando && sel === k);
  }
  const p = $("#bPausa").style, c = caixa("PAUSA");
  Object.assign(p, comPad ? { left: "8px", top: "8px", width: "48px", height: "44px", opacity: .35 } : { left: c.x - c.w / 2 + "px", top: c.y - c.h / 2 + "px", width: c.w + "px", height: c.h + "px", opacity: .8 });
  if (editando) posEditor();
  window.EJS_emulator?.handleResize?.();
}

// ---------- jogar ----------
const dentro = (c, x, y, f) => Math.abs(x - c.x) < c.w / 2 + f && Math.abs(y - c.y) < c.h / 2 + f;
function qualDir(x, y) {
  // um botao tocado em cheio ganha da folga do direcional
  for (const k in itens) if (itens[k].tipo === "bot" && !itens[k].c.some && dentro(itens[k].c, x, y, 0)) return null;
  for (const f of [0, 26]) for (const k of ["MANCHE", "CRUZ"]) if (itens[k] && !itens[k].c.some && dentro(itens[k].c, x, y, f)) return k;
  return null;
}
function lerToque() {
  const s = new Set(); let an = [0, 0];
  for (const d of dedos.values()) {
    if (d.dir) {
      const c = itens[d.dir].c, x = d.x - c.x, y = d.y - c.y, h = Math.hypot(x, y);
      if (d.dir === "MANCHE") { const n = Math.min(1, h / (c.w * .42)); an = h > c.w * .05 ? [x / h * n, y / h * n] : [0, 0]; }
      else if (h > c.w * .1) {
        const a = Math.atan2(y, x) / Math.PI * 8;
        if (Math.abs(a) < 2.9) s.add("DIR"); if (Math.abs(a) > 5.1) s.add("ESQ");
        if (a > 1.1 && a < 6.9) s.add("BAIXO"); if (a < -1.1 && a > -6.9) s.add("CIMA");
      }
    } else for (const k in itens) {
      const { c, tipo, el } = itens[k]; if (tipo !== "bot" || c.some) continue;
      // a folga deixa apertar dois botoes vizinhos com o mesmo dedo
      if (el.classList.contains("ret") ? dentro(c, d.x, d.y, 8) : Math.hypot(d.x - c.x, d.y - c.y) < c.w * .7) s.add(k);
    }
  }
  let novo = false; s.forEach(k => { if (!fontes.toque.has(k)) novo = true; });
  if (novo && prefs.vibrar) navigator.vibrate?.(12);
  fontes.toque = s; mancheToque = an; enviar(); pintar();
}
function pintar() {
  const s = fontes.toque;
  for (const k in itens) {
    const { el, tipo, manche } = itens[k];
    if (tipo === "bot") { el.classList.toggle("on", s.has(k)); continue; }
    if (k !== "MANCHE") DIRS.forEach((d, i) => el.children[i].classList.toggle("on", s.has(d)));
    if (manche) {
      const x = k === "MANCHE" ? mancheToque[0] : s.has("DIR") - s.has("ESQ"), y = k === "MANCHE" ? mancheToque[1] : s.has("BAIXO") - s.has("CIMA");
      el.children[4].style.transform = `translate(${x * 55}%,${y * 55}%)`;
    }
  }
}

// ---------- editor ----------
let arrasto = null;
const guardaPasso = () => { historia.push(JSON.stringify([prefs.telas[CON] || {}, prefs.modelos[CON] || ""])); if (historia.length > 40) historia.shift(); };
function editar(sim) {
  if (!sim && SO_EDITAR) return parent.postMessage("sair", location.origin);
  soltarTudo(); editando = sim; sel = null; historia = []; arrasto = null;
  toque.classList.toggle("edit", sim); $("#editor").hidden = !sim;
  if (!SO_EDITAR) { $("#pausa").hidden = sim; $("#bPausa").hidden = sim; }
  montarBotoes(); layout(); dizer();
  if (!sim) focar($("#mVolta"));
}
function dizer() {
  $("#eQual").textContent = sel ? nomeDoBotao(CON, sel) + ". Arraste para mover." : `Modelo ${MODELOS[modeloDe(CON)].nome}. Toque num botão para escolher.`;
  $("#eSome").textContent = sel && itens[sel].c.some ? "Mostrar" : "Esconder";
  $("#eSome").disabled = !sel || sel === "PAUSA";
  $("#eDesf").disabled = !historia.length;
}
function posEditor() {
  const L = innerWidth, A = innerHeight, pe = A > L, e = $("#editor"), w = pe ? L - 20 : Math.min(430, L - 380);
  e.style.width = w + "px"; e.style.left = (L - w) / 2 + "px"; e.style.top = pe ? "66px" : Math.max(6, (A - e.offsetHeight) / 2) + "px";
}
const muda = (k, v) => { const t = ajustesTela(); t[k] = { ...t[k], ...v }; };
function tamanho(d) {
  guardaPasso();
  for (const k of sel ? [sel] : Object.keys(itens).filter(k => k !== "PAUSA")) {
    const s = ajustesTela()[k]?.s || 1; muda(k, { s: Math.max(.5, Math.min(2, +(s + d).toFixed(2))) });
  }
  guardarPrefs(); layout(); dizer();
}
$("#eMenos").onclick = () => tamanho(-.1);
$("#eMais").onclick = () => tamanho(.1);
$("#eSome").onclick = () => { if (!sel) return; guardaPasso(); muda(sel, { o: !itens[sel].c.some }); guardarPrefs(); layout(); dizer(); };
function trocaModelo(d) {
  const l = Object.keys(MODELOS), n = l[(l.indexOf(modeloDe(CON)) + d + l.length) % l.length];
  guardaPasso(); prefs.modelos[CON] = n; guardarPrefs(); sel = null; montarBotoes(); layout(); dizer();
}
$("#eProx").onclick = () => trocaModelo(1);
$("#eDesf").onclick = () => {
  if (!historia.length) return;
  const [t, m] = JSON.parse(historia.pop()); prefs.telas[CON] = t; if (m) prefs.modelos[CON] = m; else delete prefs.modelos[CON];
  guardarPrefs(); montarBotoes(); layout(); dizer();
};
$("#ePadrao").onclick = () => { guardaPasso(); (prefs.telas[CON] ||= {})[deitado()] = {}; delete prefs.modelos[CON]; guardarPrefs(); sel = null; montarBotoes(); layout(); dizer(); };
$("#ePronto").onclick = () => editar(false);

toque.addEventListener("pointerdown", e => {
  e.preventDefault(); toque.setPointerCapture(e.pointerId);
  const x = e.clientX, y = e.clientY;
  if (editando) {
    if (arrasto) return;
    const l = Object.keys(itens).filter(k => dentro(itens[k].c, x, y, 6)).sort((a, b) => itens[a].c.w - itens[b].c.w);
    sel = l[0] || null;
    if (sel) arrasto = { id: e.pointerId, dx: itens[sel].c.x - x, dy: itens[sel].c.y - y, x, y, moveu: false };
    layout(); return dizer();
  }
  dedos.set(e.pointerId, { x, y, dir: qualDir(x, y) }); lerToque();
});
toque.addEventListener("pointermove", e => {
  if (editando) {
    if (!arrasto || arrasto.id !== e.pointerId) return;
    if (!arrasto.moveu) { if (Math.hypot(e.clientX - arrasto.x, e.clientY - arrasto.y) < 5) return; guardaPasso(); arrasto.moveu = true; }
    const { w, h } = itens[sel].c, lim = (v, m, t) => Math.max(m / 2, Math.min(t - m / 2, v));
    muda(sel, { x: lim(e.clientX + arrasto.dx, w, innerWidth) / innerWidth, y: lim(e.clientY + arrasto.dy, h, innerHeight) / innerHeight });
    return layout();
  }
  const d = dedos.get(e.pointerId); if (d) { d.x = e.clientX; d.y = e.clientY; lerToque(); }
});
for (const n of ["pointerup", "pointercancel"]) toque.addEventListener(n, e => {
  if (editando) { if (arrasto?.id === e.pointerId) { if (arrasto.moveu) guardarPrefs(); arrasto = null; dizer(); } return; }
  if (dedos.delete(e.pointerId)) lerToque();
});
addEventListener("contextmenu", e => e.preventDefault());
