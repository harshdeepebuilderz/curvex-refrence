const solutionCarousel = document.querySelector('.solution-carousel');

if (solutionCarousel) {
  const stage = solutionCarousel.querySelector('.solution-stage');
  const cards = [...stage.querySelectorAll('.solution-card')];
  const controls = solutionCarousel.querySelector('.solution-controls');
  const picker = solutionCarousel.querySelector('.solution-dots');
  const count = solutionCarousel.querySelector('[data-solution-count]');
  const status = solutionCarousel.querySelector('.solution-status');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 0;
  let timer;
  let visible = false;
  let hovering = false;
  let touchStart;
  let swiped = false;

  const dots = cards.map((card, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Show ' + card.querySelector('h3').textContent);
    dot.addEventListener('click', () => select(index));
    picker.append(dot);
    return dot;
  });

  function schedule() {
    clearTimeout(timer);
    if (!visible || hovering || motion.matches || document.hidden ||
        solutionCarousel.contains(document.activeElement)) return;
    timer = setTimeout(() => select(selected + 1, false), 6500);
  }

  function select(index, announce = true) {
    selected = (index + cards.length) % cards.length;
    cards.forEach((card, position) => {
      let offset = (position - selected + cards.length) % cards.length;
      if (offset > cards.length / 2) offset -= cards.length;
      card.dataset.offset = offset;
      card.style.setProperty('--slide-offset', offset * 70 + '%');
      card.setAttribute('aria-hidden', String(offset !== 0));
      dots[position].setAttribute('aria-pressed', String(offset === 0));
    });
    count.textContent = cards[selected].querySelector('.solution-number').textContent;
    if (announce) status.textContent = cards[selected].querySelector('h3').textContent;
    schedule();
  }

  solutionCarousel.querySelector('[data-solution-prev]').addEventListener('click', () => select(selected - 1));
  solutionCarousel.querySelector('[data-solution-next]').addEventListener('click', () => select(selected + 1));

  solutionCarousel.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    select(selected + (event.key === 'ArrowRight' ? 1 : -1));
  });
  solutionCarousel.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovering = true;
    schedule();
  });
  solutionCarousel.addEventListener('pointerleave', () => {
    hovering = false;
    schedule();
  });
  solutionCarousel.addEventListener('focusin', schedule);
  solutionCarousel.addEventListener('focusout', () => queueMicrotask(schedule));

  stage.addEventListener('pointerdown', event => {
    swiped = false;
    if (event.pointerType === 'touch') touchStart = { x: event.clientX, y: event.clientY };
  });
  stage.addEventListener('pointercancel', () => { touchStart = undefined; });
  stage.addEventListener('pointerup', event => {
    if (!touchStart) return;
    const x = event.clientX - touchStart.x;
    const y = event.clientY - touchStart.y;
    touchStart = undefined;
    if (Math.abs(x) <= 45 || Math.abs(x) <= Math.abs(y) * 1.4) return;
    swiped = true;
    select(selected + (x < 0 ? 1 : -1));
  });
  stage.addEventListener('click', event => {
    const card = event.target.closest('.solution-card');
    if (!swiped && Math.abs(Number(card?.dataset.offset)) === 1) select(cards.indexOf(card));
  });

  solutionCarousel.setAttribute('aria-roledescription', 'carousel');
  solutionCarousel.classList.add('is-ready');
  controls.hidden = false;
  select(0, false);
  motion.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', schedule);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      solutionCarousel.toggleAttribute('data-in-view', visible);
      schedule();
    }, { threshold: .35 }).observe(solutionCarousel);
  } else {
    visible = true;
    solutionCarousel.setAttribute('data-in-view', '');
    schedule();
  }
}
