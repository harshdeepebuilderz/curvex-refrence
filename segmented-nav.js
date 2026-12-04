{
  const nav = document.querySelector('.nav-links');
  const header = nav.closest('.nav');
  const sectionLinks = Array.from(nav.querySelectorAll('a'), link => ({
    link,
    section: document.getElementById(link.hash.slice(1)),
    mobileLink: document.querySelector(`.mobile-menu a[href="${link.hash}"]`),
  }));
  let hoveredLink = null;
  let currentSection;
  let frame = 0;

  function updateSegments() {
    const marker = header.getBoundingClientRect().bottom + 32;
    const current = sectionLinks.findLast(({ section }) => section.getBoundingClientRect().top <= marker);
    if (current !== currentSection) {
      currentSection?.link.removeAttribute('aria-current');
      currentSection?.mobileLink.removeAttribute('aria-current');
      current?.link.setAttribute('aria-current', 'location');
      current?.mobileLink.setAttribute('aria-current', 'location');
      currentSection = current;
    }

    const highlight = hoveredLink ?? nav.querySelector('a:focus-visible') ?? current?.link ?? sectionLinks[0]?.link;
    const isVisible = Boolean(highlight && nav.offsetWidth);
    nav.toggleAttribute('data-highlight', isVisible);
    if (isVisible) {
      nav.style.setProperty('--segment-x', `${highlight.offsetLeft}px`);
      nav.style.setProperty('--segment-width', `${highlight.offsetWidth}px`);
    }
  }

  function scheduleSegments() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      updateSegments();
    });
  }

  nav.addEventListener('pointerover', event => {
    hoveredLink = event.target.closest('a');
    scheduleSegments();
  });
  nav.addEventListener('pointerleave', () => {
    hoveredLink = null;
    scheduleSegments();
  });
  nav.addEventListener('focusin', scheduleSegments);
  nav.addEventListener('focusout', scheduleSegments);
  window.addEventListener('scroll', scheduleSegments, { passive: true });
  window.addEventListener('hashchange', scheduleSegments);
  new ResizeObserver(scheduleSegments).observe(nav);
  scheduleSegments();
}
