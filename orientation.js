/* Phone orientation helper — offers a landscape view without forcing it. */
(function () {
  const ROL = (window.ROL = window.ROL || {});
  let dismissed = false;

  function overlayEl() { return document.getElementById('rotate-device'); }

  function handheld() {
    const coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    const touch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    return coarse || touch;
  }

  function portrait() {
    return window.innerHeight > window.innerWidth;
  }

  function gameVisible() {
    const root = document.getElementById('game-root');
    return !!(root && !root.classList.contains('hidden'));
  }

  function refresh() {
    const el = overlayEl();
    if (!el) return;
    const show = handheld() && portrait() && gameVisible() && !dismissed;
    el.classList.toggle('hidden', !show);
    document.body.classList.toggle('orientation-prompt', show);
    if (!portrait()) dismissed = false;
  }

  async function requestLandscape() {
    const el = overlayEl();
    if (el) el.classList.add('is-working');
    try {
      if (screen.orientation && screen.orientation.lock) {
        await screen.orientation.lock('landscape');
      }
    } catch (err) { /* Browsers may require a manual rotation instead. */ }
    if (el) el.classList.remove('is-working');
    window.setTimeout(refresh, 250);
    window.setTimeout(refresh, 900);
  }

  function dismiss() {
    dismissed = true;
    refresh();
  }

  function init() {
    const el = overlayEl();
    if (!el) return;
    const turn = el.querySelector('[data-orientation-landscape]');
    const stay = el.querySelector('[data-orientation-dismiss]');
    if (turn) turn.addEventListener('click', requestLandscape);
    if (stay) stay.addEventListener('click', dismiss);
    window.addEventListener('resize', refresh);
    window.addEventListener('orientationchange', () => window.setTimeout(refresh, 180));
    if (screen.orientation && screen.orientation.addEventListener) {
      screen.orientation.addEventListener('change', refresh);
    }
    refresh();
  }

  ROL.orientation = {
    refresh,
    requestLandscape,
    dismiss,
    isPortrait: portrait,
    isHandheld: handheld
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
