/* Daymark site script: menu, copy, finder, live ledgers, source previews, close-band sun. No dependencies. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  // Logo build plays once per visit.
  try { sessionStorage.setItem('dm-logo', '1'); } catch (e) {}

  // ---------- services menu ----------
  var menu = document.querySelector('.menu');
  if (menu) {
    document.addEventListener('click', function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { menu.open = false; }); });
  }

  // ---------- copy email ----------
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    var status = document.querySelector('[data-copy-status]');
    if (!navigator.clipboard) { btn.hidden = true; return; }
    btn.addEventListener('click', function () {
      navigator.clipboard.writeText(btn.dataset.copy).then(
        function () { status.textContent = 'Address copied.'; },
        function () { status.textContent = 'Copying failed. The address is ' + btn.dataset.copy + '.'; });
    });
  });

  // ---------- home finder and search ----------
  var finder = document.querySelector('[data-finder]');
  if (finder) {
    var links = finder.querySelectorAll('[data-area]');
    var panels = finder.querySelectorAll('.panel');
    var out = document.getElementById('results');
    var lead = out.dataset.lead;
    finder.classList.add('is-tabbed');
    var show = function (slug, animate) {
      panels.forEach(function (p) {
        var on = p.id === 'p-' + slug;
        p.hidden = !on;
        p.classList.toggle('is-entering', on && animate && !reduce.matches);
      });
      links.forEach(function (l) { if (l.dataset.area === slug) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
    };
    links.forEach(function (l) { l.addEventListener('click', function (e) { e.preventDefault(); show(l.dataset.area, true); }); });
    var start = location.hash.indexOf('#p-') === 0 ? location.hash.slice(3) : lead;
    show(document.getElementById('p-' + start) ? start : lead, false);

    var items = JSON.parse(document.getElementById('search-index').textContent);
    var q = document.getElementById('q');
    var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    q.addEventListener('input', function () {
      var terms = q.value.toLowerCase().split(/\s+/).filter(Boolean);
      if (!terms.length) { out.hidden = true; finder.hidden = false; out.innerHTML = ''; return; }
      var hits = items.filter(function (it) {
        var hay = (it.n + ' ' + it.d + ' ' + it.a + ' ' + it.k).toLowerCase();
        return terms.every(function (t) { return hay.indexOf(t) !== -1; });
      });
      finder.hidden = true; out.hidden = false;
      out.innerHTML = hits.length
        ? '<p class="results__count">' + hits.length + (hits.length === 1 ? ' service' : ' services') + '</p><ul>' + hits.slice(0, 12).map(function (it, i) {
            return '<li style="--i:' + i + '"><a href="' + it.h + '"><b>' + esc(it.n) + '</b><span>' + esc(it.a) + '</span></a><p>' + esc(it.d) + '</p></li>';
          }).join('') + '</ul>'
        : '<p class="results__none">Nothing matches “' + esc(q.value) + '”. <a href="' + out.dataset.noneHref + '">Email us what you need</a> and we will tell you plainly whether we can do it.</p>';
    });
  }

  // ---------- source previews: anchor each popover to its citation ----------
  document.querySelectorAll('.cite[popovertarget]').forEach(function (btn) {
    var pop = document.getElementById(btn.getAttribute('popovertarget'));
    if (!pop || typeof pop.showPopover !== 'function') return;
    pop.addEventListener('toggle', function (e) {
      if (e.newState !== 'open') return;
      var r = btn.getBoundingClientRect();
      var w = Math.min(340, window.innerWidth - 32);
      var left = Math.min(Math.max(16, r.left + r.width / 2 - w / 2), window.innerWidth - w - 16);
      var below = r.bottom + 10;
      var h = pop.offsetHeight;
      var top = below + h > window.innerHeight - 16 ? Math.max(16, r.top - h - 10) : below;
      pop.style.setProperty('--left', left + 'px');
      pop.style.setProperty('--top', top + 'px');
      pop.classList.add('is-anchored');
    });
    window.addEventListener('scroll', function () { if (pop.matches(':popover-open')) pop.hidePopover(); }, { passive: true });
  });

  // ---------- live ledger: scan, flag, verify, sign off ----------
  var ICONS = {
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>',
    wait: '<path d="M12 3.5l9 16H3z"/><path d="M12 9.5v5"/><path d="M12 16.5v1.75"/>',
    flag: '<path d="M6 21V3.5"/><path d="M6 4.5h12l-3 4 3 4H6"/>',
    ok: '<path d="M4.5 12.5l4.5 4.5L19.5 6.5"/>'
  };
  var FINAL_ICON = { ok: 'ok', wait: 'wait', bad: 'flag' };
  var svg = function (name) { return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[name] + '</svg>'; };

  function setStatus(el, kind, iconName, text, draw) {
    el.className = 'status status--' + kind + (draw ? ' is-draw' : '');
    el.innerHTML = svg(iconName) + '<span>' + text + '</span>';
  }

  function liveLedger(fig) {
    var rows = Array.prototype.slice.call(fig.querySelectorAll('tbody tr'));
    var body = fig.querySelector('.check__body');
    var stateEl = fig.querySelector('[data-state]');
    var toggle = fig.querySelector('[data-loop-toggle]');
    if (!rows.length || !body || !stateEl) return;
    var finalState = stateEl.textContent;
    var finals = rows.map(function (tr) { var s = tr.querySelector('.status'); return { kind: tr.dataset.final, text: s.dataset.text }; });
    var scan = document.createElement('div');
    scan.className = 'check__scan';
    scan.setAttribute('aria-hidden', 'true');
    body.appendChild(scan);

    var s = { seen: false, hover: false, focus: false, held: false };
    var token = 0, waiters = [];
    var running = function () { return s.seen && !s.hover && !s.focus && !s.held && !reduce.matches; };

    var restore = function () {
      rows.forEach(function (tr, i) {
        tr.className = 'is-done';
        setStatus(tr.querySelector('.status'), finals[i].kind, FINAL_ICON[finals[i].kind] || 'ok', finals[i].text, false);
      });
      stateEl.textContent = finalState;
      scan.classList.remove('is-on');
      fig.classList.remove('is-live');
    };
    // Whenever the ledger is not running (hover, focus, Pause, off-screen, reduced motion) it shows its finished state.
    var sync = function () {
      var run = running();
      fig.classList.toggle('is-paused', !run);
      toggle.textContent = s.held ? 'Play' : 'Pause';
      toggle.setAttribute('aria-pressed', s.held ? 'true' : 'false');
      if (!run) { token++; restore(); }
      else { var w = waiters; waiters = []; w.forEach(function (f) { f(); }); }
    };
    var gate = function () { return running() ? Promise.resolve() : new Promise(function (r) { waiters.push(r); }); };

    toggle.hidden = false;
    toggle.addEventListener('click', function () { s.held = !s.held; sync(); });
    fig.addEventListener('pointerenter', function () { s.hover = true; sync(); });
    fig.addEventListener('pointerleave', function () { s.hover = false; sync(); });
    fig.addEventListener('focusin', function (e) { if (e.target !== toggle) { s.focus = true; sync(); } });
    fig.addEventListener('focusout', function (e) { if (!fig.contains(e.relatedTarget)) { s.focus = false; sync(); } });
    new IntersectionObserver(function (es) { s.seen = es[0].isIntersecting; sync(); }, { threshold: 0.25 }).observe(fig);
    reduce.addEventListener('change', sync);

    var place = function (tr) {
      scan.style.setProperty('--y', tr.offsetTop + 'px');
      scan.style.setProperty('--h', tr.offsetHeight + 'px');
    };

    async function cycle(my) {
      var live = function () { return my === token && running(); };
      var step = function (ms) { return wait(ms).then(function () { if (!live()) throw 0; }); };
      fig.classList.add('is-live');
      rows.forEach(function (tr) { tr.className = 'is-queued'; setStatus(tr.querySelector('.status'), 'queue', 'clock', 'Queued', false); });
      stateEl.textContent = rows.length + ' in queue';
      await step(700);
      scan.classList.add('is-on');
      for (var i = 0; i < rows.length; i++) {
        var tr = rows[i], st = tr.querySelector('.status'), f = finals[i];
        place(tr);
        stateEl.textContent = 'Checking ' + (i + 1) + ' of ' + rows.length;
        tr.className = 'is-read';
        setStatus(st, 'checking', 'search', 'Checking', false);
        await step(800);
        if (f.kind !== 'ok') {
          setStatus(st, f.kind === 'bad' ? 'bad' : 'wait', f.kind === 'bad' ? 'flag' : 'wait', f.kind === 'bad' ? 'Mismatch' : 'Exception', false);
          await step(800);
        }
        tr.className = 'is-done';
        setStatus(st, f.kind, FINAL_ICON[f.kind] || 'ok', f.text, f.kind === 'ok');
        await step(450);
      }
      scan.classList.remove('is-on');
      stateEl.textContent = finalState;
      await step(4200);
    }

    (async function loop() {
      for (;;) {
        await gate();
        await wait(600);
        if (!running()) continue;
        try { await cycle(token); } catch (e) { /* interrupted: sync() already restored the finished state */ }
      }
    })();
    sync();
  }
  if (!reduce.matches && 'IntersectionObserver' in window) document.querySelectorAll('.check[data-live]').forEach(liveLedger);

  // ---------- close band: the sun rises once ----------
  var mer = document.querySelectorAll('.meridian');
  if ('IntersectionObserver' in window && !reduce.matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.5 });
    mer.forEach(function (m) { m.classList.add('is-armed'); io.observe(m); });
  }
})();
