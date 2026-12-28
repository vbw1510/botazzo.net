// Coisas usadas pela estante e pela tela do jogo
const $ = (s, r = document) => r.querySelector(s);

// ---------- banco de dados no aparelho ----------
const banco = new Promise((ok, erro) => {
  const p = indexedDB.open("locadora", 1);
  p.onupgradeneeded = () => {
    p.result.createObjectStore("jogos", { keyPath: "id" });
    p.result.createObjectStore("saves"); // chave: "<id>:auto" ou "<id>:manual"
  };
  p.onsuccess = () => ok(p.result);
  p.onerror = () => erro(p.error);
});
async function bd(loja, modo, fn) {
  const db = await banco;
  return new Promise((ok, erro) => {
    const t = db.transaction(loja, modo), r = fn(t.objectStore(loja));
    t.oncomplete = () => ok(r.result);
    t.onerror = t.onabort = () => erro(t.error);
  });
}
const ler = (l, k) => bd(l, "readonly", s => s.get(k));
const lerTudo = l => bd(l, "readonly", s => s.getAll());
const gravar = (l, v, k) => bd(l, "readwrite", s => k === undefined ? s.put(v) : s.put(v, k));
const apagar = (l, k) => bd(l, "readwrite", s => s.delete(k));

// ---------- preferencias ----------
const PADRAO = { tamanho: 100, opacidade: 75, vibrar: true, mapa: {}, mapas: {}, modelos: {}, telas: {} };
let prefs = { ...PADRAO };
try { prefs = { ...PADRAO, ...JSON.parse(localStorage.getItem("locadora:prefs") || "{}") }; } catch {}
function guardarPrefs() { try { localStorage.setItem("locadora:prefs", JSON.stringify(prefs)); } catch {} }

// Jogos que ja vem no app (todos com licenca livre)
const EMBUTIDOS = [
  { id: "chuva-de-pedra", nome: "Chuva de Pedra", con: "snes", url: "jogos/chuva-de-pedra.sfc", ext: "sfc", fixo: true, info: "Jogo de teste. Mostra na tela cada botão que você aperta." },
  { id: "nova", nome: "Nova the Squirrel", con: "nes", url: "jogos/novathesquirrel.nes", ext: "nes", fixo: true, info: "Plataforma, de NovaSquirrel. Jogo livre." },
  { id: "croom", nome: "Concentration Room", con: "nes", url: "jogos/croom.nes", ext: "nes", fixo: true, info: "Jogo da memória para 1 ou 2, de Damian Yerrick. Jogo livre." },
  { id: "ucity", nome: "µCity", con: "gb", url: "jogos/ucity.gbc", ext: "gbc", fixo: true, info: "Construa uma cidade, de Antonio Niño Díaz. Jogo livre." },
];

// ---------- controle fisico ----------
// Numero de cada botao dentro do emulador
const RETRO = { B: 0, Y: 1, SELECT: 2, START: 3, CIMA: 4, BAIXO: 5, ESQ: 6, DIR: 7, A: 8, X: 9, L: 10, R: 11, L2: 12, R2: 13, CD: 20, CE: 21, CB: 22, CC: 23 };
// Botao do controle (padrao do navegador): 0 cruz, 1 bola, 2 quadrado, 3 triangulo...
const MAPA_PADRAO = { B: 0, A: 1, Y: 2, X: 3, L: 4, R: 5, L2: 6, R2: 7, SELECT: 8, START: 9, CIMA: 12, BAIXO: 13, ESQ: 14, DIR: 15 };
const NOME_PS = ["Cruz", "Bola", "Quadrado", "Triângulo", "L1", "R1", "L2", "R2", "Create", "Options", "L3", "R3", "Cima", "Baixo", "Esquerda", "Direita", "PS", "Touchpad"];
const mapaAtual = c => ({ ...MAPA_PADRAO, ...(prefs.mapas[c] || prefs.mapa) });

function controles() {
  const l = navigator.getGamepads ? [...navigator.getGamepads()] : [];
  return l.filter(g => g && g.connected && g.buttons.length >= 8);
}
function nomeControle(g) {
  const id = g.id.toLowerCase();
  if (id.includes("dualsense") || id.includes("0ce6") || id.includes("0df2")) return "Controle de PS5";
  if (id.includes("dualshock") || id.includes("05c4") || id.includes("09cc")) return "Controle de PS4";
  if (id.includes("xbox") || id.includes("045e")) return "Controle de Xbox";
  return id.includes("054c") || id === "wireless controller" ? "Controle PlayStation" : "Controle";
}
// Conjunto de botoes apertados neste controle, para o videogame c
function lerControle(g, c) {
  const s = new Set(), m = mapaAtual(c);
  for (const k in m) if (g.buttons[m[k]]?.pressed) s.add(k);
  const [x = 0, y = 0, x2 = 0, y2 = 0] = g.axes;
  if (c && CONSOLES[c].analogico) {
    const zona = v => Math.abs(v) < .12 ? 0 : Math.max(-1, Math.min(1, v * 1.05));
    s.analogico = [zona(x), zona(y)];
    if (x2 < -.5) s.add("CE"); if (x2 > .5) s.add("CD"); if (y2 < -.5) s.add("CC"); if (y2 > .5) s.add("CB");
  } else {
    if (x < -.5) s.add("ESQ"); if (x > .5) s.add("DIR"); if (y < -.5) s.add("CIMA"); if (y > .5) s.add("BAIXO");
  }
  return s;
}

// ---------- andar pelos menus com o controle ----------
function moverFoco(raiz, dir) {
  const itens = [...raiz.querySelectorAll("button,input")].filter(e => !e.disabled && e.offsetParent);
  if (!itens.length) return;
  const at = document.activeElement;
  if (!itens.includes(at)) return focar(itens.find(e => e.dataset.primeiro !== undefined) || itens[0]);
  if (at.type === "range" && (dir === "ESQ" || dir === "DIR")) {
    dir === "ESQ" ? at.stepDown() : at.stepUp();
    return at.dispatchEvent(new Event("input", { bubbles: true }));
  }
  const c = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const [ax, ay] = c(at); let melhor, nota = Infinity;
  for (const e of itens) {
    if (e === at) continue;
    const [x, y] = c(e), dx = x - ax, dy = y - ay;
    const frente = { CIMA: -dy, BAIXO: dy, ESQ: -dx, DIR: dx }[dir];
    const lado = Math.abs(dir === "CIMA" || dir === "BAIXO" ? dx : dy);
    if (frente > 4 && frente + lado * 2 < nota) { nota = frente + lado * 2; melhor = e; }
  }
  if (melhor) focar(melhor);
}
function focar(e) {
  document.querySelectorAll(".foco").forEach(x => x.classList.remove("foco"));
  e.classList.add("foco"); e.focus({ preventScroll: true });
  e.scrollIntoView({ block: "nearest" });
}
addEventListener("pointerdown", () => document.querySelectorAll(".foco").forEach(x => x.classList.remove("foco")), true);
