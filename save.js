/* Persistence — LocalStorage first, Telegram CloudStorage mirror, in-memory fallback. */
(function () {
  const ROL = (window.ROL = window.ROL || {});
  const KEY = 'rol.chronicle.v1';
  const mem = { raw: null };

  function store() {
    try {
      const ls = window.localStorage;
      const probe = '__rol_probe__';
      ls.setItem(probe, '1');
      ls.removeItem(probe);
      return ls;
    } catch (e) {
      return null;
    }
  }

  function readRaw() {
    const ls = store();
    if (ls) {
      try {
        const v = ls.getItem(KEY);
        if (v) return v;
      } catch (e) {}
    }
    return mem.raw;
  }

  function writeRaw(raw) {
    mem.raw = raw;
    const ls = store();
    if (ls) {
      try { ls.setItem(KEY, raw); } catch (e) {}
    }
    if (raw.length < 4000) ROL.tg && ROL.tg.cloudSet(KEY, raw);
  }

  function parse(raw) {
    if (!raw) return null;
    try {
      const data = JSON.parse(raw);
      if (!data || !data.player || data.v !== 1) return null;
      return data;
    } catch (e) {
      return null;
    }
  }

  const save = {
    key: KEY,
    storageAvailable() { return !!store(); },

    load() {
      return parse(readRaw());
    },

    async loadCloud() {
      if (!ROL.tg || !ROL.tg.cloudAvailable()) return null;
      const raw = await ROL.tg.cloudGet(KEY);
      const data = parse(raw);
      if (data && !readRaw()) mem.raw = raw;
      return data;
    },

    meta() {
      const data = this.load();
      if (!data) return null;
      return {
        level: data.player.level || 1,
        updated: data.t || 0,
        gold: data.player.gold || 0,
        quest: data.quests && data.quests.current
      };
    },

    write(data) {
      data.t = Date.now();
      data.v = 1;
      try {
        writeRaw(JSON.stringify(data));
        return true;
      } catch (e) {
        console.warn('Save failed', e);
        return false;
      }
    },

    clear() {
      mem.raw = null;
      const ls = store();
      if (ls) {
        try { ls.removeItem(KEY); } catch (e) {}
      }
      if (ROL.tg && ROL.tg.cloudAvailable()) ROL.tg.cloudSet(KEY, '');
    },

    exportText() {
      const data = ROL.state && ROL.state.data;
      return data ? JSON.stringify(data, null, 2) : '';
    }
  };

  ROL.save = save;
})();
