/* Plays with two pretend devices and a pretend GitHub. No real gist is ever touched: js/sync.js uses separate keys inside a frame. */
window.checkSync = async (w, A, ok, coin, go) => {
  const ls = w.localStorage, d = w.document, SY = A.sync, store = coin === 'shells' ? 'otter-cove-v1' : 'heron-trail-v1', KEY = 'test-kids-gist-key', META = `test-${store}-sync`, realFetch = w.fetch, ids = A.topics.map((t) => t.id);
  const gists = {}; let mode = '', calls = 0, order = 0, scopes = 'gist', sentKey = '', hook = null;
  w.fetch = async (url, o) => {
    calls++; sentKey = o.headers.Authorization; ok(url.startsWith('https://api.github.com/gists'), 'only GitHub is called: ' + url); if (mode === 'offline') throw new TypeError('offline');
    const reply = (status, x) => ({ ok: status < 300, status, headers: { get: (h) => (h === 'X-OAuth-Scopes' ? scopes : null) }, json: async () => JSON.parse(JSON.stringify(x)) }); if (mode === 'expired') return reply(401, {});
    const id = url.split('?')[0].split('/gists')[1].slice(1), b = o.body && JSON.parse(o.body);
    if (o.method === 'POST') { const g = { id: 'g' + ++order, created_at: '2026-01-0' + order, public: b.public, files: b.files }; gists[g.id] = g; return reply(201, g); }
    if (o.method === 'PATCH') { if (mode === 'blocked') return reply(404, {}); gists[id].files = b.files; if (hook) { const h = hook; hook = null; h(id); } if (mode === 'lost') throw new TypeError('reply lost'); return reply(200, gists[id]); }
    if (id) return gists[id] ? reply(200, gists[id]) : reply(404, {});
    return reply(200, [{ id: 'other', created_at: '2020', files: { 'notes.txt': {} } }, ...Object.values(gists)]);
  };
  const saved = () => JSON.parse(Object.values(gists)[0].files[Object.keys(Object.values(gists)[0].files)[0]].content), st = () => A.state(), base = 'x'.repeat(30);
  let on = null; const dev = {}; const use = (n) => { if (on) dev[on] = [ls.getItem(store), ls.getItem(META), ls.getItem(KEY)]; on = n; const v = dev[n] || [null, null, base]; A.replace(v[0] ? JSON.parse(v[0]) : null); [META, KEY].forEach((k, i) => { if (v[i + 1]) ls.setItem(k, v[i + 1]); else ls.removeItem(k); }); };
  const earn = (n, topic) => { for (let i = 0; i < n; i++) { if (coin === 'shells') A.record(topic || ids[0], true); else A.record({ topic: topic || ids[0], q: 'x', a: '1' }, true); } }, coins = (n, m) => ok(st()[coin] === n, `sync ${m}: ${st()[coin]} not ${n}`), kind = (k, m) => ok(SY.kind === k, `sync ${m}: ${SY.kind}`);
  await go('#/grownups'); [KEY, META].forEach((k) => ls.removeItem(k));

  use('A'); ls.removeItem(KEY); A.replace(null); earn(5); await go('#/'); await go('#/grownups'); await SY.run(); ok(!calls, 'nothing is sent before connecting');
  const box = d.querySelector('[data-sync-box]'); box.querySelector('input').value = 'nope'; box.querySelector('form').onsubmit(new w.Event('submit')); ok(!ls.getItem(KEY) && /does not look/.test(box.textContent), 'odd key refused');
  box.querySelector('input').value = base; await box.querySelector('form').onsubmit(new w.Event('submit')); kind('ok', 'connect'); ok(/Connected/.test(box.textContent) && sentKey === 'Bearer ' + base, 'panel shows connected');
  ok(Object.values(gists).length === 1 && gists.g1.public === false && saved().state[coin] === 5, 'secret gist made'); ok(!JSON.stringify(gists).includes(base) && !('sound' in saved().state), 'key and settings stay out of the gist');
  let c = calls; await SY.run(); ok(calls === c + 1, 'no write when nothing changed');
  use('B'); await SY.run(); coins(5, 'new device gets progress'); ok(Object.keys(gists).length === 1, 'finds the same gist');
  earn(3); st().days.push('2026-05-02'); A.save(); use('A'); earn(4, ids[1]); st().days.push('2026-05-01', '2026-05-02'); A.save(); await SY.run(); use('B'); await SY.run(); coins(12, 'adds up'); ok(st().topics[ids[0]].seen === 8 && st().topics[ids[1]].seen === 4 && st().days.join() === '2026-05-01,2026-05-02', 'topics and days join');
  use('A'); await SY.run(); await SY.run(); coins(12, 'stays the same');

  if (coin === 'shells') {
    const sticker = (e) => { st().stickers.push({ id: A.newId(), e, x: 30, y: 40, away: false }); st().taken++; A.save(); };
    sticker('🐢'); await SY.run(); use('B'); sticker('🐙'); await SY.run(); ok(st().stickers.length === 2 && st().taken === 2, 'both stickers'); st().stickers.find((x) => x.e === '🐢').away = true; A.save(); await SY.run(); use('A'); await SY.run(); ok(st().stickers.length === 2 && st().stickers.find((x) => x.e === '🐢').away, 'sticker change arrives');
  } else {
    const buy = (k) => { const id = A.newId(); st().decor.push({ id, k }); st().spent += 5; st().spots['d' + id] = [20, 60]; A.save(); return id; };
    const id = buy(0); st().names.a0 = 'Hoppy'; st().buddy = 1; A.save(); await SY.run(); use('B'); buy(1); await SY.run(); ok(st().decor.length === 2 && st().spent === 10 && st().names.a0 === 'Hoppy' && st().buddy === 1, 'marsh joins'); st().decor = st().decor.filter((x) => x.id !== id); st().spent -= 5; delete st().spots['d' + id]; A.save(); await SY.run(); use('A'); await SY.run(); ok(st().decor.length === 1 && st().spent === 5 && !st().spots['d' + id], 'refund arrives'); ok(st().animals === st().days.length, 'one animal a day');
    st().daily = { date: '2026-06-01', qs: A.buildDaily(), i: 3, right: 2 }; A.save(); await SY.run(); use('B'); await SY.run(); ok(st().daily && st().daily.i === 3, 'daily carries on'); use('A');
    A.record({ topic: ids[0], q: 'miss', a: '1' }, false); await SY.run(); use('B'); await SY.run(); ok(st().review.length === 1, 'review arrives'); st().review = []; A.save(); await SY.run(); use('A'); await SY.run(); ok(!st().review.length, 'review cleared');
    A.replace(Object.assign(JSON.parse(JSON.stringify(st())), { decor: [{ id: 1, k: 0 }], spots: { d1: [12, 60] } })); ok(st().decor[0].id >= 1000 && st().spots['d' + st().decor[0].id][0] === 12, 'old marsh items get new numbers'); await SY.run(); use('B'); await SY.run(); use('A');
  }
  const n = st()[coin];
  earn(2); mode = 'offline'; await SY.run(); kind('wait', 'offline'); mode = ''; await SY.run(); coins(n + 2, 'after offline'); ok(saved().state[coin] === n + 2, 'sent after offline');
  earn(1); mode = 'lost'; await SY.run(); mode = ''; await SY.run(); await SY.run(); ok(saved().state[coin] === n + 3, 'a lost reply is not counted twice'); coins(n + 3, 'lost reply');
  const old = JSON.stringify(gists.g1.files); earn(2); hook = (id) => { const x = JSON.parse(old), f = Object.keys(x)[0], s = JSON.parse(x[f].content); s.state[coin] += 10; s.rev += 1; x[f].content = JSON.stringify(s); gists[id].files = x; }; await SY.run(); await SY.run(); coins(n + 15, 'recovers when two devices save at once'); ok(saved().state[coin] === n + 15, 'and sends it');
  use('B'); await SY.run(); coins(n + 15, 'B catches up'); use('A');

  await go('#/play'); await go(coin === 'shells' ? '#/topic/' + ids[0] : '#/daily'); use('B'); earn(1); await SY.run(); use('A'); const ref = st(); earn(1); await SY.run(); ok(st() === ref && st()[coin] === n + 16 && saved().state[coin] === n + 17, 'a quiz is not disturbed'); await go('#/grownups'); await SY.run(); coins(n + 17, 'joins after the quiz');

  mode = 'expired'; await SY.run(); kind('stop', 'expired key'); ok(d.documentElement.dataset.sync === 'stop', 'warning shown'); mode = ''; earn(1); mode = 'blocked'; await SY.run(); kind('stop', 'no permission'); mode = ''; scopes = 'gist, repo'; await SY.run(); kind('stop', 'key too strong'); scopes = 'gist'; await SY.run(); kind('ok', 'works again'); ok(saved().state[coin] === n + 18, 'nothing lost');
  const good = JSON.stringify(gists.g1.files); Object.values(gists.g1.files)[0].content = '{broken'; await SY.run(); kind('stop', 'broken copy'); coins(n + 18, 'broken copy ignored'); ok(Object.values(gists.g1.files)[0].content === '{broken', 'broken copy left alone'); gists.g1.files = JSON.parse(good);

  use('C'); earn(7); await SY.run(); kind('choose', 'asks first'); coins(7, 'unchanged while asking'); await go('#/'); await go('#/grownups'); await SY.run(); d.querySelector('[data-how="add"]').click(); for (let i = 0; i < 40; i++) await null; coins(n + 25, 'add together');
  use('D'); earn(7); await SY.run('saved'); coins(n + 25, 'use saved'); ok(saved().state[coin] === n + 25, 'saved copy unchanged');
  ls.removeItem(store); A.replace(null); ls.removeItem(store); await SY.run(); coins(n + 25, 'lost browser data comes back');
  ls.removeItem(KEY); SY.forget(); A.replace(null); ls.setItem(KEY, base); await SY.run(); coins(n + 25, 'erasing while disconnected does not erase the rest');
  A.replace(null); await SY.run(); coins(0, 'erase'); use('B'); await SY.run(); coins(0, 'erase reaches other devices'); ok(!st().days.length && !Object.keys(st().topics).length, 'all erased');
  delete gists.g1; earn(2); await SY.run(); kind('ok', 'deleted gist'); ok(Object.keys(gists).length === 1 && saved().state[coin] === 2, 'makes a new gist');
  await go('#/'); await go('#/grownups'); ok(d.documentElement.scrollWidth <= w.innerWidth, 'sync panel fits'); d.querySelector('[data-off]').click(); ok(!ls.getItem(KEY) && d.querySelector('[data-key]') && d.documentElement.scrollWidth <= w.innerWidth, 'disconnect');
  [KEY, META].forEach((k) => ls.removeItem(k)); w.fetch = realFetch;
};
