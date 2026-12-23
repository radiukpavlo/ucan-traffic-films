'use strict';
(() => {
  const doc = document;
  const $ = (selector, root=doc) => root.querySelector(selector);
  const all = (selector, root=doc) => Array.from(root.querySelectorAll(selector));
  const uk = doc.documentElement.lang === 'uk';
  const t = (en, ua) => uk ? ua : en;

  const local = location.protocol === 'file:';
  const cards = all('[data-film]');
  const slides = all('[data-page]');
  const choices = all('.choice');
  const chapters=all('.chapter');
  const time = (seconds) => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds) % 60).padStart(2, '0');
  const frame = v => Math.max(0, Math.min(+v.closest('article').dataset.frames-1, Math.floor(v.currentTime*30+0.0001)));
  const player = () => $('video', current);
  let current = cards[0], page = 1;
  const targetHash = () => '#' + current.id + '-' + frame(player());
  const changeLang = $('.switch');
  const alt = changeLang.getAttribute('href');
  function syncLang(hash) {
    changeLang.setAttribute('href', alt + hash);
  }
  function anchor(hash) {
    if (location.hash !== hash) history.replaceState(null, '', hash);
    syncLang(hash);
  }
  function choose(card, seek, scroll=false) {
    if (!card) return;
    if (current !== card) player().pause();
    current = card;
    cards.forEach(item => item.hidden = item !== current);
    choices.forEach(link => {
      if (link.dataset.source === current.id) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    });
    const v = player();
    if (Number.isInteger(seek)) {
      const f = Math.max(0, Math.min(+current.dataset.frames-1, seek));
      v.pause();
      const jump = () => {
        if (v !== player()) return;
        v.currentTime = (f + .1) / 30;
        $('.play', card).hidden = true;
      };
      if (v.readyState >= 1) jump();
      else {
        v.onloadedmetadata = () => { v.onloadedmetadata=null; jump(); };
        v.preload = 'auto';
        v.load();
      }
    }
    if (scroll) {
      const box = card.getBoundingClientRect();
      if (box.top < -5 || box.top > window.innerHeight * .4) card.scrollIntoView({block:'start'});
      $('h2',card).focus({preventScroll:true});
    }
    syncLang('#'+current.id);
  }
  const copyText = async str => {
    try { await navigator.clipboard.writeText(str); return true; } catch {}
    const box = doc.createElement('textarea');
    box.className = 'sr';
    box.value = str;
    doc.body.append(box);
    box.select();
    try { return doc.execCommand('copy'); } catch { return false; } finally { box.remove(); }
  };
  cards.forEach(card => {
    const v = $('video',card), play = $('.play',card), link = $('.copy-time',card);
    play.hidden = false;
    play.addEventListener('click', async () => {
      play.hidden = true;
      try { await v.play(); } catch { v.focus(); }
    });
    v.addEventListener('play', () => {
      play.hidden = true;
      cards.forEach(c => {if(c !== card) $('video',c).pause();});
    });
    v.addEventListener('ended', () => {play.hidden = false;});
    v.addEventListener('timeupdate', () => {
      if (chapters.length) {
        const active=chapters.findLast(el=>+el.dataset.frame<=frame(v));
        chapters.forEach(el=>el===active ? el.setAttribute('aria-current','location') : el.removeAttribute('aria-current'));
      }
      $('.stamp',card).textContent = time(v.currentTime);
      if (current === card && !location.hash.startsWith('#slide') && location.hash !== '#feedback') syncLang(targetHash());
    });
    $('.attach',card).addEventListener('click', () => {
      v.pause();
      attach(card.id, time(v.currentTime) + ' · ' + t('frame ', 'кадр ') + frame(v));
    });
    if (local) link.lastChild.textContent = t('Copy time','Копіювати час');
    link.addEventListener('click', async () => {
      const content = local ? card.id.toUpperCase() + ' · ' + time(v.currentTime) + ' · ' + t('frame ', 'кадр ') + frame(v)
                            : new URL(targetHash(), location.href).href;
      const msg = $('.link-status',card);
      const ok = await copyText(content);
      msg.textContent = ok ? t('Copied','Скопійовано') : content;
      if (ok) setTimeout(()=>{msg.textContent='';},2600);
    });
  });
  all('[data-filter]').forEach(b => b.addEventListener('click', () => {
    const type = b.dataset.filter;
    all('[data-filter]').forEach(item => item.setAttribute('aria-pressed',item===b?'true':'false'));
    choices.forEach(item => item.hidden = type !== 'all' && item.dataset.type !== type);
    $('.tray').scrollTop = 0;
  }));
  function setPage(n, update=false) {
    page = Math.max(1, Math.min(slides.length, n));
    slides.forEach(s => s.hidden = +s.dataset.page !== page);
    $('.current').textContent = page;
    $('.prev').disabled = page === 1;
    $('.next').disabled = page === slides.length;
    if (update) anchor('#slide-'+page);
  }
  $('.prev').addEventListener('click', () => setPage(page-1,true));
  $('.next').addEventListener('click', () => setPage(page+1,true));
  $('.viewer').addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight'].includes(e.key) || e.altKey || e.ctrlKey) return;
    e.preventDefault();
    setPage(page + (e.key==='ArrowLeft'?-1:1),true);
    $('.viewer').focus({preventScroll:true});
  });
  $('.attach-slide').addEventListener('click', () => attach('slides',String(page)));
  function route(initial=false) {
    const hash = location.hash;
    const match = hash.match(/^#(f|[lv][1-4])(?:-(\d+))?$/);
    const slide = hash.match(/^#slide-(\d+)$/);
    if (match) {
      const item = cards.find(c=>c.id===match[1]);
      if(item) choose(item,match[2]===undefined?undefined:+match[2],true);
    } else if (slide) {
      setPage(+slide[1],true);
      $('#slides').scrollIntoView();
    } else if (hash === '#films') {
      syncLang(targetHash());
    } else if(hash==='#slides') syncLang('#slide-'+page);
    else if (hash) syncLang(hash);
    else if (!initial) choose(cards[0]);
    if(hash==='#slides'||hash==='#feedback'||hash==='#library')player().pause();
  }
  all('.choice,.chapter,.cue').forEach(link => link.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
    e.preventDefault();
    const hash = link.getAttribute('href');
    if (location.hash !== hash) history.pushState(null,'',hash);
    route();
  }));
  window.addEventListener('hashchange',()=>route());
  choose(current);
  setPage(1);
  route(true);
  const form = $('#review'), mat = $('#material'), point = $('#point'), output = $('#output'), status = $('#status');
  let used = false;
  function attach(key, value) {
    player().pause();
    if ($('#detail').value.trim() && (mat.value !== key || point.value !== value)) {
      if (!window.confirm(t('Keep the comment and change its reference?', 'Залишити коментар і змінити прив’язку?'))) return;
    }
    mat.value = key;
    point.value = value;
    $('.more').open = true;
    anchor('#feedback');
    refresh();
    $('#feedback').scrollIntoView();
    $('#detail').focus();
  }
  function refresh() {
    const score = form.querySelector('input:checked');
    const parts = ['U_CAN · ' + t('Feedback edition','Версія для відгуків') + ' · 2026-12-23 · ' + doc.documentElement.lang.toUpperCase(),
      t('Overall clarity','Загальна зрозумілість') + ' — ' + (score ? score.value + '/5' : '…/5')];
    if ($('#impression').value.trim()) parts.push(t('First impression','Перше враження')+'\n'+$('#impression').value.trim());
    if (mat.value !== 'all'||point.value.trim()||$('#detail').value.trim()) {
      parts.push(mat.selectedOptions[0].text + (point.value.trim()?' · '+point.value.trim():'') +
        ($('#detail').value.trim()?'\n'+$('#detail').value.trim():''));
    }
    output.value = parts.join('\n\n');
    status.textContent = '';
  }
  function ready() {
    refresh();
    if (!form.reportValidity()) {
      status.textContent = t('Choose a clarity rating from 1 to 5.','Оцініть зрозумілість від 1 до 5.');
      return false;
    }
    return true;
  }
  function selectDraft(msg) {
    $('#draft').open = true;
    output.focus();
    output.select();
    status.textContent = msg;
  }
  form.addEventListener('input', () => {used=true;refresh();});
  form.addEventListener('submit',e=>e.preventDefault());
  $('#copy').addEventListener('click',async () => {
    if (!ready()) return;
    if (await copyText(output.value)) status.textContent=t('Review copied. Send it privately when ready.','Відгук скопійовано. Коли будете готові, надішліть його приватно.');
    else selectDraft(t('Copy the selected text.','Скопіюйте виділений текст.'));
  });
  $('#save').addEventListener('click', () => {
    if (!ready()) return;
    const url = URL.createObjectURL(new Blob(['\uFEFF',output.value,'\n'],{type:'text/plain;charset=utf-8'}));
    const a=doc.createElement('a');
    a.href=url;
    a.download='ucan-'+'feedback-'+doc.documentElement.lang+'.txt';
    doc.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),15000);
    status.textContent=t('Check your downloads for the text file.','Шукайте текстовий файл у завантаженнях.');
  });
  $('#issue').addEventListener('click', () => {
    if (!ready()) return;
    const url = new URL(form.dataset.issues);
    url.searchParams.set('title',t('Feedback','Відгук')+' · '+mat.selectedOptions[0].text+' · '+doc.documentElement.lang.toUpperCase());
    url.searchParams.set('body',output.value);
    if (url.href.length>7000) {
      url.searchParams.delete('body');
      selectDraft(t('Long review. Copy the selected text, then paste it into the GitHub draft.','Довгий відгук. Скопіюйте виділений текст і вставте у чернетку на GitHub.'));
    }
    const a=doc.createElement('a');
    a.href=url.href;
    a.target='_blank';
    a.rel='noopener noreferrer';
    doc.body.append(a);
    a.click();
    a.remove();
  });
  changeLang.addEventListener('click',e=>{
    if(used && !e.metaKey && !e.ctrlKey && !window.confirm(t('Switching language clears this form. Have you copied or saved the review?', 'Після зміни мови форму буде очищено. Ви вже скопіювали або зберегли відгук?')))e.preventDefault();
  });
  form.hidden=false;
  refresh();
  doc.documentElement.classList.add('enhanced');
})();
