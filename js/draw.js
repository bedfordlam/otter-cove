/* Pictures for questions. */
(function (OC) {
  const { esc } = OC, INK = '#1D3B53';
  const svg = (w, h, b, label) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}">${b}</svg>`;
  const poly = (n, r, c, turn) => `<polygon fill="${c}" points="${Array.from({ length: n }, (_, i) => { const a = 2 * Math.PI * i / n + (turn || 0) - Math.PI / 2; return `${60 + r * Math.cos(a)},${60 + r * Math.sin(a)}`; }).join(' ')}"/>`;
  const shapes = {
    circle: (c) => `<circle cx="60" cy="60" r="46" fill="${c}"/>`, square: (c) => `<rect x="17" y="17" width="86" height="86" fill="${c}"/>`, rectangle: (c) => `<rect x="6" y="32" width="108" height="56" fill="${c}"/>`,
    triangle: (c) => poly(3, 54, c), pentagon: (c) => poly(5, 50, c), hexagon: (c) => poly(6, 50, c)
  };
  const D = {
    items: ({ e, n, gone }) => `<div class="items" data-count>${Array.from({ length: n }, (_, i) => `<button type="button" class="${i >= n - (gone || 0) ? 'gone' : ''}" aria-label="Count">${e}</button>`).join('')}</div>`,
    group: ({ e, n }) => `<div class="group">${Array(n).fill(`<span>${e}</span>`).join('')}</div>`,
    two: ({ a, b }) => `<div class="two">${D.group({ e: a[0], n: a[1] })}<b>+</b>${D.group({ e: b[0], n: b[1] })}</div>`,
    frame: ({ n, size }) => { const s = size || 10; let b = ''; for (let i = 0; i < s; i++) { const x = 3 + (i % 5) * 56, y = 3 + Math.floor(i / 5) * 56; b += `<rect x="${x}" y="${y}" width="56" height="56" fill="#fff" stroke="${INK}" stroke-width="3"/>` + (i < n ? `<circle cx="${x + 28}" cy="${y + 28}" r="20" fill="#E8604C"/>` : ''); } return svg(286, s / 5 * 56 + 6, b, `A frame with ${s} spaces and ${n} filled`); },
    dots: ({ n }) => { const P = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] }[n]; return svg(150, 150, `<rect x="4" y="4" width="142" height="142" rx="26" fill="#fff" stroke="${INK}" stroke-width="4"/>` + P.map(([x, y]) => `<circle cx="${36 + x * 39}" cy="${36 + y * 39}" r="14" fill="#0B7A7A"/>`).join(''), 'Dots'); },
    seq: ({ list }) => `<div class="seq">${list.map((x) => (x === '?' ? '<span class="gap">?</span>' : `<span>${esc(x)}</span>`)).join('')}</div>`,
    big: ({ t }) => `<div class="bigtext letters">${esc(t)}</div>`,
    pic: ({ e }) => `<div class="bigpic">${e}</div>`,
    shape: ({ s, c }) => svg(120, 120, shapes[s](c || '#0B7A7A'), 'A shape'),
    bar: ({ len, c, up }) => (up ? svg(70, 170, `<rect x="12" y="${165 - len}" width="46" height="${len}" rx="10" fill="${c}"/>`, 'A tower') : svg(200, 40, `<rect x="2" y="6" width="${len}" height="26" rx="10" fill="${c}"/>`, 'A ribbon')),
    glass: ({ f }) => svg(90, 130, `<path d="M12 8l8 114h50l8-114z" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M${12 + 8 * (1 - f) + 3} ${122 - 110 * f}L20.5 119h49L${78 - 8 * (1 - f) - 3} ${122 - 110 * f}z" fill="#4FB7D9"/>`, 'A glass of water'),
    cubes: ({ n, e }) => `<div class="measure"><span class="long" style="width:${n * 40}px">${e}</span>${svg(n * 40 + 2, 42, Array.from({ length: n }, (_, i) => `<rect x="${1 + i * 40}" y="1" width="38" height="38" rx="6" fill="${i % 2 ? '#FFC93C' : '#E8604C'}" stroke="${INK}" stroke-width="2"/>`).join(''), 'Cubes in a row')}</div>`,
    coins: ({ list, hk }) => `<div class="coins">${list.map((v) => `<span class="coin ${hk ? 'hk' : v >= 100 ? 'gold' : ''}">${v >= 100 ? '$' + v / 100 : v + '¢'}</span>`).join('')}</div>`,
    clock: ({ h, m }) => {
      const at = (t, r) => { const a = t * 2 * Math.PI - Math.PI / 2; return [100 + r * Math.cos(a), 100 + r * Math.sin(a)]; }, line = (t, r, w, c) => { const [x, y] = at(t, r); return `<path d="M100 100L${x} ${y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; };
      let b = `<circle cx="100" cy="100" r="94" fill="#fff" stroke="${INK}" stroke-width="5"/>` + line((h % 12 + m / 60) / 12, 42, 9, INK) + line(m / 60, 62, 5, '#E8604C') + `<circle cx="100" cy="100" r="6" fill="${INK}"/>`;
      for (let i = 1; i <= 12; i++) { const [x, y] = at(i / 12, 77); b += `<text x="${x}" y="${y + 7}" text-anchor="middle" font-size="20" font-weight="700" fill="${INK}">${i}</text>`; }
      return svg(200, 200, b, 'A clock');
    },
    place: ({ at, e }) => { const p = { on: [100, 42], under: [100, 170], beside: [30, 112], in: [100, 98] }[at]; const cat = `<text x="${p[0]}" y="${p[1]}" text-anchor="middle" font-size="46">${e || '🐱'}</text>`, box = at === 'in' ? `<path d="M56 92h88v52H56z" fill="#D9A25F" stroke="${INK}" stroke-width="3"/>` : at === 'under' ? `<path d="M46 86h108v14H46zM54 100h10v78H54zM136 100h10v78h-10z" fill="#D9A25F" stroke="${INK}" stroke-width="3"/>` : `<path d="M62 56h76v76H62z" fill="#D9A25F" stroke="${INK}" stroke-width="3"/>`; return svg(200, 185, at === 'in' ? cat + box : box + cat, 'An animal and a box or table'); },
    graph: ({ rows }) => `<div class="graph">${rows.map(([e, n]) => `<div><b>${e}</b>${Array(n).fill('<i></i>').join('')}</div>`).join('')}</div>`
  };
  OC.draw = (v) => (v ? D[v.k](v) : '');
  OC.SHAPES = Object.keys(shapes);
  OC.otter = (cls) => `<svg class="otter ${cls || ''}" viewBox="0 0 120 120" aria-hidden="true"><circle cx="26" cy="34" r="12" fill="#7A4B2E"/><circle cx="94" cy="34" r="12" fill="#7A4B2E"/><circle cx="26" cy="34" r="6" fill="#E9B79A"/><circle cx="94" cy="34" r="6" fill="#E9B79A"/><ellipse cx="60" cy="62" rx="47" ry="44" fill="#8F5A38"/><ellipse cx="60" cy="78" rx="32" ry="24" fill="#F3DEC4"/><circle cx="42" cy="54" r="7" fill="#1D3B53"/><circle cx="78" cy="54" r="7" fill="#1D3B53"/><circle cx="44.5" cy="51.5" r="2.4" fill="#fff"/><circle cx="80.5" cy="51.5" r="2.4" fill="#fff"/><ellipse cx="60" cy="67" rx="8.5" ry="6" fill="#1D3B53"/><path d="M60 73v6M60 79c-4 7-13 7-16 1M60 79c4 7 13 7 16 1" stroke="#1D3B53" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M28 74l-20-4M28 81l-19 4M92 74l20-4M92 81l19 4" stroke="#1D3B53" stroke-width="2" stroke-linecap="round"/><circle cx="30" cy="68" r="6" fill="#F0977F" opacity=".7"/><circle cx="90" cy="68" r="6" fill="#F0977F" opacity=".7"/></svg>`;
})(window.OC);
