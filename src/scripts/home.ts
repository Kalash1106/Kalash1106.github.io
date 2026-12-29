/**
 * Home-page behaviour (<1 KB gzipped, no dependencies):
 *  - fast reveal-on-scroll with automatic failsafe so non-scrolling browser agents never see hidden sections
 *  - timeline scroll progress line and active dots
 *  - TokenMaxxer shell trigger button
 */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function initReveal(): void {
  const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
  if (reduceMotion || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '80px 0px 80px 0px', threshold: 0.01 },
  );
  els.forEach((el) => io.observe(el));

  // Failsafe so full-page captures / non-scrolling browser agents never see stuck opacity: 0 blocks
  window.setTimeout(() => {
    els.forEach((el) => {
      el.classList.add('is-in');
      io.unobserve(el);
    });
  }, 400);
}

function initTimeline(): void {
  const tl = document.querySelector<HTMLElement>('[data-timeline]');
  if (!tl) return;
  const items = Array.from(tl.querySelectorAll<HTMLElement>('[data-tl-item]'));

  let ticking = false;
  const update = () => {
    ticking = false;
    const rect = tl.getBoundingClientRect();
    const mark = window.innerHeight * 0.55;
    const p = Math.min(1, Math.max(0, (mark - rect.top) / Math.max(rect.height, 1)));
    tl.style.setProperty('--tl-p', p.toFixed(4));
    for (const item of items) {
      item.classList.toggle('is-active', item.getBoundingClientRect().top + 22 < mark);
    }
  };
  const schedule = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('ks:modechange', () => window.setTimeout(schedule, 50));
  update();
}

function initShellTrigger(): void {
  const btn = document.querySelector('[data-open-shell-trigger]');
  btn?.addEventListener('click', () => window.dispatchEvent(new CustomEvent('ks:open-palette')));
}

initReveal();
initTimeline();
initShellTrigger();
