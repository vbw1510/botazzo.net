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
const PADRAO = { tamanho: 100, opacidade: 75, vibrar: true, mapa: {} };
let prefs = { ...PADRAO };
try { prefs = { ...PADRAO, ...JSON.parse(localStorage.getItem("locadora:prefs") || "{}") }; } catch {}
function guardarPrefs() { try { localStorage.setItem("locadora:prefs", JSON.stringify(prefs)); } catch {} }

// ---------- controle fisico ----------
// Numero de cada botao do Super Nintendo dentro do emulador
const SNES = { B: 0, Y: 1, SELECT: 2, START: 3, CIMA: 4, BAIXO: 5, ESQ: 6, DIR: 7, A: 8, X: 9, L: 10, R: 11 };
// Botao do controle (padrao do navegador): 0 cruz, 1 bola, 2 quadrado, 3 triangulo...
const MAPA_PADRAO = { B: 0, A: 1, Y: 2, X: 3, L: 4, R: 5, SELECT: 8, START: 9, CIMA: 12, BAIXO: 13, ESQ: 14, DIR: 15 };
const NOME_PS = ["Cruz", "Bola", "Quadrado", "Triângulo", "L1", "R1", "L2", "R2", "Create", "Options", "L3", "R3", "Cima", "Baixo", "Esquerda", "Direita", "PS", "Touchpad"];
const mapaAtual = () => ({ ...MAPA_PADRAO, ...prefs.mapa });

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
// Conjunto de botoes do SNES apertados neste controle
function lerControle(g) {
  const s = new Set(), m = mapaAtual();
  for (const k in m) if (g.buttons[m[k]]?.pressed) s.add(k);
  const [x = 0, y = 0] = g.axes;
  if (x < -0.5) s.add("ESQ"); if (x > 0.5) s.add("DIR");
  if (y < -0.5) s.add("CIMA"); if (y > 0.5) s.add("BAIXO");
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
