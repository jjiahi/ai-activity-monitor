// Shows one box or tab of the saved page at a time, and plays the saved hours (hours/*.js). The page itself is plain HTML and works without the hours; nothing is loaded from elsewhere.
let hourList = 0, hour = 0, hourTable = 0;
(() => {
  let playing = 0;
  const main = document.querySelector('main'), tip = document.getElementById('tip'), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const views = () => [...main.querySelectorAll('.view')], boxes = () => [...main.querySelectorAll('.bx')];
  let open = '', name = views().find(v => !v.hidden).dataset.view, frame = null, side = null;   // frame: the hour that is shown, null for the page itself; side: how far the history was moved
  const first = name;
  function show(to, focusTab) {
    name = to; open = to.split('/')[0]; tip.hidden = true;
    if (frame) {                                                             // only the open tab of an hour is put into the page
      for (const v of views()) v.remove();
      main.querySelector('footer').insertAdjacentHTML('beforebegin', to === first ? history(frame.history, frame.week) : frame.views[to]);
      views()[0].dataset.view = to;
    }
    for (const v of views()) v.hidden = v.dataset.view !== to;
    for (const b of boxes()) {
      b.classList.toggle('sel', b.dataset.box === open);
      b.querySelector('button').setAttribute('aria-expanded', b.dataset.box === open);
    }
    const v = views().find(x => !x.hidden);
    if (playing) for (const x of v.querySelectorAll('[aria-live]')) x.removeAttribute('aria-live');      // no reading aloud at every step
    for (const w of v.querySelectorAll('.jw')) w.scrollLeft = side === null ? w.scrollWidth : side;   // the newest box stands at the right
    if (focusTab) v.querySelector('[data-tab][aria-selected=true]').focus();
  }
  const names = () => frame ? Object.keys(frame.views) : views().map(v => v.dataset.view);
  const box = b => show(b.dataset.box === open ? '' : b.dataset.box === first.split('/')[0] ? first : names().find(v => v.split('/')[0] === b.dataset.box));
  show(name);   // the view that is open at the start
  main.addEventListener('click', e => {
    const t = e.target.closest('[data-tab]'), b = e.target.closest('.bx');
    if (t) { side = null; show(open + '/' + t.dataset.tab, true); }
    else if (e.target.closest('.pz')) show('');
    else if (b) { side = null; box(b); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') show('');
    const t = e.target.closest('[data-tab]'), d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (t && d) { const all = [...t.parentNode.children]; show(open + '/' + all[(all.indexOf(t) + d + all.length) % all.length].dataset.tab, true); }
  });
  document.addEventListener('focusin', e => {   // the same explanation for keyboard and touch
    const t = e.target.dataset && e.target.dataset.tip, r = e.target.getBoundingClientRect();
    tip.hidden = !t;
    if (t) { tip.textContent = t; tip.style.left = Math.max(4, Math.min(r.left, innerWidth - tip.offsetWidth - 8)) + 'px'; tip.style.top = Math.min(r.bottom + 6, innerHeight - tip.offsetHeight - 4) + 'px'; }
  });
  document.addEventListener('mousemove', e => {
    const t = e.target.dataset && e.target.dataset.tip;
    tip.hidden = !t;
    if (!t) return;
    tip.textContent = t;
    tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + 'px';
    tip.style.top = (e.clientY + tip.offsetHeight + 26 > innerHeight ? e.clientY - tip.offsetHeight - 10 : e.clientY + 18) + 'px';
  });

  // ---- the Play button ----
  const V = (document.querySelector('script[src^="hours/list.js"]') || { src: '' }).src.split('?')[1];      // the same version as the page
  const STEP = 1200, WAIT = 15000, GOOD = /^20\d{6}T\d\dZ$/;                      // milliseconds an hour is shown; how long a file may take
  let L = [], at = -1, aim = -1, lag = 0, runs = 0, after = 0, asked = 0, begun = false;
  const kept = new Map(), weeks = new Map(), sample = main.querySelector('.sample');
  function get(file, set) {                                                  // one data file; a late answer goes only to the one who asked for it
    return new Promise((ok, no) => {
      const s = el('script'), t = setTimeout(() => end(no), WAIT), end = f => { clearTimeout(t); s.remove(); f(); };
      s.onload = () => end(() => set() ? ok() : no()); s.onerror = () => end(no); s.src = 'hours/' + file + '.js' + (V ? '?' + V : ''); document.head.append(s);
    });
  }
  hourTable = d => { weeks.set(d.week, d); };
  hour = d => { if (GOOD.test(d.name)) { kept.set(d.name, d); if (kept.size > 100) kept.delete(kept.keys().next().value); } };
  const load = async n => {
    if (!GOOD.test(n)) throw 0;
    if (!kept.has(n)) await get(n, () => kept.has(n));
    const w = kept.get(n).week; if (!/^20\d{6}$/.test(w)) throw 0;
    if (!weeks.has(w)) await get('week-' + w, () => weeks.has(w));
    if (kept.get(n).mark !== weeks.get(w).mark) throw 'new';                            // two versions of the copy: a new one has just gone up
    return kept.get(n);
  };
  function history(h, week) {                                                // what the first hour of the week had comes from its table, the rest from the hour itself
    const R = weeks.get(week).rows.map(r => r.slice(0, h.columns));
    for (const [i, k, c] of h.cells) R[i][k] = c;
    return h.before + '\n' + R.map(r => r.join('\n')).join('\n') + h.after;
  }
  function start() {
    if (L.length < 2) return;
    const bar = el('section', 'play'), row = (c, t, f) => { const b = el('button', c, t); b.type = 'button'; b.onclick = f; bar.append(b); return b; };
    bar.setAttribute('aria-label', 'Play the saved hours');
    const go = row('go', 'Play', () => playing ? stop() : play()), back = row('', '\u2039', () => { stop(); to(aim - 1); }), next = row('', '\u203a', () => { stop(); to(aim + 1); });
    back.setAttribute('aria-label', 'One back'); next.setAttribute('aria-label', 'One forward');
    const say = el('div', 'say'), line = el('b', '', 'Play the busiest moments'), more = el('span', 'm'); say.append(line, more); bar.append(say);
    const home = row('', 'Back to the start page', () => { stop(); leave(); }); home.hidden = true;
    const days = L.filter(e => e[1] === 'day').length, track = el('div', 'track'), bars = el('div', 'bars'), slide = el('input'), most = Math.max(...L.map(e => e[2])), ends = el('p', 'ends');
    more.textContent = (days ? days + ' days, one moment each; then ' : '') + (L.length - days) + ' hours of the last days';
    // a place on the slider for each entry and for each hour without one, so that a quiet night is seen as a gap
    const T = n => Date.UTC(+n.slice(0, 4), n.slice(4, 6) - 1, +n.slice(6, 8), +n.slice(9, 11)), P = [];
    L.forEach((e, i) => { if (i && e[1] === 'hour' && L[i - 1][1] === 'hour') for (let t = T(L[i - 1][0]) + 36e5; t < T(e[0]); t += 36e5) P.push(-1); P.push(i); });
    const I = P.map(p => { const b = el('i', p < 0 ? 'none' : L[p][1]); if (p >= 0) b.style.height = Math.max(6, 100 * L[p][2] / most) + '%'; bars.append(b); return b; }), place = L.map((_, i) => P.indexOf(i));
    bars.setAttribute('aria-hidden', 'true'); if (P.length > 150) bars.style.gap = 0;      // many hours: the spaces alone would be wider than a phone
    slide.type = 'range'; slide.min = 0; slide.max = P.length - 1; slide.value = 0; slide.setAttribute('aria-label', 'Moment');
    const near = v => { let b = 0; L.forEach((_, i) => { if (Math.abs(place[i] - v) < Math.abs(place[b] - v)) b = i; }); return b; };
    const tell = i => { line.textContent = L[i][3]; more.textContent = L[i][2] + (L[i][2] === 1 ? ' job' : ' jobs') + ' at work, the most ' + (L[i][1] === 'day' ? 'on this day' : 'in this hour'); slide.value = place[i]; slide.setAttribute('aria-valuetext', L[i][3] + ', ' + more.textContent); I.forEach((b, k) => b.classList.toggle('at', k === place[i])); back.disabled = i <= 0; next.disabled = i >= L.length - 1; };
    slide.oninput = () => { stop(); const i = near(+slide.value); tell(i); lag = setTimeout(() => to(i), 120); };
    slide.onkeydown = e => {                                                    // one entry at each press; the slider alone would stay before a gap
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (d) { e.preventDefault(); stop(); to(aim + d); }
    };
    if (days) { ends.append(el('i'), 'one moment of each day'); }
    ends.append(el('i', 'h'), 'the busiest moment of each hour; a gap means that no job ran or nothing was saved');
    track.append(bars, slide); bar.append(track, ends); sample.before(bar); back.disabled = true;
    const page = [...main.childNodes].slice([...main.childNodes].indexOf(bar) + 1);      // the page itself, to come back to it
    const between = () => { while (bar.nextSibling) bar.nextSibling.remove(); };

    async function to(i) {                                                     // true: the hour is shown
      i = Math.max(0, Math.min(L.length - 1, i)); aim = i; after = 0; const mine = ++asked, slow = setTimeout(() => { if (mine === asked) more.textContent = 'Loading ' + L[i][3] + ' ...'; }, 400);
      let d;
      try { d = await load(L[i][0]); } catch (e) {
        if (mine !== asked) return false;
        if (playing && e !== 'new') { more.textContent = 'Skipped, could not be loaded: ' + L[i][3]; return 'skipped'; }
        stop(); if (at >= 0) tell(at); else rest();
        more.textContent = (e === 'new' ? 'A newer version of this page is on the web: reload the page.' : 'This hour could not be loaded: ' + L[i][3] + '. Reload the page, or go on with another one.');
        return false;
      } finally { clearTimeout(slow); }
      if (mine !== asked) return false;                                        // another moment was asked for meanwhile
      const a = document.activeElement, inside = main.contains(a) && !bar.contains(a), key = inside && (a.dataset.tab ? '[data-tab="' + a.dataset.tab + '"]' : a.closest('.bx') ? '.bx[data-box="' + a.closest('.bx').dataset.box + '"] button' : a.classList.contains('pz') ? '.pz' : '');
      const w = main.querySelector('.view:not([hidden]) .jw'), v = main.querySelector('.view:not([hidden]) .vs'), y = scrollY, down = v ? v.scrollTop : 0;
      if (w) side = w.scrollLeft + w.clientWidth >= w.scrollWidth - 30 ? null : w.scrollLeft;
      between(); bar.insertAdjacentHTML('afterend', d.now + '\n' + d.foot); frame = d; at = i; begun = true; home.hidden = false;
      show(name in d.views ? name : first);
      const v2 = main.querySelector('.view .vs'), f = key && main.querySelector(key); if (v2) v2.scrollTop = down; if (f) f.focus({ preventScroll: true }); scrollTo(scrollX, y);
      tell(i); if (i + 1 < L.length) load(L[i + 1][0]).catch(() => 0);         // the next one in advance
      return true;
    }
    async function play() {
      clearTimeout(lag); const mine = playing = ++runs; go.textContent = 'Pause';
      let i = after < L.length && after || (!begun || at >= L.length - 1 ? 0 : at + 1), miss = 0; after = 0;
      for (; playing === mine; i++) {
        const r = await to(i); if (!r || playing !== mine) return;
        miss = r === 'skipped' ? miss + 1 : 0;
        if (miss > 2) { stop(); after = i + 1; more.textContent = 'Three hours in a row could not be loaded. Is the connection on? Press Play to go on.'; return; }
        if (i >= L.length - 1) break;
        if (miss) continue;
        await new Promise(r => setTimeout(r, STEP));
      }
      if (playing === mine) stop();
    }
    function stop() { clearTimeout(lag); playing = 0; go.textContent = begun && at >= L.length - 1 ? 'Play again' : 'Play'; }
    function rest() { I.forEach(b => b.classList.remove('at')); slide.value = 0; slide.removeAttribute('aria-valuetext'); line.textContent = 'Play the busiest moments'; back.disabled = true; next.disabled = false; }
    function leave() { after = 0; asked++; frame = null; begun = false; at = -1; side = null; between(); bar.after(...page); home.hidden = true; aim = -1; rest(); more.textContent = 'The page shows its own moment again.'; go.textContent = 'Play'; show(name); go.focus(); }
    document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stop(); });
  }
  hourList = d => { L = d.filter(e => GOOD.test(e[0])); start(); };
})();
