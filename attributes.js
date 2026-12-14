/* Six core attributes, their point values and equipment contributions. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const ATTRS = [
    {
      key: 'str', name: 'Strength', short: 'STR', color: '#dfa660',
      desc: 'Physical power. Each point lends 2.4 to weapon blows.',
      icon: '<path d="M14.5 3.5L20 9l-8.5 8.5-2-2L18 7"/><path d="M9.5 15.5L4 21"/><path d="M7 13l4 4"/>'
    },
    {
      key: 'agi', name: 'Agility', short: 'AGI', color: '#8fd3ad',
      desc: 'Attack speed and evasion. Each point quickens the hand and the step.',
      icon: '<path d="M4 20C4 10.5 10.5 4 20 4"/><path d="M4 20L19 5"/><path d="M6.5 16.5l2 2M9.8 13.2l2 2M13.1 9.9l2 2"/>'
    },
    {
      key: 'int', name: 'Intelligence', short: 'INT', color: '#b995f2',
      desc: 'Magic power. Each point lends 2.4 to fire, frost, storm and arcane arts.',
      icon: '<path d="M12 2c4 5 6.5 8.2 6.5 11.5A6.5 6.5 0 015.5 14c0-2 1-3.8 3-6 0 2 1 3.2 2.2 3.4C11.2 8.8 11.4 5.5 12 2z"/><path d="M12 14c1.4 1.7 2 2.7 2 3.8a2 2 0 11-4 0c0-1.1.6-2.1 2-3.8z"/>'
    },
    {
      key: 'per', name: 'Precision', short: 'PER', color: '#8fc2ec',
      desc: 'A keen eye. Each point lends critical chance and armour penetration.',
      icon: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'
    },
    {
      key: 'vit', name: 'Endurance', short: 'END', color: '#e09a8b',
      desc: 'A body that endures. Each point lends 16 health and 1.2 defence.',
      icon: '<path d="M12 2l8 3v6c0 5-3.4 9.2-8 11-4.6-1.8-8-6-8-11V5z"/><path d="M12 7v7M9 10h6"/>'
    },
    {
      key: 'spi', name: 'Spirit', short: 'SPI', color: '#9fdcc4',
      desc: 'The well within. Each point restores health and mana more quickly.',
      icon: '<path d="M12 21s-7-4.6-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.4-7 10-7 10z"/><path d="M12 9v6M9 12h6"/>'
    }
  ];

  const BY_KEY = {};
  ATTRS.forEach((a) => { BY_KEY[a.key] = a; });

  const POINT = {
    str: { physical: 2.4 },
    agi: { attackSpeed: 0.0125, dodge: 0.004 },
    int: { magic: 2.4 },
    per: { crit: 0.004, armorPen: 0.35 },
    vit: { health: 16, defence: 1.2 },
    spi: { healthRegen: 0.06, manaRegen: 0.12 }
  };

  function blank() {
    const out = {};
    ATTRS.forEach((a) => { out[a.key] = 0; });
    return out;
  }

  function normalize(state) {
    const p = state && state.player;
    if (!p) return blank();
    if (!p.attr || typeof p.attr !== 'object') p.attr = blank();
    ATTRS.forEach((a) => {
      const v = Math.max(0, Math.floor(Number(p.attr[a.key]) || 0));
      p.attr[a.key] = v;
    });
    if (!Number.isFinite(p.attrResets)) p.attrResets = 0;
    return p.attr;
  }

  function spent(state) {
    const a = normalize(state);
    return ATTRS.reduce((sum, attr) => sum + (a[attr.key] || 0), 0);
  }

  function points(state) {
    if (!state || !state.player) return 0;
    const level = Math.max(1, state.player.level || 1);
    return Math.max(0, level * 3 - spent(state));
  }

  function gear(state) {
    const out = blank();
    const eq = state && state.player ? state.player.equip || {} : {};
    ['weapon', 'helmet', 'chest', 'gloves', 'boots', 'ring', 'amulet', 'aura'].forEach((slot) => {
      const item = ROL.items && ROL.items.get ? ROL.items.get(eq[slot]) : null;
      if (!item || !item.attrs) return;
      ATTRS.forEach((a) => {
        out[a.key] += Number(item.attrs[a.key]) || 0;
      });
    });
    return out;
  }

  function totals(state, includeGear) {
    const a = normalize(state);
    const g = includeGear === false ? blank() : gear(state);
    const out = {};
    ATTRS.forEach((attr) => { out[attr.key] = (a[attr.key] || 0) + (g[attr.key] || 0); });
    return out;
  }

  function resetCost(state) {
    const resets = state && state.player ? Number(state.player.attrResets) || 0 : 0;
    return resets > 0 ? 100 : 0;
  }

  ROL.attributes = {
    list() { return ATTRS.slice(); },
    get(key) { return BY_KEY[key] || null; },
    blank,
    normalize,
    spent,
    points,
    gear,
    totals,
    resetCost,
    POINT
  };
})();
