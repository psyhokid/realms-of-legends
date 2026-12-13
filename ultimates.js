/* Signature ultimates — one per calling, with a long cooldown and a separate
   combat-panel slot. They are deliberately data-driven so future additions can
   introduce new ultimates without touching the HUD or casting loop. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const ULTIMATES = {
    warrior: {
      id: 'wrath_of_mountains',
      classId: 'warrior',
      name: 'Wrath of the Mountains',
      desc: 'The mountain answers your call. Stone and fury break everything around you.',
      detail: 'Deals 320% physical attack damage in a wide ring and restores 15% health. 55s cooldown.',
      mana: 45, cd: 55, dmg: 3.2, radius: 215, dmgType: 'physical',
      shape: 'nova', heal: 0.15, color: 0xffc46b,
      icon: '<path d="M3 20l6-13 4 6 3-4 5 11z"/><path d="M9 7l-2 6M16 9l-2 5"/><path d="M12 2v3M4 4l2 2M20 4l-2 2"/>'
    },
    mage: {
      id: 'crown_of_cinders',
      classId: 'mage',
      name: 'Crown of Cinders',
      desc: 'Open the sky and let a crown of fire fall upon your enemies.',
      detail: 'Deals 420% fire attack damage in a large area after a short delay. 65s cooldown.',
      mana: 65, cd: 65, dmg: 4.2, radius: 195, dmgType: 'fire', scale: 'magic',
      shape: 'ground', delay: 700, color: 0xff7a3c,
      icon: '<path d="M12 2c2 4 6 6 6 11a6 6 0 01-12 0c0-3 2-5 3-7 1 2 2 3 3 4 1-3 0-5 0-8z"/><path d="M3 19h18M5 22h14"/>'
    },
    assassin: {
      id: 'thousand_shadows',
      classId: 'assassin',
      name: 'Thousand Shadows',
      desc: 'Step through a thousand shadows and strike from every one.',
      detail: 'Blinks up to 260 distance and deals 360% physical attack damage nearby. 50s cooldown.',
      mana: 40, cd: 50, dmg: 3.6, radius: 125, range: 260, dmgType: 'shadow',
      scale: 'physical', shape: 'blink', color: 0xb07cff,
      icon: '<path d="M4 20L18 6"/><path d="M14 4h6v6"/><path d="M9 7l8 8"/><path d="M3 14l5 5M7 10l7 7"/>'
    },
    ranger: {
      id: 'rain_of_the_hunt',
      classId: 'ranger',
      name: 'Rain of the Hunt',
      desc: 'Loose a storm of arrows that darkens the sky.',
      detail: 'Fires nine arrows, each dealing 145% physical attack damage. 55s cooldown.',
      mana: 48, cd: 55, dmg: 1.45, dmgType: 'physical', scale: 'physical',
      shape: 'volley', count: 9, spread: 0.105, speed: 950, color: 0x9fe38f,
      icon: '<path d="M3 20C6 10 13 4 21 3c-1 8-5 15-15 17"/><path d="M5 18l4-4M11 4l3 3M4 11l3 3"/><path d="M7 7l10 10M13 3l8 8"/>'
    }
  };

  const byId = {};
  Object.values(ULTIMATES).forEach((u) => { byId[u.id] = u; });

  /* Ultimates are no longer handed out by class. They are found in the world:
     the first time a great enemy falls, its signature art is yours to keep.
     One ultimate slot means only one of them can ever be carried at a time. */
  const BOSS_DROPS = {
    hollow_warden: 'wrath_of_mountains',
    emberlord: 'crown_of_cinders',
    void_sovereign: 'thousand_shadows',
    frost_lord: 'rain_of_the_hunt'
  };

  ROL.ultimates = {
    DB: ULTIMATES,
    BOSS_DROPS,
    list() { return Object.values(ULTIMATES).slice(); },
    get(id) { return byId[id] || null; },
    owned(state) {
      const taught = (state && state.player && state.player.taught) || [];
      return taught.map((id) => byId[id]).filter(Boolean);
    },
    isOwned(state, id) {
      const p = state && state.player;
      return !!(p && (p.taught || []).includes(id) && byId[id]);
    },
    equipped(state) {
      const p = state && state.player;
      if (!p || !p.ultimate) return null;
      if (!(p.taught || []).includes(p.ultimate)) return null;
      return byId[p.ultimate] || null;
    },
    forState(state) { return this.equipped(state); },
    equip(state, id) {
      const p = state && state.player;
      if (!p) return false;
      if (!id) { p.ultimate = null; return true; }
      if (!this.isOwned(state, id)) return false;
      p.ultimate = id;
      return true;
    },
    grant(state, id) {
      const p = state && state.player;
      const u = byId[id];
      if (!p || !u) return null;
      p.taught = p.taught || [];
      const fresh = !p.taught.includes(id);
      if (fresh) p.taught.push(id);
      if (fresh && !p.ultimate) p.ultimate = id;
      return { ult: u, fresh };
    },
    grantForBoss(state, bossId) {
      const mapped = BOSS_DROPS[bossId];
      if (mapped && !this.isOwned(state, mapped)) return this.grant(state, mapped);
      const pool = this.list().filter((u) => !this.isOwned(state, u.id));
      if (!pool.length) return null;
      return this.grant(state, pool[Math.floor(Math.random() * pool.length)].id);
    }
  };
})();
