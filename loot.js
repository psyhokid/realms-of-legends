/* Loot — separate rolls for gear, spell codices and auras, scaled by the kind
   of enemy that died. Normal foes mostly yield common and uncommon gear with a
   thin chance of something rare. Elites favour rare and epic. Bosses guarantee
   real treasure, and only they can hand out mythic pieces. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const WEIGHTS = {
    normal: { common: 800, uncommon: 168, rare: 26, epic: 5, legendary: 0.9, mythic: 0.1 },
    elite:  { common: 90,  uncommon: 300, rare: 400, epic: 180, legendary: 26, mythic: 4 },
    boss:   { common: 0,   uncommon: 55,  rare: 265, epic: 430, legendary: 215, mythic: 35 }
  };

  const RATES = {
    normal: { gear: 0.16, gear2: 0.03, tome: 0.035, aura: 0.0015 },
    elite:  { gear: 0.85, gear2: 0.45, tome: 0.4,   aura: 0.06 },
    boss:   { gear: 1,    gear2: 1,    tome: 1,     aura: 0.4 }
  };

  /* Signature auras live with the great enemies that suit them. The first kill
     always gives its own, so a boss is a promise rather than a slot machine. */
  const BOSS_AURA = {
    hollow_warden: 'aura_nature',
    emberlord: 'aura_flame',
    frost_lord: 'aura_frost',
    void_sovereign: 'aura_shadow',
    ashen_dragon: 'aura_storm',
    fallen_god: 'aura_void'
  };

  const ARMOR_SLOTS = ['chest', 'helmet', 'gloves', 'boots', 'ring', 'amulet'];

  /* Every region yields its own smithing material, so a forge upgrade sends
     the player back into the places that can supply it. */
  const TAG_MATERIAL = {
    forest: 'forest_amber', barrow: 'grave_iron', crypt: 'grave_iron',
    ice: 'frost_crystal', fire: 'ember_core', cinder: 'ember_core',
    void: 'void_dust', sky: 'sky_marble'
  };

  /* Ordinary foes shed the common shard now and then; elites and bosses are
     the reliable source of the rare region materials. */
  const MATERIAL_RATES = {
    normal: { shard: 0.14, rare: 0.05 },
    elite: { shard: 0.5, rare: 0.32 },
    boss: { shard: 1, rare: 1 }
  };

  function weightsFor(source) { return WEIGHTS[source] || WEIGHTS.normal; }

  function rollRarity(source, luck) {
    const w = weightsFor(source);
    const keys = ROL.items.RARITY_ORDER;
    let total = 0;
    const scaled = keys.map((k) => {
      let v = w[k] || 0;
      /* Luck nudges the top end upward without ever touching the bottom. */
      if (luck && (k === 'epic' || k === 'legendary' || k === 'mythic')) v *= 1 + luck;
      total += v;
      return v;
    });
    let r = Math.random() * total;
    for (let i = 0; i < keys.length; i++) {
      r -= scaled[i];
      if (r <= 0) return keys[i];
    }
    return keys[0];
  }

  /* Gear tier follows the depth of the fight, with a little spread so a lucky
     early drop can still be worth carrying. */
  function rollTier(level, source) {
    const lvl = Math.max(1, level || 1);
    let maxTier = Math.min(5, Math.max(1, Math.ceil(lvl / 4)));
    let minTier = Math.max(1, maxTier - 1);
    if (source === 'boss') maxTier = Math.min(5, maxTier + 1);
    const t = minTier + Math.floor(Math.random() * (maxTier - minTier + 1));
    return Math.max(1, Math.min(5, t));
  }

  function rollGear(level, source, forceRarity) {
    const rarity = forceRarity || rollRarity(source);
    const tier = rollTier(level, source) - 1;
    const weapon = Math.random() < 0.34;
    let slot = 'weapon';
    if (!weapon) slot = ARMOR_SLOTS[Math.floor(Math.random() * ARMOR_SLOTS.length)];
    const pool = ROL.items.catalog({ slot, rarity }).filter((it) => {
      const idTier = Number(it.id.split('_').slice(-2)[0]);
      return idTier === tier;
    });
    if (!pool.length) {
      const fallback = ROL.items.catalog({ slot, rarity });
      return fallback.length ? fallback[Math.floor(Math.random() * fallback.length)].id : null;
    }
    return pool[Math.floor(Math.random() * pool.length)].id;
  }

  /* A codex is chosen by tier first, then by spell, so late codices are the
     ones that actually matter at that point in a chronicle. */
  function rollTome(level, source) {
    const maxTier = Math.min(5, Math.max(1, Math.ceil((level || 1) / 4)));
    const minTier = source === 'boss' ? Math.max(1, maxTier - 1) : 1;
    const pool = ROL.spells.list().filter((s) => s.tier >= minTier && s.tier <= maxTier);
    if (!pool.length) return null;
    /* Higher-tier codices are rarer within their band. */
    const weighted = [];
    pool.forEach((s) => {
      const n = Math.max(1, 6 - s.tier);
      for (let i = 0; i < n; i++) weighted.push(s);
    });
    return ROL.spells.tomeId(weighted[Math.floor(Math.random() * weighted.length)].id);
  }

  function rollAura(source, level) {
    if (!ROL.auras) return null;
    const a = source === 'boss' ? ROL.auras.pick(['epic', 'legendary', 'mythic']) : ROL.auras.pick(['rare', 'epic']);
    return a ? a.id : null;
  }

  function roll(source, opts) {
    opts = opts || {};
    const rates = RATES[source] || RATES.normal;
    const level = opts.level || 1;
    const out = [];
    if (Math.random() < rates.gear) {
      const id = rollGear(level, source);
      if (id) out.push(id);
    }
    if (Math.random() < rates.gear2) {
      const id = rollGear(level, source);
      if (id) out.push(id);
    }
    if (Math.random() < rates.tome) {
      const id = rollTome(level, source);
      if (id) out.push(id);
    }
    const matRates = MATERIAL_RATES[source] || MATERIAL_RATES.normal;
    if (Math.random() < matRates.shard) out.push('rune_shard');
    const rare = TAG_MATERIAL[opts.tag];
    if (rare && Math.random() < matRates.rare) {
      out.push(rare);
      if (source === 'boss') out.push(rare);
    }
    if (source === 'boss' && opts.first && opts.bossId && BOSS_AURA[opts.bossId]) {
      out.push(BOSS_AURA[opts.bossId]);
    } else if (Math.random() < rates.aura) {
      const id = rollAura(source, level);
      if (id) out.push(id);
    }
    return out;
  }

  ROL.loot = {
    WEIGHTS,
    RATES,
    BOSS_AURA,
    roll,
    rollRarity,
    rollGear,
    rollTome,
    rollAura,
    /* Used by the satchel's comparison view and by the shop when it needs a
       sensible price for a generated piece. */
    sourceFor(isBoss, isElite) { return isBoss ? 'boss' : isElite ? 'elite' : 'normal'; }
  };
})();
