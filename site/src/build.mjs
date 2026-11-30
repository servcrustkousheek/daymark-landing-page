// Daymark static site build. No dependencies.
// Usage: node site/src/build.mjs          (production: clean URLs like /insurance/)
//        node site/src/build.mjs --local  (links end in index.html so files open straight from disk)
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CONTACT_EMAIL = 'da26m607@smail.iitm.ac.in';
const SITE = 'https://trydaymark.in';
const YEAR = 2026;
const LOCAL = process.argv.includes('--local');

const SRC = dirname(fileURLToPath(import.meta.url));
const OUT = join(SRC, '..');

// ---------- data ----------
const data = JSON.parse(readFileSync(join(SRC, 'areas.json'), 'utf8'));
for (const f of readdirSync(SRC).filter((f) => /^batch-\d+\.json$/.test(f)).sort()) {
  Object.assign(data.areas, JSON.parse(readFileSync(join(SRC, f), 'utf8')));
}
const ORDER = data.groups.flatMap((g) => g.areas).filter((s) => data.areas[s]);
const AREAS = ORDER.map((slug) => ({ slug, ...data.areas[slug] }));
const bySlug = Object.fromEntries(AREAS.map((a) => [a.slug, a]));
const SERVICE_COUNT = AREAS.reduce((n, a) => n + a.services.length, 0);

// ---------- helpers ----------
const strip = (s) => String(s).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
const attr = (s) => strip(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const page = (root, slug = '') => root + (slug ? `${slug}/` : '') + (LOCAL ? 'index.html' : '');
const abs = (slug = '') => `${SITE}/${slug ? `${slug}/` : ''}`;
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;
const enc = encodeURIComponent;
const mailto = (subject, body) => `mailto:${CONTACT_EMAIL}?subject=${enc(subject)}${body ? `&amp;body=${enc(body)}` : ''}`;
const CALL_BODY = 'Company:\nThe work we want to hand off:\nRough monthly volume:\nTwo times that suit us for a 20-minute call:\n';
const callLink = (topic) => mailto(topic ? `Scoping call: ${topic}` : 'Scoping call', CALL_BODY);

const ICON = {
  flag: '<path d="M6 21V3.5"/><path d="M6 4.5h12l-3 4 3 4H6"/>',
  ok: '<path d="M4.5 12.5l4.5 4.5L19.5 6.5"/>',
  wait: '<path d="M12 3.5l9 16H3z"/><path d="M12 9.5v5"/><path d="M12 16.5v1.75"/>',
  sign: '<path d="M3.5 20.5h17"/><path d="M6 17.5v-3l9.5-9.5 3 3-9.5 9.5z"/>',
  region: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.25"/>',
  lock: '<path d="M5 10.5h14v10H5z"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
  doc: '<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4"/><path d="M9 13h6"/><path d="M9 16.5h6"/>',
  reviewer: '<circle cx="12" cy="8" r="3.75"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>',
  chevron: '<path d="M6 9.5l6 6 6-6"/>',
};
const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;
const STATUS_ICON = { ok: 'ok', wait: 'wait', bad: 'flag' };

// ---------- shared chrome ----------
function head({ root, title, description, path = '', jsonld = [] }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${attr(title)}</title>
  <meta name="description" content="${attr(description)}">
  <link rel="canonical" href="${abs(path)}">
  <meta name="theme-color" content="#F2F4F6" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#0E1924" media="(prefers-color-scheme: dark)">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Daymark">
  <meta property="og:title" content="${attr(title)}">
  <meta property="og:description" content="${attr(description)}">
  <meta property="og:url" content="${abs(path)}">
  <meta property="og:image" content="${SITE}/assets/lockup-horizontal-1024.png">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${root}assets/app-icon-180.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400&family=IBM+Plex+Sans:wght@400;500;600&display=swap">
  <link rel="stylesheet" href="${root}styles.css">
  <script>document.documentElement.classList.add('js');</script>
  ${jsonld.map(ld).join('\n  ')}
</head>`;
}

const logo = (root, w, h) => `<picture>
          <source srcset="${root}assets/lockup-horizontal-reversed.svg" media="(prefers-color-scheme: dark)">
          <img src="${root}assets/lockup-horizontal.svg" width="${w}" height="${h}" alt="Daymark">
        </picture>`;

function nav(root, current = '') {
  const cols = data.groups.map((g) => `<div class="menu__col">
              <p class="menu__group">${g.name}</p>
              <ul>${g.areas.filter((s) => bySlug[s]).map((s) => `
                <li><a href="${page(root, s)}"${s === current ? ' aria-current="page"' : ''}>${bySlug[s].name}</a></li>`).join('')}
              </ul>
            </div>`).join('\n            ');
  return `<a class="skip" href="#main">Skip to content</a>
  <header class="nav">
    <div class="container nav__row">
      <a class="nav__brand" href="${page(root)}" aria-label="Daymark home">
        ${logo(root, 142, 40)}
      </a>
      <nav class="nav__links" aria-label="Main">
        <details class="menu">
          <summary>Services ${icon('chevron')}</summary>
          <div class="menu__panel">
            ${cols}
            <p class="menu__extra"><a href="${page(root)}#how">How it works</a> <a href="${page(root)}#security">Security</a></p>
          </div>
        </details>
        <a class="nav__link" href="${page(root)}#how">How it works</a>
        <a class="nav__link" href="${page(root)}#security">Security</a>
      </nav>
      <a class="btn btn--quiet nav__cta" href="${callLink()}">Book a scoping call</a>
    </div>
  </header>`;
}

function footer(root) {
  const cols = data.groups.map((g) => `<div>
        <p class="foot__head">${g.name}</p>
        <ul>${g.areas.filter((s) => bySlug[s]).map((s) => `<li><a href="${page(root, s)}">${bySlug[s].name}</a></li>`).join('')}</ul>
      </div>`).join('\n      ');
  return `<footer class="foot">
    <div class="container foot__grid">
      <div class="foot__brand">
        ${logo(root, 114, 32)}
        <p>Outsourced operations, checked before delivery.</p>
      </div>
      ${cols}
      <div>
        <p class="foot__head">Company</p>
        <ul><li><a href="${page(root)}#how">How it works</a></li><li><a href="${page(root)}#security">Security</a></li><li><a href="${page(root, 'privacy')}">Privacy</a></li><li><a href="${page(root, 'terms')}">Terms</a></li><li><a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></li></ul>
      </div>
    </div>
    <div class="container foot__base"><p>© ${YEAR} Daymark</p></div>
  </footer>`;
}

function closeBand(topic, trust = [], steps = true) {
  return `<section class="close" id="book" aria-labelledby="close-title">
      <div class="container close__grid">
        <h2 id="close-title">What do you keep redoing?</h2>
        <div class="close__body">
          ${steps ? `<ol class="close__steps">
            <li>Email us the work you want off your desk.</li>
            <li>Scope it with us on a 20-minute call.</li>
            <li>See a sample batch before you commit.</li>
          </ol>` : ''}
          ${trust.length ? `<ul class="close__trust">${trust.map((t) => `<li title="${attr(t.text)}">${icon(/check|match|tie|verif/i.test(t.title) ? 'ok' : 'lock')}<b>${t.title}</b></li>`).join('')}</ul>` : ''}
          <div class="actions">
            <a class="btn btn--band" href="${callLink(topic)}">Book a scoping call</a>
            <button class="btn btn--band-quiet" type="button" data-copy="${CONTACT_EMAIL}">Copy email address</button>
          </div>
          <p class="close__status" data-copy-status aria-live="polite"></p>
        </div>
      </div>
    </section>`;
}

function chain({ compact = false } = {}) {
  const steps = [
    ['Scoping call', 'We agree what done means and how it gets checked.'],
    ['Sample batch', 'Your real work, finished, before you commit.'],
    ['Specialist review', 'Software drafts. A credentialed specialist clears and signs off.'],
    ['Delivered', 'Finished work from a named team, sources traceable.'],
  ];
  return `<ol class="chain__line${compact ? ' chain__line--compact' : ''}" aria-label="How work moves through Daymark">
          ${steps.map(([t, p], i) => `<li${i === steps.length - 1 ? ' class="is-sun"' : ''}><h3>${t}</h3>${compact ? '' : `<p>${p}</p>`}</li>`).join('\n          ')}
        </ol>`;
}

function ledger(sample, slot) {
  const n = sample.columns.length;
  return `<figure class="check" data-slot="${slot}" data-kind="product" data-alt="${attr(`${sample.subtitle} for ${sample.title}, each item checked and cited to its source`)}">
          <div class="check__head">
            <p class="check__meta"><b>${sample.title}</b> <span>${sample.subtitle}</span></p>
            <p class="check__state">${icon('sign')}${sample.state}</p>
          </div>
          <table class="check__table">
            <thead><tr>${sample.columns.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead>
            <tbody>
              ${sample.rows.map((r, i) => `<tr data-reveal style="--i:${i}">${r.cells.map((c, j) => j === 0 ? `<th scope="row">${c}</th>` : `<td data-label="${attr(sample.columns[j])}"><span>${c}</span></td>`).join('')}<td data-label="${attr(sample.columns[n - 1])}"><span class="status status--${r.status}">${icon(STATUS_ICON[r.status] || 'ok')}${r.statusText}</span></td></tr>`).join('\n              ')}
            </tbody>
          </table>
          <figcaption data-keep>${sample.caption}</figcaption>
        </figure>`;
}

const SCRIPT = `<script>
    (function () {
      var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -5% 0px' }) : null;
      document.querySelectorAll('[data-reveal]').forEach(function (el) { io ? io.observe(el) : el.classList.add('is-in'); });

      var menu = document.querySelector('.menu');
      if (menu) {
        document.addEventListener('click', function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
        menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { menu.open = false; }); });
      }

      document.querySelectorAll('[data-copy]').forEach(function (btn) {
        var status = document.querySelector('[data-copy-status]');
        if (!navigator.clipboard) { btn.hidden = true; return; }
        btn.addEventListener('click', function () {
          navigator.clipboard.writeText(btn.dataset.copy).then(function () { status.textContent = 'Address copied.'; }, function () { status.textContent = 'Copying failed. The address is ' + btn.dataset.copy + '.'; });
        });
      });
    })();
  </script>`;

// ---------- home ----------
function home() {
  const root = '';
  const queue = {
    title: 'Example client', subtitle: 'This week’s queue', state: '3 of 4 signed off',
    columns: ['Work', 'Desk', 'Checked against', 'Status'],
    rows: [
      { cells: ['Denied claim reworked and resubmitted', 'Healthcare RCM', '<span class="cite">EOB line 4</span>'], status: 'ok', statusText: 'Signed off' },
      { cells: ['Supplier invoices keyed and matched', 'Back office', '<span class="cite">PO register</span>'], status: 'ok', statusText: 'Signed off' },
      { cells: ['Refund tickets resolved', 'Front office', '<span class="cite">customer reply</span>'], status: 'ok', statusText: 'Signed off' },
      { cells: ['Prior authorization submitted', 'Healthcare RCM', '<span class="cite">payer portal</span>'], status: 'wait', statusText: 'With reviewer' },
    ],
    caption: 'Sample queue for an example client.',
  };
  const compare = [
    ['Who checks the work', 'You do', 'A credentialed specialist, before delivery'],
    ['Who does the work', 'A rotating pool', 'A named team with backup cover'],
    ['Errors', 'Sent back on a spreadsheet', 'Fixed before you see them'],
    ['AI', 'Hidden, or working alone', 'Drafts and flags, a person decides'],
    ['Proof', 'None', 'Every item traceable to its source'],
  ];
  const index = data.groups.map((g) => `<div class="finder__group">
            <p class="finder__label">${g.name}</p>
            <ul>${g.areas.filter((s) => bySlug[s]).map((s) => `
              <li><a href="#p-${s}" data-area="${s}"${s === data.lead[0] ? ' aria-current="true"' : ''}>${bySlug[s].name}</a></li>`).join('')}
            </ul>
          </div>`).join('\n          ');
  const panels = AREAS.map((a) => `<section class="panel" id="p-${a.slug}" aria-labelledby="h-${a.slug}">
            <h3 id="h-${a.slug}">${a.name}</h3>
            <p class="panel__short">${a.short}.</p>
            <ul class="panel__list">${a.services.map((s) => `<li><a href="${page(root, a.slug)}#${s.id}">${s.name}</a></li>`).join('')}</ul>
            <p class="panel__returns">${a.returns}</p>
            <a class="btn btn--quiet" href="${page(root, a.slug)}">See ${a.name.charAt(0).toLowerCase() === a.name.charAt(0) ? a.name : a.name}</a>
          </section>`).join('\n          ');
  const searchIndex = AREAS.flatMap((a) => a.services.map((s) => ({ n: strip(s.name), d: strip(s.does), a: a.name, h: `${page(root, a.slug)}#${s.id}`, k: `${s.id} ${strip(s.returns)} ${a.slug} ${strip(a.short)}` })));
  const org = { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Daymark', url: `${SITE}/`, logo: `${SITE}/assets/lockup-horizontal-1024.png`, email: CONTACT_EMAIL, areaServed: ['US', 'GB'], description: 'Outsourced operations for US and UK businesses: software first pass, credentialed specialist review, finished work with sources traceable.',
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Services', itemListElement: AREAS.map((a) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: a.name, url: abs(a.slug) } })) } };
  const jsonld = [
    { '@context': 'https://schema.org', '@graph': [org, { '@type': 'WebSite', '@id': `${SITE}/#site`, url: `${SITE}/`, name: 'Daymark', publisher: { '@id': `${SITE}/#org` } }] },
  ];
  return `${head({ root, title: 'Daymark: outsourced operations, checked before delivery', description: 'Daymark takes over back office, front office, healthcare RCM, insurance, finance, legal and more for US and UK businesses. Software drafts, a credentialed specialist signs off.', jsonld })}
<body>
  ${nav(root)}
  <main id="main">
    <section class="hero" aria-labelledby="hero-title">
      <div class="container">
        <div class="hero__top">
          <h1 id="hero-title">Outsourced work you won’t have to redo.</h1>
          <div class="hero__side">
            <p class="lead">Software does the first pass; a credentialed specialist signs off every item.</p>
            <div class="actions">
              <a class="btn" href="${callLink()}">Book a scoping call</a>
              <a class="btn btn--quiet" href="#services">Find your service</a>
            </div>
            <p class="note">Twenty minutes, then a sample batch on your real work.</p>
          </div>
        </div>
        <hr class="horizon">
        ${ledger(queue, 'hero')}
      </div>
    </section>

    <section class="compare" aria-labelledby="compare-title">
      <div class="container compare__grid">
        <div class="compare__head">
          <h2 id="compare-title">Why outsourced work gets redone</h2>
          <p>Most vendors leave the checking to you. We do it before delivery.</p>
        </div>
        <table class="compare__table">
          <thead><tr><th scope="col"><span class="visually-hidden">Question</span></th><th scope="col">Typical vendor</th><th scope="col">Daymark</th></tr></thead>
          <tbody>
            ${compare.map(([q, t, d]) => `<tr><th scope="row">${q}</th><td>${t}</td><td>${d}</td></tr>`).join('\n            ')}
          </tbody>
        </table>
      </div>
    </section>

    <section class="finder" id="services" aria-labelledby="finder-title">
      <div class="container">
        <div class="finder__top">
          <h2 id="finder-title">Find the work to hand off</h2>
          <div class="search" role="search">
            <label for="q">Search ${SERVICE_COUNT} services</label>
            <div class="search__field">${icon('search')}<input id="q" type="search" placeholder="Try prior auth, COI or Shopify" autocomplete="off" aria-controls="results"></div>
          </div>
        </div>
        <hr class="horizon">
        <div class="finder__body" data-finder>
          <nav class="finder__index" aria-label="Service areas">
          ${index}
          </nav>
          <div class="finder__panels">
          ${panels}
          </div>
        </div>
        <div class="results" id="results" aria-live="polite" hidden></div>
      </div>
    </section>

    <section class="how" id="how" aria-labelledby="how-title">
      <div class="container">
        <h2 id="how-title">Checked before it reaches you</h2>
        ${chain()}
      </div>
    </section>

    <section class="secure" id="security" aria-labelledby="secure-title">
      <div class="container secure__grid">
        <h2 id="secure-title">No file reaches a laptop</h2>
        <ul class="secure__list">
          <li>${icon('region')}<div><h3>US- or UK-hosted</h3><p>Files stay in the region you choose.</p></div></li>
          <li>${icon('lock')}<div><h3>Zero-download review</h3><p>Specialists work in remote desktops.</p></div></li>
          <li>${icon('doc')}<div><h3>Signed before shared</h3><p>HIPAA BAA, NDA and DPA before any data moves.</p></div></li>
        </ul>
        <p class="secure__note">Daymark is built by engineers from the IITs.</p>
      </div>
    </section>

    ${closeBand('')}
  </main>
  ${footer(root)}
  <script id="search-index" type="application/json">${JSON.stringify(searchIndex).replace(/</g, '\\u003c')}</script>
  <script>
    (function () {
      var finder = document.querySelector('[data-finder]');
      var links = finder.querySelectorAll('[data-area]');
      var panels = finder.querySelectorAll('.panel');
      finder.classList.add('is-tabbed');
      function show(slug, focus) {
        panels.forEach(function (p) { p.hidden = p.id !== 'p-' + slug; });
        links.forEach(function (l) { if (l.dataset.area === slug) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
        if (focus) document.getElementById('h-' + slug).focus({ preventScroll: true });
      }
      links.forEach(function (l) { l.addEventListener('click', function (e) { e.preventDefault(); show(l.dataset.area, false); }); });
      var start = location.hash.indexOf('#p-') === 0 ? location.hash.slice(3) : '${data.lead[0]}';
      show(document.getElementById('p-' + start) ? start : '${data.lead[0]}', false);

      var items = JSON.parse(document.getElementById('search-index').textContent);
      var q = document.getElementById('q'), out = document.getElementById('results');
      function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
      q.addEventListener('input', function () {
        var terms = q.value.toLowerCase().split(/\\s+/).filter(Boolean);
        if (!terms.length) { out.hidden = true; finder.hidden = false; out.innerHTML = ''; return; }
        var hits = items.filter(function (it) { var hay = (it.n + ' ' + it.d + ' ' + it.a + ' ' + it.k).toLowerCase(); return terms.every(function (t) { return hay.indexOf(t) !== -1; }); });
        finder.hidden = true; out.hidden = false;
        out.innerHTML = hits.length
          ? '<p class="results__count">' + hits.length + (hits.length === 1 ? ' service' : ' services') + '</p><ul>' + hits.slice(0, 12).map(function (it) { return '<li><a href="' + it.h + '"><b>' + esc(it.n) + '</b><span>' + esc(it.a) + '</span></a><p>' + esc(it.d) + '</p></li>'; }).join('') + '</ul>'
          : '<p class="results__none">Nothing matches “' + esc(q.value) + '”. <a href="${callLink('Something not on the list')}">Email us what you need</a> and we will tell you plainly whether we can do it.</p>';
      });
    })();
  </script>
  ${SCRIPT}
</body>
</html>
`;
}

// ---------- area page ----------
function area(a) {
  const root = '../';
  const jsonld = [{ '@context': 'https://schema.org', '@graph': [
    { '@type': 'Service', '@id': `${abs(a.slug)}#service`, name: a.title, serviceType: a.name, url: abs(a.slug), description: strip(a.description), areaServed: ['US', 'GB'],
      provider: { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Daymark', url: `${SITE}/` },
      hasOfferCatalog: { '@type': 'OfferCatalog', name: a.name, itemListElement: a.services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: strip(s.name), description: strip(s.does), url: `${abs(a.slug)}#${s.id}` } })) } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: a.name, item: abs(a.slug) }] },
    { '@type': 'FAQPage', mainEntity: a.faqs.map((f) => ({ '@type': 'Question', name: strip(f.q), acceptedAnswer: { '@type': 'Answer', text: strip(f.a) } })) },
  ] }];
  return `${head({ root, title: `${strip(a.title)} | Daymark`, description: a.description, path: a.slug, jsonld })}
<body>
  ${nav(root, a.slug)}
  <main id="main">
    <section class="hero hero--area" aria-labelledby="hero-title">
      <div class="container">
        <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${page(root)}">Home</a></li><li aria-current="page">${a.name}</li></ol></nav>
        <div class="hero__top">
          <h1 id="hero-title">${a.h1}</h1>
          <div class="hero__side">
            <p class="lead">${a.lede}</p>
            <div class="actions">
              <a class="btn" href="${callLink(a.name)}">Book a scoping call</a>
              <a class="btn btn--quiet" href="#services">See the services</a>
            </div>
          </div>
        </div>
        <hr class="horizon">
        ${ledger(a.sample, 'hero')}
      </div>
    </section>

    <section class="services" id="services" aria-labelledby="services-title">
      <div class="container">
        <h2 id="services-title">What our ${a.name.charAt(0).toLowerCase() + a.name.slice(1)} desk delivers</h2>
        <table class="services__table">
          <thead><tr><th scope="col">Service</th><th scope="col">What you get back</th></tr></thead>
          <tbody>
            ${a.services.map((s) => `<tr id="${s.id}"><th scope="row">${s.name}</th><td data-label="What you get back">${s.returns}</td></tr>`).join('\n            ')}
          </tbody>
        </table>
      </div>
    </section>

    <section class="faq faq--area" id="questions" aria-labelledby="faq-title">
      <div class="container">
        <h2 id="faq-title">From scoping call to sign-off</h2>
        ${chain({ compact: true })}
        <p class="how__more"><a href="${page(root)}#how">How every engagement runs</a></p>
        <div class="faq__grid">
          <div class="faq__side">
            <div class="paired">
              <p class="paired__label">Often paired with</p>
              <ul>${a.paired.filter((s) => bySlug[s]).map((s) => `<li><a href="${page(root, s)}">${bySlug[s].name}</a></li>`).join('')}</ul>
            </div>
          </div>
          <div class="faq__list">
            ${a.faqs.map((f, i) => `<details${i === 0 ? ' open' : ''}><summary>${f.q}</summary><p>${f.a}</p></details>`).join('\n            ')}
          </div>
        </div>
      </div>
    </section>

    ${closeBand(a.name, a.trust, false)}
  </main>
  ${footer(root)}
  ${SCRIPT}
</body>
</html>
`;
}

// ---------- legal ----------
const LEGAL = {
  privacy: {
    title: 'Privacy',
    description: 'How Daymark handles client data: agreements first, files hosted in the US or UK, zero-download review.',
    body: [
      ['Who we are', `Daymark provides outsourced operations work for businesses in the US and UK. Questions about this notice go to <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.`],
      ['Client data', 'We process client files only to deliver the work a client asks for. Before any data moves we sign an NDA and a data processing agreement, and for healthcare clients a HIPAA business associate agreement.'],
      ['Where files live', 'Client files stay in US- or UK-hosted systems, in the region the client chooses. Our specialists review them in remote desktops and do not download them.'],
      ['This website', 'This site sets no tracking cookies. If you email us, we keep your message and address to reply and to scope the work you asked about.'],
      ['Your rights', 'You can ask what we hold about you, ask us to correct or delete it, or object to how we use it, by writing to the address above.'],
    ],
  },
  terms: {
    title: 'Terms',
    description: 'Terms for using the Daymark website.',
    body: [
      ['This website', 'This site describes Daymark’s services. Nothing on it is an offer to contract; work starts only under a signed agreement.'],
      ['Sample data', 'Tables marked as samples use invented example companies and values to show how work is delivered. They describe no real client.'],
      ['Agreements', 'Each engagement is governed by its own signed agreement, which sets scope, confidentiality and data handling.'],
      ['Contact', `Write to <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.`],
    ],
  },
};
function legal(slug) {
  const root = '../';
  const L = LEGAL[slug];
  return `${head({ root, title: `${L.title} | Daymark`, description: L.description, path: slug })}
<body>
  ${nav(root)}
  <main id="main" class="prose">
    <div class="container">
      <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${page(root)}">Home</a></li><li aria-current="page">${L.title}</li></ol></nav>
      <h1>${L.title}</h1>
      <p class="prose__date">Updated <time datetime="2026-11-30">30 November 2026</time></p>
      ${L.body.map(([h, p]) => `<h2>${h}</h2>\n      <p>${p}</p>`).join('\n      ')}
    </div>
  </main>
  ${footer(root)}
  ${SCRIPT}
</body>
</html>
`;
}

// ---------- write ----------
const write = (rel, html) => { const f = join(OUT, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); };
write('index.html', home());
for (const a of AREAS) write(`${a.slug}/index.html`, area(a));
for (const s of Object.keys(LEGAL)) write(`${s}/index.html`, legal(s));
const urls = ['', ...AREAS.map((a) => a.slug), ...Object.keys(LEGAL)];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${abs(u)}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`built ${urls.length} pages (${AREAS.length} areas, ${SERVICE_COUNT} services)${LOCAL ? ' [local links]' : ''}`);
