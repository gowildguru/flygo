'use strict';
(() => {
  const descriptions = ['Go! Winter/Spring 2027 inflight menu cover','Drinks, signature cocktail, soft drinks, and coffee','Individual snacks and children’s snacks','On The Go! and Go! Spicy snack boxes','Go! fleet information and destination map','Iceland destination advertisement'];
  const image = document.getElementById('page-image');
  const turnImage = document.getElementById('turn-image');
  const stage = document.getElementById('book-stage');
  const sheet = document.getElementById('turning-sheet');
  const previous = document.getElementById('previous');
  const next = document.getElementById('next');
  const select = document.getElementById('page-select');
  const status = document.getElementById('page-status');
  const error = document.getElementById('reader-error');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let busy = false;
  const source = page => `assets/menu-pages/page-${page + 1}.jpg`;
  const ready = src => new Promise((resolve,reject) => { const i = new Image(); i.onload = resolve; i.onerror = reject; i.src = src; });
  function controls() {
    previous.disabled = busy || current === 0;
    next.disabled = busy || current === descriptions.length - 1;
    select.disabled = busy;
    select.value = String(current);
    status.textContent = `Page ${current + 1} of ${descriptions.length}`;
    stage.setAttribute('aria-label', `Inflight menu, page ${current + 1} of ${descriptions.length}`);
  }
  function finish(target) {
    current = target;
    image.src = source(current);
    image.alt = `Page ${current + 1}: ${descriptions[current]}`;
    stage.classList.remove('turning-next','turning-previous');
    busy = false;
    stage.removeAttribute('aria-busy');
    controls();
    if(current + 1 < descriptions.length) ready(source(current + 1)).catch(() => {});
  }
  async function go(target, animate = true) {
    if(busy || target < 0 || target >= descriptions.length || target === current) return;
    busy = true; error.hidden = true; stage.setAttribute('aria-busy','true'); controls();
    try {
      await ready(source(target));
      if(!animate || reducedMotion.matches) { finish(target); return; }
      const forward = target > current;
      turnImage.src = source(forward ? current : target);
      await ready(turnImage.src);
      image.src = source(forward ? target : current);
      const done = () => { clearTimeout(fallback); sheet.removeEventListener('animationend',done); finish(target); };
      const fallback = setTimeout(done,1000);
      sheet.addEventListener('animationend',done,{once:true});
      stage.classList.add(forward ? 'turning-next' : 'turning-previous');
    } catch {
      busy = false; stage.removeAttribute('aria-busy'); error.hidden = false; controls();
    }
  }
  previous.addEventListener('click',() => go(current - 1));
  next.addEventListener('click',() => go(current + 1));
  select.addEventListener('change',() => go(Number(select.value),false));
  document.addEventListener('keydown',event => {
    if(event.target.closest('select,input,textarea')) return;
    if(event.key === 'ArrowRight') {event.preventDefault();go(current + 1);}
    if(event.key === 'ArrowLeft') {event.preventDefault();go(current - 1);}
  });
  let start;
  stage.addEventListener('touchstart',event => { const t=event.changedTouches[0]; start={x:t.clientX,y:t.clientY}; },{passive:true});
  stage.addEventListener('touchend',event => { if(!start)return; const t=event.changedTouches[0]; const dx=t.clientX-start.x; const dy=t.clientY-start.y; start=undefined; if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.3)go(current+(dx<0?1:-1)); },{passive:true});
  controls(); ready(source(1)).catch(() => {});
})();
