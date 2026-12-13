/* Character progression, derived stats and the chronicle's quest chain. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const QUESTS = [
    {
      id: 'q1', title: 'Wolves at the Woodline', giver: 'Elder Maren',
      brief: 'Gloom-wolves have been dragging off goats — and now children — from the edge of Whisperwood. Thin the pack before it grows bold enough to test the palisade.',
      objective: 'Slay gloom-wolves in Whisperwood',
      type: 'kill', target: 'gloom_wolf', count: 5,
      reward: { xp: 150, gold: 45, items: [{ id: 'potion_hp', q: 2 }] }
    },
    {
      id: 'q2', title: 'The Ancient Warden', giver: 'Elder Maren',
      brief: 'The old forest has opened around a barrow, and something in rusted plate walks its halls. End it, and bring back proof. The old sigil on its chest will do.',
      objective: 'Defeat the Ancient Warden in the Forgotten Forest',
      type: 'boss', target: 'hollow_warden', count: 1,
      reward: { xp: 420, gold: 160, items: [{ id: 'wardens_edge', q: 1 }] }
    },
    {
      id: 'q3', title: 'Ashes on the Wind', giver: 'Elder Maren',
      brief: 'Ash falls on Emberfall though no fire burns nearby. The Cinder Wastes are waking. Cut down what crawls out of them and learn what stirs.',
      objective: 'Defeat cinder creatures in the Wastes',
      type: 'tag', target: 'cinder', count: 8,
      reward: { xp: 720, gold: 240, items: [{ id: 'elixir', q: 2 }, { id: 'potion_mp', q: 2 }] }
    },
    {
      id: 'q4', title: 'The Dead King', giver: 'Elder Maren',
      brief: 'Beneath the Cursed Catacombs, the Dead King wears a crown of coals and calls himself king of a dead country. Take his sigil. Burn nothing on the way down.',
      objective: 'Defeat the Dead King in the Cursed Catacombs',
      type: 'boss', target: 'emberlord', count: 1,
      reward: { xp: 1200, gold: 420, items: [{ id: 'sigil_embers', q: 1 }, { id: 'elixir', q: 3 }] }
    },
    {
      id: 'q5', title: 'The Void Gate', giver: 'Elder Maren',
      brief: 'Two sigils burn in your pack and the third gate has opened at the world’s edge. Whatever waits behind it has been waiting a very long time. Go finish the story.',
      objective: 'Defeat the Abyss Keeper in the Lost Dimension',
      type: 'boss', target: 'void_sovereign', count: 1,
      reward: { xp: 2600, gold: 1200, items: [{ id: 'heart_void', q: 1 }] }
    }
  ];

  const progress = {
    QUESTS,

    xpFor(level) {
      return Math.floor(80 * Math.pow(level, 1.32));
    },

    questById(id) { return QUESTS.find((q) => q.id === id) || null; },

    currentQuest(state) {
      return this.questById(state.quests.current);
    },

    questProgress(state, id) {
      return (state.quests.progress && state.quests.progress[id]) || 0;
    },

    questText(state, quest) {
      const p = Math.min(this.questProgress(state, quest.id), quest.count);
      if (quest.type === 'tag') return `${quest.objective} · ${p}/${quest.count}`;
      return `${quest.objective} · ${p}/${quest.count}`;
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
        ranged: false
      };
      const cls = ROL.classes ? ROL.classes.get(p.class) : null;
      if (cls && cls.bonuses) {
        const b = cls.bonuses;
        base.maxHp += b.hp || 0;
        base.maxMp += b.mp || 0;
        base.atk += b.atk || 0;
        base.def += b.def || 0;
        base.crit += b.crit || 0;
        base.speed += b.speed || 0;
        base.physicalBonus += b.physical || 0;
        base.magicBonus += b.magic || 0;
        base.counterChance += b.counter || 0;
        if (b.dashCooldown) base.dashCooldown = b.dashCooldown;
        if (b.ranged) base.ranged = true;
      }
      const up = p.upgrades || {};
      base.atk += (up.weapon || 0) * 3.2;
      base.def += (up.armor || 0) * 2.4;
      base.maxHp += (up.armor || 0) * 14;

      if (gearOn) {
        const eq = p.equip || {};
        ['weapon', 'armor', 'trinket'].forEach((slot) => {
          const item = ROL.items.get(eq[slot]);
          if (!item || !item.stats) return;
          const s = item.stats;
          base.maxHp += s.hp || 0;
          base.maxMp += s.mp || 0;
          base.atk += s.atk || 0;
          base.def += s.def || 0;
          base.crit += s.crit || 0;
        });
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
    },

    /* returns true when the registered event advances the active quest */
    registerEvent(state, kind, target) {
      const q = this.currentQuest(state);
      if (!q) return null;
      let match = false;
      if (q.type === 'kill' && kind === 'kill') match = target === q.target;
      else if (q.type === 'boss' && kind === 'boss') match = target === q.target;
      else if (q.type === 'tag' && kind === 'kill') match = target === q.target;
      if (!match) return null;
      const key = q.id;
      state.quests.progress[key] = Math.min(q.count, (state.quests.progress[key] || 0) + 1);
      return { quest: q, complete: state.quests.progress[key] >= q.count };
    },

    canClaim(state, q) {
      if (!q) return false;
      return this.questProgress(state, q.id) >= q.count && !state.quests.done.includes(q.id);
    },

    completeQuest(state, q) {
      if (!state.quests.done.includes(q.id)) state.quests.done.push(q.id);
      state.quests.ready = null;
      const r = q.reward || {};
      if (r.gold) state.player.gold += r.gold;
      if (r.items) {
        r.items.forEach((it) => {
          if (ROL.items.DB[it.id]) ROL.items.add(state.player.inv, it.id, it.q || 1);
        });
      }
      const levels = this.addXp(state, r.xp || 0);
      const idx = QUESTS.findIndex((x) => x.id === q.id);
      const next = QUESTS[idx + 1] || null;
      state.quests.current = next ? next.id : null;
      if (next && state.quests.progress[next.id] == null) state.quests.progress[next.id] = 0;
      return { levels, next };
    },

    totalProgress(state) {
      const total = QUESTS.length;
      const done = state.quests.done.length;
      return { done, total };
    }
  };

  function contextUpgrades(state) {
    if (!state.player.upgrades) state.player.upgrades = { weapon: 0, armor: 0 };
    return state.player.upgrades;
  }

  ROL.progress = progress;
})();
