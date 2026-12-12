// How I design: each rule's figure plays once when it scrolls into view.
// Without script, or with reduced motion, the figures show their end state.
(() => {
  const rules = document.querySelectorAll('[data-rule]');
  if (!rules.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    rules.forEach((r) => r.classList.add('is-in'));
    return;
  }
  document.documentElement.classList.add('rules-armed');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.45 });
  rules.forEach((r) => io.observe(r));
})();
