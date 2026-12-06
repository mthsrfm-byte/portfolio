/* Motor do Sudoku: gerador, verificador de solução única e solucionador lógico
   (usado para medir a dificuldade e para explicar as dicas).
   Funciona na página e no worker (self.Engine). */
(function (root) {
  'use strict';

  // ---------- geometria ----------
  const ROW = new Int8Array(81), COL = new Int8Array(81), BOX = new Int8Array(81);
  for (let i = 0; i < 81; i++) {
    ROW[i] = (i / 9) | 0;
    COL[i] = i % 9;
    BOX[i] = ((ROW[i] / 3) | 0) * 3 + ((COL[i] / 3) | 0);
  }
  const UNITS = []; // 0-8 linhas, 9-17 colunas, 18-26 blocos
  for (let r = 0; r < 9; r++) UNITS.push([...Array(9)].map((_, c) => r * 9 + c));
  for (let c = 0; c < 9; c++) UNITS.push([...Array(9)].map((_, r) => r * 9 + c));
  for (let b = 0; b < 9; b++) {
    const r0 = ((b / 3) | 0) * 3, c0 = (b % 3) * 3, u = [];
    for (let k = 0; k < 9; k++) u.push((r0 + ((k / 3) | 0)) * 9 + c0 + (k % 3));
    UNITS.push(u);
  }
  const PEERS = [];
  for (let i = 0; i < 81; i++) {
    const s = new Set([...UNITS[ROW[i]], ...UNITS[9 + COL[i]], ...UNITS[18 + BOX[i]]]);
    s.delete(i);
    PEERS.push([...s]);
  }
  const ALL = 0x3fe; // bits 1..9

  const popcount = (m) => { let n = 0; while (m) { m &= m - 1; n++; } return n; };
  const bitsOf = (m) => { const out = []; for (let v = 1; v <= 9; v++) if (m & (1 << v)) out.push(v); return out; };
  const sees = (a, b) => a !== b && (ROW[a] === ROW[b] || COL[a] === COL[b] || BOX[a] === BOX[b]);

  // ---------- aleatoriedade com semente ----------
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rand) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = (rand() * (i + 1)) | 0;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // ---------- backtracking com máscaras ----------
  function search(grid, limit, rand) {
    const g = grid.slice();
    const r = new Int32Array(9), c = new Int32Array(9), b = new Int32Array(9);
    for (let i = 0; i < 81; i++) {
      const v = g[i];
      if (!v) continue;
      const bit = 1 << v;
      if ((r[ROW[i]] | c[COL[i]] | b[BOX[i]]) & bit) return { count: 0, solution: null };
      r[ROW[i]] |= bit; c[COL[i]] |= bit; b[BOX[i]] |= bit;
    }
    let count = 0, solution = null;
    function rec() {
      let best = -1, bestMask = 0, bestN = 10;
      for (let i = 0; i < 81; i++) {
        if (g[i]) continue;
        const m = ~(r[ROW[i]] | c[COL[i]] | b[BOX[i]]) & ALL;
        const n = popcount(m);
        if (n < bestN) { best = i; bestMask = m; bestN = n; if (n <= 1) break; }
      }
      if (best < 0) {
        count++;
        if (!solution) solution = g.slice();
        return count >= limit;
      }
      if (bestN === 0) return false;
      let vals = bitsOf(bestMask);
      if (rand) shuffle(vals, rand);
      const ri = ROW[best], ci = COL[best], bi = BOX[best];
      for (const v of vals) {
        const bit = 1 << v;
        g[best] = v; r[ri] |= bit; c[ci] |= bit; b[bi] |= bit;
        if (rec()) return true;
        r[ri] &= ~bit; c[ci] &= ~bit; b[bi] &= ~bit;
      }
      g[best] = 0;
      return false;
    }
    rec();
    return { count, solution };
  }
  const countSolutions = (grid, limit = 2) => search(grid, limit).count;
  const solve = (grid) => search(grid, 1).solution;
  const solvedGrid = (rand) => search(new Array(81).fill(0), 1, rand).solution;

  // ---------- solucionador lógico ----------
  const TECH = {
    nakedSingle: { tier: 1, name: 'Único candidato' },
    hiddenSingle: { tier: 1, name: 'Único lugar' },
    pointing: { tier: 2, name: 'Linha travada no bloco' },
    claiming: { tier: 2, name: 'Bloco travado na linha' },
    nakedPair: { tier: 2, name: 'Par nu' },
    hiddenPair: { tier: 2, name: 'Par escondido' },
    nakedTriple: { tier: 3, name: 'Trio nu' },
    hiddenTriple: { tier: 3, name: 'Trio escondido' },
    xWing: { tier: 3, name: 'X-Wing' },
    swordfish: { tier: 4, name: 'Swordfish' },
    xyWing: { tier: 4, name: 'XY-Wing' },
  };

  function unitName(u) {
    if (u < 9) return { kind: 'linha', label: `linha ${u + 1}` };
    if (u < 18) return { kind: 'coluna', label: `coluna ${u - 8}` };
    return { kind: 'bloco', label: `bloco ${u - 17}` };
  }

  function combos(arr, k, start = 0, acc = [], out = []) {
    if (acc.length === k) { out.push(acc.slice()); return out; }
    for (let i = start; i < arr.length; i++) { acc.push(arr[i]); combos(arr, k, i + 1, acc, out); acc.pop(); }
    return out;
  }

  class Logic {
    constructor(grid) {
      this.v = grid.slice();
      this.c = new Int32Array(81);
      for (let i = 0; i < 81; i++) if (!this.v[i]) this.c[i] = ALL;
      for (let i = 0; i < 81; i++) if (this.v[i]) for (const p of PEERS[i]) this.c[p] &= ~(1 << this.v[i]);
    }
    place(i, v) {
      this.v[i] = v; this.c[i] = 0;
      for (const p of PEERS[i]) this.c[p] &= ~(1 << v);
    }
    solved() { for (let i = 0; i < 81; i++) if (!this.v[i]) return false; return true; }
    broken() { for (let i = 0; i < 81; i++) if (!this.v[i] && !this.c[i]) return true; return false; }
    eliminate(list) { // list: [[cell, mask]]
      let any = false;
      for (const [i, m] of list) if (this.c[i] & m) { this.c[i] &= ~m; any = true; }
      return any;
    }

    // Cada técnica devolve um passo (já aplicado) ou null.
    nakedSingle() {
      for (let i = 0; i < 81; i++) {
        if (!this.v[i] && popcount(this.c[i]) === 1) {
          const val = bitsOf(this.c[i])[0];
          this.place(i, val);
          return { tech: 'nakedSingle', cell: i, value: val, cells: [i] };
        }
      }
      return null;
    }
    hiddenSingle() {
      const order = [...Array(9)].map((_, k) => 18 + k).concat([...Array(18)].map((_, k) => k));
      for (const u of order) {
        for (let val = 1; val <= 9; val++) {
          let pos = -1, n = 0;
          for (const i of UNITS[u]) if (this.c[i] & (1 << val)) { pos = i; n++; if (n > 1) break; }
          if (n === 1) {
            this.place(pos, val);
            return { tech: 'hiddenSingle', cell: pos, value: val, unit: u, cells: UNITS[u] };
          }
        }
      }
      return null;
    }
    lockedCandidates() {
      for (let b = 0; b < 9; b++) {
        const box = UNITS[18 + b];
        for (let val = 1; val <= 9; val++) {
          const bit = 1 << val;
          const pos = box.filter((i) => this.c[i] & bit);
          if (pos.length < 2) continue;
          for (const [line, base] of [[ROW, 0], [COL, 9]]) {
            if (pos.every((i) => line[i] === line[pos[0]])) {
              const u = base + line[pos[0]];
              const el = UNITS[u].filter((i) => BOX[i] !== b && (this.c[i] & bit)).map((i) => [i, bit]);
              if (el.length && this.eliminate(el)) return { tech: 'pointing', value: val, unit: u, box: 18 + b, cells: pos, elim: el.map((e) => e[0]) };
            }
          }
        }
      }
      for (let u = 0; u < 18; u++) {
        for (let val = 1; val <= 9; val++) {
          const bit = 1 << val;
          const pos = UNITS[u].filter((i) => this.c[i] & bit);
          if (pos.length < 2) continue;
          if (pos.every((i) => BOX[i] === BOX[pos[0]])) {
            const el = UNITS[18 + BOX[pos[0]]].filter((i) => !pos.includes(i) && (this.c[i] & bit)).map((i) => [i, bit]);
            if (el.length && this.eliminate(el)) return { tech: 'claiming', value: val, unit: u, box: 18 + BOX[pos[0]], cells: pos, elim: el.map((e) => e[0]) };
          }
        }
      }
      return null;
    }
    nakedSubset(k) {
      for (let u = 0; u < 27; u++) {
        const open = UNITS[u].filter((i) => !this.v[i] && popcount(this.c[i]) <= k);
        if (open.length < k) continue;
        for (const set of combos(open, k)) {
          let m = 0;
          for (const i of set) m |= this.c[i];
          if (popcount(m) !== k) continue;
          const el = UNITS[u].filter((i) => !this.v[i] && !set.includes(i) && (this.c[i] & m)).map((i) => [i, m]);
          if (el.length && this.eliminate(el)) return { tech: k === 2 ? 'nakedPair' : 'nakedTriple', unit: u, values: bitsOf(m), cells: set, elim: el.map((e) => e[0]) };
        }
      }
      return null;
    }
    hiddenSubset(k) {
      for (let u = 0; u < 27; u++) {
        const where = {};
        const digits = [];
        for (let val = 1; val <= 9; val++) {
          const pos = UNITS[u].filter((i) => this.c[i] & (1 << val));
          if (pos.length >= 2 && pos.length <= k) { where[val] = pos; digits.push(val); }
        }
        if (digits.length < k) continue;
        for (const ds of combos(digits, k)) {
          const cells = new Set();
          for (const d of ds) for (const i of where[d]) cells.add(i);
          if (cells.size !== k) continue;
          let keep = 0;
          for (const d of ds) keep |= 1 << d;
          const el = [...cells].filter((i) => this.c[i] & ~keep).map((i) => [i, ~keep & ALL]);
          if (el.length && this.eliminate(el)) return { tech: k === 2 ? 'hiddenPair' : 'hiddenTriple', unit: u, values: ds, cells: [...cells], elim: el.map((e) => e[0]) };
        }
      }
      return null;
    }
    fish(k) {
      for (let val = 1; val <= 9; val++) {
        const bit = 1 << val;
        for (const [base, cross] of [[0, 9], [9, 0]]) {
          const lines = [];
          for (let l = 0; l < 9; l++) {
            const pos = UNITS[base + l].filter((i) => this.c[i] & bit);
            if (pos.length >= 2 && pos.length <= k) lines.push({ l, pos });
          }
          if (lines.length < k) continue;
          for (const set of combos(lines, k)) {
            const crossIdx = new Set();
            for (const s of set) for (const i of s.pos) crossIdx.add(base === 0 ? COL[i] : ROW[i]);
            if (crossIdx.size !== k) continue;
            const inSet = new Set(set.flatMap((s) => s.pos));
            const el = [];
            for (const x of crossIdx) for (const i of UNITS[cross + x]) if (!inSet.has(i) && (this.c[i] & bit)) el.push([i, bit]);
            if (el.length && this.eliminate(el)) return { tech: k === 2 ? 'xWing' : 'swordfish', value: val, cells: [...inSet], elim: el.map((e) => e[0]) };
          }
        }
      }
      return null;
    }
    xyWing() {
      const bi = [];
      for (let i = 0; i < 81; i++) if (!this.v[i] && popcount(this.c[i]) === 2) bi.push(i);
      for (const p of bi) {
        const [a, b] = bitsOf(this.c[p]);
        const wings = bi.filter((w) => sees(p, w) && popcount(this.c[w] & this.c[p]) === 1);
        for (const w1 of wings) {
          if (!(this.c[w1] & (1 << a)) ) continue;
          const z = bitsOf(this.c[w1] & ~(1 << a))[0];
          if (z === b) continue;
          for (const w2 of wings) {
            if (w2 === w1) continue;
            if (this.c[w2] !== ((1 << b) | (1 << z))) continue;
            const zb = 1 << z;
            const el = [];
            for (let i = 0; i < 81; i++) if (i !== p && i !== w1 && i !== w2 && (this.c[i] & zb) && sees(i, w1) && sees(i, w2)) el.push([i, zb]);
            if (el.length && this.eliminate(el)) return { tech: 'xyWing', value: z, cells: [p, w1, w2], elim: el.map((e) => e[0]) };
          }
        }
      }
      return null;
    }
    step() {
      return this.nakedSingle() || this.hiddenSingle() || this.lockedCandidates() ||
        this.nakedSubset(2) || this.hiddenSubset(2) || this.nakedSubset(3) || this.hiddenSubset(3) ||
        this.fish(2) || this.fish(3) || this.xyWing();
    }
  }

  // Nota de 1 a 5 pela técnica mais difícil exigida (5 = precisa de algo além das técnicas acima).
  function grade(grid) {
    const L = new Logic(grid);
    let tier = 1, steps = 0;
    while (!L.solved()) {
      const s = L.step();
      if (!s || L.broken()) return { tier: 5, steps };
      tier = Math.max(tier, TECH[s.tech].tier);
      steps++;
    }
    return { tier, steps };
  }

  // ---------- níveis ----------
  const LEVELS = {
    1: { name: 'Levinho', clues: [40, 44], maxTier: 1, need: 1, sym: true },
    2: { name: 'Tranquilo', clues: [31, 34], maxTier: 1, need: 1, sym: true },
    3: { name: 'Médio', clues: [25, 27], maxTier: 2, need: 2, sym: true },
    4: { name: 'Difícil', clues: [22, 24], maxTier: 3, need: 3, sym: true },
    5: { name: 'Insano', clues: [17, 17], maxTier: 4, need: 4, sym: false },
  };

  function generate(level, seed) {
    const cfg = LEVELS[level];
    const rand = rng(seed == null ? (Math.random() * 2 ** 32) >>> 0 : seed);
    let best = null;
    for (let attempt = 0; attempt < 400; attempt++) {
      const solution = solvedGrid(rand);
      const puzzle = solution.slice();
      const target = cfg.clues[0] + ((rand() * (cfg.clues[1] - cfg.clues[0] + 1)) | 0);
      const sym = cfg.sym && attempt < 60;
      const cells = shuffle([...Array(sym ? 41 : 81).keys()], rand);
      let clues = 81;
      for (const i of cells) {
        if (clues <= target) break;
        const pair = sym && i !== 80 - i ? [i, 80 - i] : [i];
        const old = pair.map((p) => puzzle[p]);
        for (const p of pair) puzzle[p] = 0;
        let ok = countSolutions(puzzle, 2) === 1;
        if (ok && cfg.maxTier < 5) ok = grade(puzzle).tier <= cfg.maxTier;
        if (ok) clues -= pair.length;
        else pair.forEach((p, k) => (puzzle[p] = old[k]));
      }
      const g = grade(puzzle);
      const result = { puzzle, solution, level, tier: g.tier, clues, attempt };
      if (g.tier >= cfg.need) return result;
      if (!best || g.tier > best.tier) best = result;
    }
    return best;
  }

  // Próximo passo lógico a partir do tabuleiro atual: elimina o que for preciso até achar uma casa para preencher.
  function nextHint(grid) {
    const L = new Logic(grid);
    const used = [];
    for (let guard = 0; guard < 200; guard++) {
      if (L.solved() || L.broken()) return null;
      const s = L.step();
      if (!s) return { stuck: true, used };
      if (s.cell != null) return { ...s, used };
      used.push(s);
    }
    return null;
  }

  root.Engine = { ROW, COL, BOX, UNITS, PEERS, TECH, LEVELS, unitName, rng, countSolutions, solve, grade, generate, nextHint, bitsOf };
})(typeof self !== 'undefined' ? self : globalThis);
