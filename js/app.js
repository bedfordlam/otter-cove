/* Screens. The part of the address after # picks which one. */
(function (OC) {
  const { esc } = OC, root = document.getElementById('app'), st = OC.state;
  const LEVELS = [['K', '🐣', 'Kindergarten'], ['1', '🐥', 'Grade 1'], ['HK', '🚀', 'Hong Kong Primary 1']], AREAS = [['math', '🔢', 'Numbers'], ['words', '🔤', 'Words'], ['world', '🌎', 'My world']];
  const levelName = () => LEVELS.find((l) => l[0] === st().level);

  /* The button that shows the level and opens the picker. */
  const switcher = () => { const l = levelName(); return l ? `<a class="switch" href="#/level" aria-label="${l[2]}. Change level"><span>${l[1]}</span>${l[2]}<b>Change</b></a>` : ''; };

  const choose = () => {
    const now = st().level;
    root.innerHTML = `<section class="end">${OC.otter()}<h1>${now ? 'Pick a level' : 'Welcome to Otter Cove!'}</h1><p>${now ? 'Your shells, stickers and stars stay safe when you change.' : 'Grown-up: pick a level to start. You can change it any time.'}</p><div class="levels">${LEVELS.map((l) => `<button type="button" data-level="${l[0]}" aria-pressed="${now === l[0]}"><span>${l[1]}</span>${l[2]}</button>`).join('')}</div>${now ? '<a class="small" href="#/">Go back</a>' : ''}</section>`;
    root.querySelectorAll('[data-level]').forEach((b) => { b.onclick = () => { st().level = b.dataset.level; OC.save(); if (location.hash && location.hash !== '#/') location.hash = '#/'; else home(); }; });
  };
  const home = () => {
    if (!st().level) return choose();
    root.innerHTML = `${switcher()}<section class="cove"><button type="button" class="hello" aria-label="Say hello to Otter">${OC.otter()}</button><a class="play" href="#/play"><span>▶</span>Play</a></section>
      <div class="jar-line">${OC.jar()}${OC.picksLeft() ? '<a class="big" href="#/sticker" aria-label="Pick a sticker">🎁</a>' : ''}</div>
      <p class="foot"><a href="#/grownups">For grown-ups</a></p>`;
    root.querySelector('.hello').onclick = (e) => { const o = e.currentTarget.querySelector('.otter'); o.classList.remove('hop'); void o.getBoundingClientRect(); o.classList.add('hop'); OC.speak(OC.pick(['Hello! I am Otter. Press the big play button!', 'Hee hee, that tickles!', 'Let\'s find some shells!', 'I love to swim. Do you?'])); };
  };
  const play = () => { if (!st().level) return choose(); OC.play(root, OC.mix(), () => { const d = OC.today(); if (!st().days.includes(d)) { st().days.push(d); OC.save(); } OC.finish(root, play); }); };
  const learn = () => {
    const L = st().level || 'K', has = (lv, a) => OC.topics.filter((t) => t.lv === lv && t.area === a);
    root.innerHTML = `<div class="row spread"><h1>Learn</h1>${switcher()}</div>` + AREAS.map(([a, icon, name]) => { const list = has(L, a).length ? has(L, a) : has('1', a); return `<section class="area ${a}"><h2>${icon} ${name}</h2><div class="cards">${list.map((t) => `<a href="#/topic/${t.id}"><span class="pic">${t.icon}</span><b>${esc(t.title)}</b><small role="img" aria-label="${OC.stars(t.id)} of 3 stars">${[1, 2, 3].map((n) => `<i class="${OC.stars(t.id) >= n ? 'on' : ''}">★</i>`).join('')}</small></a>`).join('')}</div></section>`; }).join('');
  };
  const topic = (id) => { const t = OC.byId(id); if (!t) return learn(); const run = () => OC.play(root, OC.questions(t, t.lv === 'K' ? 5 : 6), () => OC.finish(root, run)); run(); };
  const games = (id) => { const g = OC.games.find((x) => x[0] === id); if (g) return g[3](root); root.innerHTML = `<div class="row spread"><h1>Games</h1>${switcher()}</div><div class="cards games">${OC.games.map((x) => `<a href="#/games/${x[0]}"><span class="pic">${x[1]}</span><b>${x[2]}</b></a>`).join('')}</div>`; };

  const sticker = () => {
    if (!OC.picksLeft()) { location.hash = '#/beach'; return; }
    const have = st().stickers.map((x) => x.e), fresh = OC.STICKERS.filter((e) => !have.includes(e)), three = OC.shuffle(fresh.length >= 3 ? fresh : OC.STICKERS).slice(0, 3);
    root.innerHTML = `<section class="end">${OC.otter()}<h1>Pick one!</h1><div class="opts n3">${three.map((e) => `<button type="button" class="opt" aria-label="Sticker"><span class="pic">${e}</span></button>`).join('')}</div></section>`; OC.speak('Pick one sticker for your beach!');
    root.querySelectorAll('.opt').forEach((b, k) => { b.onclick = () => { if (st().stickers.length >= 80) st().stickers.shift(); st().stickers.push({ id: OC.newId(), e: three[k], x: OC.rnd(15, 85), y: OC.rnd(35, 85), away: false }); st().taken++; OC.save(); OC.sound('win'); location.hash = '#/beach'; }; });
  };
  const beach = () => {
    const list = st().stickers;
    root.innerHTML = `<div class="row spread"><h1>My beach</h1>${OC.picksLeft() ? '<a class="big" href="#/sticker" aria-label="Pick a sticker">🎁</a>' : ''}</div>
      <div class="beach"><svg class="scene" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true"><rect width="400" height="300" fill="#BDE8F2"/><path d="M0 105h400v100H0z" fill="#3FB3C4"/><path d="M0 125q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0M0 155q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0" stroke="#8ADBE4" stroke-width="4" fill="none"/><path d="M0 195q50-22 100 0t100 0 100 0 100 0v105H0z" fill="#FBE0A6"/><path d="M0 195q50-22 100 0t100 0 100 0 100 0" stroke="#fff" stroke-width="7" fill="none"/></svg>
      ${list.map((x, i) => (x.away ? '' : `<button type="button" class="thing" data-i="${i}" aria-label="Sticker. Arrow keys move it, Delete puts it in the basket.">${x.e}</button>`)).join('')}<span class="basket" aria-hidden="true">🧺</span></div>
      <p class="center">${list.length ? 'Drag your stickers! Drop one in the 🧺 to put it away.' : 'Play to fill your shell jar. Then you can pick a sticker!'}</p>
      <div class="tray">${list.map((x, i) => (x.away ? `<button type="button" data-back="${i}" aria-label="Put this back on the beach">${x.e}</button>` : '')).join('')}</div>${OC.jar()}`;
    const land = root.querySelector('.beach');
    root.querySelectorAll('.thing').forEach((el) => {
      const x = list[el.dataset.i]; let down = false, moved = false;
      const put = () => { el.style.left = x.x + '%'; el.style.top = x.y + '%'; el.style.zIndex = Math.round(x.y); }; put();
      const drop = () => { if (x.x > 84 && x.y > 78) { x.away = true; x.x = 50; x.y = 70; OC.save(); OC.sound('pop'); beach(); } else OC.save(); };
      const move = (a, b) => { x.x = Math.min(95, Math.max(5, a)); x.y = Math.min(93, Math.max(8, b)); put(); };
      el.onpointerdown = (e) => { down = true; moved = false; try { el.setPointerCapture(e.pointerId); } catch (err) { /* fine */ } };
      el.onpointermove = (e) => { if (!down) return; moved = true; const r = land.getBoundingClientRect(); move((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); };
      el.onpointerup = el.onpointercancel = () => { if (!down) return; down = false; if (moved) drop(); else { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); OC.sound('pop'); } };
      el.onkeydown = (e) => { const d = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key]; if (d) { e.preventDefault(); move(x.x + d[0], x.y + d[1]); OC.save(); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); x.away = true; OC.save(); beach(); } };
    });
    root.querySelectorAll('[data-back]').forEach((b) => { b.onclick = () => { const x = list[b.dataset.back]; x.away = false; x.x = OC.rnd(20, 75); x.y = OC.rnd(40, 80); OC.save(); beach(); }; });
  };

  const grownups = () => {
    const s = st(), name = { K: 'Kindergarten', 1: 'Grade 1', HK: 'HK Primary 1' };
    root.innerHTML = `<section class="grown"><h1>For grown-ups</h1><p>${s.days.length} ${s.days.length === 1 ? 'day' : 'days'} played, ${s.shells} shells found.</p>
      <h2>Level</h2><div class="levels">${LEVELS.map((l) => `<button type="button" data-level="${l[0]}" aria-pressed="${s.level === l[0]}"><span>${l[1]}</span>${l[2]}</button>`).join('')}</div>
      <p>Hong Kong Primary 1 is harder than Grade 1, especially in math. It mixes in Grade 1 reading and science.</p>
      <h2>Sound</h2><label><input type="checkbox" data-set="voice" ${s.voice ? 'checked' : ''}> Read everything aloud</label><label><input type="checkbox" data-set="sound" ${s.sound ? 'checked' : ''}> Sound effects</label>
      <h2>Voice</h2><div class="voice" data-voice-box></div>
      <h2>Progress</h2><div class="scroll"><table><thead><tr><th>Level</th><th>Topic</th><th>Right first try</th><th>Stars</th></tr></thead><tbody>${OC.topics.map((t) => { const p = s.topics[t.id]; return `<tr><td>${name[t.lv]}</td><td>${esc(t.title)}</td><td>${p ? `${p.right} of ${p.seen}` : '–'}</td><td>${OC.stars(t.id)} of 3</td></tr>`; }).join('')}</tbody></table></div>
      <p>Three stars means at least 80% right on the first try over the last 8 to 10 questions.</p>
      <h2>Same progress on every device</h2><div class="sync" data-sync-box></div>
      <h2>Backup file</h2><p>Without syncing, progress is saved only in this browser. A backup file can move it to another device.</p><div class="row"><button type="button" class="small" data-save>Save a backup</button><label class="small">Open a backup<input type="file" accept=".json,application/json" data-open hidden></label><button type="button" class="small" data-reset>Erase everything</button></div><p data-note role="status"></p>
      <h2>Where it comes from</h2><p>Kindergarten and Grade 1 follow topics in the BC curriculum. The Hong Kong level uses Education Bureau content for Primary 1 math (2017) and language items from its Primary 1 to 3 English list (2025). The questions were written for this app and are not official.</p></section>`;
    const $ = (q) => root.querySelector(q); OC.sync.panel($('[data-sync-box]')); OC.voice.picker($('[data-voice-box]'), 'small');
    root.querySelectorAll('[data-level]').forEach((b) => { b.onclick = () => { s.level = b.dataset.level; OC.save(); grownups(); }; });
    root.querySelectorAll('[data-set]').forEach((b) => { b.onchange = () => { s[b.dataset.set] = b.checked; OC.save(); if (b.dataset.set === 'voice') { if (b.checked) OC.speak('Hello!'); else if (window.speechSynthesis) speechSynthesis.cancel(); } }; });
    $('[data-save]').onclick = () => { const a = document.createElement('a'), url = URL.createObjectURL(new Blob([JSON.stringify(Object.assign({ app: 'otter-cove' }, s))], { type: 'application/json' })); a.href = url; a.download = `otter-cove-backup-${OC.today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000); };
    $('[data-open]').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; let x; try { x = JSON.parse(await f.text()); } catch (err) { x = null; } if (!x || x.app !== 'otter-cove') { $('[data-note]').textContent = 'That is not an Otter Cove backup file. Nothing was changed.'; return; } if (!confirm(OC.sync.on() ? 'Replace the progress on every synced device with the backup?' : 'Replace the progress on this device with the backup?')) return; OC.sync.forget(); OC.replace(x); grownups(); $('[data-note]').textContent = 'Backup opened.'; };
    $('[data-reset]').onclick = () => { if (confirm(`Erase all shells, stickers and progress on ${OC.sync.on() ? 'every synced device' : 'this device'}? This cannot be undone.`)) { OC.sync.forget(); OC.replace(null); location.hash = '#/'; } };
  };

  const route = () => {
    if (window.speechSynthesis) speechSynthesis.cancel();
    const [page, arg] = location.hash.replace(/^#\/?/, '').split('/');
    ({ play, learn, topic, games, sticker, beach, grownups, level: choose }[page] || home)(arg);
    const nav = { '': 'home', play: 'home', level: 'home', learn: 'learn', topic: 'learn', games: 'games', beach: 'beach', sticker: 'beach' }[page];
    document.querySelectorAll('[data-nav]').forEach((a) => { if (a.dataset.nav === nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    window.scrollTo(0, 0);
  };
  /* iPads only allow speech after a tap, so the first tap switches it on. */
  window.addEventListener('click', () => { if (window.speechSynthesis && st().voice && !speechSynthesis.speaking) speechSynthesis.speak(new SpeechSynthesisUtterance('')); }, { once: true });
  OC.sync = GistSync({
    name: 'Otter Cove', file: 'otter-cove-progress.json', store: 'otter-cove-v1', button: 'small', holds: 'scores, stickers and dates played, but no names',
    types: { level: 'mine', shells: 'add', taken: 'add', stickers: 'list', topics: 'topics', days: 'set' },
    get: st, set: OC.replace, clean: OC.clean, fresh: OC.fresh, used: (s) => s.shells > 0 || s.stickers.length > 0,
    idle: () => /^#?\/?(learn|games|grownups|level)?\/?$/.test(location.hash),
    refresh: () => { const y = window.scrollY; route(); window.scrollTo(0, y); }
  });
  window.addEventListener('hashchange', route); route();
})(window.OC);
