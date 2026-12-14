/* Auras — a separate equipment slot that is the only key to an ultimate.
   Each aura carries one signature ability with its own bespoke effect. With
   no aura worn there is no ultimate at all, which makes the slot a real
   choice rather than a stat stick. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const AURAS = {
    aura_nature: {
      id: 'aura_nature', name: 'Aura of the Wild', element: 'poison', rarity: 'rare',
      color: '#a8d86a', icon: '<path d="M12 21c0-6 2-10 8-13-1 7-4 11-8 13z"/><path d="M12 21C8 18 5 14 4 7c6 2 8 6 8 14z"/><path d="M12 21v-8"/>',
      desc: 'Green life curls around your shoulders. The wild answers when you call.',
      ult: {
        name: 'Verdant Wrath', desc: 'The forest erupts around you, healing you as it tears at everything else.',
        dmgType: 'poison', mana: 42, cd: 55, dmg: 2.6, radius: 235, shape: 'nova',
        sprite: 'leaf', color: '#9ee05e', heal: 0.22, slow: 0.35, slowMs: 2200, scale: 'magic'
      }
    },
    aura_flame: {
      id: 'aura_flame', name: 'Aura of Flame', element: 'fire', rarity: 'epic',
      color: '#ff8a3c', icon: '<path d="M12 2c2 4 6 6 6 11a6 6 0 01-12 0c0-3 2-5 3-7 1 2 2 3 3 4 1-3 0-5 0-8z"/><path d="M12 14a2 2 0 104 0"/>',
      desc: 'Heat bends the air a step behind you. Fire remembers who fed it.',
      ult: {
        name: 'Inferno Crown', desc: 'A crown of fire detonates outward, burning everything in a wide ring.',
        dmgType: 'fire', mana: 52, cd: 65, dmg: 4.2, radius: 265, shape: 'nova',
        sprite: 'flame', color: '#ff6a2a', burn: true, scale: 'magic'
      }
    },
    aura_frost: {
      id: 'aura_frost', name: 'Aura of Frost', element: 'frost', rarity: 'epic',
      color: '#9fe3ff', icon: '<path d="M12 2v20M3 7l18 10M21 7L3 17"/><path d="M9 4l3 2 3-2M9 20l3-2 3 2"/>',
      desc: 'Your breath comes out white. The cold keeps its promises.',
      ult: {
        name: "Winter's Grip", desc: 'A killing blizzard falls across the field, freezing everything it touches.',
        dmgType: 'frost', mana: 50, cd: 62, dmg: 0.4, radius: 260, shape: 'rain',
        sprite: 'shard', color: '#c8f2ff', count: 12, delay: 900, slow: 0.65, slowMs: 3000,
        duration: 3.2, scale: 'magic'
      }
    },
    aura_storm: {
      id: 'aura_storm', name: 'Aura of Storms', element: 'storm', rarity: 'epic',
      color: '#ffe066', icon: '<path d="M13 2L5 13h6l-1 9 9-12h-6z"/><path d="M4 20h6M14 20h6"/>',
      desc: 'Your hair stands on end a moment before the sky splits.',
      ult: {
        name: 'Thunder Judgment', desc: 'A series of thunderbolts hammers your enemies one after another.',
        dmgType: 'arcane', mana: 48, cd: 60, dmg: 0.42, radius: 250, shape: 'rain',
        sprite: 'bolt', color: '#fff0a8', count: 11, delay: 820, scale: 'magic'
      }
    },
    aura_shadow: {
      id: 'aura_shadow', name: 'Aura of Shadow', element: 'shadow', rarity: 'legendary',
      color: '#a98bff', icon: '<path d="M19 15A8 8 0 019 5a8 8 0 1010 10z"/><path d="M17 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>',
      desc: 'Your shadow moves a half-step late. It has opinions now.',
      ult: {
        name: 'Devouring Dark', desc: 'A rift of absolute night drags enemies in and unmakes them.',
        dmgType: 'shadow', mana: 54, cd: 68, dmg: 1.05, radius: 245, shape: 'vortex',
        sprite: 'void', color: '#8f6cff', duration: 3.2, interval: 0.32, pull: 150, scale: 'magic'
      }
    },
    aura_light: {
      id: 'aura_light', name: 'Aura of Light', element: 'light', rarity: 'legendary',
      color: '#ffe6a0', icon: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
      desc: 'A quiet halo that makes the dark keep its distance.',
      ult: {
        name: 'Dawnbreak', desc: 'Light bursts outward and pours back into your wounds.',
        dmgType: 'light', mana: 46, cd: 58, dmg: 3.2, radius: 250, shape: 'nova',
        sprite: 'sun', color: '#fff1b8', heal: 0.35, scale: 'magic'
      }
    },
    aura_arcane: {
      id: 'aura_arcane', name: 'Aura of Order', element: 'arcane', rarity: 'legendary',
      color: '#c9a6ff', icon: '<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 7l5 3v5l-5 3-5-3v-5z"/><circle cx="12" cy="12" r="1.6"/>',
      desc: 'Geometry hangs in the air around you, patiently proving itself.',
      ult: {
        name: 'Absolute Geometry', desc: 'A lattice of force folds the battlefield into a single burning line.',
        dmgType: 'arcane', mana: 56, cd: 70, dmg: 4.6, radius: 200, shape: 'beam',
        sprite: 'rune', color: '#d3b3ff', range: 700, width: 90, scale: 'magic'
      }
    },
    aura_void: {
      id: 'aura_void', name: 'Aura of the Void', element: 'shadow', rarity: 'mythic',
      color: '#ff8a5c', icon: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 000 16 5 5 0 010-16z"/><circle cx="12" cy="12" r="2"/>',
      desc: 'Something on the other side of the world is looking back through you.',
      ult: {
        name: 'Unmaking', desc: 'The space around you forgets how to exist. Almost nothing survives it.',
        dmgType: 'shadow', mana: 65, cd: 80, dmg: 5.0, radius: 300, shape: 'nova',
        sprite: 'void', color: '#ff7a5c', slow: 0.5, slowMs: 3000, scale: 'magic'
      }
    }
  };

  const byId = {};
  Object.keys(AURAS).forEach((key) => {
    const a = AURAS[key];
    a.id = key;
    a.ult.id = 'ult_' + key;
    a.ult.auraId = key;
    a.ult.colorHex = a.ult.color;
    a.ult.icon = a.icon;
    byId[key] = a;
    if (ROL.items && ROL.items.register) {
      ROL.items.register({
        id: key, name: a.name, kind: 'aura', slot: 'aura', rarity: a.rarity,
        price: 0, aura: key, tint: a.color, desc: a.desc + ' Ultimate: ' + a.ult.name + ' — ' + a.ult.desc
      });
    }
  });

  function equipped(state) {
    const eq = state && state.player && state.player.equip;
    const id = eq && eq.aura;
    return id ? byId[id] || null : null;
  }

  const auras = {
    DB: AURAS,
    list() { return Object.keys(byId).map((k) => byId[k]); },
    get(id) { return byId[id] || null; },
    equipped,
    ultimateFor(state) {
      const a = equipped(state);
      return a ? a.ult : null;
    },
    isEquipped(state, id) {
      return !!(state && state.player && state.player.equip && state.player.equip.aura === id);
    },
    equip(state, id) {
      const p = state && state.player;
      if (!p) return false;
      if (!id) { p.equip.aura = null; return true; }
      if (!byId[id]) return false;
      if (!ROL.items.has(p.inv, id)) return false;
      p.equip.aura = id;
      return true;
    },
    rollBoss() { return this.pick(['epic', 'legendary', 'mythic']); },
    rollElite() { return this.pick(['rare', 'epic']); },
    pick(rarities) {
      const pool = this.list().filter((a) => rarities.includes(a.rarity));
      if (!pool.length) return null;
      return pool[Math.floor(Math.random() * pool.length)];
    }
  };

  ROL.auras = auras;
})();
