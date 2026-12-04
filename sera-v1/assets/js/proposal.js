/* Sera · private proposals. Progressive enhancement only: every form also works without JS.
   The access check, records and terms all live on the server (inc/proposals.php). */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');

  var PREVIEW = root.hasAttribute('data-preview');
  // tidy the address after opening (?open=… is only there to skip page caches)
  if (/[?&]open=/.test(window.location.search) && window.history && history.replaceState) {
    history.replaceState(null, '', window.location.pathname + window.location.hash);
  }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PT = /^pt/i.test(root.getAttribute('lang') || '');
  var LOCALE = PT ? 'pt-BR' : 'en-GB';

  var MSG = {
    code: "That code doesn't match. Please try again.",
    locked: 'Too many attempts. Please try again later.',
    unavailable: "This proposal isn't available right now.",
    session: 'Your session has ended. Reload the page and enter your code again.',
    token: 'Your session has ended. Reload the page and enter your code again.',
    origin: 'This request was blocked. Reload the page and try again.',
    email: 'Enter a valid work email, like name@company.com.',
    name: 'Enter your full name.',
    confirm: 'Tick the confirmation box to accept the proposal.',
    version: 'This proposal was updated. Reload the page to review the current version.',
    save: "Your acceptance wasn't saved. Please try again.",
    busy: 'Too many requests. Please wait a moment and try again.',
    expired: 'This proposal is no longer open for acceptance. Send me a message below and I\u2019ll prepare an updated one.',
    'q-email': 'Enter a valid email so I can reply.',
    'q-message': 'Write a message before sending.',
    'q-long': 'Keep the message under 4,000 characters.',
    'q-save': "Your message wasn't sent. Please try again.",
    network: "Couldn't reach the server. Check your connection and try again.",
    unknown: 'Something went wrong. Please try again.',
    package: 'Choose a package.',
    digits: 'Enter all four digits.',
    opening: 'Opening the proposal\u2026',
    asked: 'Your message has been received. I\u2019ll get back to you shortly.',
    accepted: 'Accepted'
  };
  if (PT) {
    MSG = {
      code: 'Esse código não confere. Tente de novo.',
      locked: 'Muitas tentativas. Tente de novo mais tarde.',
      unavailable: 'Esta proposta não está disponível agora.',
      session: 'Sua sessão terminou. Recarregue a página e digite o código de novo.',
      token: 'Sua sessão terminou. Recarregue a página e digite o código de novo.',
      origin: 'Este pedido foi bloqueado. Recarregue a página e tente de novo.',
      email: 'Digite um e-mail válido, como nome@clinica.com.br.',
      name: 'Digite o nome completo de quem vai assinar.',
      confirm: 'Marque a confirmação para seguir.',
      version: 'Esta proposta mudou. Recarregue a página para ver a versão atual.',
      save: 'Sua escolha não foi salva. Tente de novo.',
      busy: 'Muitas tentativas seguidas. Espere um pouco e tente de novo.',
      expired: 'Esta proposta não está mais aberta. Me mande uma mensagem abaixo e eu preparo uma nova.',
      'q-email': 'Digite um e-mail válido para eu responder.',
      'q-message': 'Escreva a mensagem antes de enviar.',
      'q-long': 'A mensagem pode ter até 4.000 caracteres.',
      'q-save': 'Sua mensagem não foi enviada. Tente de novo.',
      network: 'Não consegui falar com o servidor. Confira a conexão e tente de novo.',
      unknown: 'Algo deu errado. Tente de novo.',
      package: 'Escolha um dos três pacotes.',
      digits: 'Digite os quatro dígitos.',
      opening: 'Abrindo a proposta\u2026',
      asked: 'Recebi sua mensagem. Respondo em breve.',
      accepted: 'Escolha registrada'
    };
  }
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ---------- network (real endpoint, or a stand-in in the static preview) ---------- */
  function send(form) {
    if (PREVIEW) { return previewSend(form); }
    return fetch(form.getAttribute('action').split('#')[0], {
      method: 'POST',
      body: new FormData(form),
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    }).then(function (r) {
      return r.json().catch(function () { return { ok: false, error: 'unknown' }; });
    }, function () { return { ok: false, error: 'network' }; });
  }

  function previewSend(form) {
    var fd = new FormData(form);
    var act = fd.get('sera_action');
    return new Promise(function (done) {
      setTimeout(function () {
        if (act === 'unlock') {
          done(String(fd.get('code')) === '0000' ? { ok: false, error: 'code' } : { ok: true });
        } else {
          done({ ok: true });
        }
      }, 650);
    });
  }

  function busy(btn, on) {
    if (!btn) { return; }
    btn.classList.toggle('is-busy', on);
    btn.disabled = on;
    btn.setAttribute('aria-busy', on ? 'true' : 'false');
  }

  /* ---------- gate ---------- */
  var gate = $('[data-prop-form="unlock"]');
  if (gate) {
    var code = $('#gate-code', gate);
    var msg = $('#gate-msg', gate);
    var card = gate.closest('.gate-card');
    code.addEventListener('input', function () {
      var v = code.value.replace(/\D/g, '').slice(0, 4);
      if (v !== code.value) { code.value = v; }
      code.removeAttribute('aria-invalid');
      if (msg.classList.contains('is-error')) { msg.textContent = ''; msg.classList.remove('is-error'); }
      if (v.length === 4 && !code.disabled) { gate.requestSubmit ? gate.requestSubmit() : gate.submit(); }
    });
    gate.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = $('button[type="submit"]', gate);
      if (!/^\d{4}$/.test(code.value)) {
        fail(MSG.digits);
        return;
      }
      busy(btn, true);
      send(gate).then(function (res) {
        if (res.ok) {
          msg.textContent = MSG.opening;
          if (PREVIEW) { previewOpen(); busy(btn, false); return; }
          // a URL with a fresh query string is never served from a page cache
          window.location.replace(window.location.pathname + '?open=' + Date.now());
          return;
        }
        busy(btn, false);
        fail(MSG[res.error] || MSG.unknown);
        if (res.error === 'locked' || res.error === 'unavailable') {
          code.disabled = true;
          btn.disabled = true;
        }
      });
    });
    function fail(text) {
      msg.textContent = text;
      msg.classList.add('is-error');
      code.setAttribute('aria-invalid', 'true');
      code.select();
      if (!reduce && card) {
        card.classList.remove('gate-shake');
        void card.offsetWidth;
        card.classList.add('gate-shake');
      }
    }
  }

  function previewOpen() {
    var g = $('[data-preview-gate]');
    var p = $('[data-preview-page]');
    if (!g || !p) { return; }
    g.hidden = true;
    p.hidden = false;
    document.title = p.getAttribute('data-title') || document.title;
    window.scrollTo(0, 0);
    var h = $('#hero-title');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    initPage();
  }

  /* ---------- proposal page ---------- */
  var started = false;
  function initPage() {
    if (started || !$('.p-hero')) { return; }
    started = true;
    if (PREVIEW && $('[data-preview-page]') && $('[data-preview-page]').hidden) { started = false; return; }

    // Sticky bar state: scrolled, dark over the investment block, current section.
    var bar = $('[data-prop-bar]');
    var darks = $$('[data-dark]');
    var links = $$('.p-bar-nav a');
    function onScroll() {
      if (!bar) { return; }
      bar.classList.toggle('is-scrolled', window.scrollY > 8);
      bar.classList.toggle('is-dark', darks.some(function (d) {
        var r = d.getBoundingClientRect();
        return r.top < 40 && r.bottom > 40;
      }));
      var here = null;
      links.forEach(function (a) {
        var s = $(a.getAttribute('href'));
        if (s && s.getBoundingClientRect().top < window.innerHeight * 0.35) { here = a; }
      });
      links.forEach(function (a) {
        var on = a === here;
        a.classList.toggle('is-here', on);
        if (on) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); }
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // The one orchestrated moment: the ten-day ruler draws in when it reaches the viewport.
    var ruler = $('.p-ruler');
    if (ruler) {
      if (reduce || !('IntersectionObserver' in window)) {
        ruler.classList.add('is-in');
      } else {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { ruler.classList.add('is-in'); io.disconnect(); }
          });
        }, { threshold: 0.35 });
        io.observe(ruler);
      }
    }

    // Work deck: cards are dealt into the row once, then lean towards the pointer a little.
    var deck = $('[data-deck]');
    if (deck) {
      var deal = function () {
        deck.classList.add('is-in');
        setTimeout(function () { deck.classList.add('is-dealt'); }, reduce ? 0 : 1500);
      };
      if (reduce || !('IntersectionObserver' in window)) {
        deal();
      } else {
        var dio = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { deal(); dio.disconnect(); }
          });
        }, { threshold: 0.3 });
        dio.observe(deck);
      }
      // Case covers are the portfolio's own animated mockups: arm them like the home does
      // (mockups.css runs the loops only while .is-live).
      if (!reduce && 'IntersectionObserver' in window) {
        var stages = $$('.mk-anim', deck);
        stages.forEach(function (st) {
          $$('.device, .browser, .mk-depth', st).forEach(function (f, i) { f.style.setProperty('--mk-i', String(Math.min(i, 6))); });
          st.classList.add('mk-armed');
        });
        var live = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting && en.intersectionRatio >= 0.3) { en.target.classList.add('is-in'); }
            en.target.classList.toggle('is-live', !document.hidden && en.isIntersecting && en.intersectionRatio >= 0.5);
          });
        }, { threshold: [0, 0.3, 0.5, 0.8, 1] });
        stages.forEach(function (st) { live.observe(st); });
      }
      var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      if (fine && !reduce) {
        $$('.p-card', deck).forEach(function (card) {
          card.addEventListener('pointermove', function (e) {
            var r = card.getBoundingClientRect();
            var x = (e.clientX - r.left) / r.width;
            var y = (e.clientY - r.top) / r.height;
            card.style.setProperty('--ry', ((x - 0.5) * 6).toFixed(2) + 'deg');
            card.style.setProperty('--rx', ((0.5 - y) * 5).toFixed(2) + 'deg');
            card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
            card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
          });
          card.addEventListener('pointerleave', function () {
            card.style.setProperty('--rx', '0deg');
            card.style.setProperty('--ry', '0deg');
          });
        });
      }
    }

    // The note comes into focus (blur to sharp) the first time it is on screen.
    $$('[data-focus]').forEach(function (el) {
      if (reduce || !('IntersectionObserver' in window)) { el.classList.add('is-in'); return; }
      var fio = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { el.classList.add('is-in'); fio.disconnect(); }
      }, { threshold: 0.25 });
      fio.observe(el);
    });

    // Each price comes into focus digit by digit, once, when most of it is on screen.
    $$('[data-price]').forEach(function (price) {
      var box = price.closest('.p-invest-price');
      var showPrice = function () { price.classList.add('is-in'); if (box) { box.classList.add('is-in'); } };
      if (reduce || !('IntersectionObserver' in window)) {
        showPrice();
      } else {
        var pio = new IntersectionObserver(function (en) {
          if (en[0].isIntersecting) { showPrice(); pio.disconnect(); }
        }, { threshold: 0.6 });
        pio.observe(price);
      }
    });

    // "Choose this package" buttons pick it in the form below (the link still scrolls without JS).
    $$('[data-pick]').forEach(function (a) {
      a.addEventListener('click', function () {
        var r = $('[data-prop-form="accept"] input[name="package"][value="' + a.getAttribute('data-pick') + '"]');
        if (!r) { return; }
        r.checked = true;
        r.dispatchEvent(new Event('change', { bubbles: true }));
        var opt = r.closest('.p-pick-opt');
        if (opt && !reduce) { opt.classList.remove('is-flash'); void opt.offsetWidth; opt.classList.add('is-flash'); }
      });
    });

    // Token demo.
    var demo = $('[data-prop-demo]');
    if (demo) {
      var screens = $('.p-demo-screens', demo);
      $$('.p-sw', demo).forEach(function (b) {
        b.addEventListener('click', function () {
          $$('.p-sw', demo).forEach(function (o) {
            var on = o === b;
            o.classList.toggle('is-on', on);
            o.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          screens.setAttribute('data-demo-theme', b.getAttribute('data-theme'));
        });
      });
    }

    // Questions: collapsed behind "I have questions" until asked for (always open without JS).
    var qs = $('[data-questions]');
    var opener = $('[data-open-questions]');
    var qOk = $('[data-q-ok]');
    var keepOpen = !opener || location.hash === '#questions' || (qOk && qOk.classList.contains('is-on')) || ($('[data-err]', qs) && $('[data-err]', qs).textContent.trim() !== '');
    if (qs && !keepOpen) {
      qs.classList.add('is-closed');
      opener.setAttribute('aria-expanded', 'false');
    }
    if (opener && qs) {
      opener.addEventListener('click', function (e) {
        e.preventDefault();
        qs.classList.remove('is-closed');
        opener.setAttribute('aria-expanded', 'true');
        qs.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        var t = $('#q-msg');
        if (t) { setTimeout(function () { t.focus({ preventScroll: true }); }, reduce ? 0 : 350); }
      });
    }

    // FAQ: one answer open at a time (native via name="faq"; this covers older browsers).
    $$('.p-faq-item').forEach(function (d) {
      d.addEventListener('toggle', function () {
        if (d.open) { $$('.p-faq-item').forEach(function (o) { if (o !== d && o.open) { o.open = false; } }); }
      });
    });

    wirePass();
    $$('[data-prop-form="accept"], [data-prop-form="question"]').forEach(wireForm);
  }

  // First Monday at least N business days away (matches the server's estimate; N = 2 unless set).
  function kickoff(days) {
    var d = new Date(), n = days || 2;
    while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) { n--; } }
    while (d.getDay() !== 1) { d.setDate(d.getDate() + 1); }
    return d.toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' }).replace('.', '').replace(' de ', ' ');
  }

  // The pass catches the light under the pointer.
  function wirePass() {
    var vip = $('[data-vip]');
    if (!vip || reduce || !(window.matchMedia && window.matchMedia('(hover: hover)').matches)) { return; }
    vip.addEventListener('pointermove', function (e) {
      var r = vip.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      vip.style.setProperty('--ry', ((x - 0.5) * 14).toFixed(2) + 'deg');
      vip.style.setProperty('--rx', ((0.5 - y) * 10).toFixed(2) + 'deg');
      vip.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      vip.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    });
    vip.addEventListener('pointerleave', function () {
      vip.style.setProperty('--rx', '0deg'); vip.style.setProperty('--ry', '0deg');
      vip.style.setProperty('--mx', '30%'); vip.style.setProperty('--my', '30%');
    });
  }

  function wireForm(form) {
    var kind = form.getAttribute('data-prop-form');
    var err = $('[data-err]', form);
    var btn = $('button[type="submit"]', form);
    var sending = false;

    $$('input, textarea', form).forEach(function (el) {
      el.addEventListener('input', function () { el.removeAttribute('aria-invalid'); });
      el.addEventListener('change', function () {
        el.removeAttribute('aria-invalid');
        var fs = el.closest('fieldset');
        if (fs) { fs.removeAttribute('aria-invalid'); }
      });
    });
    var pick = $('.p-pick', form);
    function picked() { return $('input[name="package"]:checked', form); }

    function show(code, field) {
      err.textContent = MSG[code] || MSG.unknown;
      $$('[aria-invalid]', form).forEach(function (el) { el.removeAttribute('aria-invalid'); });
      if (field) {
        field.setAttribute('aria-invalid', 'true');
        (field.tagName === 'FIELDSET' ? $('input', field) : field).focus();
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) { return; }
      err.textContent = '';
      var email = $('[name="email"]', form);
      if (kind === 'accept') {
        var name = $('[name="name"]', form);
        var ok = $('[name="confirm"]', form);
        if (pick && !picked()) { return show('package', pick); }
        if (!name.value.trim()) { return show('name', name); }
        if (!EMAIL.test(email.value.trim())) { return show('email', email); }
        if (!ok.checked) { return show('confirm', ok); }
      } else {
        var m = $('[name="message"]', form);
        if (!EMAIL.test(email.value.trim())) { return show('q-email', email); }
        if (!m.value.trim()) { return show('q-message', m); }
        if (m.value.length > 4000) { return show('q-long', m); }
      }
      sending = true;
      busy(btn, true);
      send(form).then(function (res) {
        sending = false;
        busy(btn, false);
        if (!res.ok) {
          var map = { email: email, 'q-email': email, name: $('[name="name"]', form), confirm: $('[name="confirm"]', form), 'q-message': $('[name="message"]', form), 'q-long': $('[name="message"]', form), package: pick };
          show(res.error, map[res.error] || null);
          return;
        }
        if (kind === 'accept') {
          // Saved on the server: the form card turns over and becomes the pass.
          var flip = $('[data-flip]'), back = $('[data-done]'), front = $('.p-flip-front');
          var who = $('[name="name"]', form).value.trim();
          var nm = $('[data-vip-name]');
          if (nm && who) { nm.textContent = who; }
          var kick = $('[data-vip-kick]');
          if (kick) { kick.textContent = kickoff(parseInt(kick.getAttribute('data-kick-days'), 10) || 2); }
          var first = (who.split(/\s+/)[0]) || (PT ? '' : 'Alex');
          var title = $('[data-done-title]');
          if (title) { title.textContent = PT ? 'Obrigado' + (first ? ', ' + first : '') + '. Sua escolha foi registrada.' : 'Thank you, ' + first + '. Your acceptance has been recorded.'; }
          var chosen = picked();
          if (chosen) {
            $$('[data-vip-pkg], [data-done-pkg]').forEach(function (el) { el.textContent = chosen.getAttribute('data-name'); });
            var amt = $('[data-done-amount]');
            if (amt) { amt.textContent = chosen.getAttribute('data-amount'); }
          }
          var when = $('[data-done-when]');
          if (when) {
            var now = new Date();
            when.textContent = PT
              ? now.toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' }).replace('.', '').replace(' de ', ' ')
              : now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) + ', ' +
                now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';
          }
          if (front) { front.setAttribute('aria-hidden', 'true'); front.setAttribute('inert', ''); }
          if (back) { back.removeAttribute('aria-hidden'); }
          var cta = $('.p-bar-cta');
          if (cta) { cta.textContent = MSG.accepted; }
          var qs = $('[data-questions]');
          var settle = function () {
            if (!flip) { return; }
            flip.classList.remove('is-flipping');
            flip.classList.add('is-flipped');
            if (back) { back.focus({ preventScroll: true }); }
            // after the turn: the questions form goes away (it isn't needed once accepted)
            if (qs) {
              qs.classList.add('is-gone');
              setTimeout(function () { qs.remove(); }, reduce ? 0 : 420);
            }
            var opener = $('[data-open-questions]');
            if (opener) { opener.remove(); }
          };
          if (!flip || reduce) {
            settle();
          } else {
            var inner = $('[data-flip-inner]');
            var done = false;
            var finish = function (e) { if (done || (e && e.animationName !== 'p-rot')) { return; } done = true; settle(); };
            if (inner) { inner.addEventListener('animationend', finish); }
            setTimeout(finish, 1500); // in case animationend never fires
            requestAnimationFrame(function () { flip.classList.add('is-flipping'); });
          }
        } else {
          var qOk = $('[data-q-ok]');
          qOk.textContent = MSG.asked;
          qOk.classList.add('is-on');
          $('[name="message"]', form).value = '';
          qOk.setAttribute('tabindex', '-1');
          qOk.focus();
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPage);
  } else {
    initPage();
  }
})();
