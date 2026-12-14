(() => {
  'use strict';
  const origin = document.currentScript?.src;
  if (!origin || document.querySelector('.mori-moon')) return;
  const asset = (path) => new URL(path, origin).href;
  const thai = () => (document.documentElement.lang || '').toLowerCase().startsWith('th');
  const label = (en, th) => thai() ? th : en;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pictures = [
    {name: 'Athena', title: 'Athena tarot illustration', path: '../assets/web/91b8aff200f97d06.webp'},
    {name: 'Minerva', title: 'Minerva full-body character sheet from OC Yaiba', path: '../assets/web/059165aef5b1f856.webp'}
  ];
  const scene = document.createElement('aside');
  scene.className = 'mori-moon';
  scene.setAttribute('aria-label', 'Mori, Moon AI');
  scene.dataset.pose = 'walk';
  const stage = document.createElement('div');
  stage.className = 'mori-stage';
  stage.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 4; i++) stage.append(document.createElement('i'));
  const character = document.createElement('div');
  character.className = 'mori-character';
  for (const pose of ['walk-a', 'walk-b', 'idle', 'coffee', 'dance', 'sleep']) {
    const img = document.createElement('img');
    img.src = asset('mori-' + pose + '.svg?v=lunar-wardrobe');
    img.alt = '';
    img.width = 64;
    img.height = 68;
    img.className = 'mori-' + pose;
    character.append(img);
  }
  stage.append(character);
  const card = document.createElement('div');
  card.className = 'mori-card';
  card.id = 'mori-art-thought';
  card.hidden = true;
  const caption = document.createElement('span');
  caption.className = 'mori-quiet';
  const thumb = document.createElement('img');
  thumb.width = 152;
  thumb.height = 94;
  const art = document.createElement('a');
  art.target = '_blank';
  art.rel = 'noopener noreferrer';
  card.append(caption, thumb, art);
  const controls = document.createElement('div');
  controls.className = 'mori-controls';
  const show = document.createElement('button');
  show.type = 'button';
  show.className = 'mori-toggle';
  show.setAttribute('aria-controls', card.id);
  show.setAttribute('aria-expanded', 'false');
  const hide = document.createElement('button');
  hide.type = 'button';
  controls.append(show, hide);
  scene.append(stage, card, controls);
  document.body.append(scene);
  let cursor = 0, behaviorIndex = 0, timer = 0, hidden = false, manuallyOpen = false;
  try { hidden = localStorage.getItem('athenaart-mori-hide') === 'yes'; } catch {}
  function setPose(pose) { scene.dataset.pose = reduce.matches && pose === 'walk' ? 'still' : pose; }
  function dismiss() {
    card.hidden = true;
    show.setAttribute('aria-expanded', 'false');
    setPose('walk');
  }
  function reveal() {
    const piece = pictures[cursor++ % pictures.length];
    const url = asset(piece.path);
    caption.textContent = label('Mori is thinking of…', 'โมริกำลังนึกถึง…');
    thumb.src = url;
    thumb.alt = piece.title;
    art.href = url;
    art.textContent = piece.name + ' ↗';
    card.hidden = false;
    show.setAttribute('aria-expanded', 'true');
    setPose('thinking');
  }
  // Extend this list to add new idle vignettes without touching the UI.
  const behaviors = [
    {pose: 'coffee', duration: 2200},
    {pose: 'thinking', duration: 4600, artwork: true},
    {pose: 'dance', duration: 4300},
    {pose: 'sleep', duration: 5800}
  ];
  function later() {
    clearTimeout(timer);
    if (hidden || document.hidden || reduce.matches || manuallyOpen) return;
    timer = setTimeout(() => {
      if (scene.contains(document.activeElement) || scene.dataset.yield === 'true') { later(); return; }
      const next = behaviors[behaviorIndex++ % behaviors.length];
      if (next.artwork) reveal();
      else setPose(next.pose);
      timer = setTimeout(() => {
        if (card.contains(document.activeElement)) { manuallyOpen = true; return; }
        dismiss();
        later();
      }, next.duration);
    }, 10500);
  }
  function setHidden(next) {
    if (next && scene.contains(document.activeElement) && document.activeElement !== hide) hide.focus();
    hidden = next;
    manuallyOpen = false;
    scene.dataset.hidden = String(hidden);
    dismiss();
    hide.textContent = hidden ? '☾' : '×';
    hide.setAttribute('aria-label', hidden ? label('Show Moon Mori', 'แสดงโมริแห่งจันทร์') : label('Hide Moon Mori', 'ซ่อนโมริแห่งจันทร์'));
    show.textContent = label('☾  Mori', '☾  โมริ');
    show.setAttribute('aria-label', label('Show an artwork Mori is thinking about', 'ดูภาพที่โมริกำลังนึกถึง'));
    later();
  }
  show.addEventListener('click', () => {
    const open = card.hidden || !manuallyOpen;
    manuallyOpen = open;
    clearTimeout(timer);
    if (open) { if (card.hidden) reveal(); }
    else { dismiss(); later(); }
  });
  hide.addEventListener('click', () => {
    setHidden(!hidden);
    try { localStorage.setItem('athenaart-mori-hide', hidden ? 'yes' : 'no'); } catch {}
  });
  scene.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !card.hidden) {
      e.stopPropagation();
      manuallyOpen = false;
      show.focus();
      dismiss();
      later();
    }
  });
  document.addEventListener('visibilitychange', () => { if (!manuallyOpen) dismiss(); later(); });
  reduce.addEventListener('change', () => { if (!manuallyOpen) dismiss(); later(); });
  // Yield completely to full-screen work, modals, and keyboard navigation
  // when another control would sit behind the companion.
  function yieldToContent() {
    const modal = document.querySelector('dialog[open], [aria-modal="true"], .lightbox.active, .lightbox.open, #lightbox.active, #lightbox.open');
    const focused = document.activeElement;
    const a = focused && !scene.contains(focused) && focused !== document.body ? focused.getBoundingClientRect() : null;
    const b = controls.getBoundingClientRect();
    const intersection = a && a.right > b.left && a.bottom > b.top && a.left < b.right && a.top < b.bottom;
    scene.dataset.yield = String(Boolean(document.fullscreenElement || (modal && modal.getClientRects().length) || intersection));
  }
  const observer = new MutationObserver((records) => {
    if (records.some(({target}) => !scene.contains(target))) yieldToContent();
  });
  observer.observe(document.body, {subtree:true, childList:true, attributes:true, attributeFilter:['class','open','style','aria-modal','hidden']});
  document.addEventListener('focusin', yieldToContent);
  document.addEventListener('focusout', () => requestAnimationFrame(yieldToContent));
  document.addEventListener('fullscreenchange', yieldToContent);
  window.addEventListener('resize', yieldToContent, {passive:true});
  window.addEventListener('scroll', yieldToContent, {passive:true});
  setHidden(hidden);
  yieldToContent();
})();
