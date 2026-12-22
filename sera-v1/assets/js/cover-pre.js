/* Sera · cover, first paint. Printed inline by template-parts/cover.php, so it runs while the page parses, long
   before Three.js and the bust arrive. Two jobs:
   1. the layout: places the headline's words, the big logo and the bust's box (window.seraCover.layout();
      cover.js uses the same numbers, so nothing moves when the live bust takes over);
   2. the still ASCII portrait, from a small baked map (assets/img/cover-ascii.png), on the same cell grid. */
(function () {
	var root = document.getElementById('cover');
	var inn = root && root.querySelector('.cv-in');
	if (!inn) return;
	var words = [].slice.call(inn.querySelectorAll('.w')).map(function (el) {
		return { el: el, w: +el.getAttribute('data-w'), up: +el.getAttribute('data-up') };
	});
	var mast = inn.querySelector('.mast'), CAP = 660, API = window.seraCover = { words: words, CAP: CAP };

	/* t/h = top and height of the bust's box; the cap starts at 7.3% of it, the chin sits at 62% */
	function at(cap, h) { return { t: cap - 0.0734 * h, h: h }; }

	API.layout = function () {
		var W = inn.clientWidth, H = inn.clientHeight, stack = W < 761 || W / H < 0.8;
		root.classList.add('is-set');
		root.classList.toggle('is-stack', stack);
		var g = parseFloat(getComputedStyle(root).paddingLeft) || 16;
		var top = stack ? 80 : 88, foot = stack ? 98 : 0, hh = H - top, w = words, last = w[4], rs = [], i;
		var bw = stack ? W - 2 * g : Math.min(W - 2 * g, hh * 1.66), x0 = (W - bw) / 2;
		// one size for the first two lines; accents ask for a taller line
		var lk = Math.max(1.15, 1.05 + Math.max(w[2].up, w[3].up) / CAP);
		var n1 = w[0].w + w[1].w, n2 = w[2].w + w[3].w, off = (w[2].w - w[3].w) / 2;
		var s = Math.min(bw * (stack ? 0.93 : 0.9) / n1, bw * (stack ? 0.93 : 0.9) / n2), cap, h;
		if (!stack) {
			s = Math.min(s, hh * 0.71 / (CAP * (1 + 2 * lk)));
			// the gap in line 2 is where the head goes: wide enough for the cap, and the third line stops before the face
			for (i = 0; i < 4; i++) {
				cap = top + CAP * s * lk * 0.7; h = (H - cap) / 0.915;
				s = Math.min(s, (bw - 0.345 * h) / n2, (W / 2 - x0 - 0.215 * h) / Math.max(1, last.w - off));
			}
		}
		var ch = CAP * s, lh = ch * lk;
		[0, 1].forEach(function (l) {
			rs.push({ x: x0, y: top + l * lh, s: s }, { x: x0 + bw - w[l * 2 + 1].w * s, y: top + l * lh, s: s });
		});
		if (stack) {
			var s3 = Math.min(bw / last.w, hh * 0.2 / CAP);
			var b3 = last.el.querySelector('path').getBBox(), y3 = H - Math.max(foot, 84 + (b3.y + b3.height - CAP) * s3) - CAP * s3;   // a cedilla needs its room above the button
			rs.push({ x: (W - last.w * s3) / 2, y: y3, s: s3 });
		} else {
			rs.push({ x: x0, y: top + 2 * lh, s: s });
		}
		rs.forEach(function (r, k) {
			r.w = w[k].w * r.s; r.h = CAP * r.s;
			w[k].el.style.cssText = 'left:' + r.x.toFixed(2) + 'px;top:' + r.y.toFixed(2) + 'px;width:' + r.w.toFixed(2) + 'px;height:' + r.h.toFixed(2) + 'px';
		});
		var lw = stack ? bw : Math.min(bw, hh * 1.5), logo = { x: (W - lw) / 2, y: top, w: lw, h: lw * 98.86 / 305.55 }, box = {}, c2;
		mast.style.left = logo.x + 'px'; mast.style.top = logo.y + 'px'; mast.style.width = lw + 'px';
		box.dx = stack ? 0 : off * s;
		if (stack) {
			// the cap touches the foot of line 2, the shirt runs behind the last word; with the logo it steps down a little
			cap = top + lh + ch * 1.26;
			h = Math.min((rs[4].y - cap) / (0.635 - 0.0734), W * 1.72);
			box.A = at(cap, h);
			c2 = logo.y + logo.h * 0.72;
			box.B = at(c2, Math.min(h, (H - foot - c2) / 0.9));
		} else {
			cap = top + lh * 0.7;
			box.A = at(cap, (H - cap) / 0.915);
			c2 = logo.y + logo.h * 0.6;
			box.B = at(c2, (H - c2) / 0.915);
		}
		root.style.setProperty('--cv-x', x0.toFixed(1) + 'px');
		var hdr = document.querySelector('.site-header');
		if (hdr) hdr.style.setProperty('--cv-lw', bw.toFixed(1) + 'px');
		return (API.L = { W: W, H: H, stack: stack, rs: rs, logo: logo, box: box, head: { x: x0, y: top, w: bw, h: rs[4].y - top } });
	};

	/* ---------- the still ASCII ---------- */
	var cv = inn.querySelector('canvas.bust-pre'), map = null, mw = 0, mh = 0;
	// must match cover.js: the bake's aspect, glyph ramp, cell size, ink
	var A = 1.4, RAMP = ' .:-=+*#%@', CW = 5.2, CH = 8.9, INK = '#111110';
	function draw() {
		if (!map || !cv || cv.hidden) return;
		var L = API.L, D = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(L.W * D), h = Math.round(L.H * D), g = cv.getContext('2d');
		if (cv.width !== w) cv.width = w;
		if (cv.height !== h) cv.height = h;
		g.clearRect(0, 0, w, h);
		var b = L.box.A, ih = b.h * D, iw = ih * A, ox = (L.W / 2 + L.box.dx) * D - iw / 2, oy = b.t * D, cw = CW * D, ch = CH * D;
		var bot = Math.min(L.H, b.t + b.h * 0.985) * D, veil = b.h * (L.stack ? 0.2 : 0.15) * D;
		// glyph atlas in cover.js: 86px type in a 64 × 110 cell, centred 4px below the middle
		g.font = '500 ' + (86 * ch / 110).toFixed(2) + 'px "Geist Mono", ui-monospace, Menlo, monospace';
		g.textAlign = 'center'; g.textBaseline = 'middle';
		// rows count from the canvas bottom, like gl_FragCoord
		var c0 = Math.max(0, Math.floor(ox / cw)), c1 = Math.min(Math.ceil(w / cw), Math.ceil((ox + iw) / cw));
		var r0 = Math.max(0, Math.floor((h - oy - ih) / ch)), r1 = Math.min(Math.ceil(h / ch), Math.ceil((h - oy) / ch)), pass, row, col;
		// the paper behind the characters first, so the letters of the headline don't show through the face
		for (pass = 0; pass < 2; pass++) {
			for (row = r0; row < r1; row++) {
				var y = h - (row + 0.5) * ch, v = (y - oy) / ih, fade = Math.min(1, Math.max(0, (bot - y) / veil));
				if (v < 0 || v >= 1 || fade <= 0) continue;
				var my = Math.floor(v * mh) * mw;
				g.globalAlpha = fade;
				g.fillStyle = pass ? INK : '#F5F4EF';
				for (col = c0; col < c1; col++) {
					var cx = (col + 0.5) * cw, u = (cx - ox) / iw;
					if (u < 0 || u >= 1) continue;
					var p = (my + Math.floor(u * mw)) * 4;
					if (map[p + 3] < 128) continue;
					if (!pass) { g.fillRect(cx - cw / 2 - 0.5, y - ch / 2 - 0.5, cw + 1, ch + 1); continue; }
					var k = Math.floor((1 - Math.pow(Math.min(1, Math.max(0, (map[p] / 255 - 0.17) / 0.72)), 1.6)) * (RAMP.length - 1) + 0.5);
					if (k > 0) g.fillText(RAMP[k], cx, y + ch * 4 / 110);
				}
			}
		}
		cv.classList.add('on');
	}
	function all() { API.layout(); draw(); }
	API.layout();
	API.still = draw;
	window.addEventListener('resize', all);
	window.addEventListener('load', all);
	if (!cv || !cv.getContext) return;
	var img = new Image();
	img.onload = function () {
		var t = document.createElement('canvas'); t.width = mw = img.naturalWidth; t.height = mh = img.naturalHeight;
		var tg = t.getContext('2d'); tg.drawImage(img, 0, 0);
		try { map = tg.getImageData(0, 0, mw, mh).data; } catch (e) { return; }
		draw();
		if (document.fonts && document.fonts.load) document.fonts.load('500 10px "Geist Mono"').then(draw, function () {});
	};
	img.src = cv.getAttribute('data-src');
})();
