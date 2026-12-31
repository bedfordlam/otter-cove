/* Asks questions one at a time. Every question is read aloud, and always ends with the right answer. */
(function (OC) {
  const { esc, pick } = OC;
  OC.face = (o) => (o.v ? OC.draw(o.v) : o.e ? `<span class="pic">${o.e}</span>` : `<span class="${o.letter ? 'letters' : 'num'}${o.t.length > 8 ? ' long-text' : ''}">${esc(o.t)}</span>`);
  OC.top = (i, n) => `<div class="top"><a class="round" href="#/" aria-label="Stop and go home">✕</a><div class="shells" role="img" aria-label="${i} of ${n} done">${Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'on' : ''}">🐚</i>`).join('')}</div></div>`;
  OC.countable = (root) => root.querySelectorAll('[data-count]').forEach((box) => {
    let n = 0; box.querySelectorAll('button:not(.gone)').forEach((b) => { b.onclick = () => { if (b.dataset.n) return OC.speak(b.dataset.n); b.dataset.n = ++n; b.classList.add('counted'); OC.sound('pop'); OC.speak(String(n)); }; });
    box.querySelectorAll('.gone').forEach((b) => { b.disabled = true; });
  });

  OC.play = (root, qs, done) => {
    let i = 0;
    const next = () => {
      if (i >= qs.length) return done(qs.length);
      const q = qs[i]; let misses = 0;
      const listen = q.hide && OC.state().voice ? 'Listen! Find the word I say.' : q.say;
      const names = q.name ? ' ' + q.opts.map((o) => o.w).join(', or ') + '?' : '';
      const say = () => OC.speak(q.say + names);
      root.innerHTML = `${OC.top(i, qs.length)}<section class="ask"><div class="say"><span data-otter>${OC.otter()}</span><button type="button" class="bubble-say" data-say aria-label="Say it again: ${esc(listen)}"><span data-text role="status">${esc(listen)}</span> <b aria-hidden="true">🔊</b></button></div>
        ${q.show ? `<div class="show">${OC.draw(q.show)}</div>` : ''}<div class="opts n${q.opts.length}">${q.opts.map((o) => `<button type="button" class="opt" aria-label="${esc(o.w)}">${OC.face(o)}</button>`).join('')}</div>
        <button type="button" class="go" data-next hidden aria-label="Next">➜</button></section>`;
      const $ = (s) => root.querySelector(s), btns = [...root.querySelectorAll('.opt')];
      $('[data-say]').onclick = say; OC.countable(root); say();
      btns.forEach((b, k) => { b.onclick = () => {
        const o = q.opts[k];
        if (o.w !== q.a) {
          misses++; b.disabled = true; b.classList.add('no'); OC.sound('oops');
          const nice = pick(['Good try! Try another one.', 'Not that one. Try again!', 'Almost! Have another look.']);
          $('[data-text]').textContent = nice; OC.speak(nice + ' ' + q.say); return;
        }
        btns.forEach((x) => { x.disabled = true; }); b.classList.add('yes'); $('.otter').classList.add('hop');
        OC.record(q.topic, misses === 0); i++; root.querySelectorAll('.shells i')[i - 1].classList.add('on'); OC.sound('good');
        const praise = pick(['Yes!', 'You did it!', 'Hooray!', 'Super!', 'That\'s it!']), tail = q.after || '';
        $('[data-text]').textContent = `${praise} ${tail}`; OC.speak(`${praise} ${tail || (o.e === o.w || /^w\d/.test(o.w) ? '' : o.w)}`);
        const go = $('[data-next]'); go.hidden = false; go.onclick = next; go.focus({ preventScroll: true }); go.scrollIntoView({ block: 'nearest' });
      }; });
      window.scrollTo(0, 0);
    };
    next();
  };

  /* The happy ending of a set or a game. Every 10 shells earn a sticker. */
  OC.finish = (root, again) => {
    const st = OC.state(), left = OC.picksLeft(); OC.sound('win'); OC.confetti();
    const words = left ? 'Hooray! Your shell jar is full. Pick a sticker!' : 'Hooray! You did it! Look at all your shells.';
    root.innerHTML = `<section class="end">${OC.otter('hop')}<h1>${left ? 'Pick a sticker!' : 'You did it!'}</h1>${OC.jar()}<div class="row">${left ? '<a class="big" href="#/sticker">🎁</a>' : '<button type="button" class="big" data-again aria-label="Play again">🔁</button><a class="big sea" href="#/" aria-label="Home">🏠</a>'}</div></section>`;
    const b = root.querySelector('[data-again]'); if (b) b.onclick = again; OC.speak(words); window.scrollTo(0, 0);
  };
  OC.jar = () => { const st = OC.state(), n = OC.picksLeft() ? 10 : st.shells % 10; return `<div class="jar" role="img" aria-label="${n} of 10 shells in the jar">${Array.from({ length: 10 }, (_, i) => `<i class="${i < n ? 'on' : ''}">🐚</i>`).join('')}</div>`; };
})(window.OC);
