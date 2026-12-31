/* Keeps progress the same on several devices, using one secret gist per app in the family's own GitHub account.
   The same file is used in each app; the app passes in its own details at the bottom of js/app.js.

   Each device remembers the copy it last agreed on (`base`). To sync, it reads the saved copy, adds only what changed
   here since `base`, and writes the result back. So playing on two devices adds up instead of one replacing the other. */
(function () {
  /* Inside a frame (the test page) it uses separate keys and never starts by itself, so tests cannot touch real progress. */
  const framed = window.top !== window, PRE = framed ? 'test-' : '', KEY = PRE + 'kids-gist-key', API = 'https://api.github.com/gists';
  const NEW_KEY = 'https://github.com/settings/tokens/new?scopes=gist&description=Kids%20learning%20apps';
  const copy = (x) => JSON.parse(JSON.stringify(x));
  const flat = (x) => JSON.stringify(x === undefined ? null : x, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((n) => [n, v[n]])) : v));
  const same = (a, b) => flat(a) === flat(b);

  /* b = last agreed copy, l = this device, r = saved copy */
  const add = (b, l, r) => Math.max(0, (r || 0) + (l || 0) - (b || 0));
  const pick = (b, l, r) => (same(b, l) ? r : l);
  const map = (b, l, r, join) => {
    const out = {};
    new Set([...Object.keys(r), ...Object.keys(l)]).forEach((k) => { const v = join(b[k], l[k], r[k]); if (v !== undefined && v !== null) out[k] = v; });
    return out;
  };
  const TYPES = {
    add, pick,
    mine: (b, l, r) => (l === null || l === undefined ? r : l),
    set: (b, l, r) => [...new Set([...r.filter((x) => l.includes(x) || !b.includes(x)), ...l.filter((x) => r.includes(x) || !b.includes(x))])].sort(),
    map: (b, l, r) => map(b, l, r, pick),
    list: (b, l, r) => {
      const at = (list) => new Map(list.map((x) => [x.id, x])), B = at(b), L = at(l), R = at(r);
      return [...r.filter((x) => L.has(x.id) || !B.has(x.id)).map((x) => (L.has(x.id) ? pick(B.get(x.id), L.get(x.id), x) : x)), ...l.filter((x) => !R.has(x.id) && !B.has(x.id))];
    },
    topics: (b, l, r) => map(b, l, r, (tb, tl, tr) => {
      const none = { seen: 0, right: 0, last: [] }, B = tb || none, L = tl || none, R = tr || none, seen = add(B.seen, L.seen, R.seen), fresh = L.seen - B.seen;
      if (!seen) return null;
      const last = fresh > 0 ? R.last.concat(L.last.slice(-fresh)).slice(-10) : same(B.last, L.last) || !L.last.length ? R.last : L.last;
      return { seen, right: Math.min(seen, add(B.right, L.right, R.right)), last };
    }),
    /* An unfinished daily set: the newest day wins, then whoever got further. */
    daily: (b, l, r) => { if (same(b, l)) return r; if (same(b, r) || !l || !r) return l; return l.date !== r.date ? (l.date > r.date ? l : r) : (l.i >= r.i ? l : r); }
  };

  window.GistSync = (o) => {
    /* o: {name, file, store, types, get, set, clean, fresh, used, idle, refresh, holds, button} */
    const META = PRE + o.store + '-sync';
    const read = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
    const write = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* private window */ } };
    const meta = () => { let m; try { m = JSON.parse(read(META)); } catch (e) { m = null; } return m && m.dev ? m : { dev: Math.random().toString(36).slice(2, 10), count: 0, done: 0, rev: 0 }; };
    const on = () => !!read(KEY);
    let status = '', kind = '', busy = false, again = false, timer = 0, box = null;

    const merge = (b, l, r) => { const out = copy(l); Object.keys(o.types).forEach((k) => { out[k] = copy(TYPES[o.types[k]](b[k], l[k], r[k]) ?? null); }); return o.clean(out); };
    const shared = (s) => Object.fromEntries(Object.keys(o.types).map((k) => [k, s[k]]));
    const fail = (text, stop) => Object.assign(new Error(text), { told: true, stop });

    const call = async (url, method, body) => {
      let r;
      try { r = await fetch(url, { method: method || 'GET', cache: 'no-store', headers: Object.assign({ Authorization: 'Bearer ' + read(KEY), Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, body ? { 'Content-Type': 'application/json' } : {}), body: body && JSON.stringify(body) }); }
      catch (e) { throw fail('No connection to GitHub. Progress is safe on this device and will sync later.'); }
      if (r.status === 401) throw fail('GitHub did not accept the key. It may have expired. Disconnect, then connect with a new key.', true);
      if (r.status === 429 || (r.status === 403 && r.headers.get('X-RateLimit-Remaining') === '0')) throw fail('GitHub asked us to slow down. It will try again later.');
      const scopes = (r.headers.get('X-OAuth-Scopes') || '').split(',').map((x) => x.trim()).filter(Boolean);
      if (scopes.some((x) => x !== 'gist')) throw fail('That key can do more than gists. For safety, please make one with only "gist" ticked.', true);
      if (r.status === 404 && method !== 'PATCH' && method !== 'POST') return null;
      if (r.status === 403 || r.status === 404) throw fail('That key is not allowed to save gists. Make one with "gist" ticked.', true);
      if (!r.ok) throw fail(`GitHub had a problem (${r.status}). It will try again later.`);
      return r.json();
    };
    const open = async (id) => {
      const g = await call(`${API}/${encodeURIComponent(id)}`), f = g && g.files && g.files[o.file]; if (!f) return null;
      let x; try { x = f.truncated ? null : JSON.parse(f.content); } catch (e) { x = null; }
      if (!x || x.app !== o.name || !x.state || typeof x.state !== 'object') throw fail('The saved copy on GitHub could not be read, so nothing was changed.', true);
      return { id, state: o.clean(x.state), seen: x.seen || {}, rev: Number(x.rev) || 0 };
    };
    /* If two devices ever made a copy at the same moment, all devices settle on the oldest. */
    const find = async () => {
      let found = null;
      for (let page = 1; page <= 30; page++) {
        const list = await call(`${API}?per_page=100&page=${page}`) || [];
        list.forEach((g) => { if (g.files && g.files[o.file] && (!found || g.created_at < found.created_at)) found = g; });
        if (list.length < 100) break;
      }
      return found && found.id;
    };
    const pack = (state, seen, rev) => ({ description: `${o.name} progress`, files: { [o.file]: { content: JSON.stringify({ app: o.name, rev, saved: new Date().toISOString(), seen, state: shared(state) }) } } });

    const once = async (how) => {
      const m = meta(), keep = () => write(META, JSON.stringify(m));
      /* The browser lost this app's progress: start from the saved copy instead of treating it as erased. */
      if (read(o.store) === null) { m.base = m.undo = m.pending = null; }
      let g = m.id ? await open(m.id) : null;
      if (!g) { const id = await find(); g = id ? await open(id) : null; if (!g || id !== m.id) { m.base = m.undo = null; m.done = 0; m.rev = 0; } }
      const now = copy(o.get());
      const send = async (state, base, undo, seen, rev) => {
        m.count++; m.pending = { n: m.count, base, undo }; keep();
        const body = pack(state, Object.assign({}, seen, { [m.dev]: m.count }), rev);
        if (g) await call(`${API}/${encodeURIComponent(g.id)}`, 'PATCH', body); else m.id = (await call(API, 'POST', Object.assign({ public: false }, body))).id;
        m.done = m.count; m.rev = rev; m.pending = null; m.undo = undo;
      };
      if (!g) { await send(now, now, o.fresh(), {}, 1); m.base = now; m.last = Date.now(); keep(); return; }
      m.id = g.id;
      const mark = g.seen[m.dev] || 0;
      if (g.rev < m.rev && Date.now() - (m.last || 0) < 600000) throw fail('GitHub is still catching up. It will try again soon.');
      if (m.pending && mark === m.pending.n) { m.base = m.pending.base; m.undo = m.pending.undo; m.done = mark; }   /* it was saved, but we never heard back */
      else if (m.base && m.undo && mark < m.done) { m.base = m.undo; m.done = mark; }                                 /* another device saved over it: add it again */
      m.pending = null;
      let base = m.base;
      if (!base) {
        if (o.used(now) && o.used(g.state) && !how) { keep(); kind = 'choose'; throw fail('This device and the saved copy both have progress.', true); }
        base = how === 'saved' || !o.used(now) ? now : o.fresh();
      }
      const next = merge(base, now, g.state); let undo = base;
      if (!same(shared(next), shared(g.state))) await send(next, now, base, g.seen, g.rev + 1); else m.rev = g.rev;
      /* Only change what is on screen when nobody is in the middle of a question. */
      const latest = copy(o.get());
      if (how || o.idle()) {
        const mine = merge(now, latest, next); undo = g.state; m.base = next; m.undo = undo; m.last = Date.now(); m.behind = false;
        if (!same(mine, latest)) { o.set(mine); keep(); o.refresh(); } else keep();
      } else { m.base = now; m.undo = undo; m.behind = !same(shared(next), shared(latest)); m.last = Date.now(); keep(); }
    };

    const run = async (how) => {
      if (!on()) return; if (busy) { again = true; return; }
      busy = true; clearTimeout(timer); timer = 0; kind = 'busy'; status = 'Syncing…'; paint();
      try { await once(how); kind = 'ok'; status = ''; } catch (e) { if (kind !== 'choose') kind = e.stop ? 'stop' : 'wait'; status = e.told ? e.message : 'Something went wrong with syncing. Progress is safe on this device.'; if (!e.told && window.console) console.error(e); }
      busy = false; paint(); if (again) { again = false; if (kind === 'ok') touch(); }
    };
    const changed = () => { const m = meta(); return !m.base || m.behind || !same(shared(m.base), shared(o.get())); };
    const touch = () => { if (framed || !on() || kind === 'choose' || kind === 'stop') return; if (busy) { again = true; return; } if (!timer) timer = setTimeout(() => { timer = 0; if (changed()) run(); }, o.idle() ? 2000 : 30000); };

    const paint = () => {
      document.documentElement.dataset.sync = on() ? kind : '';
      if (!box || !box.isConnected) return;
      const b = o.button, m = meta();
      if (!on()) {
        box.innerHTML = `<p>Keep progress in a secret gist in your GitHub account, so every device carries on from the same place.</p>
          <ol><li><a href="${NEW_KEY}" target="_blank" rel="noopener">Make a key on GitHub</a>. "gist" is already ticked; leave the rest empty. Pick when it should expire, then press Generate token.</li><li>Copy the key, paste it here and press Connect.</li><li>Do step 2 with the same key on each device.</li></ol>
          <form class="row"><input type="password" data-key autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="GitHub key" placeholder="Paste the key here"><button class="${b}">Connect</button></form>
          <p>${status || `The key is kept in this browser and sent only to GitHub. It can read and change every gist in your account, so treat it like a password. A secret gist is not listed, but anyone who has its link can open it. It holds ${o.holds}.`}</p>`;
        box.querySelector('form').onsubmit = (e) => { e.preventDefault(); const v = box.querySelector('[data-key]').value.trim(); if (!/^[A-Za-z0-9_]{20,}$/.test(v)) { status = 'That does not look like a GitHub key. It usually starts with ghp_ or github_pat_.'; paint(); return; } status = ''; write(KEY, v); return run(); };
        return;
      }
      const when = m.last ? new Date(m.last).toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short' }) : '';
      box.innerHTML = kind === 'choose'
        ? `<p><b>${status}</b></p><p>Add them together if they are from separate play. Use the saved copy if this device's progress was moved here from another device, or it would count twice.</p><div class="row"><button type="button" class="${b}" data-how="add">Add them together</button><button type="button" class="${b}" data-how="saved">Use the saved copy</button><button type="button" class="${b}" data-off>Disconnect</button></div>`
        : `<p>${{ ok: '✅ Connected.', busy: '🔄', stop: '⚠️ Not syncing.', wait: '⏳' }[kind] || 'Connected.'} ${status}${kind !== 'busy' && when ? ` Last synced ${when}.` : ''}</p><p>It syncs by itself when the app opens and after playing.</p><div class="row"><button type="button" class="${b}" data-now>Sync now</button><button type="button" class="${b}" data-off>Disconnect this device</button></div><p>Disconnecting also covers the other learning apps at this address. Progress stays here and on GitHub.</p>`;
      box.querySelectorAll('[data-how]').forEach((x) => { x.onclick = () => run(x.dataset.how); });
      const now = box.querySelector('[data-now]'); if (now) { now.disabled = busy; now.onclick = () => run(); }
      box.querySelector('[data-off]').onclick = () => { write(KEY, null); kind = status = ''; paint(); };
    };

    if (!framed) {
      window.addEventListener('online', () => run());
      window.addEventListener('hashchange', () => { if (on() && kind !== 'choose' && kind !== 'stop' && o.idle() && changed()) { clearTimeout(timer); timer = 0; touch(); } });
      document.addEventListener('visibilitychange', () => { if (!on() || kind === 'choose' || kind === 'stop') return; if (document.hidden ? changed() : Date.now() - (meta().last || 0) > 20000) run(); });
      setTimeout(run, 0);
    }
    /* `forget` is for erasing or opening a backup while disconnected, so a later connection asks first. */
    return { run, touch, on, merge, panel: (el) => { box = el; paint(); }, forget: () => { if (!on()) write(META, null); }, get kind() { return kind; } };
  };
})();
