// Imports freely licensed photographs from Wikimedia Commons, with their credits.
//   node tools/fetch-photos.mjs list <id>          show candidate files for an article
//   node tools/fetch-photos.mjs add <id> "File:Name.jpg" "Caption"
// Only public-domain, CC0, CC BY, CC BY-SA and OGL files are accepted. Check each picture before adding it.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { weapons } from '../src/data/weapons.mjs';
const [mode, id, title, caption] = process.argv.slice(2), w = weapons.find(x => x.id === id);
if (!w || !['list', 'add'].includes(mode) || (mode === 'add' && !(title && caption))) { console.error('usage: list <id> | add <id> "File:…" "Caption"'); process.exit(1); }
const headers = { 'user-agent': 'wiki-weapons-importer/1.0' };
const get = async url => {
  for (let tries = 0; ; tries++) {
    const r = await fetch(url, { headers });
    if (r.ok) return r;
    const wait = Number(r.headers.get('retry-after')) || 5;
    if (r.status !== 429 || tries > 4 || wait > 60) throw Error(`${new URL(url).host} answered ${r.status}${r.status === 429 ? `; try again in ${wait} s` : ''}`);
    await new Promise(f => setTimeout(f, wait * 1000));
  }
};
const api = async (host, q) => { const r = await get(`https://${host}/w/api.php?${new URLSearchParams({ action: 'query', format: 'json', formatversion: 2, prop: 'imageinfo', iiprop: 'url|size|extmetadata|mime', iiurlwidth: 1280, ...q })}`); return (await r.json()).query?.pages || []; };
const text = s => (s || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();
const free = s => /^(public domain|pd\b|cc0|cc by(-sa)? \d|ogl)/i.test(s);
const info = p => { const i = p.imageinfo?.[0], m = i?.extmetadata || {}; return i && { title: p.title, mime: i.mime, thumb: i.thumburl, w: i.thumbwidth, h: i.thumbheight, source: i.descriptionurl, credit: text(m.Artist?.value).slice(0, 80) || 'Unknown author', license: text(m.LicenseShortName?.value) }; };
if (mode === 'list') {
  const pages = await api('en.wikipedia.org', { titles: w.wiki, generator: 'images', gimlimit: 100, redirects: 1 });
  for (const p of pages.map(info)) if (p && p.mime === 'image/jpeg' && free(p.license)) console.log(`${p.title}\n   ${p.w}x${p.h}  ${p.license}  ${p.credit}`);
} else {
  const p = info((await api('commons.wikimedia.org', { titles: title }))[0] || {});
  if (!p) throw Error('File not found on Commons');
  if (!free(p.license)) throw Error(`Licence not accepted: ${p.license}`);
  if (p.mime !== 'image/jpeg') throw Error('Only JPEG photographs are supported');
  const r = await get(p.thumb);
  const all = JSON.parse(readFileSync('src/data/photos.json', 'utf8')), list = (all[id] ||= []).filter(f => f.source !== p.source);
  let n = 1; while (list.some(f => f.file === `${id}-${n}.jpg`)) n++;
  mkdirSync('src/static/photos', { recursive: true });
  writeFileSync(`src/static/photos/${id}-${n}.jpg`, Buffer.from(await r.arrayBuffer()));
  all[id] = [...list, { file: `${id}-${n}.jpg`, w: p.w, h: p.h, caption, credit: p.credit, license: p.license, source: p.source }];
  writeFileSync('src/data/photos.json', JSON.stringify(all, null, 1) + '\n');
  console.log(`Added ${id}-${n}.jpg (${p.license}, ${p.credit})`);
}
