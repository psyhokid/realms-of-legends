/* Character progression and derived stats. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const progress = {
    xpFor(level) {
      return Math.floor(80 * Math.pow(level, 1.32));
    },




    stats(state, includeGear) {
      const p = state.player;
      const lvl = p.level;
      const attrs = ROL.attributes.totals(state, includeGear !== false);
      const gearOn = includeGear !== false;
      const base = {
        maxHp: 110 + lvl * 18,
        maxMp: 50 + lvl * 7,
        atk: 10 + lvl * 2.6,
        def: 2 + lvl * 1.15,
        crit: 0.06 + lvl * 0.004,
        speed: 178,
        physicalBonus: 0,
        magicBonus: 0,
        counterChance: 0,
        dashCooldown: 1.4,
        ranged: false,
        rangedMult: 1
      };
      /* No classes: your stance comes from the weapon you carry. */
      const style = ROL.items.equippedStyle(state);
      base.ranged = !!style.ranged;
      base.rangedMult = 1;
      const up = p.upgrades || {};
      base.atk += (up.weapon || 0) * 3.2;
      base.def += (up.armor || 0) * 2.4;
      base.maxHp += (up.armor || 0) * 14;

      if (gearOn) {
        const eq = p.equip || {};
        ['weapon', 'helmet', 'chest', 'gloves', 'boots', 'ring', 'amulet', 'aura'].forEach((slot) => {
          const item = ROL.items.get(eq[slot]);
          if (!item || !item.stats) return;
          const s = item.stats;
          base.maxHp += s.hp || 0;
          base.maxMp += s.mp || 0;
          base.atk += s.atk || 0;
          base.def += s.def || 0;
          base.crit += s.crit || 0;
        });
        /* Tempering is bound to the item itself: only the piece currently
           worn contributes, and only its own forge rank counts. */
        if (ROL.forge) {
          const eq = p.equip || {};
          const weapon = ROL.items.get(eq.weapon);
          if (weapon) base.atk += ROL.forge.weaponBonus(weapon, ROL.forge.level(state, 'weapon', weapon.id));
          ['helmet', 'chest', 'gloves', 'boots', 'ring', 'amulet'].forEach((slot) => {
            const piece = ROL.items.get(eq[slot]);
            if (piece) base.def += ROL.forge.armorBonus(piece, ROL.forge.level(state, 'armor', piece.id));
          });
        }
      }

      const str = attrs.str || 0;
      const agi = attrs.agi || 0;
      const int = attrs.int || 0;
      const per = attrs.per || 0;
      const vit = attrs.vit || 0;
      const spi = attrs.spi || 0;
      base.maxHp += vit * 16;
      base.def += vit * 1.2;
      base.crit += per * 0.004;
      base.physicalPower = base.atk + str * 2.4;
      base.magicPower = base.atk + int * 2.4;
      base.attackSpeed = Math.min(1.6, 1 + agi * 0.0125);
      base.dodge = Math.min(0.35, agi * 0.004);
      base.armorPen = Math.round(per * 0.35 * 10) / 10;
      base.hpRegen = 0.2 + spi * 0.06;
      base.mpRegen = 0.4 + spi * 0.12;

      const mods = ROL.skills && ROL.skills.passiveMods
        ? ROL.skills.passiveMods(state) : null;
      if (mods) {
        base.maxHp *= 1 + (mods.hpPct || 0);
        base.maxMp *= 1 + (mods.mpPct || 0);
        base.def *= 1 + (mods.defPct || 0);
        base.physicalPower *= 1 + (mods.physicalPct || 0);
        base.magicPower *= 1 + (mods.magicPct || 0);
        base.crit += mods.crit || 0;
        base.dodge += mods.dodge || 0;
        base.speed *= 1 + (mods.speedPct || 0);
      }
      base.attrs = attrs;
      base.maxHp = Math.round(base.maxHp);
      base.maxMp = Math.round(base.maxMp);
      base.atk = Math.round(base.physicalPower * 10) / 10;
      base.physicalPower = base.atk;
      base.magicPower = Math.round(base.magicPower * 10) / 10;
      base.def = Math.round(base.def * 10) / 10;
      base.crit = Math.min(0.6, Math.round(base.crit * 1000) / 1000);
      base.attackSpeed = Math.round(base.attackSpeed * 1000) / 1000;
      base.dodge = Math.round(base.dodge * 1000) / 1000;
      base.hpRegen = Math.round(base.hpRegen * 100) / 100;
      base.mpRegen = Math.round(base.mpRegen * 100) / 100;
      return base;
    },

    attrSpent(state) {
      return ROL.attributes.spent(state);
    },

    attrPoints(state) {
      return ROL.attributes.points(state);
    },

    addAttr(state, key) {
      if (!ROL.attributes.get(key)) return false;
      ROL.attributes.normalize(state);
      if (this.attrPoints(state) <= 0) return false;
      state.player.attr[key] = (state.player.attr[key] || 0) + 1;
      return true;
    },

    resetAttrs(state) {
      ROL.attributes.normalize(state);
      state.player.attr = ROL.attributes.blank();
      state.player.attrResets = (Number(state.player.attrResets) || 0) + 1;
      return true;
    },

    UPGRADE_MAX: 5,
    upgradeCost(state, slot) {
      const lvl = (state.player.upgrades && state.player.upgrades[slot]) || 0;
      return 70 + lvl * 60;
    },

    upgradeGear(state, slot) {
      const up = contextUpgrades(state);
      const lvl = up[slot] || 0;
      if (lvl >= this.UPGRADE_MAX) return { ok: false, reason: 'max' };
      const cost = this.upgradeCost(state, slot);
      if (state.player.gold < cost) return { ok: false, reason: 'gold' };
      state.player.gold -= cost;
      up[slot] = lvl + 1;
      return { ok: true, level: up[slot], cost };
    },

    addXp(state, amount) {
      if (!amount) return 0;
      state.player.xp += Math.max(0, Math.round(amount));
      let levels = 0;
      while (state.player.xp >= this.xpFor(state.player.level) && state.player.level < 60) {
        state.player.xp -= this.xpFor(state.player.level);
        state.player.level += 1;
        levels += 1;
      }
      return levels;
    }
  };

  function contextUpgrades(state) {
    if (!state.player.upgrades) state.player.upgrades = { weapon: 0, armor: 0 };
    return state.player.upgrades;
  }

  ROL.progress = progress;
})();
