// Static site generator: reads src/, writes dist/. No dependencies.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { drawings, defs, paint } from './src/drawings.mjs';
import { categories, weapons, featured } from './src/data/weapons.mjs';

const photos = JSON.parse(readFileSync('src/data/photos.json', 'utf8'));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const byId = Object.fromEntries(weapons.map(w => [w.id, w]));
const catOf = Object.fromEntries(categories.map(c => [c.id, c]));
const metres = n => n < 1 ? `${Math.round(n * 1000)} mm` : `${+n.toFixed(2)} m`;
const svg = (id, label) => `<svg class="dw" viewBox="0 0 1000 ${drawings[id].h}" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}>${drawings[id].body}</svg>`;

function page({ file, title, about, nav, body, scripts = '', cls = '' }) {
  const up = '../'.repeat(file.split('/').length - 1);
  const link = (href, text, id) => `<a href="${up}${href}"${nav === id ? ' aria-current="page"' : ''}>${text}</a>`;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(about)}">
<meta name="theme-color" content="#17181a">
<link rel="icon" href="${up}static/icon.svg" type="image/svg+xml">
<link rel="preload" href="${up}static/fonts/stencil-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}static/site.css">
<style>${paint}</style>
</head>
<body class="${cls}">
<a class="skip" href="#main">Skip to content</a>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs}</defs></svg>
<header class="top"><a class="logo" href="${up}index.html">Wiki Weapons</a>
<nav aria-label="Main">${link('catalogue.html', 'Catalogue', 'catalogue')}${link('compare.html', 'Compare', 'compare')}${link('about.html', 'About', 'about')}</nav>
<form action="${up}catalogue.html" role="search"><label class="vh" for="q-top">Search the catalogue</label><input id="q-top" name="q" type="search" placeholder="Search" autocomplete="off"></form></header>
<main id="main">
${body}
</main>
<footer class="foot"><div><a class="logo" href="${up}index.html">Wiki Weapons</a><p>An illustrated reference for history, study and curiosity. Nothing here is for sale.</p></div>
<nav aria-label="Weapon types">${categories.map(c => `<a href="${up}catalogue.html?type=${c.id}">${c.name}</a>`).join('')}</nav></footer>
<script src="${up}static/site.js"></script>${scripts}
</body>
</html>`;
  const at = `dist/${file}`;
  mkdirSync(at.slice(0, at.lastIndexOf('/')), { recursive: true });
  writeFileSync(at, html);
}

// The stage: big stencil designation, drawing, numbered points and a callout joined by a leader line.
const stage = (w, tag = 'h1') => `<div class="stage" style="--n:${w.big.length};--h:${drawings[w.id].h}">
<p class="big" aria-hidden="true">${esc(w.big)}</p>
<svg class="lead" aria-hidden="true"><polyline/></svg>
<div class="note" aria-live="polite"><b>${esc(w.hot[0][2])}</b><span>${esc(w.hot[0][3])}</span></div>
<div class="art">${svg(w.id, `Side view of the ${w.name}`)}${w.hot.map(([x, y, a, b], i) => `<button class="hot" style="left:${x / 10}%;top:${(y / drawings[w.id].h * 100).toFixed(2)}%" aria-pressed="${!i}" aria-label="${esc(a)}" data-t="${esc(b)}"></button>`).join('')}</div>
</div>`;

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/drawings', { recursive: true });
cpSync('src/static', 'dist/static', { recursive: true });
writeFileSync('dist/.nojekyll', '');
for (const w of weapons) writeFileSync(`dist/drawings/${w.id}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 ${drawings[w.id].h}"><title>${esc(w.name)}</title><style>${paint}</style><defs>${defs}</defs>${drawings[w.id].body}</svg>`);

// ---------- Home
const heroInfo = w => `<div class="info"><h2>${esc(w.name)}</h2><p>${esc(w.kind)}<br>${esc(w.country)}, ${w.year}</p><p class="acts"><a class="btn" href="weapons/${w.id}.html">Read article</a><a class="btn alt" href="compare.html?a=${w.id}">Compare</a></p></div>`;
const person = '<path d="M.34 .02a.115 .13 0 1 1 -.01 0ZM.2 .3Q.34 .26 .48 .3Q.56 .33 .56 .44L.58 .9H.51L.47 .55V1.76H.37L.345 1.05H.335L.31 1.76H.21V.55L.17 .9H.1L.12 .44Q.12 .33 .2 .3Z"/>';
// Everything in this picture shares one scale: one SVG unit is one metre.
const at = (id, x, ground, foot = drawings[id].h) => { const s = byId[id].len / 1000; return `<a href="weapons/${id}.html" aria-label="${esc(byId[id].name)}"><g transform="translate(${x} ${ground - foot * s}) scale(${s})">${drawings[id].body}</g><text x="${x + byId[id].len / 2}" y="${ground + 1.5}">${esc(byId[id].name.replace('Supermarine ', '').replace(' Fighting Falcon', ''))}, ${metres(byId[id].len)}</text></a>`; };
const lineup = `<svg class="lineup" viewBox="0 3 70 28" role="img" aria-label="A person, a tank, a fighter, a helicopter, a howitzer and a submarine drawn to the same scale">
<g class="man" transform="translate(1 8.2)">${person}</g><text x="1.4" y="11.500">1.8 m</text>
${at('m1-abrams', 3.6, 10, 288)}${at('spitfire', 15, 10, 360)}${at('ah64', 25.600, 10, 290)}${at('f16', 44.500, 10, 345)}${at('t-34-85', 60.700, 10, 350)}
<path class="ground" d="M0 10H70"/>${at('type-vii-uboat', 1.4, 28.6, 215)}</svg>`;
const byYear = [...weapons].sort((a, b) => a.year - b.year);
page({ file: 'index.html', title: 'Wiki Weapons: an illustrated reference', about: 'An illustrated encyclopedia of rifles, pistols, tanks, aircraft, helicopters, artillery and warships, with to-scale drawings, history and specifications.', cls: 'home',
  body: `<h1 class="vh">Wiki Weapons, an illustrated reference</h1>
<section class="hero" aria-label="Featured articles" id="hero">
<button class="side prev" aria-label="Previous weapon">${svg(featured.at(-1))}</button><button class="side next" aria-label="Next weapon">${svg(featured[1])}</button>
<div id="slot">${stage(byId[featured[0]])}${heroInfo(byId[featured[0]])}</div>
<div class="strip">${featured.map((id, i) => `<a href="weapons/${id}.html" data-id="${id}"${i ? '' : ' aria-current="true"'}>${svg(id)}<span>${esc(byId[id].big)}</span></a>`).join('')}</div>
</section>
${featured.map(id => `<template id="t-${id}">${stage(byId[id])}${heroInfo(byId[id])}</template>`).join('')}
<section class="types band"><div><h2>Browse by type</h2><ul>${categories.map((c, i) => { const own = weapons.filter(w => w.cat === c.id); return `<li><a href="catalogue.html?type=${c.id}" data-show="${c.id}"${i ? '' : ' class="on"'}>${c.name} <small>${own.length}</small></a></li>`; }).join('')}</ul></div>
<div class="show" aria-hidden="true">${categories.map((c, i) => `<figure id="show-${c.id}"${i ? '' : ' class="on"'}>${weapons.filter(w => w.cat === c.id).slice(0, 2).map(w => svg(w.id)).join('')}<figcaption>${esc(c.about)}</figcaption></figure>`).join('')}</div></section>
<section class="band"><h2>Drawn to the same scale</h2><p class="intro">Every drawing on this site is proportioned to the real length of its subject, so any two can be set side by side.</p><div class="scroll" tabindex="0" role="region" aria-label="Scale picture">${lineup}</div><p><a class="btn" href="compare.html">Compare any two</a></p></section>
<section class="band"><h2>By year of adoption</h2><ol class="years">${byYear.map(w => `<li><a href="weapons/${w.id}.html"><time>${w.year}</time>${esc(w.name)}</a></li>`).join('')}</ol></section>` });

// ---------- Catalogue
const countries = [...new Set(weapons.map(w => w.country))].sort();
page({ file: 'catalogue.html', title: 'Catalogue – Wiki Weapons', nav: 'catalogue', about: `Browse ${weapons.length} illustrated articles by type, country and period.`, cls: 'cat',
  body: `<section class="band"><h1>Catalogue</h1>
<form id="filters" class="filters"><div class="f grow"><label for="q">Search</label><input id="q" name="q" type="search" placeholder="Name, cartridge, maker…" autocomplete="off"></div>
<div class="f"><label for="type">Type</label><select id="type" name="type"><option value="">All types</option>${categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}</select></div>
<div class="f"><label for="country">Country of origin</label><select id="country" name="country"><option value="">All countries</option>${countries.map(c => `<option>${c}</option>`).join('')}</select></div>
<div class="f"><label for="sort">Sort</label><select id="sort" name="sort"><option value="">By type</option><option value="name">Name</option><option value="old">Oldest first</option><option value="new">Newest first</option><option value="big">Largest first</option></select></div></form>
<p id="count" role="status">${weapons.length} articles</p>
<ul class="grid" id="grid">${weapons.map((w, i) => `<li data-i="${i}" data-type="${w.cat}" data-country="${w.country}" data-year="${w.year}" data-len="${w.len}" data-name="${esc(w.name)}" data-text="${esc([w.big, w.name, w.kind, w.country, w.maker, catOf[w.cat].name, w.wiki, w.year, ...w.variants.map(v => v[0])].join(' ').toLowerCase())}"><a href="weapons/${w.id}.html"><span class="pic">${svg(w.id)}</span><b>${esc(w.name)}</b><span>${esc(w.kind)}</span><span>${esc(w.country)}, ${w.year}</span></a></li>`).join('')}</ul>
<div id="none" hidden><h2>No articles match</h2><p>Try a shorter word, or clear the filters.</p><button class="btn" id="clear" type="button">Clear filters</button></div></section>` });

// ---------- Articles
const arms = w => w.len < 2; // hand-held or crew-carried, as opposed to vehicles
weapons.forEach((w, i) => {
  const h = drawings[w.id].h, near = weapons.filter(o => o.cat === w.cat && o !== w), more = [...near, ...weapons.filter(o => o.cat !== w.cat && arms(o) === arms(w)).sort((a, b) => Math.abs(a.year - w.year) - Math.abs(b.year - w.year))].slice(0, 3);
  const prev = weapons.at(i - 1), next = weapons[(i + 1) % weapons.length];
  // Something familiar at the same scale: a person, or a tank beside a ship.
  const ship = w.len > 40, total = w.len + (ship ? w.len * .1 : Math.max(.75, w.len * .1)), top = Math.max(h * w.len / 1000, ship ? 3 : 1.8), s = w.len / 1000;
  const scale = `<svg class="scale" viewBox="0 0 ${total.toFixed(3)} ${top.toFixed(3)}" role="img" aria-label="${esc(w.name)} beside ${ship ? 'an M1 Abrams tank' : 'a person 1.8 metres tall'}">${ship ? `<g transform="translate(0 ${top - 2.9}) scale(.00977)">${drawings['m1-abrams'].body}</g>` : `<g class="man" transform="translate(0 ${top - 1.8})">${person}</g>`}<g transform="translate(${total - w.len} ${w.len < 2 ? top - 1.35 : top - h * s}) scale(${s})">${drawings[w.id].body}</g></svg>`;
  page({ file: `weapons/${w.id}.html`, title: `${w.name} – Wiki Weapons`, nav: 'catalogue', about: w.lead, cls: 'article',
    body: `<article>
<section class="view" id="view"><div class="crumb"><a href="../catalogue.html">Catalogue</a> <a href="../catalogue.html?type=${w.cat}">${catOf[w.cat].name}</a></div>
${stage(w)}
<div class="dim" aria-hidden="true"><i></i><span>${metres(w.len)}</span><i></i></div>
<div class="tools"><div role="group" aria-label="Drawing style"><button class="btn" data-mode="" aria-pressed="true">Shaded</button><button class="btn" data-mode="wire" aria-pressed="false">Line drawing</button></div><a class="btn alt" href="../drawings/${w.id}.svg" download>Download SVG</a><a class="btn alt" href="../compare.html?a=${w.id}">Compare</a></div></section>
<div class="cols band"><div class="text"><h1>${esc(w.name)}</h1><p class="kind">${esc(w.kind)}</p>
<p class="first">${esc(w.lead)}</p>
<h2>History</h2><p>${esc(w.history)}</p>
<h2>Design</h2><p>${esc(w.design)}</p>
<h2>Parts shown in the drawing</h2><dl class="parts">${w.hot.map(x => `<div><dt>${esc(x[2])}</dt><dd>${esc(x[3])}</dd></div>`).join('')}</dl>
<h2>Main versions</h2><dl class="parts">${w.variants.map(x => `<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl></div>
<aside aria-label="Key facts"><table><caption>Key facts</caption><tbody>${Object.entries({ Origin: w.country, Introduced: w.year, Status: w.status, Maker: w.maker, 'Number built': w.built }).map(([k, v]) => `<tr><th scope="row">${k}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>
<table><caption>Specifications</caption><tbody>${Object.entries(w.specs).map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>
<p><a href="https://en.wikipedia.org/wiki/${encodeURIComponent(w.wiki.replace(/ /g, '_'))}" rel="noopener">Further reading on Wikipedia</a></p></aside></div>
${(photos[w.id] || []).length ? `<section class="band"><h2>Photographs</h2><div class="photos">${photos[w.id].map(f => `<figure><a href="../static/photos/${esc(f.file)}"><img src="../static/photos/${esc(f.file)}" alt="${esc(f.caption)}" width="${f.w}" height="${f.h}" loading="lazy"></a><figcaption>${esc(f.caption)} <a href="${esc(f.source)}" rel="noopener">${esc(f.credit)}, ${esc(f.license)}</a></figcaption></figure>`).join('')}</div></section>` : ''}
<section class="band"><h2>Size</h2><p class="intro">${ship ? `Beside an M1 Abrams tank, which is ${byId['m1-abrams'].len} m long with its gun forward.` : 'Beside a person 1.8 m tall.'}</p>${scale}</section>
<section class="band"><h2>Related articles</h2><ul class="grid three">${more.map(o => `<li><a href="${o.id}.html"><span class="pic">${svg(o.id)}</span><b>${esc(o.name)}</b><span>${esc(o.kind)}</span></a></li>`).join('')}</ul></section>
<nav class="pager band" aria-label="More articles"><a href="${prev.id}.html" rel="prev"><small>Previous</small>${esc(prev.name)}</a><a href="${next.id}.html" rel="next"><small>Next</small>${esc(next.name)}</a></nav>
</article>` });
});

// ---------- Compare
const options = `${categories.map(c => `<optgroup label="${c.name}">${weapons.filter(w => w.cat === c.id).map(w => `<option value="${w.id}">${esc(w.name)}</option>`).join('')}</optgroup>`).join('')}`;
const data = Object.fromEntries(weapons.map(w => [w.id, { name: w.name, len: w.len, h: drawings[w.id].h, svg: drawings[w.id].body, rows: { Type: w.kind, Origin: w.country, Introduced: String(w.year), Status: w.status, 'Number built': w.built, ...w.specs } }]));
page({ file: 'compare.html', title: 'Compare – Wiki Weapons', nav: 'compare', about: 'Set any two weapons side by side at the same scale and compare their specifications.', cls: 'comp',
  body: `<section class="band"><h1>Compare</h1><form class="filters" id="pick"><div class="f grow"><label for="a">First</label><select id="a" name="a">${options}</select></div><div class="f grow"><label for="b">Second</label><select id="b" name="b">${options}</select></div></form>
<div id="pair"></div><p class="intro" id="ratio" role="status"></p><table id="specs"></table><noscript><p>Comparison needs JavaScript. The figures are also on each article page.</p></noscript></section>`,
  scripts: `<script>window.WEAPONS=${JSON.stringify(data).replace(/</g, '\\u003c')}</script><script src="static/compare.js"></script>` });

// ---------- About and 404
page({ file: 'about.html', title: 'About – Wiki Weapons', nav: 'about', about: 'What this reference covers, how the drawings are made and where figures come from.',
  body: `<section class="band prose"><h1>About this reference</h1><p class="first">Wiki Weapons describes ${weapons.length} weapons and military vehicles from the last century or so: what each one is, why it was made, how it differs from the others and what became of it.</p>
<h2>What is covered</h2><p>Articles were chosen because the subject introduced something new, was built in very large numbers, or shaped what followed. The catalogue has ${categories.length} types, from pistols to battleships. It explains how things work in general terms and does not include instructions for making, modifying or using weapons.</p>
<h2>Drawings</h2><p>The side views are original illustrations made for this site. Overall length and proportions follow published dimensions, while small details are simplified. They are meant for recognition and comparison, not as engineering drawings. Each can be downloaded as an SVG file from its article.</p>
<h2>Figures</h2><p>Specifications describe the version named in the article and are rounded. Sources often disagree about range, speed and numbers built, because they measure different versions or conditions. Treat such values as approximate, and follow the reading link on each article for detailed references.</p></section>` });
page({ file: '404.html', title: 'Page not found – Wiki Weapons', about: 'Page not found.', body: '<section class="band prose"><h1>Page not found</h1><p>The address may have changed. The catalogue lists every article.</p><p><a class="btn" href="catalogue.html">Open the catalogue</a></p></section>' });
console.log(`Built ${weapons.length} articles into dist/`);
