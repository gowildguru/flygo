'use strict';
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

(() => {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const slides = [...hero.querySelectorAll('.hero-slide')];
  const controls = hero.querySelector('.hero-controls');
  const dots = [...hero.querySelectorAll('[data-hero-slide]')];
  const toggle = hero.querySelector('.hero-toggle');
  if (slides.length < 2 || !controls || !toggle) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let paused = reducedMotion.matches;
  let hovered = false;
  let focused = false;
  let visible = true;
  let timer;
  controls.hidden = false;

  function schedule() {
    clearTimeout(timer);
    if (paused || hovered || focused || !visible || document.hidden) return;
    timer = setTimeout(() => {
      show((current + 1) % slides.length);
      schedule();
    }, 7000);
  }
  function show(index) {
    current = index;
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === current);
      if (i === current) slide.removeAttribute('aria-hidden');
      else slide.setAttribute('aria-hidden', 'true');
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === current);
      dot.setAttribute('aria-pressed', String(i === current));
    });
  }
  function updateToggle() {
    toggle.textContent = paused ? 'Play' : 'Pause';
    toggle.setAttribute('aria-label', paused ? 'Start automatic header photo rotation' : 'Pause automatic header photo rotation');
  }
  dots.forEach(dot => dot.addEventListener('click', () => {
    show(Number(dot.dataset.heroSlide));
    schedule();
  }));
  toggle.addEventListener('click', () => {
    paused = !paused;
    updateToggle();
    schedule();
  });
  hero.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { hovered = true; schedule(); }
  });
  hero.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  hero.addEventListener('focusin', () => { focused = true; schedule(); });
  hero.addEventListener('focusout', event => {
    focused = hero.contains(event.relatedTarget);
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', event => {
    if (event.matches) paused = true;
    updateToggle();
    schedule();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      schedule();
    }).observe(hero);
  }
  show(0);
  updateToggle();
  schedule();
})();
