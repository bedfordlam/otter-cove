/* Picks the most natural voice on this device, and lets a grown-up choose another. The same file is used in each app.
   The choice is kept per device and per language, so the apps at one address share it. It is not synced: voices differ between devices. */
(function () {
  const PRE = window.top !== window ? 'test-' : '';
  /* Apple's joke voices, and its older flat ones. */
  const JOKE = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|deranged|hysterical|pipe organ|princess|bruce|agnes|vicki|victoria)\b/i;
  const FLAT = /^(fred|ralph|junior|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b|eloquence|espeak/i;
  const GOOD = /^(samantha|ava|allison|susan|zoe|evan|nathan|joelle|noelle|tom|karen|daniel|serena|kate|moira|sinji|aasing)\b/i;
  const LANGS = {
    en: { match: /^en([-_]|$)/i, lang: 'en-CA', order: ['CA', 'US', 'GB', 'AU', 'IE', 'NZ'], sample: 'Hello! How many shells can you see? One, two, three!', where: 'English' },
    yue: { match: /^(yue|zh[-_]hk|zh[-_]hant[-_]hk)/i, lang: 'zh-HK', order: ['HK'], sample: '你好！我哋一齊學廣東話啦！', where: 'Chinese (Hong Kong), also called Cantonese' }
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  window.DeviceVoice = (id) => {
    const L = LANGS[id], KEY = PRE + 'kids-voice-' + id;
    const place = (v) => (/[-_]([A-Z]{2})\b/i.exec(v.lang) || ['', ''])[1].toUpperCase();
    const score = (v) => {
      const t = v.name + ' ' + v.voiceURI, at = L.order.indexOf(place(v));
      if (JOKE.test(v.name)) return -200;
      return (/premium/i.test(t) ? 60 : /enhanced|natural|neural/i.test(t) ? 50 : /google/i.test(v.name) ? 25 : 0) + (FLAT.test(v.name) || /eloquence/i.test(t) ? -80 : 0) + (GOOD.test(v.name) ? 10 : 0) + (at < 0 ? 0 : 9 - at);
    };
    /* Every usable voice, best first. Joke voices are left out unless there is nothing else. */
    const list = () => {
      const seen = new Set(), all = (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter((v) => L.match.test(v.lang) && !seen.has(v.voiceURI) && seen.add(v.voiceURI)).map((v, i) => [v, score(v), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]), fine = all.filter((x) => x[1] > -150);
      return (fine.length ? fine : all).map((x) => x[0]);
    };
    const saved = () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
    const get = () => { const all = list(), mine = saved(); return all.find((v) => v.voiceURI === mine) || all[0] || null; };

    /* Chrome stops online voices after about 15 seconds, so long text is said in pieces. */
    const pieces = (text) => text.replace(/([.!?])\s+/g, '$1\n').replace(/([。！？])/g, '$1\n').split('\n').filter((x) => x.trim()).reduce((out, x) => { if (out.length && (out[out.length - 1] + ' ' + x).length < 120) out[out.length - 1] += ' ' + x; else out.push(x); return out; }, []);
    let turn = 0, hold = [];
    const say = (text, opt, backup) => {
      const o = opt || {}, my = ++turn, v = backup || get(), finish = () => { if (my === turn) { hold = []; if (o.done) o.done(); } };
      if (!window.speechSynthesis) return finish();
      speechSynthesis.cancel();
      const parts = v && !v.localService ? pieces(text) : [text]; if (!parts.length) return finish();
      hold = parts.map((p, i) => {
        const u = new SpeechSynthesisUtterance(p); u.lang = v ? v.lang.replace('_', '-') : L.lang; u.voice = v; u.pitch = 1; u.rate = o.rate || .9;
        if (i === parts.length - 1) u.onend = finish;
        u.onerror = (e) => {
          if (my !== turn) return;
          /* An online voice with no internet: use the best one stored on the device. */
          const local = !backup && v && !v.localService && !['interrupted', 'canceled', 'not-allowed'].includes(e && e.error) && list().find((x) => x.localService);
          if (local) say(parts.slice(i).join(' '), o, local); else finish();
        };
        return u;
      });
      hold.forEach((u) => speechSynthesis.speak(u));
    };

    const label = (v) => `${v.name.replace(/\s*\((english|chinese).*\)\s*$/i, '')}${{ CA: ', Canada', US: ', US', GB: ', UK', AU: ', Australia', IE: ', Ireland', NZ: ', New Zealand', IN: ', India', ZA: ', South Africa', HK: '' }[place(v)] || ''}${v.localService ? '' : ' (uses the internet)'}`;
    let box = null, style = '', shown = '';
    const paint = (again) => {
      if (!box || !box.isConnected) return;
      const all = list(), mine = saved(), has = all.some((v) => v.voiceURI === mine), now = all.map((v) => v.voiceURI).join('\n'); if (again && now === shown) return; shown = now;
      box.innerHTML = `${all.length ? `<div class="row voice-row"><select aria-label="Voice"><option value="">Best on this device: ${esc(label(all[0]))}</option>${all.map((v) => `<option value="${esc(v.voiceURI)}" ${has && v.voiceURI === mine ? 'selected' : ''}>${esc(label(v))}</option>`).join('')}</select><button type="button" class="${style}" data-try>🔊 Try it</button></div>${all.some((v) => !v.localService) ? '<p>A voice that uses the internet sends the words to the browser\'s maker, such as Google, to be spoken. The others stay on this device.</p>' : ''}` : '<p>This device has not offered any voices for this language yet.</p>'}
        <details ${all.length ? '' : 'open'}><summary>${all.length ? 'Still sounds robotic? Add a better voice' : 'How to add a voice'}</summary><p>Devices come with basic voices. Better ones are free to download. Look for <b>Enhanced</b> or <b>Premium</b>, then close and reopen the app. Siri voices cannot be used by web apps.</p><ul>
        <li><b>iPad or iPhone:</b> Settings › Accessibility › Spoken Content (or Read &amp; Speak) › Voices › ${L.where}.</li>
        <li><b>Mac:</b> System Settings › Accessibility › Spoken Content (or Read &amp; Speak) › System voice › Manage Voices › ${L.where}.</li>
        <li><b>Android:</b> Settings › Accessibility › Text-to-speech › Speech Recognition &amp; Synthesis from Google › Install voice data › ${L.where}. Names differ a little between phones.</li></ul></details>`;
      const pickBox = box.querySelector('select'); if (!pickBox) return;
      const play = () => say(L.sample);
      pickBox.onchange = () => { try { if (pickBox.value) localStorage.setItem(KEY, pickBox.value); else localStorage.removeItem(KEY); } catch (e) { /* private window */ } play(); };
      box.querySelector('[data-try]').onclick = play;
    };
    if (window.speechSynthesis && speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', () => paint(true));
    if (window.speechSynthesis) speechSynthesis.getVoices();   /* some browsers only start loading voices when asked */
    return { list, get, say, label, picker: (el, button) => { box = el; style = button; paint(); } };
  };
})();
