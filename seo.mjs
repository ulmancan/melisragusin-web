// seo.mjs — builds the folder Netlify publishes (dist/), keeping every address the old WordPress site had.
//
//  · /projects/<id>/, /artist-bio/, /blog/, /<post>/ … are real pages with their own title, description,
//    canonical address, social preview and structured data (titles and descriptions: data/seo.json and the
//    "SEO" fields of each work in the panel).
//  · old addresses that no longer exist, and the site's own .html addresses, redirect (301) to the right page.
//  · sitemap.xml, robots.txt, Google Analytics / Tag Manager and the Search Console verification.
//
// Run by build.mjs on every deploy. Locally:  node build.mjs  → open dist/ through a web server.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { cms, sameAs } from './content.mjs';

const SEO = JSON.parse(readFileSync('data/seo.json', 'utf8'));
const SITE = SEO.site.replace(/\/$/, '');
const GA = 'G-F29YEYPSKZ', GTM = 'GTM-WCVT5K5X', VERIFY = 's0BoLfnQs5mXBIUdwzuJBkOsfOnreOBaPdUy1QMPZCc';
const DEFAULT_IMAGE = 'assets/bio/portrait-sofa.jpg';
const OUT = 'dist';

const readJSONDir = (dir) => readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('._')).map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')));
// the same choice as build.mjs: untitled new entries stay out; Mixed-Media works are New-Media Works
const projects = readJSONDir('data/projects').filter((p) => p && p.id && !p.removed && String(p.title || '').trim()).map((p) => (p.cat === 'Mixed-Media' ? { ...p, cat: 'New-Media' } : p));
const journal = (existsSync('data/journal') ? readJSONDir('data/journal') : []).filter((a) => a && a.id && String(a.title || '').trim());

/* ---------- 1. copy the site (without what only the offline preview or the workshop needs) ---------- */
const SKIP = new Set(['dist', 'tools', 'package.json', 'package-lock.json', 'work', 'shots', 'data', '_to_delete', 'node_modules', '.git', '.github', 'concept-home.html', 'melis-miami-experience.html',
  'build.mjs', 'build.mjs.bak', 'seo.mjs', 'content.mjs', 'netlify.toml', 'README.md', 'OKU.txt', 'package.json', 'package-lock.json']);
const SKIP_PATH = ['assets/gallery/local', 'assets/hero/local'];
rmSync(OUT, { recursive: true, force: true });
const copyDir = (src, dst) => {
  mkdirSync(dst, { recursive: true });
  for (const f of readdirSync(src)) {
    if (f.startsWith('.') || f.startsWith('._') || f.endsWith('.bak')) continue;
    const s = join(src, f), rel = s.replace(/^\.\//, '');
    if (src === '.' && SKIP.has(f)) continue;
    if (SKIP_PATH.includes(rel)) continue;
    if (statSync(s).isDirectory()) copyDir(s, join(dst, f)); else cpSync(s, join(dst, f));
  }
};
copyDir('.', OUT);

/* ---------- helpers ---------- */
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const abs = (u) => !u ? '' : /^https?:\/\//.test(u) ? u : SITE + '/' + String(u).replace(/^\/+/, '');
/* category names from the panel (build.mjs → globalThis.MR_CATS): written into the menus, the category cards of the
   biography, the home page's Motion Art wall and the gallery's hall button, everywhere the pages carry them as text */
const CATS = globalThis.MR_CATS || {};
const titled = (s) => { const w = esc(s).split(' '); return w.length > 1 ? w.slice(0, -1).join(' ') + ' <em>' + w[w.length - 1] + '</em>' : w[0]; };
function catNames(html) {
  for (const [k, c] of Object.entries(CATS)) {
    const K = k.replace(/[-]/g, '\\-');
    html = html
      .replace(new RegExp(`(<a href="archive\\.html\\?cat=${K}">)[^<]*(</a>)`, 'g'), (x, a, b) => a + esc(c.full) + b)
      .replace(new RegExp(`(<a class="bc rv" href="archive\\.html\\?cat=${K}">[\\s\\S]*?<h3>)[^<]*(</h3><p>)[\\s\\S]*?(</p>)`), (x, a, b, e) => a + esc(c.name) + b + esc(c.short) + e);
  }
  const mo = CATS.Motion;
  if (mo) html = html
    .replace('<h2>Motion <em>Art</em></h2>', `<h2>${titled(mo.full)}</h2>`)
    .replace('>All Motion Art <span', `>All ${esc(mo.name)} <span`)
    .replace('aria-label="Motion Art 2026"', `aria-label="${esc(mo.name)} 2026"`)
    .replace('aria-label="Motion Art by Melis Ragusin', `aria-label="${esc(mo.name)} by Melis Ragusin`)
    .replace('<button id="hallName">Motion Art</button>', `<button id="hallName">${esc(mo.hall)}</button>`);
  return html;
}
const clip = (s, n = 158) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…'; };
const PERSON = { '@type': ['Person', 'Organization'], '@id': SITE + '/#person', name: 'Melis Ragusin', url: SITE + '/', image: abs('assets/logo-mr.png'),
  // the artist's profiles, from the Studio (Contact & links, Exhibitions → platforms)
  sameAs: sameAs().length ? sameAs() : ['https://www.instagram.com/melisragusin/', 'https://www.seditionart.com/melis-ragusin', 'https://blackdove.com/e25bb57d-cef1-46b9-9ff1-cc29c46284b6'] };
const WEBSITE = { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE, name: 'Melis Ragusin', alternateName: 'Melis Ragusin Art', publisher: { '@id': SITE + '/#person' }, inLanguage: 'en-US' };

const ANALYTICS_HEAD = `<!-- Google Tag Manager --><script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM}');</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=${GA}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA}');</script>`;
// on the live site, links point at the clean addresses (the menu is highlighted first, from the .html names)
const LINKS = `<script>(function () { var d = document;
    var PAGES = { 'artist-bio.html': 'artist-bio/', 'contact.html': 'contact/', 'exhibitions-interview.html': 'exhibitions-interview/', 'oksijen-interview.html': 'oksijen-interview/', 'privacy-policy.html': 'privacy-policy/', 'journal.html': 'blog/', 'index.html': '/', 'gallery.html': '/' };
    var CATURL = { Motion: 'motion-art/', 'New-Media': 'new-media-works/', 'Mixed-Media': 'new-media-works/' };
    var clean = function (h) {
      var m = /^(project|article|archive)\\.html(?:\\?(.*))?$/.exec(h), q;
      if (m) {
        q = new URLSearchParams(m[2] || '');
        if (m[1] === 'project' && q.get('id')) return 'projects/' + encodeURIComponent(q.get('id')) + '/';
        if (m[1] === 'article' && q.get('id')) return encodeURIComponent(q.get('id')) + '/';
        if (m[1] === 'archive') { var c = q.get('cat'); q.delete('cat'); var rest = q.toString(); return (CATURL[c] || 'projects/') + (rest ? '?' + rest : ''); }
        return null;
      }
      var p = /^([a-z-]+\\.html)(#.*)?$/.exec(h); return p && PAGES[p[1]] ? PAGES[p[1]] + (p[2] || '') : null;
    };
    var fix = function (root) { (root.querySelectorAll ? root : d).querySelectorAll('a[href]').forEach(function (a) { var c = clean(a.getAttribute('href')); if (c) a.setAttribute('href', c); }); };
    d.addEventListener('DOMContentLoaded', function () { fix(d); new MutationObserver(function (ms) { ms.forEach(function (mu) { mu.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.matches && n.matches('a[href]')) { var c = clean(n.getAttribute('href')); if (c) n.setAttribute('href', c); } fix(n); } }); }); }).observe(d.documentElement, { childList: true, subtree: true }); });
})();</script>`;
const ANALYTICS_BODY = `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`;

// replace a page's head tags (title, description, canonical, social, structured data) and add analytics
// which pictures have light copies: the list build.mjs has just written
const LIGHT = (() => { try { const t = readFileSync('data-img.js', 'utf8'); return JSON.parse(t.slice(t.indexOf('=') + 1, t.indexOf(';\n'))); } catch (e) { return {}; } })();
function dress(html, m) {
  html = catNames(cms(html, { keep: false })) // the texts edited in the Studio first (content.mjs), then the category names
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<meta\s+name="(description|robots|twitter:[^"]*)"[^>]*>\s*/gi, '')
    .replace(/<meta\s+property="og:[^"]*"[^>]*>\s*/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '')
    .replace(/<script src="https:\/\/identity\.netlify\.com[^>]*><\/script>\s*/gi, '');
  const img = abs(m.image || DEFAULT_IMAGE);
  const head = [
    m.base ? `<base href="/">` : '',
    m.vars ? `<script>${Object.entries(m.vars).map(([k, v]) => `window.${k}=${JSON.stringify(v)};`).join('')}</script>` : '',
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}">`,
    `<meta name="robots" content="follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large">`,
    `<link rel="canonical" href="${esc(m.url)}">`,
    `<meta property="og:locale" content="en_US"><meta property="og:type" content="${m.type || 'website'}"><meta property="og:title" content="${esc(m.title)}"><meta property="og:description" content="${esc(m.description)}"><meta property="og:url" content="${esc(m.url)}"><meta property="og:site_name" content="Melis Ragusin"><meta property="og:image" content="${esc(img)}">`,
    `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(m.title)}"><meta name="twitter:description" content="${esc(m.description)}"><meta name="twitter:image" content="${esc(img)}">`,
    m.verify ? `<meta name="google-site-verification" content="${VERIFY}">` : '',
    `<link rel="apple-touch-icon" href="/assets/logo-mr.png">`,
    `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [PERSON, WEBSITE, ...(m.ld || [])] })}</script>`,
    LINKS,
    ANALYTICS_HEAD,
  ].filter(Boolean).join('\n');
  html = html.replace(/<head>/i, '<head>\n' + head);
  html = html.replace(/<body([^>]*)>/i, (b) => b + '\n' + ANALYTICS_BODY);
  // pictures written straight into a page get their light copies too (see data-img.js)
  html = html.replace(/<img\b([^>]*?)\ssrc="(assets\/[^"]+)"([^>]*)>/g, (tag, a, u, b) => {
    if (/\ssrcset=/.test(a + b) || !LIGHT[u] || !LIGHT[u].w.length) return tag;
    const e = LIGHT[u], v = (t) => 'assets/v/' + u.slice(7) + '.' + t + '.' + (e.x || 'webp');
    const set = e.w.map((w) => `${v(w)} ${w}w`); if (e.o && e.w[e.w.length - 1] < e.o * 0.98) set.push(`${u} ${e.o}w`);
    return `<img${a} src="${u}" srcset="${set.join(', ')}" sizes="(max-width:899px) 92vw, 50vw"${b}>`;
  });
  return html;
}
/* ---------- what each page says, written into the page itself ----------
   Work, category and journal pages fill themselves in with JavaScript. Search engines often read a page before (or
   without) running it, and then all 45 work pages looked like one and the same empty page ("duplicate"). So the
   build writes each page's real content into it as plain HTML; the page's script replaces it with the designed
   version as it opens, so visitors see exactly what they saw before. Pictures here wait (loading="lazy"), so nothing
   is downloaded twice. */
const paras = (t) => String(t || '').split(/\n{2,}|\r\n\r\n/).map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean);
const coverOf = (p) => (/\.(mp4|webm)$/i.test(p.video || '') ? p.video.replace(/\.(mp4|webm)$/i, '.jpg') : (p.images || [])[0] || '');
const rel = (u) => String(u || '').replace(/^\/+/, '');
const pic = (u, alt) => (u && !/^https?:/.test(u) ? `<img src="${esc(rel(u))}" alt="${esc(alt)}" loading="lazy" decoding="async">` : '');
const metaPairs = (p) => (Array.isArray(p.meta) ? p.meta : []).map((x) => { const i = String(x).indexOf(':'); return i > 0 ? [String(x).slice(0, i).trim(), String(x).slice(i + 1).trim()] : ['', String(x).trim()]; })
  .filter(([k, v]) => v && !/^n\/?a$/i.test(v));
const catOf = (p) => { const [path, n0] = CATPAGE[p.cat] || ['/projects/', 'Projects']; return [path, (CATS[p.cat] && CATS[p.cat].full) || n0]; };
const edition = (p) => (metaPairs(p).find(([k]) => /^edition$/i.test(k)) || [])[1] || '';
const byOrder = (a, b) => (Number(a.order) || 0) - (Number(b.order) || 0) || String(a.id).localeCompare(String(b.id));
function inject(html, needle, content, what) {
  if (!html.includes(needle)) { console.warn(`seo: could not write the content of ${what} into the page (template changed?)`); return html; }
  return html.replace(needle, () => needle.replace(/(<\/[a-z0-9]+>)$/i, content + '$1'));
}
function preWork(html, p) {
  const [catPath, catName] = catOf(p), cover = coverOf(p), alt = `${p.title}, ${p.year} — Melis Ragusin`;
  const facts = metaPairs(p), more = (p.images || []).filter((u) => u && u !== cover).slice(0, 8);
  const body = `<article class="pre-work"><nav aria-label="Breadcrumb"><a href="/home.html">Home</a> / <a href="${catPath}">${esc(catName)}</a></nav>`
    + `<h1>${esc(p.title)}</h1><p>${esc([p.year, catName, p.medium].filter(Boolean).join(' · '))}</p>`
    + pic(cover, alt)
    + paras(p.statement).map((x) => `<p>${esc(x)}</p>`).join('')
    + (facts.length ? `<dl>${facts.map(([k, v]) => `<dt>${esc(k || 'Note')}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : '')
    + (p.buy && p.buy.url ? `<p><a href="${esc(p.buy.url)}" rel="noopener">${esc(p.buy.label || 'Buy')}</a></p>` : '')
    + more.map((u, k) => pic(u, `${p.title}, image ${k + 2}`)).join('')
    + related(p, catPath, catName)
    + `<p><a href="${catPath}">More ${esc(catName)}</a> · <a href="/projects/">All works</a> · <a href="/">Virtual gallery</a></p></article>`;
  return inject(html, '<div id="app" aria-live="polite"></div>', body, `work ${p.id}`);
}
/* what ties a work page to the rest of the site, written in the same plain HTML: the artist, the previous and next
   work (the same two the designed page links to, in the same order), the category's own text from the Studio, and
   the other works of the category. Only what the site already says; the designed page replaces it as it opens. */
const ORDER = projects.slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.id.localeCompare(b.id));
const workLink = (w) => `<a href="/projects/${encodeURIComponent(w.id)}/">${esc(w.title)}</a>`;
function related(p, catPath, catName) {
  const i = ORDER.findIndex((w) => w.id === p.id), n = ORDER.length;
  const prev = n > 1 && i >= 0 ? ORDER[(i - 1 + n) % n] : null, next = n > 1 && i >= 0 ? ORDER[(i + 1) % n] : null;
  const text = (CATS[p.cat] && CATS[p.cat].text) || '';
  const same = projects.filter((w) => w.cat === p.cat && w.id !== p.id).sort(byOrder);
  return `<p>Artist: <a href="/artist-bio/">Melis Ragusin</a></p>`
    + (next ? `<nav aria-label="More works"><p>Next work: ${workLink(next)}${prev && prev.id !== next.id ? ` · Previous work: ${workLink(prev)}` : ''}</p></nav>` : '')
    + (text ? `<section><h2><a href="${catPath}">${esc(catName)}</a></h2><p>${esc(text)}</p></section>` : '')
    + (same.length ? `<section><h2>More ${esc(catName)}</h2><ul>${same.map((w) => `<li>${workLink(w)} <span>${esc([w.year, w.medium].filter(Boolean).join(' · '))}</span></li>`).join('')}</ul></section>` : '');
}
function preArchive(html, cat, fallbackText) {
  if (cat === 'all') cat = null; // /projects/: every work
  const list = projects.filter((p) => !cat || p.cat === cat).sort(byOrder);
  const name = cat ? ((CATS[cat] && CATS[cat].full) || (CATPAGE[cat] || [])[1] || cat) : 'All Works';
  const text = (cat && CATS[cat] && CATS[cat].text) || fallbackText || '';
  html = html.replace('<b id="arCount">—</b>', () => `<b id="arCount">${list.length} works</b>`);
  html = html.replace('<h1 class="display" id="arTitle">All <em>Works</em></h1>', () => `<h1 class="display" id="arTitle">${titled(name)}</h1>`);
  html = inject(html, '<p class="ar-desc rv" id="arDesc"></p>', esc(text), `archive ${cat || 'all'}`);
  const items = list.map((p) => `<li><a href="/projects/${encodeURIComponent(p.id)}/">${esc(p.title)}</a> <span>${esc([p.year, catOf(p)[1], p.medium].filter(Boolean).join(' · '))}</span>${p.statement ? `<p>${esc(clip(p.statement, 200))}</p>` : ''}</li>`).join('');
  return inject(html, '<section class="ar-grid gx" id="arGrid" aria-live="polite"></section>', `<ul class="pre-list">${items}</ul>`, `archive ${cat || 'all'}`);
}
const journalSorted = () => journal.slice().sort(byOrder);
function preJournal(html) {
  const J = journalSorted();
  html = html.replace('<b id="joCount">—</b>', () => `<b id="joCount">${J.length} stories</b>`);
  const items = J.map((a) => `<li><a href="/${encodeURIComponent(a.id)}/">${esc(a.title)}</a> <span>${esc([a.category, a.date].filter(Boolean).join(' · '))}</span>${a.excerpt ? `<p>${esc(a.excerpt)}</p>` : ''}</li>`).join('');
  return inject(html, '<ol class="jo-rows" id="joRows"></ol>', items, 'journal');
}
// the story page's own previous / next (same order as the designed page), then the other stories of the Journal
function moreStories(a) {
  const J = journalSorted(), i = J.findIndex((x) => x.id === a.id), n = J.length;
  if (n < 2 || i < 0) return '';
  const link = (x) => `<a href="/${encodeURIComponent(x.id)}/">${esc(x.title)}</a>`, prev = J[(i - 1 + n) % n], next = J[(i + 1) % n];
  const others = J.filter((x) => x.id !== a.id);
  return `<nav aria-label="More stories"><p>Previous story: ${link(prev)}${next.id !== prev.id ? ` · Next story: ${link(next)}` : ''}</p></nav>`
    + `<section><h2>More from the Journal</h2><ul>${others.map((x) => `<li>${link(x)} <span>${esc([x.category, x.date].filter(Boolean).join(' · '))}</span></li>`).join('')}</ul></section>`;
}
function preArticle(html, a) {
  if (!a) return html;
  const body = (Array.isArray(a.body) ? a.body : []).map((b) => (b && b.t === 'h' ? `<h2>${esc(b.x)}</h2>` : b && b.x && (b.t === 'p' || !b.t) ? `<p>${esc(b.x)}</p>` : '')).join('');
  const content = `<article class="pre-article"><nav aria-label="Breadcrumb"><a href="/home.html">Home</a> / <a href="/blog/">Journal</a></nav><h1>${esc(a.title)}</h1>`
    + `<p>${esc([a.category, a.date, a.read].filter(Boolean).join(' · '))}</p>` + (a.excerpt ? `<p>${esc(a.excerpt)}</p>` : '')
    + pic(a.hero, a.title) + body + moreStories(a) + `<p><a href="/blog/">All stories</a></p></article>`;
  return inject(html, '<div id="art"></div>', content, `story ${a.id}`);
}

const webpage = (m) => ({ '@type': 'WebPage', '@id': m.url + '#webpage', url: m.url, name: m.title, isPartOf: { '@id': SITE + '/#website' }, about: { '@id': SITE + '/#person' }, inLanguage: 'en-US', primaryImageOfPage: abs(m.image || DEFAULT_IMAGE) });
const write = (path, html) => { const f = join(OUT, path, 'index.html'); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); };
const src = (f) => readFileSync(f, 'utf8');
const urls = []; // for the sitemap: [url, image?]

/* ---------- 2. pages at their old addresses ---------- */
const CATPAGE = { Motion: ['/motion-art/', 'Motion Art'], 'New-Media': ['/new-media-works/', 'New-Media Works'] };
for (const p of SEO.pages) {
  const url = SITE + p.path;
  let image = p.image, ld = [], vars = { PAGE_FILE: p.file };
  if (p.file === 'article.html') {
    const a = journal.find((j) => j.id === p.id); vars.PAGE_ID = p.id;
    image = image || (a && (a.hero || (a.images || [])[0]));
    if (a) ld.push({ '@type': 'Article', headline: a.title, author: { '@id': SITE + '/#person' }, publisher: { '@id': SITE + '/#person' }, image: abs(image), url, mainEntityOfPage: url, ...(/^\d{4}-\d{2}/.test(a.date || '') ? { datePublished: a.date } : {}) });
  }
  if (p.cat) vars.PAGE_CAT = p.cat;
  // (a title left empty in the Studio: the page's own name)
  let title = String(p.title || '').trim() || `${p.path.replace(/^\/|\/$/g, '').split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') || 'Home'} - Melis Ragusin Art`, description = String(p.description || '').trim();
  const pc = CATS[p.cat];
  if (pc && pc.full !== pc.def.full) title = `${pc.full} - Melis Ragusin Art`;
  if (pc && pc.text && !String(description).startsWith(pc.text.slice(0, 60))) description = clip(pc.text);
  const m = { url, title, description, type: p.type, image, base: p.path !== '/', vars: p.path === '/' ? null : vars, verify: p.path === '/' };
  if (p.file === 'archive.html') {
    const list = projects.filter((w) => p.cat === 'all' || w.cat === p.cat).sort(byOrder);
    m.ld = [{ ...webpage(m), '@type': 'CollectionPage' }, { '@type': 'ItemList', '@id': url + '#works', name: title, numberOfItems: list.length,
      itemListElement: list.map((w, k) => ({ '@type': 'ListItem', position: k + 1, url: `${SITE}/projects/${w.id}/`, name: w.title })) }, ...ld];
  } else m.ld = [webpage(m), ...ld];
  let page = src(p.file);
  if (p.file === 'archive.html') page = preArchive(page, p.cat, p.description);
  else if (p.file === 'journal.html') page = preJournal(page);
  else if (p.file === 'article.html') page = preArticle(page, journal.find((j) => j.id === p.id));
  if (p.path === '/') writeFileSync(join(OUT, 'index.html'), dress(src('index.html'), m)); // the gallery opens the site
  else write(p.path, dress(page, m));
  urls.push([url, image && abs(image)]);
}
// journal entries added later through the panel get their page too, at /<id>/
for (const a of journal) {
  if (!a || !a.id || SEO.pages.some((p) => p.path === `/${a.id}/`)) continue;
  const url = `${SITE}/${a.id}/`, image = a.hero || (a.images || [])[0];
  const m = { url, title: `${a.title} - Melis Ragusin Art`, description: clip(a.excerpt || ''), type: 'article', image, base: true, vars: { PAGE_FILE: 'article.html', PAGE_ID: a.id } };
  m.ld = [webpage(m), { '@type': 'Article', headline: a.title, author: { '@id': SITE + '/#person' }, publisher: { '@id': SITE + '/#person' }, image: abs(image), url, mainEntityOfPage: url }];
  write(`/${a.id}/`, dress(preArticle(src('article.html'), a), m));
  urls.push([url, image && abs(image)]);
}
// every work at /projects/<id>/
for (const p of projects) {
  const url = `${SITE}/projects/${p.id}/`;
  const cover = /\.(mp4|webm)$/i.test(p.video || '') ? p.video.replace(/\.(mp4|webm)$/i, '.jpg') : (p.images || [])[0];
  const title = p.seo_title || `${p.title} - ${p.year} - Melis Ragusin Art`;
  const description = p.seo_description || clip(p.statement) || `${p.title} (${p.year}) by Melis Ragusin.`;
  const [catPath, catName0] = CATPAGE[p.cat] || ['/projects/', 'Projects'];
  const catName = (CATS[p.cat] && CATS[p.cat].full) || catName0;
  const m = { url, title, description, type: 'article', image: cover, base: true, vars: { PAGE_FILE: 'project.html', PAGE_ID: p.id } };
  m.ld = [webpage(m),
    { '@type': 'VisualArtwork', '@id': url + '#artwork', name: p.title, url, creator: { '@id': SITE + '/#person' }, dateCreated: String(p.year || ''), image: abs(cover), description: clip(p.statement, 300), ...(p.medium ? { artMedium: p.medium } : {}),
      artform: catName, ...(edition(p) ? { artEdition: edition(p) } : {}), isPartOf: { '@id': SITE + catPath + '#webpage' } },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, item: { '@id': SITE + '/', name: 'Home' } },
      { '@type': 'ListItem', position: 2, item: { '@id': SITE + catPath, name: catName } },
      { '@type': 'ListItem', position: 3, item: { '@id': url, name: p.title } }] }];
  write(`/projects/${p.id}/`, dress(preWork(src('project.html'), p), m));
  urls.push([url, cover && abs(cover), (p.images || []).slice(0, 6).map(abs)]);
}
// the site's own front page (the room with the series), kept at /home.html
{
  const m = { url: SITE + '/home.html', title: 'Melis Ragusin — New Media & Mixed Media Artist', description: SEO.pages.find((x) => x.path === '/').description, image: DEFAULT_IMAGE };
  m.ld = [webpage(m)];
  writeFileSync(join(OUT, 'home.html'), dress(src('home.html'), m));
  urls.splice(1, 0, [m.url]);
}
// Netlify serves /name.html at /name and 301s /name/ → /name, which would replace the dressed
// /name/ page (and its old WordPress address). Pages that have their own /name/ address keep
// only that copy; /name.html still reaches it through _redirects.
for (const p of SEO.pages) {
  if (p.path !== '/' && p.path === '/' + p.file.replace(/\.html$/, '') + '/') rmSync(join(OUT, p.file), { force: true });
}
// a page for addresses that do not exist
{
  const nf = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found — Melis Ragusin</title><meta name="robots" content="noindex"><link rel="icon" type="image/svg+xml" href="/assets/favicon.svg"><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300&family=Jost:wght@300;400&display=swap" rel="stylesheet"><style>html,body{height:100%;margin:0;background:#000;color:#f4f2ee;font-family:Jost,system-ui,sans-serif}main{min-height:100%;display:grid;place-items:center;text-align:center;padding:24px}h1{font-family:'Cormorant Garamond',Georgia,serif;font-weight:300;font-size:clamp(40px,7vw,84px);margin:0 0 12px}p{color:#9d9890;letter-spacing:.04em}a{color:#c6a870;text-decoration:none;letter-spacing:.24em;text-transform:uppercase;font-size:12px;margin:0 14px}</style></head><body><main><div><h1>This page has moved</h1><p>The work you are looking for may have a new home.</p><p style="margin-top:34px"><a href="/home.html">Home</a><a href="/projects/">All works</a><a href="/">Virtual gallery</a></p></div></main></body></html>`;
  writeFileSync(join(OUT, '404.html'), nf);
}

/* ---------- 3. redirects ---------- */
const R = [];
// the site's own .html addresses → the clean addresses (the menu links already use these on the live site)
R.push('/project.html id=:id /projects/:id/ 301!', '/article.html id=:id /:id/ 301!',
  '/archive.html cat=Motion /motion-art/ 301!', '/archive.html cat=New-Media /new-media-works/ 301!', '/archive.html cat=Mixed-Media /new-media-works/ 301!',
  // Mixed-Media is no longer a category of its own: its works are New-Media Works now
  '/mixed-media-works/ /new-media-works/ 301!', '/mixed-media-works /new-media-works/ 301!',
  '/archive.html /projects/ 301!', '/project.html /projects/ 301!', '/article.html /blog/ 301!', '/journal.html /blog/ 301!', '/gallery.html / 301!');
for (const f of ['artist-bio', 'contact', 'exhibitions-interview', 'oksijen-interview', 'privacy-policy']) R.push(`/${f}.html /${f}/ 301!`);
// old WordPress addresses that have no page of their own any more
for (const [a, b] of SEO.redirects) R.push(`${a} ${b} 301!`, `${a.replace(/\/$/, '')} ${b} 301!`);
// the old WordPress image addresses (Google Images) → the same pictures, now on this site
R.push('/wp-content/uploads/* /assets/wp/:splat 301', '/feed/* /blog/ 301', '/feed /blog/ 301', '/wp-admin/* / 301', '/wp-login.php / 301');
writeFileSync(join(OUT, '_redirects'), R.join('\n') + '\n');

/* ---------- 4. sitemap and robots ---------- */
const today = new Date().toISOString().slice(0, 10);
const sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'];
for (const [u, img, more] of urls) {
  const imgs = [...new Set([img, ...(more || [])].filter(Boolean))];
  sm.push(`  <url><loc>${esc(u)}</loc><lastmod>${today}</lastmod>${imgs.map((i) => `<image:image><image:loc>${esc(i)}</image:loc></image:image>`).join('')}</url>`);
}
sm.push('</urlset>');
writeFileSync(join(OUT, 'sitemap.xml'), sm.join('\n') + '\n');
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nDisallow: /admin/\n\nSitemap: ${SITE}/sitemap.xml\n`);
// the old sitemap addresses point to the new one
writeFileSync(join(OUT, '_redirects'), R.concat(['/sitemap_index.xml /sitemap.xml 301!', '/wp-sitemap.xml /sitemap.xml 301!', '/projects-sitemap.xml /sitemap.xml 301!', '/page-sitemap.xml /sitemap.xml 301!', '/post-sitemap.xml /sitemap.xml 301!', '/category-sitemap.xml /sitemap.xml 301!']).join('\n') + '\n');

console.log(`seo: ${urls.length} pages in the sitemap, ${projects.length} works at /projects/<id>/, ${R.length + 6} redirects → ${OUT}/`);

/* ---------- every page asks for the current scripts and styles ----------
   /assets/* is cached by browsers for a week, so a script or stylesheet that changed would otherwise keep running
   in its old form on a phone that visited before. Each reference gets the file's fingerprint (?v=…), a new one on
   every change. */
{
  const { createHash } = await import('node:crypto');
  const fp = {};
  const finger = (rel) => { if (!(rel in fp)) { try { fp[rel] = createHash('md5').update(readFileSync(join(OUT, rel))).digest('hex').slice(0, 10); } catch (e) { fp[rel] = ''; } } return fp[rel]; };
  const pages = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (['assets', 'admin'].includes(e.name) && d === OUT ? (e.name === 'admin' ? pages(join(d, e.name)) : []) : pages(join(d, e.name))) : e.name.endsWith('.html') ? [join(d, e.name)] : []);
  let n = 0;
  for (const f of pages(OUT)) {
    const html = readFileSync(f, 'utf8');
    // pages copied as they are (e.g. /project.html) get the Studio's texts too; on the others this changes nothing
    const out = cms(html).replace(/\b(src|href)="(\/?)(assets\/[^"?#]+\.(?:js|css))"/g, (m, a, slash, rel) => { const v = finger(rel); if (!v) return m; n++; return `${a}="${slash}${rel}?v=${v}"`; });
    if (out !== html) writeFileSync(f, out);
  }
  console.log(`seo: ${n} script/style references fingerprinted`);
}
