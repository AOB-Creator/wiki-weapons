{
const all = window.WEAPONS, el = id => document.getElementById(id), pick = [el('a'), el('b')], NS = 'http://www.w3.org/2000/svg';
const size = m => m < 1 ? `${Math.round(m * 1000)} mm` : `${+m.toFixed(2)} m`;
const make = (tag, text) => { const n = document.createElement(tag); if (text != null) n.textContent = text; return n; };
const draw = () => {
  const [a, b] = pick.map(s => all[s.value]), max = Math.max(a.len, b.len);
  // Two pistols one above the other would not fit a screen, so tall pairs share a row.
  el('pair').classList.toggle('tall', Math.min(a.h * a.len, b.h * b.len) / max > 480);
  el('pair').replaceChildren(...[a, b].map(w => {
    const box = make('div'), svg = document.createElementNS(NS, 'svg');
    box.append(make('p', `${w.name}, ${size(w.len)}`), svg);
    svg.setAttribute('class', 'dw'); svg.setAttribute('viewBox', `0 0 1000 ${w.h}`); svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = w.svg; // drawing markup from our own build
    svg.style.width = `max(3px, ${w.len / max * 100}%)`;
    return box;
  }));
  const k = max / Math.min(a.len, b.len), big = a.len >= b.len ? a : b, small = big === a ? b : a;
  el('ratio').textContent = a === b ? 'Choose two different weapons to compare.' : k < 1.02 ? 'Both are about the same length, shown at the same scale.' : `Shown at the same scale. ${big.name} is ${k < 10 ? k.toFixed(1) : Math.round(k).toLocaleString('en')} times as long as ${small.name}.`;
  const head = make('thead'), body = make('tbody'), row = (cells, tags) => { const tr = make('tr'); cells.forEach((c, i) => { const n = make(tags[i], c); if (tags[i] === 'th') n.scope = tags[1] === 'th' ? 'col' : 'row'; tr.append(n); }); return tr; };
  head.append(row(['Specification', a.name, b.name], ['th', 'th', 'th']));
  new Set([...Object.keys(a.rows), ...Object.keys(b.rows)]).forEach(key => body.append(row([key, a.rows[key] ?? 'Not applicable', b.rows[key] ?? 'Not applicable'], ['th', 'td', 'td'])));
  el('specs').replaceChildren(head, body);
};
const p = new URLSearchParams(location.search), first = all[p.get('a')] ? p.get('a') : 'm1-abrams';
const mate = [...pick[0].options].map(o => o.value), same = pick[0].querySelector(`option[value="${first}"]`).parentNode.children;
pick[0].value = first;
pick[1].value = all[p.get('b')] ? p.get('b') : first === 'm1-abrams' ? 't-34-85' : ([...same].map(o => o.value).find(v => v !== first) || mate.find(v => v !== first));
pick.forEach(s => s.addEventListener('change', () => { draw(); try { history.replaceState(null, '', `?a=${pick[0].value}&b=${pick[1].value}`); } catch {} }));
draw();
}
