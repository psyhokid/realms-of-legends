/* Ultimates are no longer independent unlocks: each one belongs to an aura and
   is available only while that aura is worn. This thin layer keeps the older
   ROL.ultimates calls working for the HUD and for old chronicles. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const ultimates = {
    list() {
      if (!ROL.auras) return [];
      return ROL.auras.list().map((a) => a.ult);
    },
    get(id) {
      return this.list().find((u) => u.id === id) || null;
    },
    equipped(state) {
      return ROL.auras ? ROL.auras.ultimateFor(state) : null;
    },
    forState(state) { return this.equipped(state); },
    owned(state) {
      const u = this.equipped(state);
      return u ? [u] : [];
    },
    isOwned(state, id) {
      const u = this.equipped(state);
      return !!(u && u.id === id);
    },
    equip() { return false; },
    grant() { return null; },
    grantForBoss() { return null; },
    BOSS_DROPS: {}
  };

  ROL.ultimates = ultimates;
})();
