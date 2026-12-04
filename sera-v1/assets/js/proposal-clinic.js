/* Sera · proposal (clínica): "a clinic without a sign gets a name, then opens its door" (three.js).
   Same drawing language and scroll link as proposal-building.js:
     01 Diagnóstico → today's two-storey house, surveyed in dashed lines, blank sign board
     02 Identidade  → the drawn building, a sign with the new mark, an awning and a palette
     03 Site e Google → windows, open door, people, plants; a map pin with five stars above it
   Reduced motion: the finished scene, no scroll link. No WebGL: the figure hides. */
(function () {
  'use strict';
  var wrap = document.querySelector('[data-build-scroll]');
  var host = document.querySelector('[data-building]');
  if (!wrap || !host) { return; }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stages = Array.prototype.slice.call(wrap.querySelectorAll('[data-stage]'));

  var activeId = '';
  function markActive() {
    var vh = window.innerHeight, id = stages.length ? stages[0].getAttribute('data-stage') : '';
    var line = window.innerWidth < 900 ? 0.78 : 0.55;
    stages.forEach(function (s) { if (s.getBoundingClientRect().top < vh * line) { id = s.getAttribute('data-stage'); } });
    if (id !== activeId) {
      activeId = id;
      stages.forEach(function (s) { s.classList.toggle('is-active', s.getAttribute('data-stage') === id); });
    }
  }
  if (!reduce) { wrap.classList.add('is-on'); }
  markActive();

  if (!window.THREE) { host.hidden = true; return; }
  var THREE = window.THREE;
  var canvas = document.createElement('canvas');
  var renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true }); } catch (e) { host.hidden = true; return; }
  var stageEl = host.querySelector('.p-bld-stage');
  stageEl.appendChild(canvas);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  var INK = 0x1A1F23, TEAL = 0x0B6E73, SAGE = 0x86A398, GREY = 0x8F8C84, PAPER = 0xF5F4EF, SAND = 0xEDE6D6, GOLD = 0xD9A21B;
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(26, 1, 0.1, 500);
  var root = new THREE.Group();
  scene.add(root);

  var seed = 23;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  /* Lines. `pencil` adds a faint second pass that overshoots corners (outlines only). */
  function lines(segs, color, opacity, opts) {
    opts = opts || {};
    var g = new THREE.Group();
    var a = [], b = [];
    for (var i = 0; i < segs.length; i += 2) {
      var p = segs[i], q = segs[i + 1];
      a.push(p[0], p[1], p[2], q[0], q[1], q[2]);
      if (opts.pencil) {
        var dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2];
        var len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, e1 = 0.35 * rnd() / len, e2 = 0.35 * rnd() / len, j = 0.05;
        b.push(p[0] - dx * e1 + (rnd() - 0.5) * j, p[1] - dy * e1 + (rnd() - 0.5) * j, p[2] - dz * e1 + (rnd() - 0.5) * j,
               q[0] + dx * e2 + (rnd() - 0.5) * j, q[1] + dy * e2 + (rnd() - 0.5) * j, q[2] + dz * e2 + (rnd() - 0.5) * j);
      }
    }
    var passes = [[a, opacity]];
    if (opts.pencil) { passes.push([b, opacity * 0.35]); }
    passes.forEach(function (pair) {
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pair[0], 3));
      var mat = opts.dashed
        ? new THREE.LineDashedMaterial({ color: color, transparent: true, opacity: pair[1], dashSize: 0.5, gapSize: 0.35 })
        : new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: pair[1] });
      mat.userData.base = pair[1];
      var l = new THREE.LineSegments(geo, mat);
      if (opts.dashed) { l.computeLineDistances(); }
      g.add(l);
    });
    return g;
  }
  /* Paper-coloured solid that hides what is behind it (lines on its faces still show). */
  function solid(x0, y0, z0, x1, y1, z1, color) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0),
      new THREE.MeshBasicMaterial({ color: color || PAPER, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 }));
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    m.userData.solid = true;
    return m;
  }
  function seg(o, x1, y1, z1, x2, y2, z2) { o.push([x1, y1, z1], [x2, y2, z2]); }
  function box(o, x0, y0, z0, x1, y1, z1) {
    var c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    for (var i = 0; i < 4; i++) {
      var p = c[i], q = c[(i + 1) % 4];
      seg(o, p[0], y0, p[1], q[0], y0, q[1]); seg(o, p[0], y1, p[1], q[0], y1, q[1]); seg(o, p[0], y0, p[1], p[0], y1, p[1]);
    }
  }
  // façade helpers: 'z' = front (constant z, u = x), 'x' = side (constant x, u = z)
  function P(ax, c, u, v, out) { return ax === 'z' ? [u, v, c + (out || 0)] : [c + (out || 0), v, u]; }
  function L(o, ax, c, u1, v1, u2, v2, out) { o.push(P(ax, c, u1, v1, out), P(ax, c, u2, v2, out)); }
  function R(o, ax, c, u0, v0, u1, v1, out) { L(o, ax, c, u0, v0, u1, v0, out); L(o, ax, c, u1, v0, u1, v1, out); L(o, ax, c, u1, v1, u0, v1, out); L(o, ax, c, u0, v1, u0, v0, out); }
  function circle(o, ax, c, u, v, r, out) {
    for (var i = 0; i < 14; i++) {
      var a1 = i / 14 * Math.PI * 2, a2 = (i + 1) / 14 * Math.PI * 2;
      L(o, ax, c, u + Math.cos(a1) * r, v + Math.sin(a1) * r, u + Math.cos(a2) * r, v + Math.sin(a2) * r, out);
    }
  }
  function win(o, ax, c, u, v, w, h) {
    R(o, ax, c, u - w / 2, v, u + w / 2, v + h, 0.01);
    L(o, ax, c, u, v, u, v + h, 0.01);
    L(o, ax, c, u - w / 2 - 0.12, v - 0.02, u + w / 2 + 0.12, v - 0.02, 0.12);
  }
  function balcony(o, ax, c, u, v, w) {
    var d = 1.25, top = v + 1.05;
    R(o, ax, c, u - w / 2, v - 0.18, u + w / 2, v, d);
    o.push(P(ax, c, u - w / 2, v, 0), P(ax, c, u - w / 2, v, d), P(ax, c, u + w / 2, v, 0), P(ax, c, u + w / 2, v, d));
    L(o, ax, c, u - w / 2, top, u + w / 2, top, d);
    o.push(P(ax, c, u - w / 2, top, d), P(ax, c, u - w / 2, v, d), P(ax, c, u + w / 2, top, d), P(ax, c, u + w / 2, v, d));
    for (var x = u - w / 2 + 0.25; x < u + w / 2 - 0.1; x += 0.25) { L(o, ax, c, x, v, x, top - 0.05, d); }
    R(o, ax, c, u - 0.7, v, u + 0.7, v + 2.15, 0.01); // door behind
    L(o, ax, c, u, v, u, v + 2.15, 0.01);
  }
  function awning(o, ax, c, u0, u1, v, d, n) {
    for (var i = 0; i <= n; i++) { var u = u0 + (u1 - u0) * i / n; o.push(P(ax, c, u, v, 0), P(ax, c, u, v - 0.7, d)); }
    L(o, ax, c, u0, v, u1, v, 0); L(o, ax, c, u0, v - 0.7, u1, v - 0.7, d); L(o, ax, c, u0, v - 0.95, u1, v - 0.95, d);
    o.push(P(ax, c, u0, v - 0.7, d), P(ax, c, u0, v - 0.95, d), P(ax, c, u1, v - 0.7, d), P(ax, c, u1, v - 0.95, d));
  }

  var parts = [];
  // kind: fade | drop | rise | pop; out: [c, d] to fade away again
  function add(obj, a, b, kind, out) { root.add(obj); parts.push({ obj: obj, a: a, b: b, kind: kind || 'fade', out: out }); return obj; }
  function fill(geo, color, x, y, z) {
    var m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: color, transparent: true, side: THREE.DoubleSide }));
    m.material.userData.base = 1;
    m.position.set(x || 0, y || 0, z || 0);
    return m;
  }

  /* the house: W wide, D deep, ground floor GH, upper floor UH */
  var HS = { x0: -8, x1: 8, z0: -4.5, z1: 4.5 };
  var GH = 3.8, UH = 3.3, TOPY = GH + UH;
  var DOOR = { u0: -1.1, u1: 1.1, h: 2.6 };
  var SIGN = { u0: -5.2, u1: 5.2, v0: GH - 0.05, v1: GH + 1.05 };

  /* ---------- 01 · today, surveyed ---------- */
  var od = [];
  box(od, HS.x0, 0, HS.z0, HS.x1, TOPY, HS.z1);
  box(od, HS.x0 - 0.1, TOPY, HS.z0 - 0.1, HS.x1 + 0.1, TOPY + 0.5, HS.z1 + 0.1);
  L(od, 'z', HS.z1, HS.x0, GH, HS.x1, GH, 0.01);
  R(od, 'z', HS.z1, DOOR.u0, 0, DOOR.u1, DOOR.h, 0.01);
  R(od, 'z', HS.z1, HS.x0 + 1, 0.9, DOOR.u0 - 1, 2.6, 0.01);
  R(od, 'z', HS.z1, DOOR.u1 + 1, 0.9, HS.x1 - 1, 2.6, 0.01);
  R(od, 'z', HS.z1, SIGN.u0, SIGN.v0 + 0.2, SIGN.u1, SIGN.v1, 0.02); // the blank sign
  for (var ow = 0; ow < 3; ow++) { R(od, 'z', HS.z1, HS.x0 + 1.6 + ow * 4.9, GH + 1.6, HS.x0 + 3.6 + ow * 4.9, GH + 3, 0.01); }
  add(lines(od, GREY, 0.95, { dashed: true }), 0, 0.14, 'fade', [0.3, 0.38]);
  var dm = [];
  var lot = { x0: -11, x1: 11, z0: -7, z1: 7 };
  [[lot.x0, lot.z0], [lot.x1, lot.z0], [lot.x1, lot.z1], [lot.x0, lot.z1]].forEach(function (c) {
    seg(dm, c[0] - 0.8, 0, c[1], c[0] + 0.8, 0, c[1]); seg(dm, c[0], 0, c[1] - 0.8, c[0], 0, c[1] + 0.8);
  });
  var dz = lot.z1 + 1.2;
  seg(dm, lot.x0, 0, dz, lot.x1, 0, dz);
  [lot.x0, HS.x0, HS.x1, lot.x1].forEach(function (x) { seg(dm, x, 0, dz - 0.45, x, 0, dz + 0.45); seg(dm, x - 0.3, 0, dz - 0.3, x + 0.3, 0, dz + 0.3); });
  var dxl = lot.x1 + 1.2;
  seg(dm, dxl, 0, lot.z0, dxl, 0, lot.z1);
  [lot.z0, lot.z1].forEach(function (z) { seg(dm, dxl - 0.45, 0, z, dxl + 0.45, 0, z); });
  seg(dm, HS.x1 + 0.9, 0, HS.z1, HS.x1 + 0.9, TOPY, HS.z1);
  [0, GH, TOPY].forEach(function (y) { seg(dm, HS.x1 + 0.6, y, HS.z1, HS.x1 + 1.2, y, HS.z1); });
  add(lines(dm, GREY, 0.9), 0.04, 0.18, 'fade', [0.56, 0.66]);

  /* ---------- 02 · identity: the drawn house, the sign, the awning, a palette ---------- */
  var house = new THREE.Group();
  house.add(solid(HS.x0, 0, HS.z0, HS.x1, TOPY, HS.z1));
  house.add(solid(HS.x0 - 0.12, TOPY, HS.z0 - 0.12, HS.x1 + 0.12, TOPY + 0.55, HS.z1 + 0.12));
  var ho = [];
  box(ho, HS.x0, 0, HS.z0, HS.x1, TOPY, HS.z1);
  box(ho, HS.x0 - 0.12, TOPY, HS.z0 - 0.12, HS.x1 + 0.12, TOPY + 0.55, HS.z1 + 0.12);
  L(ho, 'z', HS.z1, HS.x0, GH, HS.x1, GH, 0.02); L(ho, 'x', HS.x1, HS.z0, GH, HS.z1, GH, 0.02);
  house.add(lines(ho, INK, 0.95, { pencil: true }));
  add(house, 0.3, 0.42, 'rise');

  var sign = new THREE.Group();
  var sw = SIGN.u1 - SIGN.u0, sh2 = SIGN.v1 - SIGN.v0 - 0.2;
  var plate = fill(new THREE.BoxGeometry(sw, sh2, 0.25), TEAL, (SIGN.u0 + SIGN.u1) / 2, SIGN.v0 + 0.2 + sh2 / 2, HS.z1 + 0.14);
  sign.add(plate);
  var mk = [];
  var mx = SIGN.u0 + 1.1, my = SIGN.v0 + 0.2 + sh2 / 2, mz = HS.z1 + 0.28;
  circle(mk, 'z', mz, mx, my, 0.36);
  for (var ar = 0; ar < 2; ar++) { // two arcs: a voice, heard
    var rr = 0.55 + ar * 0.2;
    for (var ai = 0; ai < 6; ai++) {
      var t1 = -0.7 + ai / 6 * 1.4, t2 = -0.7 + (ai + 1) / 6 * 1.4;
      L(mk, 'z', mz, mx + Math.cos(t1) * rr, my + Math.sin(t1) * rr, mx + Math.cos(t2) * rr, my + Math.sin(t2) * rr, 0);
    }
  }
  L(mk, 'z', mz, SIGN.u0 + 2.3, my + 0.18, SIGN.u1 - 1.2, my + 0.18, 0);
  L(mk, 'z', mz, SIGN.u0 + 2.3, my - 0.22, SIGN.u1 - 3.2, my - 0.22, 0);
  sign.add(lines(mk, 0xFFFFFF, 1));
  add(sign, 0.4, 0.5, 'pop');

  var aw = [];
  awning(aw, 'z', HS.z1, HS.x0 + 0.7, DOOR.u0 - 0.6, GH - 0.35, 1.1, 8);
  awning(aw, 'z', HS.z1, DOOR.u1 + 0.6, HS.x1 - 0.7, GH - 0.35, 1.1, 8);
  add(lines(aw, TEAL, 1), 0.46, 0.56, 'drop');

  var pal = new THREE.Group();
  [[TEAL, 0], [SAGE, 1], [SAND, 2]].forEach(function (c) {
    var sq = fill(new THREE.BoxGeometry(1.5, 1.5, 0.1), c[0], HS.x0 - 3.2, 1.2 + c[1] * 1.9, HS.z1 + 0.5);
    pal.add(sq);
    var o = [];
    box(o, HS.x0 - 3.95, 0.45 + c[1] * 1.9, HS.z1 + 0.45, HS.x0 - 2.45, 1.95 + c[1] * 1.9, HS.z1 + 0.55);
    pal.add(lines(o, INK, 0.6));
  });
  add(pal, 0.44, 0.54, 'drop', [0.64, 0.72]);

  /* ---------- 03 · open: windows, door, life, and the clinic on the map ---------- */
  var dt = [];
  R(dt, 'z', HS.z1, DOOR.u0, 0, DOOR.u1, DOOR.h, 0.02);
  L(dt, 'z', HS.z1, DOOR.u0, 0, DOOR.u0 - 0.9, 0.3, 0.9); // the door, open
  L(dt, 'z', HS.z1, DOOR.u0 - 0.9, 0.3, DOOR.u0 - 0.9, DOOR.h + 0.1, 0.9);
  L(dt, 'z', HS.z1, DOOR.u0 - 0.9, DOOR.h + 0.1, DOOR.u0, DOOR.h, 0.02);
  [[HS.x0 + 1, DOOR.u0 - 1], [DOOR.u1 + 1, HS.x1 - 1]].forEach(function (w) {
    R(dt, 'z', HS.z1, w[0], 0.9, w[1], 2.6, 0.02);
    for (var u = w[0] + 1.25; u < w[1] - 0.1; u += 1.25) { L(dt, 'z', HS.z1, u, 0.9, u, 2.6, 0.02); }
    L(dt, 'z', HS.z1, w[0] - 0.1, 0.85, w[1] + 0.1, 0.85, 0.15);
  });
  for (var uw = 0; uw < 3; uw++) { win(dt, 'z', HS.z1, HS.x0 + 2.6 + uw * 4.9, GH + 1.4, 2, 1.6); }
  for (var sw2 = 0; sw2 < 2; sw2++) { win(dt, 'x', HS.x1, HS.z0 + 2.4 + sw2 * 4.2, GH + 1.4, 1.8, 1.6); }
  R(dt, 'x', HS.x1, HS.z0 + 1.5, 0.9, HS.z1 - 1.5, 2.6, 0.02);
  for (var ux = HS.z0 + 3; ux < HS.z1 - 1.6; ux += 1.5) { L(dt, 'x', HS.x1, ux, 0.9, ux, 2.6, 0.02); }
  add(lines(dt, INK, 0.85), 0.6, 0.7, 'fade');

  // warm glass: the lights are on
  var glow = new THREE.Group();
  [[HS.x0 + 1, DOOR.u0 - 1], [DOOR.u1 + 1, HS.x1 - 1]].forEach(function (w) {
    glow.add(fill(new THREE.PlaneGeometry(w[1] - w[0], 1.7), 0xF3E3B5, (w[0] + w[1]) / 2, 1.75, HS.z1 + 0.012));
  });
  glow.add(fill(new THREE.PlaneGeometry(DOOR.u1 - DOOR.u0, DOOR.h), 0xF3E3B5, 0, DOOR.h / 2, HS.z1 + 0.012));
  add(glow, 0.66, 0.76, 'fade');

  var gr = [];
  seg(gr, -15, 0, lot.z1 + 1.6, 15, 0, lot.z1 + 1.6);
  seg(gr, -15, 0, lot.z1 + 4.4, 15, 0, lot.z1 + 4.4);
  for (var pv = -14; pv < 15; pv += 2.2) { seg(gr, pv, 0, lot.z1 + 1.6, pv, 0, lot.z1 + 4.4); }
  seg(gr, DOOR.u0, 0, HS.z1, DOOR.u0, 0, lot.z1 + 1.6); seg(gr, DOOR.u1, 0, HS.z1, DOOR.u1, 0, lot.z1 + 1.6);
  add(lines(gr, INK, 0.22), 0.72, 0.82, 'fade');
  function tree(x, z, h, r) {
    var t = [], l = [];
    seg(t, x, 0, z, x, h * 0.82, z);
    seg(t, x, h * 0.35, z, x - r * 0.5, h * 0.62, z); seg(t, x, h * 0.45, z, x + r * 0.55, h * 0.72, z);
    for (var i = 0; i < 12; i++) {
      var tt = -1 + (i + 0.5) * (2 / 12), y = h * 0.7 + tt * r * 1.15;
      var rr2 = r * Math.sqrt(Math.max(0.05, 1 - tt * tt)) * (0.85 + rnd() * 0.3), off = (rnd() - 0.5) * 0.4;
      seg(l, x - rr2 + off, y, z, x + rr2 + off, y + 0.22, z);
    }
    var g = new THREE.Group();
    g.add(lines(t, INK, 0.65)); g.add(lines(l, SAGE, 1));
    return g;
  }
  function pot(x, z) {
    var o = [], l = [];
    box(o, x - 0.4, 0, z - 0.4, x + 0.4, 0.7, z + 0.4);
    for (var i = 0; i < 7; i++) { var a = i / 7 * Math.PI; seg(l, x, 0.7, z, x + Math.cos(a) * 0.7, 0.7 + Math.sin(a) * 1.1, z); }
    var g = new THREE.Group(); g.add(lines(o, INK, 0.75)); g.add(lines(l, SAGE, 1)); return g;
  }
  function person(x, z, s) {
    var o = [], h = 1.75 * (s || 1);
    for (var a = 0; a < 10; a++) { var t1 = a / 10 * Math.PI * 2, t2 = (a + 1) / 10 * Math.PI * 2; seg(o, x + Math.cos(t1) * 0.14, h - 0.14 + Math.sin(t1) * 0.14, z, x + Math.cos(t2) * 0.14, h - 0.14 + Math.sin(t2) * 0.14, z); }
    seg(o, x, h - 0.3, z, x, h * 0.48, z); seg(o, x, h * 0.48, z, x - 0.25, 0, z); seg(o, x, h * 0.48, z, x + 0.22, 0, z + 0.1);
    seg(o, x, h * 0.75, z, x - 0.3, h * 0.5, z); seg(o, x, h * 0.75, z, x + 0.28, h * 0.52, z);
    return lines(o, INK, 0.85);
  }
  add(tree(-10.8, lot.z1 + 2.8, 7.4, 2.1), 0.74, 0.84);
  add(tree(12.8, lot.z1 + 0.6, 6.6, 1.9), 0.76, 0.86);
  add(pot(DOOR.u0 - 1.6, HS.z1 + 0.8), 0.72, 0.8);
  add(pot(DOOR.u1 + 1.6, HS.z1 + 0.8), 0.73, 0.81);
  add(person(-3.4, lot.z1 + 3), 0.78, 0.86);
  add(person(2.2, HS.z1 + 2.2, 0.92), 0.8, 0.88);
  add(person(6.6, lot.z1 + 3.6, 1.04), 0.82, 0.9);

  // the clinic on the map: a pin and five stars, always facing the viewer
  var pin = new THREE.Group();
  var pinShape = new THREE.Shape();
  pinShape.moveTo(0, -2.2);
  pinShape.bezierCurveTo(-0.5, -1.2, -1.5, -0.4, -1.5, 0.6);
  pinShape.absarc(0, 0.6, 1.5, Math.PI, 0, true);
  pinShape.bezierCurveTo(1.5, -0.4, 0.5, -1.2, 0, -2.2);
  var hole = new THREE.Path(); hole.absarc(0, 0.6, 0.6, 0, Math.PI * 2, false); pinShape.holes.push(hole);
  pin.add(fill(new THREE.ShapeGeometry(pinShape, 24), INK));
  var stars = new THREE.Group();
  for (var si = 0; si < 5; si++) {
    var st = new THREE.Shape();
    for (var k = 0; k < 10; k++) {
      var ang = Math.PI / 2 + k * Math.PI / 5, rad = k % 2 ? 0.26 : 0.6;
      if (k === 0) { st.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad); } else { st.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad); }
    }
    var sm = fill(new THREE.ShapeGeometry(st), GOLD, (si - 2) * 1.45, 3.1 + (si === 2 ? 0.25 : si === 1 || si === 3 ? 0.12 : 0), 0);
    sm.userData.pop = si;
    stars.add(sm);
  }
  pin.add(stars);
  var pinBase = new THREE.Vector3(HS.x1 - 3.2, TOPY + 4.2, 1.2);
  pin.position.copy(pinBase);
  add(pin, 0.84, 0.94, 'pin');
  var pinStem = [];
  seg(pinStem, pinBase.x, TOPY + 0.6, pinBase.z, pinBase.x, pinBase.y - 2.4, pinBase.z);
  add(lines(pinStem, INK, 0.35, { dashed: true }), 0.86, 0.94, 'fade');

  root.position.set(0.4, -4.2, 0);

  /* ---------- callouts ---------- */
  var anchors = {
    assess: new THREE.Vector3(HS.x0 + 0.5, TOPY + 0.5, HS.z1),
    found: new THREE.Vector3(SIGN.u0 + 1.1, SIGN.v0 + 0.6, HS.z1 + 0.3),
    refine: new THREE.Vector3(pinBase.x + 1.4, pinBase.y + 0.6, pinBase.z)
  };
  var spans = { assess: [0, 0.3], found: [0.3, 0.6], refine: [0.6, 1.01] };
  var svg = host.querySelector('.p-bld-lines');
  var tags = {};
  Object.keys(anchors).forEach(function (k) {
    tags[k] = { el: host.querySelector('[data-tag="' + k + '"]'), line: svg && svg.querySelector('[data-line="' + k + '"]'), dot: svg && svg.querySelector('[data-dot="' + k + '"]') };
  });

  /* ---------- loop ---------- */
  var W = 1, H = 1;
  function resize() {
    var r = stageEl.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    renderer.setSize(W, H, false);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    camera.aspect = W / H; camera.updateProjectionMatrix();
    if (svg) { svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); }
  }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(x) { x = clamp(x); return x * x * (3 - 2 * x); }
  function setOpacity(obj, k) {
    obj.traverse(function (o) {
      if (o.userData.solid) { o.visible = k > 0.5; return; }
      if (o.material && o.material.userData.base != null && o.isMesh) { o.material.opacity = k; return; }
      if (o.material && o.material.userData.base != null) { o.material.opacity = o.material.userData.base * k; }
    });
  }
  function target() {
    if (reduce) { return 1; }
    var r = wrap.getBoundingClientRect(), vh = window.innerHeight;
    return clamp((vh * 0.62 - r.top) / Math.max(1, r.height - vh * 0.55));
  }
  var prog = target(), raf = 0, near = true;
  var v = new THREE.Vector3();

  function frame() {
    raf = 0;
    var goal = target();
    prog += (goal - prog) * 0.12;
    if (Math.abs(goal - prog) < 0.0005) { prog = goal; }
    var p = prog;

    var az = 0.6 + p * 0.28;
    var el = 0.26 - p * 0.06;
    // the camera starts close on the house and pulls back to fit the pin above it
    var grow = ease(p / 0.92);
    var fit = 1 / Math.min(1.25, Math.max(0.55, camera.aspect));
    var dist = (50 + 18 * grow) * Math.max(1, fit * 0.95);
    var lookY = -1.2 + 3.2 * grow;
    camera.position.set(Math.sin(az) * Math.cos(el) * dist, lookY + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
    camera.lookAt(0.4, lookY, 0.6);
    parts.forEach(function (it) {
      var kin = ease((p - it.a) / (it.b - it.a));
      var k = it.out ? kin * (1 - ease((p - it.out[0]) / (it.out[1] - it.out[0]))) : kin;
      if (it.kind === 'rise') { it.obj.scale.y = Math.max(0.001, kin); }
      if (it.kind === 'drop') { it.obj.position.y = (1 - kin) * 2.2; }
      if (it.kind === 'pop') { var sc = 0.6 + 0.4 * kin; it.obj.scale.set(sc, sc, 1); it.obj.position.set((1 - sc) * 0, (1 - sc) * (SIGN.v0 + 0.6), (1 - sc) * HS.z1); }
      if (it.kind === 'pin') {
        it.obj.quaternion.copy(camera.quaternion);
        it.obj.position.y = pinBase.y + (1 - kin) * 3;
        stars.children.forEach(function (s) { var ks = ease((p - it.a - 0.02 - s.userData.pop * 0.012) / 0.04); s.scale.setScalar(Math.max(0.001, ks)); });
      }
      setOpacity(it.obj, k);
      it.obj.visible = k > 0.002;
    });

    renderer.render(scene, camera);
    host.style.setProperty('--bp', p.toFixed(3));

    var sr = stageEl.getBoundingClientRect();
    Object.keys(anchors).forEach(function (k) {
      var tg = tags[k];
      if (!tg.el) { return; }
      var sp = spans[k];
      var on = p >= sp[0] - 0.02 && p < sp[1];
      var shown = reduce ? 1 : ease((p - sp[0] + 0.04) / 0.06);
      tg.el.classList.toggle('is-on', on && !reduce);
      tg.el.style.opacity = String(shown * (on || reduce ? 1 : 0.55));
      v.copy(anchors[k]).add(root.position).project(camera);
      var ax = (v.x * 0.5 + 0.5) * W, ay = (-v.y * 0.5 + 0.5) * H;
      var er = tg.el.getBoundingClientRect(), right = tg.el.classList.contains('is-right');
      var ex = (right ? er.left : er.right) - sr.left, ey = er.top - sr.top + er.height / 2;
      var lo = String(shown * (on || reduce ? 1 : 0.35));
      if (tg.line) { tg.line.setAttribute('x1', ex.toFixed(1)); tg.line.setAttribute('y1', ey.toFixed(1)); tg.line.setAttribute('x2', ax.toFixed(1)); tg.line.setAttribute('y2', ay.toFixed(1)); tg.line.style.opacity = lo; }
      if (tg.dot) { tg.dot.setAttribute('cx', ax.toFixed(1)); tg.dot.setAttribute('cy', ay.toFixed(1)); tg.dot.style.opacity = lo; }
    });

    if (near && Math.abs(target() - prog) > 0.0005) { raf = requestAnimationFrame(frame); }
  }
  function kick() { markActive(); if (near && !raf) { raf = requestAnimationFrame(frame); } }

  resize();
  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', function () { resize(); kick(); });
  if ('ResizeObserver' in window) { new ResizeObserver(function () { resize(); kick(); }).observe(stageEl); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { near = en[0].isIntersecting; if (near) { resize(); kick(); } }, { rootMargin: '200px 0px' }).observe(wrap);
  }
  kick();
  host.classList.add('is-ready');
})();
