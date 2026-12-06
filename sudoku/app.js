/* Sudoku · interface */
(function () {
  'use strict';
  const E = window.Engine;
  const $ = (s) => document.querySelector(s);
  const LS = {
    get(k, d) { try { const v = localStorage.getItem('sdk.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('sdk.' + k, JSON.stringify(v)); } catch { /* cheio ou bloqueado */ } },
  };

  const LEVEL_INFO = {
    1: { name: 'Levinho', desc: 'Para aquecer. Muitos números já vêm no lugar.' },
    2: { name: 'Tranquilo', desc: 'Sai só olhando linha, coluna e bloco.' },
    3: { name: 'Médio', desc: 'Pede notas e alguns pares.' },
    4: { name: 'Difícil', desc: 'Pede trios e X-Wing.' },
    5: { name: 'Insano', desc: 'Swordfish e XY-Wing. Melhor com café.' },
  };
  const DAILY_LEVEL = [5, 2, 2, 3, 3, 4, 4]; // domingo..sábado
  const WEEK = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

  const DEFAULTS = {
    theme: 'auto', showErrors: true, limit: false, sameHl: true, peerHl: true,
    autoClean: true, hideDone: true, timer: true, haptics: true, tip: true,
  };
  const TOGGLES = [
    ['showErrors', 'Mostrar erros na hora', 'Número errado fica vermelho assim que entra.'],
    ['limit', 'Limite de 3 erros', 'No terceiro erro o jogo termina. Liga junto com o aviso de erros.'],
    ['peerHl', 'Destacar linha, coluna e bloco', 'Sombreia as casas ligadas à casa escolhida.'],
    ['sameHl', 'Destacar números iguais', 'Mostra onde o mesmo número já está, inclusive nas notas.'],
    ['autoClean', 'Limpar notas sozinho', 'Ao colocar um número, ele sai das notas da linha, coluna e bloco.'],
    ['hideDone', 'Esconder números completos', 'Some do teclado o número que já está nas nove casas.'],
    ['timer', 'Mostrar cronômetro', 'O tempo continua contando para as estatísticas.'],
    ['haptics', 'Vibração', 'Toque curto ao errar e ao fechar linha, coluna ou bloco.'],
  ];

  let settings = Object.assign({}, DEFAULTS, LS.get('settings', {}));
  let stats = LS.get('stats', {});
  let dailyDone = LS.get('daily', {});
  let pool = LS.get('pool', {});
  let game = LS.get('game', null);

  let sel = -1;
  let notesMode = false;
  let locked = 0;
  let viewDigit = 0;
  let paused = false;
  let hintMark = null; // { cell, unit: [] }
  let statsTab = 1;
  let starting = false;

  // ---------- montagem do tabuleiro ----------
  const boardEl = $('#board');
  const cells = [];
  const boxes = [];
  for (let b = 0; b < 9; b++) {
    const box = document.createElement('div');
    box.className = 'box';
    box.style.setProperty('--d', `${((b / 3) | 0) * 70 + (b % 3) * 70}ms`);
    boardEl.appendChild(box);
    boxes.push(box);
  }
  for (let b = 0; b < 9; b++) {
    for (const i of E.UNITS[18 + b]) {
      const c = document.createElement('div');
      c.className = 'cell';
      c.setAttribute('role', 'gridcell');
      c.dataset.i = i;
      const v = document.createElement('span');
      v.className = 'v';
      const n = document.createElement('div');
      n.className = 'notes';
      for (let d = 1; d <= 9; d++) n.appendChild(document.createElement('span')).textContent = d;
      c.append(v, n);
      boxes[b].appendChild(c);
      cells[i] = c;
    }
  }

  const padEl = $('#pad');
  const keys = [];
  for (let d = 1; d <= 9; d++) {
    const k = document.createElement('button');
    k.className = 'key';
    k.dataset.d = d;
    k.setAttribute('aria-label', `Número ${d}`);
    k.innerHTML = `${d}<small></small>`;
    padEl.appendChild(k);
    keys[d] = k;
  }

  // ---------- utilidades ----------
  const fmt = (s) => {
    s = Math.max(0, Math.round(s || 0));
    const h = (s / 3600) | 0, m = ((s % 3600) / 60) | 0, sec = s % 60;
    const mm = String(m).padStart(2, '0'), ss = String(sec).padStart(2, '0');
    return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  };
  const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const buzz = (ms) => { if (settings.haptics && navigator.vibrate) navigator.vibrate(ms); };
  let toastT;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => (t.hidden = true), 1900);
  }
  const save = () => LS.set('game', game);
  const levelStats = (lv) => (stats[lv] = stats[lv] || { played: 0, won: 0, best: 0, total: 0, perfect: 0 });

  // ---------- gerador em segundo plano ----------
  let worker = null;
  const pending = new Map();
  let reqId = 0;
  function gen(level, seed) {
    return new Promise((resolve) => {
      if (!worker) {
        try {
          worker = new Worker('worker.js?v=1.0.0');
          worker.onmessage = (e) => { const p = pending.get(e.data.id); pending.delete(e.data.id); p && p(e.data); };
        } catch { worker = false; }
      }
      if (worker) {
        const id = ++reqId;
        pending.set(id, resolve);
        worker.postMessage({ id, level, seed });
      } else {
        setTimeout(() => resolve(E.generate(level, seed)), 20);
      }
    });
  }
  let filling = false;
  async function fillPool() {
    if (filling) return;
    filling = true;
    for (let lv = 1; lv <= 5; lv++) {
      if (!pool[lv]) {
        const r = await gen(lv);
        pool[lv] = { puzzle: r.puzzle, solution: r.solution };
        LS.set('pool', pool);
      }
    }
    filling = false;
  }

  // ---------- jogo ----------
  function makeGame(level, data, daily) {
    return {
      level, daily: daily || null,
      puzzle: data.puzzle.slice(), solution: data.solution.slice(),
      values: data.puzzle.slice(), notes: new Array(81).fill(0),
      time: 0, mistakes: 0, hints: 0, history: [], done: false, lost: false, noLimit: false,
    };
  }
  function startGame(g) {
    game = g;
    levelStats(g.level).played++;
    LS.set('stats', stats);
    sel = -1; locked = 0; viewDigit = 0; notesMode = false; paused = false; hintMark = null;
    boardEl.classList.remove('won');
    hideHint();
    save();
    render();
  }
  async function newGame(level) {
    closeDialogs();
    if (pool[level]) {
      const data = pool[level];
      delete pool[level];
      LS.set('pool', pool);
      startGame(makeGame(level, data));
      fillPool();
      return;
    }
    starting = true;
    showLoading(true);
    const r = await gen(level);
    showLoading(false);
    starting = false;
    startGame(makeGame(level, r));
    fillPool();
  }
  async function dailyGame() {
    const key = todayKey();
    closeDialogs();
    if (game && game.daily === key && !game.done) { render(); return; }
    const d = new Date();
    const level = DAILY_LEVEL[d.getDay()];
    const seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    starting = true;
    showLoading(true);
    const r = await gen(level, seed);
    showLoading(false);
    starting = false;
    startGame(makeGame(level, r, key));
  }
  function restartGame() {
    if (!game) return;
    closeDialogs();
    const g = makeGame(game.level, game, game.daily);
    g.values = game.puzzle.slice();
    game = g;
    sel = -1; locked = 0; hintMark = null; paused = false;
    boardEl.classList.remove('won');
    hideHint();
    save();
    render();
  }
  function showLoading(on) { $('#loading').hidden = !on; }

  const isGiven = (i) => game.puzzle[i] !== 0;
  const isWrong = (i) => game.values[i] !== 0 && game.values[i] !== game.solution[i];

  function snapshot(list) { return list.map((i) => [i, game.values[i], game.notes[i]]); }
  function pushHistory(entry) {
    game.history.push(entry);
    if (game.history.length > 400) game.history.shift();
  }

  function undo() {
    if (!game || game.done || paused) return;
    const h = game.history.pop();
    if (!h) { toast('Nada para desfazer'); return; }
    for (const [i, v, n] of h) { game.values[i] = v; game.notes[i] = n; }
    sel = h[0][0];
    hideHint();
    save();
    render();
  }

  function canEdit(i) { return game && !game.done && !paused && i >= 0 && !isGiven(i); }

  function place(i, d) {
    if (!canEdit(i)) return;
    if (game.values[i] === d) { erase(i); return; }
    const correct = d === game.solution[i];
    const clean = settings.autoClean && (correct || !settings.showErrors);
    const touched = [i].concat(clean ? E.PEERS[i].filter((p) => game.notes[p] & (1 << d)) : []);
    pushHistory(snapshot(touched));
    game.values[i] = d;
    game.notes[i] = 0;
    if (clean) for (const p of touched) if (p !== i) game.notes[p] &= ~(1 << d);
    hideHint();
    render();
    const v = cells[i].querySelector('.v');
    v.classList.remove('pop'); void v.offsetWidth; v.classList.add('pop');

    if (!correct) {
      game.mistakes++;
      if (settings.showErrors) {
        buzz([18, 40, 18]);
        cells[i].classList.remove('shake'); void cells[i].offsetWidth; cells[i].classList.add('shake');
        render();
        if (settings.limit && !game.noLimit && game.mistakes >= 3) { lose(); return; }
      }
    } else {
      celebrateUnits(i);
    }
    if (game.values.every((v2) => v2 !== 0)) {
      if (game.values.every((v2, k) => v2 === game.solution[k])) win();
      else if (!settings.showErrors) toast('Tabuleiro cheio, mas tem algo errado');
    }
    save();
  }

  function toggleNote(i, d) {
    if (!canEdit(i) || game.values[i]) return;
    pushHistory(snapshot([i]));
    game.notes[i] ^= 1 << d;
    hideHint();
    save();
    render();
  }

  function erase(i) {
    if (!canEdit(i)) return;
    if (!game.values[i] && !game.notes[i]) return;
    pushHistory(snapshot([i]));
    game.values[i] = 0;
    game.notes[i] = 0;
    hideHint();
    save();
    render();
  }

  function autoNotes() {
    if (!game || game.done || paused) return;
    const changed = [];
    const next = [];
    for (let i = 0; i < 81; i++) {
      if (game.values[i]) continue;
      let m = 0x3fe;
      for (const p of E.PEERS[i]) if (game.values[p]) m &= ~(1 << game.values[p]);
      if (m !== game.notes[i]) { changed.push(i); next.push(m); }
    }
    if (!changed.length) { toast('As notas já estão completas'); return; }
    pushHistory(snapshot(changed));
    changed.forEach((i, k) => (game.notes[i] = next[k]));
    hideHint();
    save();
    render();
    toast('Notas preenchidas');
  }

  function celebrateUnits(i) {
    const units = [E.ROW[i], 9 + E.COL[i], 18 + E.BOX[i]];
    let any = false;
    for (const u of units) {
      const list = E.UNITS[u];
      if (!list.every((k) => game.values[k] === game.solution[k])) continue;
      any = true;
      const origin = list.indexOf(i);
      list.forEach((k, idx) => {
        const c = cells[k];
        c.style.setProperty('--d', `${Math.abs(idx - origin) * 38}ms`);
        c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash');
      });
      if (u >= 18) {
        const b = boxes[u - 18];
        b.classList.remove('glaze'); void b.offsetWidth; b.classList.add('glaze');
      }
    }
    if (any) buzz(12);
  }

  // ---------- dica ----------
  function hideHint() {
    $('#hint-card').hidden = true;
    hintMark = null;
  }
  function showHint(cell, unit, path, text) {
    hintMark = { cell, unit: unit || [] };
    $('#hint-path').textContent = path || '';
    $('#hint-text').textContent = text;
    $('#hint-card').hidden = false;
  }
  function hint() {
    if (!game || game.done || paused) return;
    // 1. erro no tabuleiro
    const wrong = game.values.findIndex((v, i) => v && !isGiven(i) && v !== game.solution[i]);
    if (wrong >= 0) {
      pushHistory(snapshot([wrong]));
      game.values[wrong] = 0;
      game.hints++;
      sel = wrong;
      save();
      render();
      showHint(wrong, [], 'Correção', 'Este número não batia com a solução. Apaguei para você seguir daqui.');
      render();
      return;
    }
    // 2. próximo passo lógico
    const grid = game.values.slice();
    const h = E.nextHint(grid);
    let i, d, path = '', text, unit = [];
    if (h && !h.stuck) {
      i = h.cell; d = h.value;
      const names = h.used.map((s) => E.TECH[s.tech].name);
      const uniq = [...new Set(names)];
      if (h.tech === 'nakedSingle') {
        text = `Aqui só cabe o ${d}. Os outros números já aparecem na linha, na coluna ou no bloco desta casa.`;
        unit = E.PEERS[i];
      } else {
        const u = E.unitName(h.unit);
        const art = u.kind === 'bloco' ? 'No' : 'Na';
        text = `${art} ${u.label}, o ${d} só tem um lugar possível: esta casa.`;
        unit = E.UNITS[h.unit];
      }
      if (uniq.length) {
        path = `Técnica: ${uniq.join(', ')}`;
        text = `Primeiro vale eliminar candidatos com ${uniq.length > 1 ? 'essas técnicas' : 'essa técnica'}. Depois disso: ${text.charAt(0).toLowerCase()}${text.slice(1)}`;
      } else {
        path = E.TECH[h.tech].name;
      }
    } else {
      i = sel >= 0 && !game.values[sel] ? sel : game.values.findIndex((v) => !v);
      d = game.solution[i];
      path = 'Revelado';
      text = 'Daqui em diante só com técnica bem avançada. Revelei este número para destravar.';
    }
    pushHistory(snapshot([i].concat(E.PEERS[i].filter((p) => game.notes[p] & (1 << d)))));
    game.values[i] = d;
    game.notes[i] = 0;
    if (settings.autoClean) for (const p of E.PEERS[i]) game.notes[p] &= ~(1 << d);
    game.hints++;
    sel = i;
    save();
    render();
    showHint(i, unit, path, text);
    render();
    celebrateUnits(i);
    if (game.values.every((v, k) => v === game.solution[k])) win();
  }

  // ---------- fim de jogo ----------
  function win() {
    game.done = true;
    hideHint();
    sel = -1; locked = 0;
    const st = levelStats(game.level);
    st.won++;
    st.total += game.time;
    const record = !st.best || game.time < st.best;
    if (record) st.best = game.time;
    if (!game.mistakes && !game.hints) st.perfect++;
    LS.set('stats', stats);
    if (game.daily) { dailyDone[game.daily] = game.time; LS.set('daily', dailyDone); }
    save();
    render();
    boardEl.classList.add('won');
    buzz([10, 60, 10, 60, 30]);
    setTimeout(() => endDialog(true, record), 950);
  }
  function lose() {
    game.lost = true;
    save();
    render();
    setTimeout(() => endDialog(false), 350);
  }
  function endDialog(won, record) {
    const art = $('#end-art');
    art.className = 'end-art' + (won ? '' : ' lost');
    art.innerHTML = [...Array(9)].map((_, k) => `<i style="--d:${(((k / 3) | 0) + (k % 3)) * 80}ms"></i>`).join('');
    $('#end-title').textContent = won ? (record ? 'Novo recorde' : 'Resolvido') : 'Três erros';
    const info = LEVEL_INFO[game.level];
    $('#end-sub').textContent = won
      ? `${game.daily ? 'Desafio do dia, nível' : 'Nível'} ${game.level}, ${info.name.toLowerCase()}.`
      : 'O limite de erros acabou com este jogo. Dá para seguir mesmo assim.';
    $('#end-stats').innerHTML = [
      [fmt(game.time), 'tempo'], [game.mistakes, game.mistakes === 1 ? 'erro' : 'erros'], [game.hints, game.hints === 1 ? 'dica' : 'dicas'],
    ].map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join('');
    const acts = $('#end-actions');
    acts.innerHTML = '';
    const btn = (label, cls, fn) => { const b = document.createElement('button'); b.className = 'btn ' + cls; b.textContent = label; b.onclick = fn; acts.appendChild(b); };
    if (won) {
      btn(`Outro no nível ${game.level}`, 'primary', () => newGame(game.level));
      btn('Escolher nível', 'soft', () => openDialog('new'));
    } else {
      btn('Continuar sem limite', 'primary', () => { game.lost = false; game.noLimit = true; save(); closeDialogs(); render(); });
      btn('Recomeçar este tabuleiro', 'soft', restartGame);
      btn('Novo jogo', 'ghost', () => openDialog('new'));
    }
    openDialog('end');
  }

  // ---------- desenho ----------
  function render() {
    if (!game) return;
    const g = game;
    const focusDigit = locked || (sel >= 0 ? g.values[sel] : 0) || viewDigit;
    const peers = new Set(sel >= 0 && settings.peerHl ? E.PEERS[sel] : []);
    const hintUnit = new Set(hintMark ? hintMark.unit : []);
    const counts = new Array(10).fill(0);
    for (let i = 0; i < 81; i++) if (g.values[i]) counts[g.values[i]]++;

    for (let i = 0; i < 81; i++) {
      const c = cells[i], v = g.values[i];
      const span = c.firstChild;
      const txt = v ? String(v) : '';
      if (span.textContent !== txt) span.textContent = txt;
      const notes = c.lastChild;
      const nm = v ? 0 : g.notes[i];
      for (let d = 1; d <= 9; d++) {
        const s = notes.children[d - 1];
        const on = !!(nm & (1 << d));
        s.classList.toggle('on', on);
        s.classList.toggle('hl', on && settings.sameHl && d === focusDigit);
      }
      c.classList.toggle('given', isGiven(i));
      c.classList.toggle('sel', i === sel);
      c.classList.toggle('peer', peers.has(i));
      c.classList.toggle('same', settings.sameHl && !!focusDigit && v === focusDigit && i !== sel);
      c.classList.toggle('wrong', settings.showErrors && isWrong(i));
      c.classList.toggle('hint-focus', !!hintMark && hintMark.cell === i);
      c.classList.toggle('hint-unit', hintUnit.has(i) && i !== (hintMark && hintMark.cell));
      c.setAttribute('aria-label', `Linha ${E.ROW[i] + 1}, coluna ${E.COL[i] + 1}: ${v || 'vazia'}`);
    }
    for (let b = 0; b < 9; b++) {
      boxes[b].classList.toggle('done', E.UNITS[18 + b].every((k) => g.values[k] === g.solution[k]));
    }
    for (let d = 1; d <= 9; d++) {
      const k = keys[d];
      const left = 9 - counts[d];
      k.querySelector('small').textContent = left > 0 ? left : '';
      k.classList.toggle('done', left <= 0 && !g.done);
      k.classList.toggle('keep', !settings.hideDone);
      k.classList.toggle('locked', locked === d);
    }
    padEl.classList.toggle('notes-on', notesMode);
    const nb = $('#t-notes');
    nb.setAttribute('aria-pressed', String(notesMode));
    $('#notes-flag').textContent = notesMode ? 'on' : 'off';
    const hc = $('#hint-count');
    hc.hidden = !g.hints;
    hc.textContent = g.hints;
    $('#t-undo').disabled = !g.history.length || g.done;

    const pips = $('#level-pips');
    pips.innerHTML = [1, 2, 3, 4, 5].map((n) => `<i class="${n <= g.level ? 'on' : ''}"></i>`).join('');
    $('#level-name').textContent = g.daily ? 'Desafio do dia' : LEVEL_INFO[g.level].name;
    const mk = $('#mistakes');
    if (settings.showErrors) {
      mk.textContent = settings.limit && !g.noLimit ? `Erros ${g.mistakes}/3` : `Erros ${g.mistakes}`;
      mk.classList.toggle('bad', g.mistakes > 0);
    } else mk.textContent = '';
    $('#timer').textContent = fmt(g.time);
    $('.clock').classList.toggle('hide-time', !settings.timer);
    $('#paused').hidden = !paused;
    $('#btn-pause').innerHTML = `<svg><use href="#i-${paused ? 'play' : 'pause'}"/></svg>`;
    $('#btn-pause').setAttribute('aria-label', paused ? 'Continuar' : 'Pausar');
    $('#pad-tip').hidden = !settings.tip;
  }

  // ---------- relógio ----------
  setInterval(() => {
    if (!game || game.done || game.lost || paused || document.hidden) return;
    if (document.querySelector('dialog[open]')) return;
    game.time++;
    $('#timer').textContent = fmt(game.time);
    if (game.time % 5 === 0) save();
  }, 1000);
  function setPaused(p) {
    if (!game || game.done) return;
    paused = p;
    render();
    save();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game && !game.done) { paused = true; save(); render(); }
  });

  // ---------- entrada ----------
  boardEl.addEventListener('pointerdown', (e) => {
    const c = e.target.closest('.cell');
    if (!c || !game || paused) return;
    const i = +c.dataset.i;
    viewDigit = 0;
    if (locked && !game.done) {
      sel = i;
      if (!isGiven(i)) { notesMode ? toggleNote(i, locked) : place(i, locked); }
      render();
      return;
    }
    sel = sel === i && !game.values[i] ? sel : i;
    render();
  });

  let pressT = null, longFired = false;
  padEl.addEventListener('pointerdown', (e) => {
    const k = e.target.closest('.key');
    if (!k) return;
    longFired = false;
    clearTimeout(pressT);
    pressT = setTimeout(() => {
      longFired = true;
      const d = +k.dataset.d;
      locked = locked === d ? 0 : d;
      if (settings.tip) { settings.tip = false; LS.set('settings', settings); }
      buzz(15);
      toast(locked ? `${d} fixado: toque nas casas para preencher` : 'Número solto');
      render();
    }, 420);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => padEl.addEventListener(ev, () => clearTimeout(pressT)));
  padEl.addEventListener('click', (e) => {
    const k = e.target.closest('.key');
    if (!k || longFired || !game || paused) return;
    const d = +k.dataset.d;
    if (locked) { locked = locked === d ? 0 : d; render(); return; }
    if (sel < 0 || isGiven(sel)) { viewDigit = viewDigit === d ? 0 : d; render(); return; }
    notesMode ? toggleNote(sel, d) : place(sel, d);
  });
  padEl.addEventListener('contextmenu', (e) => e.preventDefault());

  $('#t-undo').onclick = undo;
  $('#t-erase').onclick = () => { if (sel >= 0) erase(sel); };
  $('#t-notes').onclick = () => { notesMode = !notesMode; render(); };
  $('#t-auto').onclick = autoNotes;
  $('#t-hint').onclick = hint;
  $('#hint-close').onclick = () => { hideHint(); render(); };
  $('#btn-pause').onclick = () => setPaused(!paused);
  $('#btn-resume').onclick = () => setPaused(false);

  document.addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]') || !game) return;
    const k = e.key;
    if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'z') { e.preventDefault(); undo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (k === ' ' || k.toLowerCase() === 'p') { e.preventDefault(); setPaused(!paused); return; }
    if (paused) return;
    const digit = /^Digit([1-9])$/.exec(e.code);
    if (digit || /^[1-9]$/.test(k)) {
      const d = digit ? +digit[1] : +k;
      if (sel < 0) { viewDigit = viewDigit === d ? 0 : d; render(); return; }
      (notesMode || e.shiftKey) ? toggleNote(sel, d) : place(sel, d);
      return;
    }
    const mv = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[k];
    if (mv) {
      e.preventDefault();
      if (sel < 0) sel = 40;
      else {
        let r = E.ROW[sel], c = E.COL[sel];
        if (mv === -9) r = (r + 8) % 9; if (mv === 9) r = (r + 1) % 9;
        if (mv === -1) c = (c + 8) % 9; if (mv === 1) c = (c + 1) % 9;
        sel = r * 9 + c;
      }
      render();
      return;
    }
    if (k === 'Backspace' || k === 'Delete' || k === '0') { if (sel >= 0) erase(sel); return; }
    if (k.toLowerCase() === 'n') { notesMode = !notesMode; render(); return; }
    if (k.toLowerCase() === 'h') { hint(); return; }
    if (k.toLowerCase() === 'a') { autoNotes(); return; }
    if (k === 'Escape') { sel = -1; locked = 0; viewDigit = 0; hideHint(); render(); }
  });

  // ---------- folhas ----------
  const dialogs = { new: $('#dlg-new'), stats: $('#dlg-stats'), settings: $('#dlg-settings'), end: $('#dlg-end') };
  function closeDialogs() { Object.values(dialogs).forEach((d) => d.open && d.close()); }
  function openDialog(name) {
    closeDialogs();
    if (name === 'new') buildNew();
    if (name === 'stats') { if (game) statsTab = game.level; buildStats(); }
    if (name === 'settings') buildSettings();
    dialogs[name].showModal();
  }
  Object.values(dialogs).forEach((d) => {
    d.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) { d.close(); return; }
      if (e.target !== d) return;
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
    });
    d.addEventListener('close', () => setTimeout(() => {
      if (!game && !starting && !document.querySelector('dialog[open]')) openDialog('new');
    }, 0));
  });
  $('#btn-new').onclick = () => openDialog('new');
  $('#level-chip').onclick = () => openDialog('new');
  $('#btn-stats').onclick = () => openDialog('stats');
  $('#btn-settings').onclick = () => openDialog('settings');

  function buildNew() {
    const wrap = $('#levels');
    wrap.innerHTML = '';
    for (let lv = 1; lv <= 5; lv++) {
      const info = LEVEL_INFO[lv], st = stats[lv];
      const b = document.createElement('button');
      b.className = 'level' + (game && !game.daily && !game.done && game.level === lv ? ' current' : '');
      b.innerHTML = `
        <span class="level-mark">${lv}</span>
        <span class="level-text"><strong>${info.name}</strong><span>${info.desc}</span></span>
        <span class="level-best">${st && st.best ? `<b>${fmt(st.best)}</b>recorde` : ''}</span>`;
      b.onclick = () => newGame(lv);
      wrap.appendChild(b);
    }
    // semana do desafio
    const now = new Date();
    const start = new Date(now); start.setDate(now.getDate() - now.getDay());
    const week = $('#daily-week');
    week.innerHTML = '';
    for (let k = 0; k < 7; k++) {
      const day = new Date(start); day.setDate(start.getDate() + k);
      const key = todayKey(day);
      const s = document.createElement('span');
      s.className = (dailyDone[key] != null ? 'ok ' : '') + (key === todayKey() ? 'today' : '');
      s.innerHTML = `<i></i>${WEEK[k]}`;
      week.appendChild(s);
    }
    const tk = todayKey();
    const lvToday = DAILY_LEVEL[now.getDay()];
    $('#daily-sub').textContent = dailyDone[tk] != null
      ? `Feito hoje em ${fmt(dailyDone[tk])}. ${streakText()}`
      : (game && game.daily === tk && !game.done ? `Em andamento. Nível ${lvToday}, ${LEVEL_INFO[lvToday].name.toLowerCase()}.` : `Hoje é nível ${lvToday}, ${LEVEL_INFO[lvToday].name.toLowerCase()}. ${streakText()}`);
  }
  $('#daily').onclick = () => {
    if (dailyDone[todayKey()] != null && !(game && game.daily === todayKey() && !game.done)) { toast('O de hoje já foi. Volta amanhã'); return; }
    dailyGame();
  };

  function streak() {
    let n = 0;
    const d = new Date();
    if (dailyDone[todayKey(d)] == null) d.setDate(d.getDate() - 1);
    while (dailyDone[todayKey(d)] != null) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function streakText() {
    const n = streak();
    return n ? `Sequência de ${n} ${n === 1 ? 'dia' : 'dias'}.` : '';
  }

  function buildStats() {
    const tabs = $('#stats-tabs');
    tabs.innerHTML = '';
    for (let lv = 1; lv <= 5; lv++) {
      const b = document.createElement('button');
      b.textContent = lv;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', `Nível ${lv}, ${LEVEL_INFO[lv].name}`);
      b.setAttribute('aria-selected', String(lv === statsTab));
      b.onclick = () => { statsTab = lv; buildStats(); };
      tabs.appendChild(b);
    }
    const st = stats[statsTab] || { played: 0, won: 0, best: 0, total: 0, perfect: 0 };
    const rate = st.played ? Math.round((st.won / st.played) * 100) : 0;
    $('#stats-grid').innerHTML = [
      [st.played, 'jogos começados'], [st.won, 'resolvidos'],
      [st.best ? fmt(st.best) : '–', 'melhor tempo'], [st.won ? fmt(st.total / st.won) : '–', 'tempo médio'],
      [`${rate}%`, 'aproveitamento'], [st.perfect, 'sem erro e sem dica'],
    ].map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join('');
    const total = Object.keys(dailyDone).length;
    $('#stats-streak').textContent = `Desafio do dia: ${total} ${total === 1 ? 'feito' : 'feitos'}. ${streakText() || 'Sem sequência no momento.'}`;
  }
  $('#btn-reset-stats').onclick = () => {
    if (!confirm('Zerar todas as estatísticas? Isso não tem volta.')) return;
    stats = {}; dailyDone = {};
    LS.set('stats', stats); LS.set('daily', dailyDone);
    buildStats();
  };

  function buildSettings() {
    $('#theme-seg').querySelectorAll('button').forEach((b) => {
      b.setAttribute('aria-checked', String(b.dataset.theme === settings.theme));
      b.onclick = () => { settings.theme = b.dataset.theme; LS.set('settings', settings); applyTheme(); buildSettings(); };
    });
    const wrap = $('#toggles');
    wrap.innerHTML = '';
    for (const [key, label, desc] of TOGGLES) {
      const b = document.createElement('button');
      b.className = 'toggle';
      b.setAttribute('role', 'switch');
      b.setAttribute('aria-checked', String(!!settings[key]));
      b.innerHTML = `<span><strong>${label}</strong><span>${desc}</span></span><i class="switch"></i>`;
      b.onclick = () => {
        settings[key] = !settings[key];
        if (key === 'limit' && settings.limit) settings.showErrors = true;
        if (key === 'showErrors' && !settings.showErrors) settings.limit = false;
        LS.set('settings', settings);
        buildSettings();
        render();
      };
      wrap.appendChild(b);
    }
    if (game) {
      const r = document.createElement('button');
      r.className = 'btn ghost';
      r.style.marginTop = '6px';
      r.textContent = 'Recomeçar este tabuleiro';
      r.onclick = () => { if (confirm('Apagar tudo o que foi preenchido neste tabuleiro?')) restartGame(); };
      wrap.appendChild(r);
    }
  }

  // ---------- tema ----------
  const mq = matchMedia('(prefers-color-scheme: dark)');
  function applyTheme() {
    const dark = settings.theme === 'dark' || (settings.theme === 'auto' && mq.matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => (m.content = dark ? '#0C1433' : '#EEF1F8'));
  }
  mq.addEventListener('change', applyTheme);
  applyTheme();

  // ---------- início ----------
  if (game && game.puzzle && game.values) {
    if (!game.done) paused = false;
    render();
    if (game.done) openDialog('new');
  } else {
    game = null;
    openDialog('new');
  }
  setTimeout(fillPool, 600);

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
