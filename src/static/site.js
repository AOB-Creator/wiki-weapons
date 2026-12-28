{
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ---- Stage: selecting a point moves the callout and redraws its leader line
function lead(stage) {
  const hot = $('.hot[aria-pressed=true]', stage), line = $('.lead polyline', stage), note = $('.note', stage);
  if (!hot || !line) return;
  const s = stage.getBoundingClientRect(), h = hot.getBoundingClientRect(), n = note.getBoundingClientRect();
  const x = h.left + h.width / 2 - s.left, y = h.top + h.height / 2 - s.top, wide = innerWidth > 900;
  const sx = wide ? n.right - s.left + 10 : Math.min(x, 24 + n.left - s.left), sy = wide ? n.top - s.top + 13 : n.bottom - s.top + 4;
  const bend = wide ? Math.max(sx + 26, Math.min(x, sx + 40)) : sx;
  line.setAttribute('points', wide ? `${sx},${sy} ${bend},${sy} ${x},${y}` : `${sx},${sy} ${x},${sy + 10} ${x},${y}`);
}
function choose(hot) {
  const stage = hot.closest('.stage');
  $$('.hot', stage).forEach(b => b.setAttribute('aria-pressed', b === hot));
  $('.note b', stage).textContent = hot.getAttribute('aria-label');
  $('.note span', stage).textContent = hot.dataset.t;
  lead(stage);
}
document.addEventListener('click', e => { const hot = e.target.closest('.hot'); if (hot) choose(hot); });
document.addEventListener('pointerover', e => { const hot = e.pointerType === 'mouse' && e.target.closest('.hot'); if (hot) choose(hot); });
const redraw = () => $$('.stage').forEach(lead);
addEventListener('resize', redraw);
document.fonts?.ready.then(redraw);
redraw();

// ---- Home: featured carousel
const hero = $('#hero');
if (hero) {
  const slot = $('#slot'), thumbs = $$('.strip a'), ids = thumbs.map(a => a.dataset.id);
  let at = 0;
  const go = (to, dir) => {
    at = (to + ids.length) % ids.length;
    slot.replaceChildren($('#t-' + ids[at]).content.cloneNode(true));
    slot.style.setProperty('--d', dir);
    slot.classList.remove('go'); void slot.offsetWidth; slot.classList.add('go');
    thumbs.forEach((a, i) => i === at ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    const strip = $('.strip'), t = thumbs[at];
    strip.scrollTo({ left: t.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2 });
    const side = (sel, i) => $(sel).replaceChildren($('.dw', thumbs[(i + ids.length) % ids.length]).cloneNode(true));
    side('.prev', at - 1); side('.next', at + 1);
    lead($('.stage', slot));
  };
  // Entrance motion shifts the drawing, so settle the leader line once it ends.
  slot.addEventListener('animationend', redraw);
  thumbs.forEach((a, i) => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || i === at) return; e.preventDefault(); go(i, i > at ? 1 : -1); }));
  $('.prev').addEventListener('click', () => go(at - 1, -1));
  $('.next').addEventListener('click', () => go(at + 1, 1));
  addEventListener('keydown', e => {
    if (e.target.matches('input,select') || e.altKey || e.metaKey || e.ctrlKey || hero.getBoundingClientRect().bottom < 200) return;
    if (e.key === 'ArrowLeft') go(at - 1, -1);
    if (e.key === 'ArrowRight') go(at + 1, 1);
  });
  let x0 = null, y0 = 0;
  slot.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  slot.addEventListener('touchend', e => { const t = e.changedTouches[0], d = t.clientX - x0; if (Math.abs(d) > 50 && Math.abs(d) > 2 * Math.abs(t.clientY - y0)) go(at + (d < 0 ? 1 : -1), d < 0 ? 1 : -1); });

  $$('[data-show]').forEach(a => ['pointerenter', 'focus'].forEach(ev => a.addEventListener(ev, () => {
    $$('.types .on').forEach(o => o.classList.remove('on'));
    a.classList.add('on'); $('#show-' + a.dataset.show).classList.add('on');
  })));
}

// ---- Article: shaded or line drawing
$$('[data-mode]').forEach(b => b.addEventListener('click', () => {
  $('#view').classList.toggle('wire', b.dataset.mode === 'wire');
  $$('[data-mode]').forEach(o => o.setAttribute('aria-pressed', o === b));
}));

// ---- Catalogue: filters live in the address, so a view can be linked
const form = $('#filters');
if (form) {
  const grid = $('#grid'), items = [...grid.children], keys = ['q', 'type', 'country', 'sort'], f = Object.fromEntries(keys.map(k => [k, $('#' + k)]));
  const order = { '': (a, b) => a.i - b.i, name: (a, b) => a.name.localeCompare(b.name), old: (a, b) => a.year - b.year, new: (a, b) => b.year - a.year, big: (a, b) => b.len - a.len };
  const flat = s => s.toLowerCase().replace(/[\s.\-×]/g, '');
  const apply = save => {
    const words = f.q.value.split(/\s+/).map(flat).filter(Boolean);
    let n = 0;
    items.forEach(li => {
      const d = li.dataset, text = flat(d.text);
      li.hidden = !(words.every(w => text.includes(w)) && (!f.type.value || d.type === f.type.value) && (!f.country.value || d.country === f.country.value));
      n += !li.hidden;
    });
    grid.append(...[...items].sort((a, b) => order[f.sort.value](a.dataset, b.dataset)));
    $('#count').textContent = n === 1 ? '1 article' : `${n} articles`;
    $('#none').hidden = n > 0;
    if (save) { const p = new URLSearchParams(keys.filter(k => f[k].value).map(k => [k, f[k].value])); try { history.replaceState(null, '', p.size ? '?' + p : location.pathname); } catch {} }
  };
  const load = new URLSearchParams(location.search);
  keys.forEach(k => { f[k].value = load.get(k) || ''; if (f[k].selectedIndex === -1) f[k].value = ''; });
  form.addEventListener('input', () => apply(true));
  form.addEventListener('submit', e => { e.preventDefault(); apply(true); });
  $('#clear').addEventListener('click', () => { form.reset(); keys.forEach(k => f[k].value = ''); apply(true); f.q.focus(); });
  apply(false);
}
}
