/* Light and dark. It follows the system until you press the button. Loaded in the head, so the page never flashes in the wrong colours */
(function () {
  const KEY = 'dsa-theme', root = document.documentElement, sys = matchMedia('(prefers-color-scheme:dark)'), P = { moon: 'M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z', sun: 'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400' };
  let own = null; try { own = localStorage.getItem(KEY); } catch (e) { /* no storage */ } if (own !== 'dark' && own !== 'light') own = null;
  const dark = () => own ? own === 'dark' : sys.matches;
  function show() {
    if (own) root.dataset.theme = own; else delete root.dataset.theme; const d = dark(), t = `Switch to ${d ? 'light' : 'dark'} mode`;
    document.querySelectorAll('.theme').forEach(b => { b.innerHTML = `<svg class="ic" width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"><path d="${d ? P.sun : P.moon}"/></svg>`; b.title = t; b.setAttribute('aria-label', t); });
    let m = document.querySelector('meta[name=theme-color]'); if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.append(m); } m.content = d ? '#090d16' : '#f8fafc';
  }
  /* choosing what the system already has means: follow the system again */
  function turn() { const to = dark() ? 'light' : 'dark'; own = to === (sys.matches ? 'dark' : 'light') ? null : to; try { if (own) localStorage.setItem(KEY, own); else localStorage.removeItem(KEY); } catch (e) { /* no storage */ } show(); }
  document.addEventListener('click', e => { if (!e.target.closest('.theme')) return; if (document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches) document.startViewTransition(turn); else turn(); });
  sys.addEventListener('change', show); addEventListener('storage', e => { if (e.key === KEY) { own = e.newValue; show(); } }); addEventListener('DOMContentLoaded', show); window.showTheme = show; show();
})();
