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
    const selected=choices.find(el=>el.dataset.source===card.id);
    if(selected && !selected.hidden) {
      const tray=selected.parentElement, area=tray.getBoundingClientRect(), box=selected.getBoundingClientRect();
      if(box.top<area.top||box.bottom>area.bottom)tray.scrollTop+=box.top-area.top-(area.height-box.height)/2;
    }
    const v = player();
    if (Number.isInteger(seek)) {
      const f = Math.max(0, Math.min(+current.dataset.frames-1, seek));
      v.pause();
      const jump = () => {
        if (v !== player()) return;
        v.currentTime = (f + .1) / 30;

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
  // Keep the waiting timer, open subtitles and map credit visible when paused.
  function outsideControls(card, v, play) {
    const viewport = v.closest('.viewport');
    const stage = doc.createElement('div');
    const bar = doc.createElement('div');
    stage.className='film-stage';
    bar.className='transport';
    bar.setAttribute('role','group');
    bar.setAttribute('aria-label',t('Playback','Відтворення'));
    const ua = (el,label) => {el.setAttribute('aria-label',label);el.title=label;};
    const glyph = d => '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
    const make = (name,label,d) => {
      const btn=doc.createElement('button');
      btn.type='button';btn.className=name;btn.innerHTML=glyph(d);ua(btn,label);
      bar.append(btn);return btn;
    };
    const frames=+card.dataset.frames;
    const stamp=doc.createElement('span');
    const scrub=doc.createElement('input');
    const speech=card.id==='f'||card.id.startsWith('v');
    const title=v.getAttribute('aria-label');
    const playSymbol=play.innerHTML;
    scrub.type='range';scrub.className='seek';scrub.step=1;scrub.min=0;scrub.max=frames-1;scrub.value=0;
    ua(scrub,t('Film position. Use the arrow keys to step by one frame.','Позиція у відео. Клавіші зі стрілками змінюють позицію на один кадр.'));
    stamp.className='timecode';stamp.setAttribute('aria-hidden','true');
    bar.append(play,stamp,scrub);
    const mark=()=>{
      const f=frame(v);
      if (!dragging) scrub.value=f;
      const now=time(f/30);
      const end=time(Math.round(frames/30));
      stamp.textContent=now+' / '+end;
      scrub.setAttribute('aria-valuetext',now+' · '+t('frame ','кадр ')+f);
    };
    let dragging=false;
    const showPlay=()=>{
      const stopped=v.paused||v.ended;
      play.innerHTML=stopped?playSymbol:glyph('<path d="M8 5v14M16 5v14" stroke-width="4"/>');
      ua(play,(stopped?t('Play','Відтворити'):t('Pause','Пауза'))+' · '+title);
      mark();
    };
    const toggle=async()=>{
      if(!v.paused){v.pause();return;}
      try{await v.play();}catch{showPlay();if (v.error) restore();}
    };
    const seek=f=>{
      f=Math.max(0,Math.min(frames-1,f));
      const go=()=>{v.currentTime=(f+.1)/30;};
      if(v.readyState>=1)go();
      else{v.onloadedmetadata=()=>{v.onloadedmetadata=null;go();};if(v.networkState!==v.NETWORK_LOADING)v.load();}
    };
    scrub.addEventListener('input',()=>{dragging=true;seek(+scrub.value);});
    for(const event of ['change','blur','pointercancel'])scrub.addEventListener(event,()=>{dragging=false;});
    for(const event of ['timeupdate','seeked','loadedmetadata'])v.addEventListener(event,mark);
    for(const event of ['play','pause','ended'])v.addEventListener(event,showPlay);
    v.addEventListener('play',()=>cards.forEach(c=>{if(c!==card)$('video',c).pause();}));
    let sound;
    if (speech) {
      sound=make('audio-toggle',t('Mute','Вимкнути звук'),'');
      const slider=doc.createElement('input');
      slider.type='range';slider.min=0;slider.max=1;slider.step=.05;slider.value=v.volume;
      slider.className='volume';ua(slider,t('Volume','Гучність'));
      const icon=()=>{
        const muted=v.muted||v.volume===0;
        sound.innerHTML=glyph('<path d="M3 9v6h4l5 4V5L7 9H3Z"/>'+(muted?'<path d="m16 9 6 6m-6 0 6-6"/>':'<path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>'));
        ua(sound,muted?t('Unmute','Увімкнути звук'):t('Mute','Вимкнути звук'));
        slider.value=muted?0:v.volume;
      };
      sound.addEventListener('click',()=>{if(v.volume===0){v.volume=.7;v.muted=false;}else v.muted=!v.muted;});
      slider.addEventListener('input',()=>{v.muted=false;v.volume=+slider.value;});
      v.addEventListener('volumechange',icon);
      bar.append(slider);icon();
    }
    const rate=doc.createElement('select');
    rate.className='speed';ua(rate,t('Playback speed','Швидкість відтворення'));
    for(const value of [.5,.75,1,1.25,1.5,2]){
      const option=new Option(String(value).replace('.',uk?',':'.')+'×',String(value),value===1,value===1);
      rate.append(option);
    }
    rate.addEventListener('change',()=>{v.playbackRate=+rate.value;});
    bar.append(rate);
    const full=make('expand',t('Full screen','На весь екран'),'<path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/>');
    const fullscreen=async()=>{
      try{
        if(doc.fullscreenElement)await doc.exitFullscreen();
        else if(stage.requestFullscreen&&doc.fullscreenEnabled)await stage.requestFullscreen();
        else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();
      }catch{v.focus();}
    };
    if(!doc.fullscreenEnabled&&!v.webkitEnterFullscreen)full.hidden=true;
    full.addEventListener('click',fullscreen);
    doc.addEventListener('fullscreenchange',()=>ua(full,doc.fullscreenElement===stage?t('Exit full screen','Вийти з повноекранного режиму'):t('Full screen','На весь екран')));
    const keys=e=>{
      if(e.ctrlKey||e.altKey||e.metaKey)return;
      switch(e.key.toLowerCase()){
        case ' ':case 'enter':case 'k':toggle();break;
        case 'f':fullscreen();break;
        case 'm':if(sound)sound.click();break;
        case 'arrowright':seek(frame(v)+(v.paused?1:150));break;
        case 'arrowleft':seek(frame(v)-(v.paused?1:150));break;
        case 'home':seek(0);break;
        case 'end':seek(frames-1);break;
        default:return;
      }
      e.preventDefault();
    };
    function restore(){
      v.controls=true;bar.hidden=true;
      v.removeEventListener('click',toggle);v.removeEventListener('keydown',keys);
    }
    play.addEventListener('click',toggle);
    v.addEventListener('click',toggle);
    v.addEventListener('keydown',keys);
    v.addEventListener('error',restore,{once:true});
    viewport.before(stage);stage.append(viewport,bar);
    play.hidden=false;v.controls=false;v.tabIndex=0;
    showPlay();
  }

  const collection = doc.getElementById('collection-link');
  if (collection) {
    collection.hidden = false;
    collection.addEventListener('click', async () => {
      const message = doc.getElementById('collection-status');
      const url = collection.dataset.link;
      const ok = await copyText(url);
      message.textContent = ok ? t('Link copied', 'Посилання скопійовано') : url;
      if (ok) setTimeout(() => {message.textContent='';}, 2800);
    });
  }
  cards.forEach(card => {
    const v = $('video',card), play = $('.play',card), link = $('.copy-time',card);
    outsideControls(card,v,play);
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
