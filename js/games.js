/* Five gentle games. No timers and no losing. Each finished game gives 5 shells. */
(function (OC) {
  const { rnd, pick, shuffle, esc } = OC, lv = () => OC.state().level || 'K';
  const frame = (root, i, n, say, body) => {
    root.innerHTML = `${OC.top(i, n)}<section class="ask"><div class="say">${OC.otter()}<button type="button" class="bubble-say" data-say><span data-text role="status">${esc(say)}</span> <b aria-hidden="true">🔊</b></button></div>${body}<button type="button" class="go" data-next hidden aria-label="Next">➜</button></section>`;
    root.querySelector('[data-say]').onclick = () => OC.speak(say); OC.speak(say); window.scrollTo(0, 0);
    return (s) => root.querySelector(s);
  };
  const tell = ($, t) => { $('[data-text]').textContent = t; OC.speak(t); };
  /* Runs `make` for each round. `make` calls ok() when the round is finished. */
  const rounds = (root, n, make) => {
    let i = 0; const again = () => rounds(root, n, make);
    const start = () => make(i, n, ($, words) => {
      i++; OC.sound('good'); tell($, words); $('.otter').classList.add('hop'); root.querySelectorAll('.shells i')[i - 1].classList.add('on');
      const go = $('[data-next]'); go.hidden = false; go.focus({ preventScroll: true }); go.scrollIntoView({ block: 'nearest' });
      go.onclick = () => { if (i < n) return start(); OC.state().shells += 5; OC.save(); OC.finish(root, again); };
    });
    start();
  };

  /* Trace: paint over a big pale letter with a finger. */
  const trace = (root) => {
    const sets = { K: [...'LTIHOCSUVXABEMabcost'], 1: [...'abdeghknprsu23456789'], HK: ['cat', 'dog', 'sun', 'red', 'big', '10', '25', '48'] }[lv()], list = shuffle(sets).slice(0, 4);
    rounds(root, 4, (i, n, ok) => {
      const ch = list[i], label = /^[a-z]$/.test(ch) ? `small ${ch.toUpperCase()}` : /^[A-Z]$/.test(ch) ? `big ${ch}` : ch;
      const $ = frame(root, i, n, `Trace ${label}. Use your finger to paint it.`, `<canvas class="trace" width="360" height="300" role="img" aria-label="Trace ${esc(label)}"></canvas><div class="row"><button type="button" class="small" data-clear>🧽 Clean</button><button type="button" class="small" data-skip>Skip</button></div>`);
      const c = $('canvas'), g = c.getContext('2d'), W = 360, H = 300; let done = false, down = false, last = null;
      const layer = () => { const x = document.createElement('canvas'); x.width = W; x.height = H; return x.getContext('2d', { willReadFrequently: true }); };
      const write = (x, extra) => { x.font = `700 ${ch.length > 2 ? 150 : ch.length > 1 ? 200 : 250}px "Chalkboard SE","Comic Sans MS","Comic Neue",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.fillText(ch, W / 2, H / 2 + 8); if (extra) { x.lineWidth = extra; x.stroke(); x.strokeText(ch, W / 2, H / 2 + 8); } };
      const inner = layer(), outer = layer(), ink = layer(); write(inner); write(outer, 44);
      const A = inner.getImageData(0, 0, W, H).data, B = outer.getImageData(0, 0, W, H).data;
      const paint = () => { g.clearRect(0, 0, W, H); g.fillStyle = '#CFE6EA'; write(g); g.globalAlpha = .85; g.drawImage(ink.canvas, 0, 0); g.globalAlpha = 1; };
      const wipe = () => { ink.clearRect(0, 0, W, H); paint(); };
      OC.traceAt = (x, y) => A[(y * W + x) * 4 + 3] > 128;
      const spot = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
      const draw = (p) => { ink.strokeStyle = '#E8604C'; ink.lineWidth = 30; ink.lineCap = 'round'; ink.beginPath(); ink.moveTo(...(last || p)); ink.lineTo(p[0] + .01, p[1]); ink.stroke(); last = p; paint(); };
      const check = () => {
        const K = ink.getImageData(0, 0, W, H).data; let all = 0, hit = 0, mark = 0, out = 0;
        for (let k = 3; k < K.length; k += 12) { if (A[k] > 128) { all++; if (K[k] > 60) hit++; } if (K[k] > 60) { mark++; if (B[k] < 60) out++; } }
        if (mark > 400 && out / mark > .4) { wipe(); return tell($, 'Oops, a bit messy! Stay on the letter. Try again.'); }
        if (hit / all > .8) { done = true; ok($, `Beautiful! You made ${label}!`); }
      };
      c.onpointerdown = (e) => { if (done) return; down = true; last = null; try { c.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } draw(spot(e)); };
      c.onpointermove = (e) => { if (down && !done) draw(spot(e)); };
      c.onpointerup = c.onpointercancel = () => { if (down && !done) { down = false; check(); } };
      $('[data-clear]').onclick = () => { if (!done) wipe(); }; $('[data-skip]').onclick = () => { if (!done) { done = true; ok($, `This is ${label}.`); } };
      paint();
    });
  };

  const bubbles = (root) => rounds(root, 4, (i, n, ok) => {
    let say, good, bad;
    if (lv() === 'K') { if (i % 2) { const x = rnd(1, 10); say = `Pop every number ${x}.`; good = [x, x, x]; bad = shuffle(Array.from({ length: 10 }, (_, k) => k + 1).filter((k) => k !== x)).slice(0, 5); } else { const L = pick([...'ABCDEFGHJKLMNOPRSTUW']); say = `Pop every letter ${L}.`; good = [L, L, L]; bad = shuffle([...'ABCDEFGHJKLMNOPRSTUW'].filter((x) => x !== L)).slice(0, 5); } }
    else if (lv() === '1') { if (i % 2) { const s = rnd(6, 12); say = `Pop the sums that make ${s}.`; good = shuffle(Array.from({ length: s - 1 }, (_, k) => k + 1)).slice(0, 3).map((a) => `${a}+${s - a}`); bad = shuffle([-2, -1, 1, 2, 3]).map((d) => { const a = rnd(1, s + d - 1); return `${a}+${s + d - a}`; }); } else { const w = pick(OC.SIGHT); say = `Pop every word that says ${w}.`; good = [w, w, w]; bad = shuffle(OC.SIGHT.filter((x) => x !== w)).slice(0, 5); } }
    else { const even = i % 2 === 0, l = shuffle(Array.from({ length: 80 }, (_, k) => k + 11)); say = even ? 'Pop the even numbers.' : 'Pop the numbers that are bigger than 50.'; const f = (x) => (even ? x % 2 === 0 : x > 50); good = l.filter(f).slice(0, 3); bad = l.filter((x) => !f(x)).slice(0, 5); }
    const all = shuffle(good.map((t) => [t, 1]).concat(bad.map((t) => [t, 0])));
    const $ = frame(root, i, n, say, `<div class="bubbles">${all.map(([t, g]) => `<button type="button" data-good="${g}">${t}</button>`).join('')}</div>`); let left = 3;
    root.querySelectorAll('.bubbles button').forEach((b, k) => { b.onclick = () => { b.disabled = true; if (!all[k][1]) { b.classList.add('no'); OC.sound('oops'); return; } b.classList.add('pop'); OC.sound('pop'); if (!--left) { root.querySelectorAll('.bubbles button').forEach((x) => { x.disabled = true; }); ok($, 'Pop, pop, pop! You got them all!'); } }; });
  });

  const memory = (root) => rounds(root, 2, (i, n, ok) => {
    const L = lv(), count = L === 'K' ? 3 : 4;
    const pairs = L === 'K' ? shuffle([...'ABDEFGHMNQRT']).slice(0, count).map((x) => [x, x.toLowerCase()]) : L === '1' ? shuffle(OC.CVC).slice(0, count).map((x) => [x[0], x[1]]) : i ? shuffle([['1', 'one'], ['2', 'two'], ['3', 'three'], ['4', 'four'], ['5', 'five'], ['6', 'six'], ['7', 'seven'], ['8', 'eight']]).slice(0, count) : shuffle([[7, 3], [8, 5], [9, 4], [6, 6], [9, 8], [7, 7]]).slice(0, count).map(([a, b]) => [`${a}+${b}`, String(a + b)]);
    const cards = shuffle(pairs.flatMap((p, k) => p.map((t) => [t, k])));
    const $ = frame(root, i, n, L === 'K' ? 'Find the big letter and the small letter that match.' : 'Turn over two cards. Find the ones that go together.', `<div class="memory c${count}">${cards.map(() => '<button type="button" aria-label="Hidden card">🐚</button>').join('')}</div>`);
    const els = [...root.querySelectorAll('.memory button')]; let open = [], left = count;
    const hide = () => { open.forEach((k) => { els[k].className = ''; els[k].textContent = '🐚'; els[k].setAttribute('aria-label', 'Hidden card'); }); open = []; };
    els.forEach((b, k) => { b.onclick = () => {
      if (open.length === 2) hide(); if (b.className) return; b.className = 'up letters'; b.textContent = cards[k][0]; b.removeAttribute('aria-label'); OC.sound('pop'); open.push(k); if (open.length < 2) return;
      if (cards[open[0]][1] === cards[open[1]][1]) { open.forEach((x) => { els[x].className = 'done letters'; }); open = []; if (!--left) ok($, 'You found every pair!'); else OC.sound('good'); }
    }; });
  });

  const feed = (root) => rounds(root, 4, (i, n, ok) => {
    const L = lv(), a = L === 'K' ? rnd(2, 8) : rnd(2, L === '1' ? 5 : 8), b = L === 'K' ? 0 : rnd(2, L === '1' ? 5 : 7), want = a + b, sub = L === 'HK' && i % 2;
    const say = L === 'K' ? `Give me ${a} fish, please!` : sub ? `I want ${want + 3} take away 3 fish, please!` : `I want ${a} plus ${b} fish, please!`;
    const $ = frame(root, i, n, say, `<div class="feed"><div class="bowl" aria-label="Otter's bowl"></div><button type="button" class="sea-fish" data-add aria-label="Give one fish">🐟<small>＋</small></button></div><button type="button" class="small wide" data-check>✅ That's enough!</button>`); let have = 0;
    const paint = () => { $('.bowl').innerHTML = Array(have).fill('<button type="button" aria-label="Take one fish back">🐟</button>').join(''); root.querySelectorAll('.bowl button').forEach((x) => { x.onclick = () => { have--; OC.sound('pop'); paint(); }; }); };
    $('[data-add]').onclick = () => { if (have < 20) { have++; OC.sound('pop'); paint(); OC.speak(String(have)); } };
    $('[data-check]').onclick = () => { if (have !== want) return tell($, `That is ${have}. ${have < want ? 'I am still hungry! More, please.' : 'Oh, that is too many! Take some back.'}`); root.querySelectorAll('.feed button, [data-check]').forEach((x) => { x.disabled = true; }); ok($, `Yum yum! ${want} fish. Thank you!`); };
  });

  const build = (root) => {
    const long = [['🐸', 'frog'], ['🐟', 'fish'], ['⭐', 'star'], ['🎂', 'cake'], ['🌙', 'moon'], ['🌳', 'tree'], ['🦆', 'duck'], ['🚢', 'ship'], ['🐦', 'bird'], ['🥛', 'milk']], list = shuffle(lv() === 'HK' ? long : OC.CVC).slice(0, 4);
    rounds(root, 4, (i, n, ok) => {
      const [e, w] = list[i], K = lv() === 'K', tiles = shuffle([...w].concat(K ? [] : shuffle([...'aeioubdgmnprst'].filter((x) => !w.includes(x))).slice(0, 2)));
      const $ = frame(root, i, n, K ? `Let's make the word ${w}. Match the letters: ${[...w].map((x) => x.toUpperCase()).join(', ')}.` : `Can you spell ${w}?`, `<div class="bigpic">${e}</div><div class="slots">${[...w].map((x) => `<span class="letters">${K ? x : ''}</span>`).join('')}</div><div class="tiles">${tiles.map((x) => `<button type="button" class="letters">${x}</button>`).join('')}</div>`); let at = 0;
      const slots = root.querySelectorAll('.slots span'); slots[0].classList.add('now');
      root.querySelectorAll('.tiles button').forEach((b) => { b.onclick = () => {
        if (b.textContent !== w[at]) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); OC.sound('oops'); return; }
        slots[at].textContent = w[at]; slots[at].className = 'letters full'; b.disabled = true; OC.sound('pop'); OC.speak(w[at].toUpperCase()); at++;
        if (at < w.length) slots[at].classList.add('now'); else { root.querySelectorAll('.tiles button').forEach((x) => { x.disabled = true; }); ok($, `${w}! You spelled ${w}!`); }
      }; });
    });
  };
  OC.games = [['trace', '✍️', 'Trace', trace], ['bubbles', '🫧', 'Pop', bubbles], ['feed', '🐟', 'Feed Otter', feed], ['build', '🔤', 'Make a word', build], ['memory', '🃏', 'Pairs', memory]];
})(window.OC);
