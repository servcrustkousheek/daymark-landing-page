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
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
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
  <script>document.documentElement.classList.add('js');try{if(sessionStorage.getItem('dm-logo'))document.documentElement.classList.add('logo-seen')}catch(e){}</script>
  ${jsonld.map(ld).join('\n  ')}
</head>`;
}

const LOGO_INNER = readFileSync(join(SRC, '..', '..', 'identity', 'logo', 'lockup-horizontal.svg'), 'utf8')
  .replace(/^[\s\S]*?<\/title>/, '')
  .replace(/<\/svg>\s*$/, '')
  .replace('fill="#C2410C"', 'class="lg-sun"')
  .replace('<path d="M5 25h38" stroke="#13283B" stroke-width="2.5"/>', '<path class="lg-horizon" d="M5 25h38" pathLength="1"/>')
  .replace(/<path d="(M11\.35 28[^"]*)" fill="none" stroke="#13283B" stroke-width="2"\/>/, '<path class="lg-reflect" d="$1" pathLength="1"/>')
  .replace('fill="#13283B"', 'class="lg-ink"');
if (/#[0-9A-F]{6}/i.test(LOGO_INNER)) throw new Error('logo still carries a literal colour');
const logo = (w, h) => `<svg class="logo" viewBox="0 0 170.51 48" width="${w}" height="${h}" role="img" aria-label="Daymark">${LOGO_INNER}</svg>`;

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
        ${logo(142, 40)}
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
        ${logo(114, 32)}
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
        <div class="close__side">
          <h2 id="close-title">What do you keep redoing?</h2>
          <svg class="meridian logo" viewBox="0 0 400 230" aria-hidden="true" focusable="false"><path class="meridian__sun" d="M110 120a90 90 0 0 1 180 0z"/><path class="meridian__horizon" d="M68 120h264" pathLength="1"/><path class="meridian__reflect" d="M112.4 141a90 90 0 0 0 175.2 0" pathLength="1"/></svg>
        </div>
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

function chain({ compact = false, vertical = false } = {}) {
  const steps = [
    ['Scoping call', 'We agree what done means.'],
    ['Sample batch', 'Your real work, before you commit.'],
    ['Specialist review', 'Software drafts; a specialist signs off.'],
    ['Delivered', 'Finished work, sources traceable.'],
  ];
  return `<ol class="chain__line${compact ? ' chain__line--compact' : ''}${vertical ? ' chain__line--vertical' : ''}" aria-label="How work moves through Daymark">
          ${steps.map(([t, p], i) => `<li${i === steps.length - 1 ? ' class="is-sun"' : ''}><h3>${t}</h3>${compact ? '' : `<p>${p}</p>`}</li>`).join('\n          ')}
        </ol>`;
}

let SOURCE_ID = 0;
function citeButton(text, hitText) {
  const id = `src-${++SOURCE_ID}`;
  const n = parseInt((strip(text).match(/(\d+)/) || [])[1] || '3', 10);
  const start = Math.max(1, n - 2);
  const widths = [78, 62, 0, 86, 56];
  const lines = [0, 1, 2, 3, 4].map((k) => {
    const ln = start + k;
    const hit = ln === n;
    return `<span class="source__line${hit ? ' is-hit' : ''}"><span class="source__ln">${ln}</span>${hit ? `<span class="source__text">${attr(hitText)}</span>` : `<span class="bar" aria-hidden="true" style="--w:${widths[k] || 70}%"></span>`}</span>`;
  }).join('');
  return `<button class="cite" type="button" popovertarget="${id}"><span class="visually-hidden">Show source: </span>${text}</button><span class="source" id="${id}" popover><span class="source__head"><b>Source</b> <span>${text}</span></span><span class="source__doc">${lines}</span><span class="source__note">Sample source for an example client.</span></span>`;
}

function ledger(sample, slot) {
  const n = sample.columns.length;
  const hit = (r) => r.cells.slice(0, 2).map(strip).join(', ').slice(0, 56);
  const cell = (c, r) => c.replace(/<span class="cite">([\s\S]*?)<\/span>/g, (_, t) => citeButton(t, hit(r)));
  return `<figure class="check" data-slot="${slot}" data-kind="product" data-live data-alt="${attr(`${sample.subtitle} for ${sample.title}, each item checked and cited to its source`)}">
          <div class="check__head">
            <p class="check__meta"><b>${sample.title}</b> <span>${sample.subtitle}</span></p>
            <p class="check__state">${icon('sign')}<span data-state>${sample.state}</span></p>
          </div>
          <div class="check__body">
          <table class="check__table">
            <thead><tr>${sample.columns.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead>
            <tbody>
              ${sample.rows.map((r) => `<tr data-final="${r.status}">${r.cells.map((c, j) => j === 0 ? `<th scope="row">${cell(c, r)}</th>` : `<td data-label="${attr(sample.columns[j])}"><span>${cell(c, r)}</span></td>`).join('')}<td data-label="${attr(sample.columns[n - 1])}"><span class="status status--${r.status}" data-text="${attr(r.statusText)}">${icon(STATUS_ICON[r.status] || 'ok')}<span>${r.statusText}</span></span></td></tr>`).join('\n              ')}
            </tbody>
          </table>
          </div>
          <figcaption data-keep><span>${sample.caption}</span><button class="loop-toggle" type="button" data-loop-toggle hidden>Pause</button></figcaption>
        </figure>`;
}

const scriptTag = (root) => `<script src="${root}site.js" defer></script>`;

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
            <ul class="panel__list">${a.services.map((s, k) => `<li style="--i:${k}"><a href="${page(root, a.slug)}#${s.id}">${s.name}</a></li>`).join('')}</ul>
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
        <div class="results" id="results" aria-live="polite" data-none-href="${callLink('Something not on the list')}" data-lead="${data.lead[0]}" hidden></div>
      </div>
    </section>

    <section class="chapter" id="how" aria-labelledby="how-title">
      <div class="chapter__track">
        <div class="container chapter__pin">
          <div class="chapter__text">
            <h2 id="how-title">Checked before it reaches you</h2>
            ${chain({ vertical: true })}
          </div>
          <figure class="stage" aria-label="Diagram: one sample document moving through Daymark, from scoping to signed-off delivery">
            <div class="stage__frame">
              <div class="stage__layer stage__scope" aria-hidden="true">
                <div class="doc doc--note"><p class="doc__title">What done means</p><ul class="doc__checks"><li>${icon('ok')}PO matched</li><li>${icon('ok')}Tax split checked</li><li>${icon('ok')}Item sign-off</li></ul></div>
              </div>
              <div class="stage__layer stage__batch" aria-hidden="true">
                ${['INV-2043', 'INV-2042', 'INV-2041'].map((id, k) => `<div class="doc doc--mini" style="--k:${k}"><p class="doc__id"><code>${id}</code></p><span class="bar" style="--w:72%"></span><span class="bar" style="--w:54%"></span><span class="bar" style="--w:64%"></span></div>`).join('')}
              </div>
              <div class="stage__layer stage__review" aria-hidden="true">
                <div class="doc">
                  <p class="doc__id"><code>INV-2041</code></p>
                  <dl class="doc__fields"><div><dt>Supplier</dt><dd>Example Co.</dd></div><div><dt>PO</dt><dd><code>PO-1187</code></dd></div><div class="is-flag"><dt>Amount</dt><dd><code>$4,200.00</code></dd></div><div><dt>Tax</dt><dd><code>$0.00</code></dd></div></dl>
                  <p class="doc__flag">${icon('flag')}PO says <code>$4,020.00</code></p>
                  <p class="doc__review">${icon('ok')}Signed</p>
                </div>
              </div>
              <div class="stage__layer stage__deliver">
                <span class="stage__sunwrap" aria-hidden="true"><svg class="stage__sun diagram" viewBox="0 0 200 100" focusable="false"><path d="M20 100a80 80 0 0 1 160 0z"/></svg></span>
                <div class="doc doc--final"><p class="doc__id"><code>INV-2041</code></p><span class="bar" style="--w:72%"></span><span class="bar" style="--w:54%"></span><p class="status status--ok">${icon('ok')}<span>Signed off</span></p><p class="doc__cite">Against <span class="cite-static">PO-1187 line 2</span></p></div>
                <span class="stage__horizon" aria-hidden="true"></span>
              </div>
            </div>
            <figcaption>Sample document, example client.</figcaption>
          </figure>
        </div>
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
  ${scriptTag(root)}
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
  ${scriptTag(root)}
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
  ${scriptTag(root)}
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
