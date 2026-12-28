// Cada videogame: qual emulador usa, quais arquivos abre e quais botoes tem.
// Os nomes B, A, Y, X, L, R... sao os do emulador; "botoes" diz o que aparece escrito.
const CONSOLES = {
  snes: { nome: "Super Nintendo", curto: "SNES", ejs: "snes", nucleo: "snes9x-legacy", ext: ["sfc", "smc"], modelo: "snes", grupo: "losango", cor: "#c3bfca",
    botoes: { B: "B", A: "A", Y: "Y", X: "X", L: "L", R: "R", SELECT: "Select", START: "Start" } },
  psx: { nome: "PlayStation 1", curto: "PS1", ejs: "psx", nucleo: "pcsx_rearmed", ext: ["chd", "pbp", "cue", "iso", "exe"], modelo: "ps", grupo: "losango", cor: "#8e9299",
    botoes: { B: "✕", A: "○", Y: "□", X: "△", L: "L1", R: "R1", L2: "L2", R2: "R2", SELECT: "Select", START: "Start" } },
  n64: { nome: "Nintendo 64", curto: "N64", ejs: "n64", nucleo: "mupen64plus_next", ext: ["n64", "z64", "v64"], modelo: "n64", grupo: "n64", cor: "#7f8086", analogico: true,
    botoes: { B: "A", Y: "B", L2: "Z", L: "L", R: "R", CC: "▲", CB: "▼", CE: "◀", CD: "▶", START: "Start" } },
  md: { nome: "Mega Drive", curto: "Mega Drive", ejs: "segaMD", nucleo: "genesis_plus_gx-legacy", ext: ["md", "gen", "smd"], modelo: "md", grupo: "seis", cor: "#34353c",
    botoes: { Y: "A", B: "B", A: "C", L: "X", X: "Y", R: "Z", SELECT: "Mode", START: "Start" } },
  sms: { nome: "Master System", curto: "Master", ejs: "genesis_plus_gx", nucleo: "genesis_plus_gx-legacy", ext: ["sms"], modelo: "md", grupo: "dois", cor: "#34353c",
    botoes: { B: "1", A: "2", START: "Pausa" } },
  gg: { nome: "Game Gear", curto: "Game Gear", ejs: "genesis_plus_gx", nucleo: "genesis_plus_gx-legacy", ext: ["gg"], modelo: "md", grupo: "dois", cor: "#34353c",
    botoes: { B: "1", A: "2", START: "Start" } },
  nes: { nome: "Nintendinho", curto: "NES", ejs: "nes", nucleo: "fceumm-legacy", ext: ["nes"], modelo: "nes", grupo: "dois", cor: "#a7a29c",
    botoes: { B: "B", A: "A", SELECT: "Select", START: "Start" } },
  gb: { nome: "Game Boy", curto: "Game Boy", ejs: "gb", nucleo: "gambatte-legacy", ext: ["gb", "gbc"], modelo: "gb", grupo: "dois", cor: "#b7b8a6",
    botoes: { B: "B", A: "A", SELECT: "Select", START: "Start" } },
  gba: { nome: "Game Boy Advance", curto: "GBA", ejs: "gba", nucleo: "mgba-legacy", ext: ["gba"], modelo: "gb", grupo: "dois", cor: "#8f88bd",
    botoes: { B: "B", A: "A", L: "L", R: "R", SELECT: "Select", START: "Start" } },
  a26: { nome: "Atari 2600", curto: "Atari", ejs: "atari2600", nucleo: "stella2014-legacy", ext: ["a26"], modelo: "atari", grupo: "um", cor: "#7a4b2a",
    botoes: { B: "", SELECT: "Select", START: "Reset" } },
  a78: { nome: "Atari 7800", curto: "Atari 7800", ejs: "atari7800", nucleo: "prosystem-legacy", ext: ["a78"], modelo: "atari", grupo: "dois", cor: "#7a4b2a",
    botoes: { B: "1", A: "2", SELECT: "Select", START: "Pausa", X: "Reset" } },
};

// Aparencia dos botoes da tela. Qualquer modelo serve em qualquer videogame.
const FORMAS = { B: "✕", A: "○", Y: "□", X: "△" }, LETRAS = { B: "B", A: "A", Y: "Y", X: "X" };
const MODELOS = {
  snes: { nome: "Super Nintendo", dir: "cruz", cores: { A: "#a3283f", B: "#96700f", X: "#2a5ca5", Y: "#27794a" }, rotulos: LETRAS },
  ps: { nome: "PlayStation", dir: "setas", cores: {}, texto: { B: "#8db4ff", A: "#ff8a8a", Y: "#f3a3dc", X: "#7be0b4" }, rotulos: FORMAS },
  atari: { nome: "Atari", dir: "manche", cores: { "*": "#c3301f" } },
  nes: { nome: "Nintendinho", dir: "cruz", cores: { "*": "#b3202c" } },
  md: { nome: "Mega Drive", dir: "disco", cores: { "*": "#24242c" } },
  n64: { nome: "Nintendo 64", dir: "cruz", cores: { B: "#2460b8", Y: "#1f7d3d", CC: "#a87d00", CB: "#a87d00", CE: "#a87d00", CD: "#a87d00", A: "#a87d00", X: "#a87d00" } },
  gb: { nome: "Game Boy", dir: "cruz", cores: { "*": "#8a1f58" } },
  arcade: { nome: "Fliperama", dir: "manche", cores: { B: "#1f6fd0", A: "#c92a2a", Y: "#a87d00", X: "#23803f", L: "#7a35b0", R: "#b85a12" } },
  limpo: { nome: "Transparente", dir: "setas", cores: {}, limpo: true },
};
const NOME_DIR = { CIMA: "Cima", BAIXO: "Baixo", ESQ: "Esquerda", DIR: "Direita" };
const DIRS = Object.keys(NOME_DIR);
const FACE = ["B", "A", "Y", "X"], ehC = k => ["CC", "CB", "CE", "CD"].includes(k);
const modeloDe = c => MODELOS[prefs.modelos[c]] ? prefs.modelos[c] : CONSOLES[c].modelo;
function rotuloDe(c, k, m = modeloDe(c)) {
  const padrao = CONSOLES[c].botoes[k];
  // So troca as letras quando o videogame tem os mesmos quatro botoes
  return CONSOLES[c].grupo === "losango" && MODELOS[m].rotulos?.[k] ? MODELOS[m].rotulos[k] : padrao;
}
function nomeDoBotao(c, k) {
  if (k === "CRUZ") return "Direcional";
  if (k === "MANCHE") return "Analógico";
  if (k === "PAUSA") return "Botão de pausa";
  if (ehC(k)) return "C " + { CC: "cima", CB: "baixo", CE: "esquerda", CD: "direita" }[k];
  const r = rotuloDe(c, k); return r ? "Botão " + r : "Botão de tiro";
}

// ---------- descobrir de qual videogame e o arquivo ----------
const extDe = n => n.split(".").pop().toLowerCase();
const consoleDaExt = e => Object.keys(CONSOLES).find(c => CONSOLES[c].ext.includes(e));
async function nomesNoZip(f) {
  const fim = new DataView(await f.slice(Math.max(0, f.size - 66000)).arrayBuffer());
  for (let i = fim.byteLength - 22; i >= 0; i--) if (fim.getUint32(i, true) === 0x06054b50) {
    const tam = fim.getUint32(i + 12, true), ini = fim.getUint32(i + 16, true);
    const d = new DataView(await f.slice(ini, ini + tam).arrayBuffer()), nomes = [];
    for (let p = 0; p + 46 <= d.byteLength && d.getUint32(p, true) === 0x02014b50;) {
      const n = d.getUint16(p + 28, true);
      nomes.push({ nome: new TextDecoder().decode(new Uint8Array(d.buffer, p + 46, n)), tam: d.getUint32(p + 24, true) });
      p += 46 + n + d.getUint16(p + 30, true) + d.getUint16(p + 32, true);
    }
    return nomes;
  }
  return [];
}
// Devolve o codigo do videogame, "ps2", ou null quando so o dono sabe
async function descobrir(f) {
  const e = extDe(f.name);
  if (e === "iso" && f.size > 800e6) return "ps2";
  if (consoleDaExt(e)) return consoleDaExt(e);
  if (e === "bin" && f.size > 8e6) return "psx";
  if (e === "bin") {
    const t = new TextDecoder("latin1").decode(await f.slice(0x100, 0x110).arrayBuffer());
    return t.startsWith("SEGA") || t.startsWith(" SEGA") ? "md" : null;
  }
  if (e === "zip") for (const n of await nomesNoZip(f)) {
    const x = extDe(n.nome);
    if (x === "iso" && n.tam > 800e6) return "ps2";
    if (consoleDaExt(x)) return consoleDaExt(x);
    if (x === "bin" && n.tam > 8e6) return "psx";
  }
  return null;
}
