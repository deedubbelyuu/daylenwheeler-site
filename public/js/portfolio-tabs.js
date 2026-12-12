// Tabs: [data-tabs="x"] buttons control panels in [data-panels="x"]. Without script every panel shows in order.
document.querySelectorAll('[data-tabs]').forEach((list) => {
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const select = (t) => tabs.forEach((x) => {
    const on = x === t;
    x.setAttribute('aria-selected', String(on));
    x.tabIndex = on ? 0 : -1;
    document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
  });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      const jump = { Home: 0, End: tabs.length - 1 }[e.key];
      if (!d && jump === undefined) return;
      e.preventDefault();
      const n = jump !== undefined ? tabs[jump] : tabs[(i + d + tabs.length) % tabs.length];
      select(n); n.focus();
    });
  });
  select(tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0]);
});
