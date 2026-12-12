// Copy buttons: [data-copy] puts its value on the clipboard and reports the result in the sibling .copy__status.
// Without script the button stays hidden and the address is still a plain mailto link anyone can select.
(() => {
  const legacyCopy = (text) => {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none;';
    document.body.append(field);
    field.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    field.remove();
    return ok;
  };

  const copy = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* blocked: fall through */ }
    }
    return legacyCopy(text);
  };

  const selectNode = (node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  };

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const status = btn.parentElement.querySelector('.copy__status');
    const source = btn.parentElement.querySelector('a');
    let timer = 0;
    btn.hidden = false;

    btn.addEventListener('click', async () => {
      if (btn.getAttribute('aria-busy') === 'true') return; // ignore repeat clicks mid-copy
      btn.setAttribute('aria-busy', 'true');
      const ok = await copy(btn.dataset.copy);
      btn.removeAttribute('aria-busy');
      clearTimeout(timer);
      if (ok) {
        btn.textContent = 'Copied';
        btn.classList.add('is-done');
        if (status) status.textContent = 'Email address copied.';
      } else {
        // The clipboard was refused: select the address so Cmd/Ctrl+C works, and say so.
        if (source) selectNode(source);
        if (status) status.textContent = 'Couldn’t copy. The address is selected, so press Ctrl+C or ⌘C.';
      }
      timer = setTimeout(() => {
        btn.textContent = 'Copy';
        btn.classList.remove('is-done');
        if (status && ok) status.textContent = '';
      }, ok ? 2000 : 6000);
    });
  });
})();
