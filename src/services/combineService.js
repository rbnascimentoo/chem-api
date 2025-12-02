const fs = require('fs');
const path = require('path');

function loadJson(filename) {
  const candidates = [
    path.join(__dirname, '..', 'data', filename), 
    path.join(__dirname, 'data', filename),       
    path.resolve(process.cwd(), 'data', filename),
    path.resolve(process.cwd(), 'src', 'data', filename)
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      try {
        return JSON.parse(fs.readFileSync(p, 'utf8'));
      } catch (err) {
        throw new Error(`Arquivo encontrado em "${p}", mas deu erro lendo/parsing: ${err.message}`);
      }
    }
  }
  throw new Error(`${filename} não encontrado.`);
}

const ELEMENTS = loadJson('elements.json');
const KNOWN_MOLECULES_LIST = loadJson('know_molecules.json');


// --------------- valência e dicionário conhecido ---------------
const VALENCE_OVERRIDES = {
  H: 1, He: 0,
  Li: 1, Be: 2, B: 3, C: 4, N: 3, O: 2, F: 1,
  Na: 1, Mg: 2, Al: 3, Si: 4, P: 3, S: 2, Cl: 1,
  K: 1, Ca: 2, Fe: 2, Cu: 2, Zn: 2, Br: 1, I: 1
};

// Transforma a lista de moléculas num dicionário para busca rápida
const KNOWN = KNOWN_MOLECULES_LIST.reduce((acc, mol) => {
  acc[mol.formula] = { name: mol.name_pt, category: mol.category };
  return acc;
}, {});

// --------------- helpers ---------------
function getValence(symbol) {
  if (!symbol) return 1;
  if (VALENCE_OVERRIDES[symbol]) return VALENCE_OVERRIDES[symbol];
  const el = ELEMENTS.find(e => e.symbol === symbol);
  if (el) {
    const g = el.group;
    // heurística por grupo
    if (g === 1) return 1;
    if (g === 2) return 2;
    if (g === 13) return 3;
    if (g === 14) return 4;
    if (g === 15) return 3;
    if (g === 16) return 2;
    if (g === 17) return 1;
    if (g === 18) return 0;
  }
  return 1; // fallback 
}

function expandAtoms(atomsList) {
  const atoms = [];
  atomsList.forEach(item => {
    const symbol = item.symbol;
    const count = Math.max(1, parseInt(item.count || 1, 10));
    const val = getValence(symbol);
    for (let i = 0; i < count; i++) {
      atoms.push({
        symbol,
        slots: val,
        originalValence: val
      });
    }
  });
  return atoms;
}

function countSymbols(atoms) {
  const counts = {};
  atoms.forEach(a => counts[a.symbol] = (counts[a.symbol] || 0) + 1);
  return counts;
}

function buildFormulaFromCounts(counts) {
  const keys = Object.keys(counts);
  const parts = [];
  if (counts['C']) {
    parts.push('C' + (counts['C'] === 1 ? '' : counts['C']));
    if (counts['H']) parts.push('H' + (counts['H'] === 1 ? '' : counts['H']));
    const others = keys.filter(k => k !== 'C' && k !== 'H').sort();
    others.forEach(k => parts.push(k + (counts[k] === 1 ? '' : counts[k])));
  } else {
    keys.sort().forEach(k => parts.push(k + (counts[k] === 1 ? '' : counts[k])));
  }
  return parts.join('');
}

// --------------- algoritmo heurístico de ligação ---------------
function tryCombine(atoms, options = { mode: 'strict' }) {
  // clonamos
  const slots = atoms.map(a => ({ ...a }));

  const bonds = []; // array de pares [i, j]

  const maxIterations = Math.max(50, atoms.length * 10);
  let iter = 0;
  while (true) {
    iter++;
    if (iter > maxIterations) break;

    const available = slots
      .map((s, i) => ({ i, slots: s.slots, symbol: s.symbol }))
      .filter(s => s.slots > 0);

    if (available.length < 2) break;

    // prioriza átomos com mais slots (permite ligações múltiplas)
    available.sort((a, b) => b.slots - a.slots);

    const a = available[0];
    const b = available[1];

    // cria uma ligação simples entre eles
    slots[a.i].slots -= 1;
    slots[b.i].slots -= 1;
    bonds.push([a.i, b.i]);
  }

  const unfinished = slots
    .map((s, i) => ({ index: i, symbol: s.symbol, slotsLeft: s.slots }))
    .filter(x => x.slotsLeft > 0);

  const valid = unfinished.length === 0;

  return { valid, bonds, unfinished, finalSlots: slots };
}

/**
 * combine(atomsList, options)
 * atomsList: [{ symbol: "H", count: 2 }, { symbol: "O", count:1 }]
 * options.mode: 'strict'|'lenient'
 */
function combine(atomsList, options = { mode: 'strict' }) {
  if (!Array.isArray(atomsList)) throw new Error('atoms deve ser um array');

  const atoms = expandAtoms(atomsList);

  if (atoms.length === 0) {
    return { valid: false, reason: 'Nenhum átomo fornecido', atoms: [] };
  }

  if (atoms.length === 1) {
    const counts = countSymbols(atoms);
    const formula = buildFormulaFromCounts(counts);
    const known = KNOWN[formula] || null;
    return { valid: true, formula, counts, name: known ? known.name : null, monoatomic: true };
  }

  const attempt = tryCombine(atoms, options);

  let valid = attempt.valid;
  if (!valid && options.mode === 'lenient') {
    const totalSlotsLeft = attempt.unfinished.reduce((s, x) => s + x.slotsLeft, 0);
    if (totalSlotsLeft <= 2) valid = true; // pequena tolerância para radicais
  }

  const counts = countSymbols(atoms);
  const formula = buildFormulaFromCounts(counts);
  const known = KNOWN[formula] || null;

  const message = valid
    ? 'Combinação possível (segundo heurística).'
    : (attempt.unfinished.length ? `Falhou — átomos sem slots: ${attempt.unfinished.map(u => `${u.symbol}(${u.slotsLeft})`).join(', ')}` : 'Falhou — não foi possível formar ligações suficientes.');

  return {
    valid,
    formula,
    name: known ? known.name : null,
    counts,
    bonds: attempt.bonds,
    unfinished: attempt.unfinished,
    message,
    mode: options.mode
  };
}

module.exports = { combine };
