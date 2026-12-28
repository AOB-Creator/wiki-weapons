import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { categories, weapons, featured } from '../src/data/weapons.mjs';
import { drawings } from '../src/drawings.mjs';

test('every record is complete and has a drawing', () => {
  assert.equal(new Set(weapons.map(w => w.id)).size, weapons.length);
  for (const w of weapons) {
    for (const k of ['big', 'name', 'kind', 'country', 'year', 'status', 'maker', 'built', 'len', 'wiki', 'lead', 'history', 'design']) assert.ok(w[k], `${w.id}: ${k}`);
    assert.ok(categories.some(c => c.id === w.cat), w.id);
    assert.ok(drawings[w.id], `${w.id}: drawing`);
    assert.doesNotMatch(drawings[w.id].body, /undefined|NaN/, w.id);
    for (const [x, y] of w.hot) assert.ok(x >= 0 && x <= 1000 && y >= 0 && y <= drawings[w.id].h, `${w.id}: point ${x},${y} is off the drawing`);
  }
  for (const c of categories) assert.ok(weapons.some(w => w.cat === c.id), `${c.id} is empty`);
  for (const id of featured) assert.ok(weapons.some(w => w.id === id), id);
});

test('every internal link and asset exists', () => {
  for (const f of readdirSync('dist', { recursive: true }).map(String).filter(f => f.endsWith('.html'))) {
    const html = readFileSync(join('dist', f), 'utf8');
    for (const [, url] of html.matchAll(/(?:href|src|action)="([^"#?]+)[^"]*"/g)) if (!/^https?:/.test(url)) assert.ok(existsSync(join('dist', dirname(f), url)), `${f} -> ${url}`);
  }
});
