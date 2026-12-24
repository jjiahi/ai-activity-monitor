// Shows one box or tab of the saved page at a time. The page itself is plain HTML; nothing is loaded from elsewhere.
(() => {
  const views = [...document.querySelectorAll('.view')], boxes = [...document.querySelectorAll('.bx')], tip = document.getElementById('tip');
  let open = '';
  function show(name, focusTab) {
    open = name.split('/')[0]; tip.hidden = true;
    for (const v of views) v.hidden = v.dataset.view !== name;
    for (const b of boxes) {
      b.classList.toggle('sel', b.dataset.box === open);
      b.querySelector('button').setAttribute('aria-expanded', b.dataset.box === open);
    }
    const v = views.find(x => !x.hidden);
    for (const w of v.querySelectorAll('.jw')) w.scrollLeft = w.scrollWidth;   // the newest box stands at the right
    if (focusTab) v.querySelector('[data-tab][aria-selected=true]').focus();
  }
  const first = views.find(v => !v.hidden).dataset.view;
  const box = b => show(b.dataset.box === open ? '' : b.dataset.box === first.split('/')[0] ? first : views.find(v => v.dataset.view.split('/')[0] === b.dataset.box).dataset.view);
  show(views.find(v => !v.hidden).dataset.view);   // the view that is open at the start
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-tab]'), b = e.target.closest('.bx');
    if (t) show(open + '/' + t.dataset.tab, true);
    else if (e.target.closest('.pz')) show('');
    else if (b) box(b);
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
})();
