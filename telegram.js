/* Telegram Mini App integration — graceful no-op when opened as a normal site. */
(function () {
  const ROL = (window.ROL = window.ROL || {});
  const wa = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;

  const tg = {
    available: !!wa,
    user: null,
    init() {
      if (!wa) return;
      try {
        wa.ready();
        wa.expand();
        if (wa.setHeaderColor) wa.setHeaderColor('#080a10');
        if (wa.setBackgroundColor) wa.setBackgroundColor('#080a10');
        if (wa.disableVerticalSwipes) wa.disableVerticalSwipes();
        this.user = wa.initDataUnsafe && wa.initDataUnsafe.user ? wa.initDataUnsafe.user : null;
        document.documentElement.classList.add('is-telegram');
      } catch (e) {
        console.warn('Telegram init skipped', e);
      }
    },
    haptic(style) {
      if (!wa || !wa.HapticFeedback) return;
      try {
        if (style === 'heavy') wa.HapticFeedback.impactOccurred('heavy');
        else if (style === 'soft') wa.HapticFeedback.impactOccurred('soft');
        else if (style === 'success') wa.HapticFeedback.notificationOccurred('success');
        else if (style === 'error') wa.HapticFeedback.notificationOccurred('error');
        else wa.HapticFeedback.impactOccurred('light');
      } catch (e) {}
    },
    backButton(show, handler) {
      if (!wa || !wa.BackButton) return;
      try {
        wa.BackButton.offClick();
        if (show) {
          wa.BackButton.onClick(handler);
          wa.BackButton.show();
        } else {
          wa.BackButton.hide();
        }
      } catch (e) {}
    },
    cloudAvailable() {
      return !!(wa && wa.CloudStorage && typeof wa.CloudStorage.setItem === 'function');
    },
    cloudGet(key) {
      return new Promise((resolve) => {
        if (!this.cloudAvailable()) return resolve(null);
        try {
          wa.CloudStorage.getItem(key, (err, value) => resolve(err || !value ? null : value));
        } catch (e) {
          resolve(null);
        }
      });
    },
    cloudSet(key, value) {
      if (!this.cloudAvailable()) return;
      try {
        wa.CloudStorage.setItem(key, value, () => {});
      } catch (e) {}
    },
    close() {
      if (wa && wa.close) {
        try { wa.close(); } catch (e) {}
      }
    }
  };

  ROL.tg = tg;
})();
