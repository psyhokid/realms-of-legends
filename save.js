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

  function num(v, dflt) {
    return typeof v === 'number' && isFinite(v) ? v : dflt;
  }

  function bool(v) {
    return v === true;
  }

  function obj(v) {
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  }

  function arr(v) {
    return Array.isArray(v) ? v : [];
  }

  /* Older chronicles lack fields added since, so every known branch is filled
     in place. Existing values are never overwritten, and unknown keys are kept
     untouched, which keeps a save from an older build fully playable. */
  function normalize(d) {
    if (!d || typeof d !== 'object') return null;
    const p = d.player;
    if (!p || typeof p !== 'object') return null;

    p.level = Math.max(1, Math.round(num(p.level, 1)));
    p.xp = Math.max(0, num(p.xp, 0));
    p.gold = Math.max(0, num(p.gold, 0));
    p.hp = Math.max(1, num(p.hp, 1));
    p.mp = Math.max(0, num(p.mp, 1));
    if (p.class === undefined) p.class = null;
    p.inv = arr(p.inv);
    p.skills = obj(p.skills);
    p.mastery = obj(p.mastery);
    p.taught = arr(p.taught);
    /* Ultimates now belong to auras, so the old standalone unlock is retired.
       Spell ranks are the new record of what a hero has learned. */
    p.ultimate = null;
    p.spells = obj(p.spells);
    p.loadout = arr(p.loadout);
    while (p.loadout.length < 4) p.loadout.push(null);
    p.loadout = p.loadout.slice(0, 4);
    p.attrResets = Math.max(0, num(p.attrResets, 0));
    p.pos = obj(p.pos);
    if (typeof p.pos.x !== 'number') p.pos.x = ROL.world && ROL.world.playerStart ? ROL.world.playerStart.x : 400;
    if (typeof p.pos.y !== 'number') p.pos.y = ROL.world && ROL.world.playerStart ? ROL.world.playerStart.y : 400;

    /* Older chronicles used five slots. Armor becomes the chest piece, a
       cloak becomes an amulet and a trinket becomes a ring; the two new armor
       slots and the aura slot start empty. */
    const eq = obj(p.equip);
    const pick = (a, b) => (eq[a] === undefined ? (eq[b] === undefined ? null : eq[b]) : eq[a]);
    p.equip = {
      weapon: pick('weapon'),
      helmet: pick('helmet'),
      chest: pick('chest', 'armor'),
      gloves: pick('gloves'),
      boots: pick('boots'),
      ring: pick('ring', 'trinket'),
      amulet: pick('amulet', 'cloak'),
      aura: pick('aura')
    };

    const attr = obj(p.attr);
    ['str', 'agi', 'int', 'per', 'vit', 'spi'].forEach((k) => { attr[k] = Math.max(0, Math.round(num(attr[k], 0))); });
    p.attr = attr;

    const up = obj(p.upgrades);
    up.weapon = Math.max(0, Math.round(num(up.weapon, 0)));
    up.armor = Math.max(0, Math.round(num(up.armor, 0)));
    p.upgrades = up;

    /* Per-item forge ranks. Keys are item ids, or spell:<id> for a tempered
       spell. Nothing here ever creates an item, so saves cannot duplicate. */
    const forged = obj(p.forged);
    const cleanForged = {};
    Object.keys(forged).forEach((k) => {
      const rank = Math.max(0, Math.min(5, Math.round(num(forged[k], 0))));
      if (rank > 0) cleanForged[k] = rank;
    });
    p.forged = cleanForged;

    d.stash = arr(d.stash);

    const f = obj(d.flags);
    f.bosses = obj(f.bosses);
    f.dungeons = obj(f.dungeons);
    f.difficulties = obj(f.difficulties);
    f.regions = obj(f.regions);
    f.rewards = arr(f.rewards);
    f.achievements = arr(f.achievements);
    f.clearedCount = Math.max(0, num(f.clearedCount, 0));
    f.seenIntro = bool(f.seenIntro);
    f.seenElyria = bool(f.seenElyria);
    d.flags = f;

    const q = obj(d.quests);
    if (q.current === undefined) q.current = 'q1';
    q.done = arr(q.done);
    q.progress = obj(q.progress);
    if (q.ready === undefined) q.ready = null;
    d.quests = q;

    const s = obj(d.stats);
    s.kills = Math.max(0, num(s.kills, 0));
    s.deaths = Math.max(0, num(s.deaths, 0));
    s.playtime = Math.max(0, num(s.playtime, 0));
    d.stats = s;
    /* Counters added with the chronicle expansion are filled with safe zeros;
       a save written by an older build keeps every existing value. */
    if (ROL.statbook) ROL.statbook.normalize(d);

    const set = obj(d.settings);
    if (set.lang !== 'en' && set.lang !== 'ru') set.lang = 'ru';
    set.lefty = bool(set.lefty);
    if (set.autoAim === undefined) set.autoAim = true;
    set.autoAim = set.autoAim !== false;
    set.keybinds = obj(set.keybinds);
    d.settings = set;

    d.t = num(d.t, Date.now());
    d.v = 1;
    return d;
  }

  function parse(raw) {
    if (!raw) return null;
    try {
      const data = JSON.parse(raw);
      return normalize(data);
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
