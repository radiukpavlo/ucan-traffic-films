'use strict';
(() => {
  const D = document, uk = D.documentElement.lang === 'uk';
  const t = (en, ua) => (uk ? ua : en);
  const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // ---- menu: the list of result pages opens under "Results" (mouse: pointing; keyboard and touch: the arrow button)
  const wide = matchMedia('(min-width: 79em)'), menu = $('#menu'), item = $('.has-sub'), more = $('.more');
  let byHover = false;
  const open = (on, hover = false) => { item.classList.toggle('open', on); more.setAttribute('aria-expanded', on); byHover = on && hover; };
  item.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && wide.matches && !item.classList.contains('open')) open(true, true); });
  item.addEventListener('pointerleave', () => { if (byHover) open(false); });
  more.addEventListener('click', () => { if (byHover) byHover = false; else open(!item.classList.contains('open')); });
  item.addEventListener('focusout', e => { if (e.relatedTarget && !item.contains(e.relatedTarget)) open(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && item.classList.contains('open')) { const back = $('.sub').contains(D.activeElement); open(false); if (back) more.focus(); } });
  D.addEventListener('pointerdown', e => { if (!item.contains(e.target)) open(false); });
  wide.addEventListener('change', () => { open(false); if (menu.matches(':popover-open')) menu.hidePopover(); });

  // ---- moving drawings: a pause button for everything that moves longer than five seconds; nothing moves outside the window
  $$('.loop').forEach(box => {
    const b = $('.pp', box), word = $('span', b), stop = word.textContent;
    b.addEventListener('click', () => { word.textContent = box.classList.toggle('paused') ? b.dataset.play : stop; });
    new IntersectionObserver(l => box.classList.toggle('away', !l.at(-1).isIntersecting), { rootMargin: '60px' }).observe(box);
  });
  const once = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); once.unobserve(e.target); } }), { threshold: .3 });
  $$('[data-once]').forEach(x => once.observe(x));

  // ---- questions: a link to one question opens it
  const answer = () => { const d = location.hash.length > 1 && D.getElementById(decodeURIComponent(location.hash.slice(1))); if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView({ block: 'center' }); } };
  addEventListener('hashchange', answer); answer();

  // ---- search over the pages of this site; its small index is loaded with the first use
  const box = $('#search'), field = $('#q'), hits = $('.hits', box), count = $('.n', box);
  const plain = s => s.toLowerCase().replace(/[’'ʼ]/g, '').replace(/₂/g, '2');
  const stem = w => (w.length > 6 ? w.slice(0, -2) : w.length > 4 ? w.slice(0, -1) : w);
  const ask = () => {
    if (menu.matches(':popover-open')) menu.hidePopover();
    box.showModal(); field.focus();
    if (!window.INDEX) { const s = D.createElement('script'); s.src = `search-${D.documentElement.lang}.js`; s.onload = look; D.head.append(s); }
  };
  $('.find').addEventListener('click', ask); $('.to-find button').addEventListener('click', ask);
  if (!('closedBy' in box)) box.addEventListener('click', e => { if (e.target === box) box.close(); }); // browsers without closedby="any"
  function look() {
    const words = plain(field.value).split(/[^\p{L}\p{N}%.,_]+/u).filter(w => w.length > 1).map(stem);
    hits.replaceChildren(); count.textContent = '';
    if (!words.length || !window.INDEX) return;
    const found = INDEX.map(([url, page, head, text]) => {
      const a = plain(page + ' ' + head), b = plain(text);
      if (!words.every(w => a.includes(w) || b.includes(w))) return null;
      return { url, page, head, text, at: b.indexOf(words.find(w => b.includes(w)) ?? ' '), n: words.reduce((s, w) => s + (a.includes(w) ? 5 : 1), 0) };
    }).filter(Boolean).sort((x, y) => y.n - x.n).slice(0, 12);
    count.textContent = found.length ? t('Results found: ', 'Знайдено: ') + found.length : t('Nothing found. Try another word.', 'Нічого не знайдено. Спробуйте інше слово.');
    for (const f of found) {
      const li = D.createElement('li'), a = D.createElement('a'), h = D.createElement('b'), p = D.createElement('small');
      const from = Math.max(0, f.text.lastIndexOf(' ', Math.max(0, f.at - 50)));
      a.href = f.url; h.textContent = f.page === f.head ? f.head : `${f.page}: ${f.head}`;
      p.textContent = f.text ? (from ? '… ' : '') + f.text.slice(from, from + 150).trim() + (f.text.length > from + 150 ? ' …' : '') : '';
      a.append(h, p); a.addEventListener('click', () => box.close()); li.append(a); hits.append(li);
    }
  }
  field.addEventListener('input', look);
  field.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const a = $('a', hits); if (a) a.click(); } });

  // ---- films
  const videos = $$('video[data-film]'), isWide = v => v.dataset.film[0] === 'l';
  const frame = v => Math.max(0, Math.min(+v.dataset.frames - 1, Math.floor(v.currentTime * 30 + 1e-4)));
  const clock = v => { const s = Math.round(v.dataset.frames / 30); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function show(v) {
    const film = v.closest('.clip'), pair = film ? $$('video', film) : [v];
    pair.forEach(x => { if (x !== v) x.pause(); x.hidden = x !== v; });
    if (pair.length < 2) return;
    v.closest('.vid').classList.remove('playing');
    $('.len', film).textContent = (isWide(v) ? t('Silent version, ', 'Версія без звуку, ') : t('Film, ', 'Фільм, ')) + clock(v);
    $('.swap', film).textContent = isWide(v) ? t('Version with narration', 'Версія з дикторським текстом') : t('Silent wide version', 'Широка версія без звуку');
  }
  function seek(v, n) {
    const go = () => { v.currentTime = (Math.min(+v.dataset.frames - 1, n) + .1) / 30; v.closest('.vid').classList.add('playing'); };
    if (v.readyState) go();
    else { v.addEventListener('loadedmetadata', go, { once: true }); v.removeAttribute('loading'); v.preload = 'metadata'; v.load(); }
  }
  function route() {
    const m = location.hash.match(/^#(f|[lv][1-4])(?:-(\d+))?$/), v = m && D.getElementById(m[1]);
    if (!v || !v.dataset.film) return;
    show(v); if (m[2]) seek(v, +m[2]);
    v.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
  $$('.vid').forEach(film => {
    const b = D.createElement('button'); b.type = 'button'; b.className = 'pill bigplay';
    b.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2L18 10L5 18Z"/></svg><span></span>'; b.lastChild.textContent = t('Play', 'Дивитися');
    const now = () => $('video:not([hidden])', film);
    b.addEventListener('click', () => { const v = now(); v.play(); v.focus(); });
    $$('video', film).forEach(v => v.addEventListener('play', () => { film.classList.add('playing'); videos.forEach(x => { if (x !== v) x.pause(); }); }));
    film.append(b);
  });
  $$('.clip').forEach(film => {
    const pair = $$('video', film), act = $('.act', film);
    const make = (name, label, run) => { const b = D.createElement('button'); b.type = 'button'; b.className = name; b.textContent = label; b.addEventListener('click', () => run(b)); act.append(b); };
    if (pair.length > 1) { make('swap', '', b => { show(pair.find(x => x.hidden)); b.focus({ preventScroll: true }); }); show(pair[0]); }
    make('copy', t('Link to this moment', 'Посилання на цей момент'), async b => {
      const v = pair.find(x => !x.hidden), url = new URL('#' + v.id + '-' + frame(v), location.href).href, was = b.textContent;
      try { await navigator.clipboard.writeText(url); b.textContent = t('Link copied', 'Посилання скопійовано'); } catch { b.textContent = url; }
      setTimeout(() => { b.textContent = was; }, 3000);
    });
  });
  if (videos.length) {
    addEventListener('hashchange', route);
    if (location.hash) { route(); addEventListener('load', () => { const v = D.getElementById((location.hash.match(/^#(f|[lv][1-4])(?=-|$)/) || [])[1]); if (v) v.scrollIntoView({ block: 'center', behavior: 'instant' }); }, { once: true }); }
    // browsers without lazy loading of videos fetch every still at once, so hold them back
    if (!Object.hasOwn(HTMLMediaElement.prototype, 'loading')) {
      const io = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.poster = e.target.dataset.poster; io.unobserve(e.target); } }), { rootMargin: '400px 0px' });
      videos.forEach(v => { v.dataset.poster = v.getAttribute('poster'); v.removeAttribute('poster'); io.observe(v); });
    }
  }

  // ---- the other language opens the same page at the same place
  $$('.fl:not([aria-current])').forEach(a => { const base = a.getAttribute('href'); a.addEventListener('click', () => {
    const v = videos.find(x => !x.hidden && x.currentTime > 0 && x.id !== 'main-film'); a.href = base + (v ? `#${v.id}-${frame(v)}` : location.hash);
  }); });

  // ---- junction: the same traffic under two controls, 12 seconds, once when it comes into view and again on request
  const cmp = $('.compare');
  if (cmp) {
    const ctl = $('.ctl', cmp), play = $('button', ctl), word = $('span', play), start = word.textContent;
    const say = Object.fromEntries([...$('#states').content.children].map(p => [p.dataset.k, p.innerHTML]));
    const LEN = 12, V = 132, A = 120, EDGE = 330;                      // seconds, u per second, u per second squared, u from the crossing to the edge
    const plans = $$('.plan', cmp).map(el => ({
      el, svg: $('svg', el), q: $$('p.q', el), at: +el.dataset.start, cls: $('svg', el).getAttribute('class'), txt: $$('p.q', el).map(p => p.innerHTML),
      cars: $$('.veh', el).map(c => { const lane = D.getElementById('ln-' + c.dataset.l), m = +c.dataset.m, turn = c.dataset.l[1] === '0'; return { c, lane, from: EDGE - m, len: lane.getTotalLength(), wait: (turn ? 2.1 + (m - 149) / 38 * .5 : (m - 107) / 38 * .5), home: c.getAttribute('transform') }; }),
    }));
    const put = (o, d) => {
      if (d >= o.len) { o.c.style.visibility = 'hidden'; return; }
      const a = o.lane.getPointAtLength(d), b = o.lane.getPointAtLength(Math.min(o.len, d + 1)), z = o.lane.getPointAtLength(Math.max(0, d - 1));
      o.c.setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${(Math.atan2(b.y - z.y, b.x - z.x) * 180 / Math.PI + 90).toFixed(1)})`);
    };
    const set = (p, cls, a, b) => { if (p.now === cls + a + b) return; p.now = cls + a + b; p.svg.setAttribute('class', cls); p.q[0].innerHTML = say[a]; p.q[1].innerHTML = say[b]; };
    const draw = s => plans.forEach(p => {
      const go = s - p.at, end = 6.900; let left = 0;
      if (go < -.8) set(p, 'go-p', 'pg', 'wait'); else if (go < 0) set(p, '', 'pr', p.at > 1 ? 'wait' : 'move'); else if (go < end) set(p, 'go-s', 'pr', p.free ? 'free' : 'move'); else if (go < end + .8) set(p, '', 'pr', 'gone'); else set(p, 'go-p', 'pg', 'gone');
      for (const o of p.cars) { const x = go - .25 - o.wait, ramp = V / A; put(o, o.from + (x <= 0 ? 0 : x < ramp ? A * x * x / 2 : V * (x - ramp / 2))); left += x < ramp || V * (x - ramp / 2) < o.from; }
      p.free = !left;                                                // the last vehicle has passed the crossing
    });
    const home = () => plans.forEach(p => { p.now = ''; p.svg.setAttribute('class', p.cls); p.q.forEach((q, i) => { q.innerHTML = p.txt[i]; }); p.cars.forEach(o => { o.c.setAttribute('transform', o.home); o.c.style.visibility = ''; }); });
    let run = 0;
    const label = (on, txt) => { cmp.classList.toggle('on', on); word.textContent = txt; };
    const stop = () => { cancelAnimationFrame(run); run = 0; home(); label(false, start); };
    const go = () => { label(true, play.dataset.stop); let t0; const tick = now => { t0 ??= now; const s = (now - t0) / 1000; if (s >= LEN) return stop(); draw(s); run = requestAnimationFrame(tick); }; run = requestAnimationFrame(tick); };
    play.addEventListener('click', () => {
      if (run) return stop();
      if (!calm.matches) return go();
      run = -1; label(true, play.dataset.back);                        // no movement: the second state of both plans, then back
      plans.forEach(p => { if (p.at < 1) { set(p, 'go-p', 'pg', 'gone'); p.cars.forEach(o => { o.c.style.visibility = 'hidden'; }); } });
    });
    ctl.hidden = false;
    if (!calm.matches) { const io = new IntersectionObserver(l => { if (l.some(e => e.isIntersecting)) { io.disconnect(); if (!run) go(); } }, { threshold: .6 }); io.observe($('.plans2', cmp)); }
  }
  D.documentElement.classList.add('up'); // everything started: see the short script in the head of each page
})();
