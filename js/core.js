/* Shared helpers and saved progress. Everything hangs off window.OC; there is no build step. */
window.OC = { topics: [] };
(function (OC) {
  OC.rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  OC.pick = (l) => l[OC.rnd(0, l.length - 1)];
  OC.shuffle = (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = OC.rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  OC.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* A question: {say, show, opts, a, after}.
     An option: {e: picture, t: big text, v: drawing, w: what it is called}. `a` is the name (w) of the right one. */
  OC.opt = (x) => (typeof x === 'object' ? (Array.isArray(x) ? { e: x[0], w: x[1] } : x) : { t: String(x), w: String(x) });
  OC.ask = (say, right, wrong, extra) => {
    const r = OC.opt(right), seen = new Set([r.w]);
    const others = wrong.map(OC.opt).filter((o) => !seen.has(o.w) && seen.add(o.w)).slice(0, 3);
    return Object.assign({ say, opts: OC.shuffle([r, ...others]), a: r.w }, extra);
  };
  /* Wrong numbers close to the right one. */
  OC.near = (n, lo, hi, count) => OC.shuffle([1, -1, 2, -2, 3, -3].map((d) => n + d).filter((x) => x >= lo && x <= hi)).slice(0, count || 2);
  OC.topic = (t) => OC.topics.push(t);
  OC.byId = (id) => OC.topics.find((t) => t.id === id);
  OC.questions = (t, n) => {
    const out = [], seen = new Set();
    for (let k = 0; out.length < n && k < n * 40; k++) {
      const q = t.gen(), key = q.say + JSON.stringify(q.show || '') + q.a;
      if (!seen.has(key)) { seen.add(key); out.push(Object.assign(q, { topic: t.id })); }
    }
    return out;
  };

  const KEY = 'otter-cove-v1';
  OC.newId = () => 's' + Math.random().toString(36).slice(2, 12);
  const fresh = () => ({ level: null, shells: 0, taken: 0, stickers: [], topics: {}, days: [], voice: true, sound: true });
  const clean = (x) => {
    const s = Object.assign(fresh(), x && typeof x === 'object' ? x : {});
    if (!['K', '1', 'HK'].includes(s.level)) s.level = null;
    ['shells', 'taken'].forEach((k) => { s[k] = Math.max(0, Math.floor(Number(s[k])) || 0); });
    s.stickers = (Array.isArray(s.stickers) ? s.stickers : []).filter((d) => d && OC.STICKERS.includes(d.e)).slice(0, 80).map((d) => ({ id: /^\w{1,20}$/.test(d.id) ? d.id : OC.newId(), e: d.e, x: Math.min(95, Math.max(5, Number(d.x) || 50)), y: Math.min(93, Math.max(8, Number(d.y) || 70)), away: !!d.away }));
    const t = {}; Object.keys(s.topics || {}).forEach((id) => { const v = s.topics[id]; if (v && Array.isArray(v.last)) t[id] = { seen: Number(v.seen) || 0, right: Number(v.right) || 0, last: v.last.map((n) => (n ? 1 : 0)).slice(-10) }; });
    s.topics = t; s.days = (Array.isArray(s.days) ? s.days : []).filter((d) => /^\d{4}-\d\d-\d\d$/.test(d)); s.voice = !!s.voice; s.sound = !!s.sound;
    return s;
  };
  OC.STICKERS = ['🐠', '🐙', '🦀', '🐳', '🐬', '🦭', '🐢', '🦈', '🐡', '🦑', '🦐', '🐚', '⭐', '🏖️', '⛵', '🚤', '🏰', '🌴', '🪼', '🐧', '🦆', '🌈', '☀️', '🍦', '🪁', '🎈', '🧜‍♀️', '🏝️', '🌺', '🦞', '🪸', '🚀'];
  let s;
  OC.clean = clean; OC.fresh = fresh;
  OC.load = () => { try { const old = localStorage.getItem(KEY); s = clean(JSON.parse(old)); if (old) localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { s = clean(null); } };
  OC.load();
  OC.state = () => s;
  OC.save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private window: play without saving */ } if (OC.sync) OC.sync.touch(); };
  OC.replace = (x) => { s = clean(x); OC.save(); };
  OC.today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
  OC.record = (id, first) => { const t = s.topics[id] = s.topics[id] || { seen: 0, right: 0, last: [] }; t.seen++; if (first) t.right++; t.last = t.last.concat(first ? 1 : 0).slice(-10); s.shells++; OC.save(); };
  /* 0 to 3 stars */
  OC.stars = (id) => { const t = s.topics[id]; if (!t || !t.last.length) return 0; const r = t.last.reduce((a, b) => a + b, 0) / t.last.length; return t.last.length >= 8 && r >= .8 ? 3 : t.last.length >= 4 && r >= .6 ? 2 : 1; };
  OC.picksLeft = () => Math.max(0, Math.floor(s.shells / 10) - s.taken);

  /* A short mixed set: 6 for kindergarten, 8 for the older levels. Weaker and newer topics come up more. */
  OC.mix = () => {
    const plan = { K: [['K', 'math', 2], ['K', 'words', 2], ['K', 'world', 2]], 1: [['1', 'math', 3], ['1', 'words', 3], ['1', 'world', 2]], HK: [['HK', 'math', 3], ['HK', 'words', 2], ['1', 'words', 2], ['1', 'world', 1]] }[s.level || 'K'];
    const out = plan.flatMap(([lv, area, n]) => OC.topics.filter((t) => t.lv === lv && t.area === area).map((t) => [t, Math.random() + (3 - OC.stars(t.id)) * .25]).sort((a, b) => b[1] - a[1]).slice(0, n).map((x) => OC.questions(x[0], 1)[0]));
    return OC.shuffle(out);
  };

  /* Voice and little tones, all made by the browser. */
  OC.speak = (text) => {
    if (!s.voice || !window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/_/g, ' blank ')); u.lang = 'en-CA'; u.rate = .85; u.pitch = 1.1;
    const v = speechSynthesis.getVoices(); u.voice = v.find((x) => x.lang === 'en-CA') || v.find((x) => x.lang === 'en-US') || v.find((x) => /^en/.test(x.lang)) || null;
    speechSynthesis.speak(u);
  };
  const TUNES = { good: [[660, 0], [880, .09]], oops: [[330, 0]], pop: [[720, 0]], win: [[523, 0], [659, .11], [784, .22], [1047, .33]] };
  let audio;
  OC.sound = (n) => {
    if (!s.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume();
      TUNES[n].forEach(([hz, at]) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at; o.type = 'triangle'; o.frequency.value = hz; g.gain.setValueAtTime(.1, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + .24); });
    } catch (e) { /* no sound here */ }
  };
  OC.confetti = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const b = document.createElement('div'); b.className = 'confetti'; b.setAttribute('aria-hidden', 'true');
    b.innerHTML = Array.from({ length: 26 }, () => `<i style="left:${OC.rnd(0, 100)}%;animation-delay:${OC.rnd(0, 60) / 100}s">${OC.pick(['🐚', '⭐', '🫧', '🐠'])}</i>`).join('');
    document.body.appendChild(b); setTimeout(() => b.remove(), 3400);
  };
})(window.OC);
