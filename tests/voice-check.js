/* Checks js/voice.js with pretend voices, so no sound is made. */
window.checkVoice = async (w, ok, id, open) => {
  const real = Object.getOwnPropertyDescriptor(w, 'speechSynthesis'), RealU = w.SpeechSynthesisUtterance, KEY = 'test-kids-voice-' + id, d = w.document;
  let voices = [], said = [], cancels = 0, broken = false;
  const V = (name, lang, far, uri) => ({ name, lang, voiceURI: uri || name + lang, localService: !far });
  const fake = { getVoices: () => voices, cancel: () => { cancels++; }, speaking: false, addEventListener: (n, f) => { fake.fire = f; }, speak: (u) => { said.push(u); if (broken && u.voice && !u.voice.localService) u.onerror({ error: 'network' }); else if (u.onend) u.onend(); } };
  Object.defineProperty(w, 'speechSynthesis', { value: fake, configurable: true }); w.SpeechSynthesisUtterance = function (t) { this.text = t; };
  w.localStorage.removeItem(KEY);
  const en = w.DeviceVoice('en'), yue = w.DeviceVoice('yue'), best = (x, l, m) => { voices = l; const g = x.get(); ok((g && g.name) === m, `best voice: ${g && g.name} not ${m}`); };
  const mac = [V('Albert', 'en-US'), V('Bad News', 'en-US'), V('Eddy (English (United States))', 'en-US'), V('Fred', 'en-US'), V('Rishi', 'en-IN'), V('Daniel', 'en-GB'), V('Samantha', 'en-US'), V('Sinji', 'yue-HK'), V('Thomas', 'fr-CA')];
  best(en, mac, 'Samantha'); best(en, [...mac, V('Ava (Premium)', 'en-US'), V('Zoe (Enhanced)', 'en-US')], 'Ava (Premium)'); best(en, [...mac, V('Google US English', 'en-US', 1)], 'Google US English'); best(en, [...mac, V('Google US English', 'en-US', 1), V('Daniel', 'en-GB', 0, 'com.apple.voice.enhanced.en-GB.Daniel')], 'Daniel');
  best(en, [V('Microsoft David', 'en-US'), V('Microsoft Clara Online (Natural)', 'en-CA', 1)], 'Microsoft Clara Online (Natural)'); best(en, [V('English Canada', 'en_CA'), V('English United States', 'en_US')], 'English Canada'); best(en, [V('Albert', 'en-US')], 'Albert'); best(en, [], null);
  best(yue, mac, 'Sinji'); best(yue, [V('Meijia', 'zh-TW'), V('Tingting', 'zh-CN')], null); best(yue, [V('Cantonese', 'zh_HK')], 'Cantonese');
  voices = mac; ok(!en.list().some((v) => ['Albert', 'Bad News', 'Thomas', 'Sinji'].includes(v.name)), 'joke voices and other languages are hidden');
  let done = 0; said = []; en.say('Hi there. ' + 'This is long. '.repeat(30), { rate: .8, done: () => done++ }); ok(said.length === 1 && said[0].pitch === 1 && said[0].rate === .8 && said[0].voice.name === 'Samantha' && done === 1, 'says it once at normal pitch');
  voices = [...mac, V('Google US English', 'en-US', 1)]; said = []; done = 0; const long = 'It costs 3.5 dollars. ' + 'This is long. '.repeat(30); en.say(long, { done: () => done++ }); ok(said.length > 2 && said.every((u) => u.text.length <= 125) && said.map((u) => u.text).join(' ').replace(/\s+/g, ' ').trim() === long.trim() && done === 1, 'long text in pieces');
  broken = true; said = []; done = 0; en.say('Hello', { done: () => done++ }); ok(said.length === 2 && said[1].voice.name === 'Samantha' && done === 1, 'offline uses a voice on the device'); broken = false;
  /* The picker, on a copy of the grown-ups page's own box. */
  await open(); const box = d.querySelector('[data-voice-box]'); ok(box, 'picker is on the page'); const x = id === 'en' ? en : yue; if (id === 'yue') voices = [...mac, V('Google Cantonese <b>', 'zh-HK', 1)]; x.picker(box, 'small');
  const sel = box.querySelector('select'), last = sel.options[sel.options.length - 1]; ok(sel.value === '' && /^Best on this device/.test(sel.options[0].text) && !box.querySelector('option b'), 'starts on best'); said = []; sel.value = last.value; sel.onchange(); ok(x.get().voiceURI === last.value && w.localStorage.getItem(KEY) === last.value && said[0].voice.voiceURI === last.value, 'choice is kept and played');
  said = []; box.querySelector('[data-try]').click(); ok(said.length && said[0].voice.voiceURI === last.value, 'try it'); ok(d.documentElement.scrollWidth <= w.innerWidth, 'picker fits'); x.picker(box, 'small'); ok(box.querySelector('select').value === last.value, 'shows the choice');
  voices = voices.filter((v) => v.voiceURI !== last.value); ok(x.get() && x.get().voiceURI !== last.value, 'falls back if the voice is removed'); fake.fire && x.picker(box, 'small'); ok(box.querySelector('select').value === '', 'picker falls back too');
  voices = []; x.picker(box, 'small'); ok(!box.querySelector('select') && box.querySelector('details[open]'), 'help when there is no voice'); w.localStorage.removeItem(KEY);
  if (real) Object.defineProperty(w, 'speechSynthesis', real); else delete w.speechSynthesis; w.SpeechSynthesisUtterance = RealU;
};
