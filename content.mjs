// content.mjs — the texts, pictures and links of the site's own pages, edited in the Studio (data/pages/*.json and the
// Oksijen interview in data/journal/), written into the pages when the site is built (seo.mjs calls cms() on every page).
//
// A page marks the part the Studio fills with <!--cms:name--> … <!--/cms:name-->. What is between the marks in the
// .html file is the page as it was; the build replaces it with the same markup made from the data, so the page looks
// exactly as designed and search engines read the real content. If a data file is missing or broken, the page simply
// keeps what it has. Small, site-wide things (e-mail, social links, footer, newsletter) are replaced wherever they
// appear, so every page stays the same without marks.
import { readFileSync, existsSync } from 'node:fs';

const read = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch (e) { if (existsSync(f)) console.warn(`content: ${f} could not be read (${e.message}) — the page keeps its own text`); return null; } };
const D = {
  ex: read('data/pages/exhibitions.json'),
  bio: read('data/pages/bio.json'),
  contact: read('data/pages/contact.json'),
  home: read('data/pages/homepage.json'),
  privacy: read('data/pages/privacy.json'),
  ok: read('data/journal/oksijen-interview.json'),
};
export const DATA = D;
const OLD_EMAIL = 'melis@melisragusin.com';

/* ---------- writing helpers ---------- */
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const s = (v) => String(v ?? '').trim();
const ext = (u) => /^(https?:)?\/\//.test(s(u));
const tgt = (u) => (ext(u) ? ' target="_blank" rel="noopener"' : '');
const rel = (u) => s(u).replace(/^\/+(?=assets\/)/, '');
const href = (u) => esc(rel(u));
// a line of text: *italic*, **bold**, [words](link)
export function inl(t) {
  let x = esc(s(t).replace(/\s+/g, ' '));
  x = x.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, a, u) => { const raw = u.replace(/&amp;/g, '&'); return `<a href="${esc(rel(raw))}"${tgt(raw)}>${a}</a>`; });
  x = x.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<em>$1</em>');
  return x;
}
const plain = (t) => esc(s(t).replace(/\s+/g, ' ').replace(/\*\*?(.+?)\*\*?/g, '$1'));
// paragraphs: a blank line starts a new one
export const paras = (t) => String(t ?? '').replace(/\r/g, '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
const two = (n) => String(n).padStart(2, '0');
const list = (a) => (Array.isArray(a) ? a.filter((x) => x != null && x !== '') : []);
const filled = (o) => o && Object.values(o).some((v) => s(typeof v === 'object' ? JSON.stringify(v) : v));
const join = (names) => names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
const arr = (t) => t; // (the arrows are part of the design, not of the text)
const R = { right: '<span aria-hidden="true">&#8594;</span>', ne: '<span aria-hidden="true">&#8599;</span>', down: '<span aria-hidden="true">&#8595;</span>' };

/* ---------- site-wide: e-mail, links, footer, newsletter ---------- */
const C = D.contact || {};
const EMAIL = s(C.email) || OLD_EMAIL;
const LINKS = list(C.links).filter((l) => s(l.name) && s(l.url));
const by = (flag) => LINKS.filter((l) => l[flag] !== false);
const PLATS = list(D.ex && D.ex.platforms).filter((p) => s(p.name) && s(p.link));
// every profile the artist has (for search engines: "the same person as …")
export const sameAs = () => [...new Set([...LINKS.map((l) => s(l.url)), ...PLATS.map((p) => s(p.link))].filter((u) => /^https?:/.test(u)))];

function siteWide(html) {
  if (!D.contact) return html;
  if (EMAIL !== OLD_EMAIL) html = html.split(OLD_EMAIL).join(EMAIL);
  const nl = C.newsletter || {}, ft = C.footer || {};
  if (s(nl.kicker)) html = html.replace(/(<div class="nl-k">)[^<]*(<\/div>)/g, (m, a, b) => a + esc(nl.kicker) + b);
  if (s(nl.title)) html = html.replace(/(<div class="nl-l">[\s\S]*?<h3[^>]*>)[^<]*(<\/h3>)/g, (m, a, b) => a + esc(nl.title) + b);
  if (s(ft.tag)) html = html.replace(/(<div class="sf-tag">)[^<]*(<\/div>)/g, (m, a, b) => a + esc(ft.tag) + b);
  // the "Connect" column of the footer and the row under the home page's opening screen
  const foot = by('footer');
  html = html.replace(/(<div class="sf-h">Connect<\/div>)([\s\S]*?)(\s*<\/div>)/g, (m, h, links, end) => {
    const nl2 = /\n/.test(links) ? '\n        ' : '';
    return h + foot.map((l) => `${nl2}<a href="${href(l.url)}" target="_blank" rel="noopener">${esc(l.name)}</a>`).join('') + end;
  });
  html = html.replace(/(<div class="socials fade">)([\s\S]*?)(\s*<\/div>)/, (m, a, links, end) => a + foot.map((l) => `\n        <a href="${href(l.url)}">${esc(l.name)}</a>`).join('') + end);
  // the small links at the very bottom keep their names; their addresses follow the lists
  html = html.replace(/(<div class="sf-plat">)([\s\S]*?)(<\/div>)/g, (m, a, row, b) => a + row.replace(/<a href="([^"]*)"([^>]*)>([^<]*)<\/a>/g, (x, u, at, name) => {
    const hit = LINKS.find((l) => s(l.name).toLowerCase() === name.trim().toLowerCase()) || PLATS.find((p) => s(p.name).toLowerCase() === name.trim().toLowerCase());
    if (/^https?:/.test(u) && !hit) return ''; // a profile no longer listed
    return hit ? `<a href="${href(hit.url || hit.link)}"${at}>${name}</a>` : x;
  }) + b);
  return html;
}

/* ---------- Exhibitions & Interview ---------- */
function exhibitions(d) {
  const h = d.hero || {}, st = d.stats || {}, sec = d.sections || {};
  const evs = list(d.exhibitions).filter((e) => s(e.title));
  const years = []; evs.forEach((e) => { const y = s(e.year) || '—'; let g = years.find((x) => x.y === y); if (!g) years.push(g = { y, list: [] }); g.list.push(e); });
  years.sort((a, b) => (parseInt(b.y) || 0) - (parseInt(a.y) || 0));
  const since = Math.min(...evs.map((e) => parseInt(e.year)).filter((n) => n > 1900));
  const press = list(d.press).filter((p) => s(p.name) || s(p.title));
  const plats = list(d.platforms).filter((p) => s(p.name) || s(p.link));
  const online = by('online');
  const S = [['exhibitions', 'Selected Exhibitions'], ['press', 'Press & Media'], ['platforms', 'Platforms'], ['online', 'Online Presence']]
    .filter(([k]) => k === 'exhibitions' ? years.length : k === 'press' ? press.length || filled(d.feature) : k === 'platforms' ? plats.length : online.length);
  const num = (k) => two(S.findIndex(([x]) => x === k) + 1);
  const head = (k) => `  <header class="ex-head">\n    <span class="n">${num(k)}</span>\n    <h2 class="h2" data-split>${inl((sec[k] || {}).title || S.find(([x]) => x === k)[1])}</h2>\n  </header>`;
  const f = d.feature || {};
  const stats = [[st.exhibitions || 'Exhibitions', evs.length], [st.cities || 'Cities', s(st.citiesCount)], [st.since || 'Since', isFinite(since) ? since : '']].filter(([, v]) => s(v));
  let o = `<section class="ex-hero gx">
  ${s(h.image) ? `<figure class="ex-bg" aria-hidden="true"><img src="${href(h.image)}" alt=""></figure>` : ''}
  <div class="ex-ht">
    <div class="kick rv">${inl(h.kicker)}</div>
    <h1 class="display" data-split>${inl(h.title)}</h1>
    <p class="ex-lead rv">${inl(h.lead)}</p>
    <dl class="ex-stats rv">
${stats.map(([k, v]) => `      <div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('\n')}
    </dl>
  </div>
  <nav class="ex-idx rv" aria-label="On this page">
${S.map(([k, def], i) => `    <a href="#${k}"><i>${two(i + 1)}</i>${esc(s((sec[k] || {}).nav) || def)}</a>`).join('\n')}
  </nav>
</section>
`;
  if (years.length) o += `
<section class="ex-sec gx" id="exhibitions">
${head('exhibitions')}
  <div class="tl" id="tl">
    <div class="tl-rail" aria-hidden="true"><i></i><b></b></div>
${years.map((g) => `
    <div class="yr">
      <div class="yr-n"><span>${esc(g.y)}</span></div>
      <ol class="yr-l">
${g.list.map((e) => s(e.image)
    ? `        <li class="ev ev-img rv">\n          <div class="ev-t">${inl(e.title)}</div><div class="ev-p">${inl(e.place)}</div>\n          <figure class="ev-pic"><img src="${href(e.image)}" alt="${esc(s(e.alt) || `${s(e.title)} — Melis Ragusin`)}" loading="lazy"></figure>\n        </li>`
    : `        <li class="ev rv"><div class="ev-t">${inl(e.title)}</div><div class="ev-p">${inl(e.place)}</div></li>`).join('\n')}
      </ol>
    </div>
`).join('')}  </div>
</section>
`;
  if (press.length || filled(f)) o += `
<section class="ex-sec gx" id="press">
${head('press')}
${filled(f) ? `
  <a class="feat" href="${href(f.link)}"${tgt(f.link)}>
    ${s(f.image) ? `<div class="feat-pg rv"><img src="${href(f.image)}" alt="${esc(f.imageAlt)}" loading="lazy"></div>` : ''}
    <div class="feat-t rv">
      ${s(f.logo) ? `<img class="feat-logo" src="${href(f.logo)}" alt="${esc(f.name)}">` : `<b class="feat-logo">${esc(f.name)}</b>`}
      <div class="feat-m">${inl(f.meta)}</div>
      ${s(f.quote) ? `<p class="feat-q"${s(f.quoteLang) ? ` lang="${esc(f.quoteLang)}"` : ''}>&ldquo;${inl(f.quote)}&rdquo;</p>` : ''}
      <span class="more">${esc(s(f.linkText) || 'Read')} ${R.right}</span>
    </div>
  </a>
` : ''}
  <ul class="pr">
${press.map((p) => `    <li class="rv"><a href="${href(p.link)}"${tgt(p.link)}>
      <span class="pr-lg">${s(p.logo) ? `<img src="${href(p.logo)}" alt="${esc(p.name)}">` : `<b>${esc(p.name)}</b>`}</span>
      <span class="pr-t">${inl(p.title)}</span><span class="pr-m">${inl(p.meta)}</span><span class="pr-a">${esc(s(p.action) || 'Visit')} <i>&#8599;</i></span></a></li>`).join('\n')}
  </ul>
</section>
`;
  if (plats.length) o += `
<section class="ex-sec gx" id="platforms">
${head('platforms')}
  <div class="plats">
${plats.map((p) => `    <a class="plat rv" href="${href(p.link)}"${tgt(p.link)}>
      <span class="plat-glow" aria-hidden="true"></span>
      ${s(p.logo) ? `<img class="plat-lg" src="${href(p.logo)}" alt="${esc(p.name)}">` : `<b class="plat-lg">${esc(p.name)}</b>`}
      <span class="plat-k">${inl(p.kicker)}</span>
      <span class="plat-d">${inl(p.text)}</span>
      <span class="more">${esc(s(p.button) || 'Open on ' + s(p.name))} ${R.ne}</span>
    </a>`).join('\n')}
  </div>
</section>
`;
  if (online.length) o += `
<section class="ex-sec gx" id="online">
${head('online')}
  <ul class="on">
${online.map((l) => `    <li class="rv"><a href="${href(l.url)}" target="_blank" rel="noopener"><span class="on-n">${esc(l.name)}</span><span class="on-h">${esc(s(l.handle) || s(l.url).replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</span><i>&#8599;</i></a></li>`).join('\n')}
  </ul>
</section>
`;
  const e = d.end || {};
  if (filled(e)) o += `
<section class="ex-end gx">
  <div class="kick gold rv">${inl(e.kicker)}</div>
  <p class="h2 rv">${inl(e.text)}</p>
  <div class="acts rv">${s(e.button) ? `<a class="btn-line" href="${href(e.buttonLink || 'contact.html')}"${tgt(e.buttonLink)}>${esc(e.button)} ${R.right}</a>` : ''}${s(e.link) ? `<a class="more" href="${href(e.linkHref || 'artist-bio.html')}"${tgt(e.linkHref)}>${esc(e.link)} ${R.right}</a>` : ''}</div>
</section>
`;
  return o;
}

/* ---------- Artist Bio ---------- */
function bio(d) {
  const h = d.hero || {}, st = d.statement || {}, sy = d.story || {}, pr = d.practice || {}, r = d.record || {}, e = d.end || {};
  const ch = list(sy.chapters).filter((c) => s(c.label) || s(c.lead) || s(c.text));
  const roles = list(h.roles).map(s).filter(Boolean);
  const exs = list(r.exhibitions).map(s).filter(Boolean), media = list(r.media).filter((m) => s(m.name)), edu = list(r.education).filter((x) => s(x.school) || s(x.program));
  let n = ch.length;
  const recA = exs.length || media.length, recB = edu.length;
  const nA = recA ? two(++n) : '', nB = recB ? two(++n) : '', nC = s(r.certificate) ? two(++n) : '';
  const name = `${s(h.first)} ${s(h.last)}`.trim() || 'Melis Ragusin';
  return `<!-- 1 · the portrait opens full screen, then steps back into a frame as the story begins -->
<section class="bo" id="bo">
  <div class="bo-in">
    <figure class="bo-pic" aria-label="${esc(name)}"><img src="${href(h.image)}" alt="${esc(h.alt)}" fetchpriority="high"></figure>
    <div class="bo-name gx" aria-hidden="true"><span class="k">${esc(h.kicker)}</span><span class="n1">${esc(h.first)}</span><span class="n2">${esc(h.last)}</span></div>
    <div class="bo-text gx">
      <div class="kick">${esc(h.kicker)}</div>
      <h1 class="bo-h">${esc(h.first)} <em>${esc(h.last)}</em></h1>
      <p class="bo-role">${roles.map(esc).join(' <span>·</span> ')}</p>
      <p class="bo-intro">${inl(h.intro)}</p>
      <a class="more" href="#story">${esc(s(h.link) || 'Read the story')} ${R.down}</a>
    </div>
    <div class="bo-cue gx" aria-hidden="true"><i></i>Scroll</div>
  </div>
</section>
${s(st.text) ? `
<!-- 2 · the statement lights up word by word -->
<section class="bm gx" id="bm">
  <div class="kick gold">${esc(st.kicker)}</div>
  <p class="bm-q" id="bmQ">${plain(st.text)}</p>
</section>
` : ''}
<!-- 3 · the story, beside a second portrait -->
<section class="bs gx" id="story">
  <aside class="bs-side">
    <figure class="bs-pic" id="bsPic">${s(sy.image) ? `<img src="${href(sy.image)}" alt="${esc(sy.alt)}" loading="lazy">` : ''}</figure>
  </aside>
  <div class="bs-main">
${ch.map((c, i) => `    <article class="bs-ch rv">
      <div class="bs-l"><span>${two(i + 1)}</span>${esc(c.label)}</div>
${s(c.lead) ? `      <p class="bs-lead">${inl(c.lead)}</p>\n` : ''}${paras(c.text).length ? `      <div class="body-t${s(c.lead) ? '' : ' dc'}">\n${paras(c.text).map((p) => `        <p>${inl(p)}</p>`).join('\n')}\n      </div>\n` : ''}    </article>`).join('\n')}
  </div>
</section>

<!-- 4 · the three ways of working -->
<section class="bp gx" id="practice">
  <header class="bp-h">
    <div class="kick">${esc(pr.kicker)}</div>
    <h2 class="h2" data-split>${inl(pr.title)}</h2>
  </header>
  <div class="bp-row">
    <a class="bc rv" href="archive.html?cat=Motion">
      <figure><video muted loop playsinline preload="none" poster="assets/hero/media/artwork-2.jpg" data-src="assets/hero/media/artwork-2"></video></figure>
      <div class="bc-t"><span class="bc-n">01</span><h3>Motion Art</h3><p>Motion art is where my visuals come alive through movement. These are video-based works — loops, short films, or cinematic sequences — often built from AI-generated imagery, sound, and editing.</p><span class="more">${esc(s(pr.link) || 'See the works')} ${R.right}</span></div>
    </a>
    <a class="bc rv" href="archive.html?cat=New-Media">
      <figure><img src="assets/bio/newmedia-clouds.jpg" alt="Clouds Series, 2025" loading="lazy"></figure>
      <div class="bc-t"><span class="bc-n">02</span><h3>New-Media</h3><p>New media works are created with digital and AI-driven processes. These include AI-generated still images, refined through digital manipulation and enhancement, often printed as fine art editions.</p><span class="more">${esc(s(pr.link) || 'See the works')} ${R.right}</span></div>
    </a>
  </div>
</section>

<!-- 5 · the record -->
<section class="br gx" id="record">
${recA ? `  <div class="br-col">
    <div class="br-h"><span>${nA}</span>${esc(r.title)}</div>
    <div class="br-two">
      ${exs.length ? `<div><div class="sub">${esc(r.exLabel)}</div><ul class="ln">${exs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      ${media.length ? `<div><div class="sub">${esc(r.mediaLabel)}</div><ul class="ln">${media.map((m) => s(m.link) ? `<li><a href="${href(m.link)}"${tgt(m.link)}>${esc(m.name)} <span>&#8594;</span></a></li>` : `<li>${esc(m.name)}</li>`).join('')}</ul></div>` : ''}
    </div>
    ${s(r.allLink) ? `<a class="more" href="exhibitions-interview.html">${esc(r.allLink)} ${R.right}</a>` : ''}
  </div>
` : ''}${recB || nC ? `  <div class="br-col">
${recB ? `    <div class="br-h"><span>${nB}</span>${esc(r.eduTitle)}</div>
${edu.map((x) => `    <div class="edu rv"><span class="y">${esc(s(x.year) || '—')}</span><span><b>${esc(x.school)}</b>${esc(x.program)}</span></div>`).join('\n')}
` : ''}${nC ? `    <div class="br-h"${recB ? ' style="margin-top:clamp(50px,8vh,80px)"' : ''}><span>${nC}</span>${esc(r.certTitle)}</div>
    <button class="cert rv" type="button" id="certBtn" aria-label="View the ${esc(s(r.certLabel).replace(/\s*·.*$/, ''))} certificate">
      <span class="cert-c" id="certCard"><img src="${href(r.certificate)}" alt="${esc(r.certAlt)}" loading="lazy"><i class="cert-g" aria-hidden="true"></i></span>
      <span class="cert-l">${esc(r.certLabel)} <i aria-hidden="true">&#8599;</i></span>
    </button>
` : ''}  </div>
` : ''}</section>

<!-- 6 · close on movement -->
<section class="be" id="be">
  <video class="be-v" muted loop playsinline preload="none" poster="assets/hero/media/artwork-7.jpg" data-src="assets/hero/media/artwork-7" aria-hidden="true"></video>
  <div class="be-t gx">
    <p class="be-q" data-split>${inl(e.quote)}</p>
    <div class="acts rv">${s(e.button) ? `<a class="btn-line" href="archive.html">${esc(e.button)} ${R.right}</a>` : ''}${s(e.link) ? `<a class="more" href="contact.html">${esc(e.link)} ${R.right}</a>` : ''}</div>
  </div>
</section>
${nC ? `
<div class="cert-lb" id="certLb" role="dialog" aria-modal="true" aria-label="Certificate" hidden>
  <button class="cert-x" type="button" id="certX" aria-label="Close">&times;</button>
  <img src="${href(r.certificate)}" alt="${esc(s(r.certAlt).replace(/,.*$/, ''))}">
</div>
` : ''}`;
}

/* ---------- Contact ---------- */
function contactHead(d) {
  const p = d.page || {}, soc = by('contact');
  return `  <div class="ct-l">
    <div class="kick rv">${esc(p.kicker)}</div>
    <h1 class="display ct-h" data-split>${inl(p.title)}</h1>
    <p class="ct-sub rv">${inl(p.text)}</p>
    <div class="ct-direct rv">
      <span class="ct-k">${esc(p.emailLabel)}</span>
      <a class="ct-mail" href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a>
${soc.length ? `      <span class="ct-k ct-k2">${esc(p.elsewhereLabel)}</span>
      <div class="ct-soc">${soc.map((l) => `<a href="${href(l.url)}" target="_blank" rel="noopener">${esc(l.name)}</a>`).join('')}</div>
` : ''}    </div>
  </div>`;
}
function contactTopics(d) {
  const p = d.page || {}, t = list(p.topics).map(s).filter(Boolean);
  if (!t.length) return '';
  return `    <fieldset class="topics"><legend>${esc(p.topicsLabel)}</legend>
${t.map((x) => `      <label><input type="radio" name="topic" value="${esc(x)}"><span>${esc(x)}</span></label>`).join('\n')}
    </fieldset>`;
}

/* ---------- Privacy Policy ---------- */
function privacy(d) {
  const h = d.hero || {}, secs = list(d.sections).filter((x) => s(x.title) || s(x.text));
  return `<section class="pp-hero gx">
  <div class="kick rv">${esc(h.kicker)}</div>
  <h1 class="display" data-split>${inl(h.title)}</h1>
  <p class="pp-m rv">${inl(h.meta)}</p>
</section>
<div class="pp gx">
  <nav class="pp-toc" aria-label="Sections">${secs.map((x, i) => `<a href="#p${two(i + 1)}"><i>${two(i + 1)}</i>${esc(x.title)}</a>`).join('')}</nav>
  <div class="pp-c">
${secs.map((x, i) => `  <section class="pp-s rv" id="p${two(i + 1)}">
    <h2><span>${two(i + 1)}</span>${esc(x.title)}</h2>
    <div class="pp-b">
${paras(x.text).map((p) => `      <p>${inl(p)}</p>`).join('\n')}
    </div>
  </section>`).join('\n')}
${s(d.closing) ? `    <p class="pp-q rv">${inl(d.closing)} <a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a>.</p>\n` : ''}  </div>
</div>
`;
}

/* ---------- the Oksijen interview (a Journal story with its own page) ---------- */
function interview(a) {
  const v = a.interview || {}, lang = s(v.lang) ? ` lang="${esc(v.lang)}"` : '';
  const body = list(a.body);
  const qs = body.filter((b) => b.t === 'h' && s(b.x)).length;
  let out = '', open = false, q = 0;
  const close = () => { if (open) { out += `      </div>\n    </div>\n  </section>\n`; open = false; } };
  for (const b of body) {
    if (b.t === 'h' && s(b.x)) {
      close(); q++;
      out += `  <section class="qa" id="q${two(q)}">\n    <div class="qa-l"><span class="qn">${two(q)}</span><span class="qw">${esc(s(v.source) || 'Interview')}</span></div>\n    <div class="qa-c">\n      <h2 class="q rv">${inl(b.x)}</h2>\n      <div class="a rv">\n`;
      open = true;
    } else if (b.t === 'p' && s(b.x)) {
      if (!open) { out += `  <section class="qa">\n    <div class="qa-l"></div>\n    <div class="qa-c">\n      <div class="a rv">\n`; open = true; }
      out += `      <p>${inl(b.x)}</p>\n`;
    } else if (b.t === 'img' && s(b.x)) {
      close();
      out += `  <figure class="ok-port" aria-label="Melis Ragusin">\n    <img src="${href(b.x)}" alt="${esc(s(b.alt) || 'Melis Ragusin')}" loading="lazy">\n  </figure>\n`;
    } else if (b.t === 'quote' && s(b.x)) {
      close();
      out += `  <blockquote class="ok-pull">\n    <p data-split>&ldquo;${inl(b.x)}&rdquo;</p>\n    ${s(b.by) ? `<cite class="kick gold rv">${esc(b.by)}</cite>` : ''}\n  </blockquote>\n`;
    }
  }
  close();
  const tags = list(v.tags).map(s).filter(Boolean);
  const paper = s(v.paper);
  return `<div class="ok-prog" aria-hidden="true"><i id="okProg"></i></div>
<section class="ok-hero gx">
  <div class="ok-ht">
    ${s(v.back) ? `<a class="ok-back rv" href="exhibitions-interview.html"><span aria-hidden="true">&#8592;</span> ${esc(v.back)}</a>` : ''}
    <div class="ok-src rv">${s(v.logo) ? `<img src="${href(v.logo)}" alt="${esc(v.source)}">` : ''}<span>${inl(v.meta)}</span></div>
    <h1 class="display"${lang} data-split>${inl(s(v.headline) || a.title)}</h1>
    <p class="ok-lead rv">${inl(a.excerpt)}</p>
    <div class="ok-meta rv">${tags.map((x) => `<span>${esc(x)}</span>`).join('')}${paper ? `<button class="more" type="button" id="okOpen">${esc(s(v.paperLink) || 'View the printed page')} ${R.ne}</button>` : ''}</div>
  </div>
${paper ? `  <button class="ok-paper" type="button" id="okPaper" aria-label="View the printed ${esc(s(v.source) || 'interview')} page">
    <img src="${href(paper)}" alt="${esc(v.paperAlt)}">
  </button>
` : ''}</section>

<article class="ok-art gx"${lang}>
  <nav class="ok-idx" aria-label="Questions">${Array.from({ length: qs }, (x, i) => `<a href="#q${two(i + 1)}">${two(i + 1)}</a>`).join('')}</nav>
${out}</article>

<section class="ok-end gx">
  <div class="kick rv">${esc(v.endKicker)}</div>
  <p class="h2 rv">${inl(v.end)}</p>
  <div class="acts rv"><a class="btn-line" href="exhibitions-interview.html">Exhibitions &amp; Interview ${R.right}</a><a class="more" href="journal.html">Journal ${R.right}</a></div>
</section>
${paper ? `
<div class="ok-lb" id="okLb" role="dialog" aria-modal="true" aria-label="The printed ${esc(s(v.source) || "interview")} page" hidden>
  <button class="ok-x" type="button" id="okX" aria-label="Close">&times;</button>
  <div class="ok-lb-in"><img src="${href(paper)}" alt="${esc(v.paperAlt)}"></div>
</div>
` : ''}`;
}

/* ---------- Home page: the texts around the works ---------- */
function homeIntro(d) {
  const h = d.hero || {};
  return `        <div class="kicker anim d2">${inl(h.kicker)}</div>
        <h1 class="headline serif anim d3">${inl(h.headline)}</h1>
        <p class="subtext anim d4">${inl(h.text)}</p>
        <a href="archive.html" class="cta anim d5">
          <span class="ring"></span>
          <span class="label">${esc(s(h.button) || 'Explore Works')}</span>
        </a>`;
}
const homeMotion = (d) => `        <div class="room-k">${inl((d.motion || {}).kicker)}</div>`;
const homeMotionText = (d) => `      <p>${inl((d.motion || {}).text)}</p>`;
function homeSeries(d) {
  const x = d.series || {};
  return `    <div>
      <div class="room-k">${inl(x.kicker)}</div>
      <h2>${inl(x.title)}</h2>
    </div>
    <a class="more" href="archive.html">${esc(s(x.link) || 'All Projects')} <span aria-hidden="true">&rarr;</span></a>`;
}
function homeShown(d) {
  const x = d.shown || {}, cards = list(x.cards).filter((c) => s(c.name)), also = list(x.also).map(s).filter(Boolean);
  return `    <div class="intro2 rv">
      <div class="room-k">${inl(x.kicker)}</div>
      <h2>${inl(x.title)}</h2>
      <p class="sub">${inl(x.text)}</p>
      <a class="more" href="exhibitions-interview.html">${esc(s(x.link) || 'All exhibitions & press')} <span aria-hidden="true">&rarr;</span></a>
    </div>
    <div class="rv">
      <div class="pl">
${cards.map((c) => `        <a class="pc" href="${href(c.link)}"${tgt(c.link)}><span class="lg">${s(c.logo) ? `<img src="${href(c.logo)}" alt="${esc(s(c.alt) || c.name)}"${c.mark ? ' class="mk"' : ''} loading="lazy">` : ''}</span><span class="tx"><span class="n">${esc(c.name)}</span><span class="m">${s(c.label) ? `<b>${esc(c.label)}</b>` : ''}${s(c.label) && s(c.meta) ? ' · ' : ''}${esc(c.meta)}</span></span><span class="ar" aria-hidden="true">${ext(c.link) ? '&#8599;' : '&rarr;'}</span></a>`).join('\n')}
      </div>
${also.length ? `      <p class="also">${esc(s(x.alsoLabel) || 'Also shown at')} ${join(also.map((n) => `<b>${esc(n)}</b>`))}.</p>\n` : ''}    </div>`;
}

/* ---------- which page part is made by which function ---------- */
const PARTS = {
  'exhibitions': () => D.ex && exhibitions(D.ex),
  'bio': () => D.bio && bio(D.bio),
  'contact-head': () => D.contact && contactHead(D.contact),
  'contact-topics': () => D.contact && contactTopics(D.contact),
  'privacy': () => D.privacy && privacy(D.privacy),
  'interview': () => D.ok && D.ok.layout === 'interview' && interview(D.ok),
  'home-intro': () => D.home && homeIntro(D.home),
  'home-motion': () => D.home && s((D.home.motion || {}).kicker) && homeMotion(D.home),
  'home-motion-text': () => D.home && s((D.home.motion || {}).text) && homeMotionText(D.home),
  'home-series': () => D.home && homeSeries(D.home),
  'home-shown': () => D.home && homeShown(D.home),
};
// keep: false takes the marks away once the part is written (dressed pages: their pictures get light copies after
// this, which a second pass must not undo)
export function cms(html, { keep = true } = {}) {
  html = html.replace(/<!--cms:([a-z-]+)-->([\s\S]*?)<!--\/cms:\1-->/g, (m, k, old) => {
    let made = null;
    try { made = PARTS[k] ? PARTS[k]() : null; } catch (e) { console.warn(`content: ${k} could not be made (${e.message}) — the page keeps its own text`); }
    const body = made ? made.replace(/^\n+|\n+$/g, '') : old.replace(/^\n+|\n+$/g, '');
    return keep ? `<!--cms:${k}-->\n${body}\n<!--/cms:${k}-->` : body;
  });
  return siteWide(html);
}
