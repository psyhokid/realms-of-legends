/* Dungeon definitions — six self-contained arenas with waves, a boss and difficulty. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const DUNGEONS = {
    hollow_barrow: {
      id: 'hollow_barrow', name: 'The Forgotten Forest', region: 'Whisperwood',
      tagline: 'An old wood where the trees remember every trespass.',
      description: 'Moss has swallowed the pilgrim road and the barrow beneath the roots has opened again. Something in rusted plate walks its halls, and the forest grows quieter wherever it passes. Find the old sigil and end the watch.',
      level: 3, boss: 'hollow_warden', bossLevel: 4,
      portal: { x: 1490, y: 470 }, theme: 'forest',
      color: '#8fce9a',
      material: 'forest_amber', elite: 'thornback',
      treasure: ['potion_hp', 'potion_mp', 'traveler_coat', 'wolf_fang'],
      requirement: null,
      waves: [
        [{ type: 'gloom_wolf', count: 3, level: 3 }],
        [{ type: 'barrow_wisp', count: 2, level: 3 }, { type: 'gloom_wolf', count: 3, level: 3 }],
        [{ type: 'thornback', count: 2, level: 3 }, { type: 'barrow_wisp', count: 2, level: 3 }]
      ],
      reward: { gold: 120, xp: 160 }
    },
    drowned_abbey: {
      id: 'drowned_abbey', name: 'The Drowned Abbey', region: 'Whisperwood Marsh',
      tagline: 'The bells still ring beneath the black water.',
      description: 'An abbey sank into the marsh with its congregation still inside. Cold water fills every nave, and a pale figure walks the flooded choir stalls ringing a bell that no living hand touches. The sisters below have kept their vigil far too long.',
      level: 5, boss: 'tidebound_abbess', bossLevel: 6,
      portal: { x: 800, y: 310 }, theme: 'ice',
      color: '#8fd8ff',
      material: 'frost_crystal', elite: 'thornback',
      treasure: ['potion_hp', 'potion_mp', 'rune_shard', 'leather_vest'],
      requirement: { boss: 'hollow_warden', text: 'Defeat the Ancient Warden first' },
      waves: [
        [{ type: 'barrow_wisp', count: 3, level: 5 }],
        [{ type: 'thornback', count: 2, level: 5 }, { type: 'barrow_wisp', count: 2, level: 5 }],
        [{ type: 'crypt_horror', count: 3, level: 5 }]
      ],
      reward: { gold: 190, xp: 340 }
    },
    cinder_crypt: {
      id: 'cinder_crypt', name: 'The Cursed Catacombs', region: 'The Ashen Reach',
      tagline: 'A dead court keeps its candles burning underground.',
      description: 'The catacombs were sealed with iron and prayer, and both have failed. A king who refused the grave holds court among the bones, and his subjects still answer the bell. Take his crown and the crypt will finally go quiet.',
      level: 6, boss: 'emberlord', bossLevel: 7,
      portal: { x: 1960, y: 1330 }, theme: 'crypt',
      color: '#ff8a4c',
      material: 'grave_iron', elite: 'stone_sentinel',
      treasure: ['potion_hp', 'elixir', 'leather_vest', 'rune_shard'],
      requirement: { boss: 'hollow_warden', text: 'Defeat the Ancient Warden first' },
      waves: [
        [{ type: 'barrow_wisp', count: 3, level: 6 }],
        [{ type: 'stone_sentinel', count: 2, level: 6 }, { type: 'ash_imp', count: 2, level: 6 }],
        [{ type: 'crypt_horror', count: 5, level: 6 }]
      ],
      reward: { gold: 260, xp: 460 }
    },
    ice_fortress: {
      id: 'ice_fortress', name: 'The Ice Fortress', region: 'Frostvein Peaks',
      tagline: 'A citadel grown from a single frozen heartbeat.',
      description: 'Beyond the pass, a fortress of blue ice rises where no stone was ever quarried. Its lord wears winter like a crown, and the halls are kept at a temperature that kills the living slowly. Bring fire in your blood and a blade that does not shatter.',
      level: 9, boss: 'frost_lord', bossLevel: 10,
      portal: { x: 1720, y: 1450 }, theme: 'ice',
      color: '#8fd8ff',
      material: 'frost_crystal', elite: 'stone_sentinel',
      treasure: ['potion_mp', 'elixir', 'leather_vest', 'wardens_edge'],
      requirement: { boss: 'emberlord', text: 'Defeat the Dead King first' },
      waves: [
        [{ type: 'stone_sentinel', count: 3, level: 9 }],
        [{ type: 'barrow_wisp', count: 3, level: 9 }, { type: 'crypt_horror', count: 2, level: 9 }],
        [{ type: 'stone_sentinel', count: 2, level: 10 }, { type: 'crypt_horror', count: 3, level: 10 }]
      ],
      reward: { gold: 420, xp: 900 }
    },
    obsidian_pit: {
      id: 'obsidian_pit', name: 'The Obsidian Pit', region: 'Cinder Wastes',
      tagline: 'A wound in the waste that breathes hot glass.',
      description: 'The pit was dug by no mortal hand. Black glass lines its walls in sheets, and something made of the same stone moves at the bottom with the patience of a landslide. Every step down is a step into a furnace that has been waiting to close.',
      level: 12, boss: 'obsidian_colossus', bossLevel: 13,
      portal: { x: 800, y: 310 }, theme: 'fire',
      color: '#ff9a52',
      material: 'ember_core', elite: 'stone_sentinel',
      treasure: ['elixir', 'emberfang', 'rune_shard', 'ember_mail'],
      requirement: { boss: 'frost_lord', text: 'Defeat the Frost Lord first' },
      waves: [
        [{ type: 'ash_imp', count: 4, level: 12 }],
        [{ type: 'stone_sentinel', count: 2, level: 12 }, { type: 'ash_imp', count: 3, level: 12 }],
        [{ type: 'crypt_horror', count: 4, level: 13 }, { type: 'stone_sentinel', count: 2, level: 13 }]
      ],
      reward: { gold: 700, xp: 1700 }
    },
    fire_ruins: {
      id: 'fire_ruins', name: 'The Fire Ruins', region: 'Cinder Wastes',
      tagline: 'A city that burned for a hundred years and never went out.',
      description: 'The ruins still glow from within. Ash falls like snow and the stones are warm to the touch, because something vast sleeps beneath them and breathes. Wake it carefully, or it will wake the whole waste with it.',
      level: 12, boss: 'ashen_dragon', bossLevel: 13,
      portal: { x: 2160, y: 1180 }, theme: 'fire',
      color: '#ff9a52',
      material: 'ember_core', elite: 'ash_imp',
      treasure: ['elixir', 'emberfang', 'ember_mail'],
      requirement: { boss: 'frost_lord', text: 'Defeat the Frost Lord first' },
      waves: [
        [{ type: 'ash_imp', count: 4, level: 12 }],
        [{ type: 'stone_sentinel', count: 3, level: 12 }, { type: 'ash_imp', count: 2, level: 12 }],
        [{ type: 'crypt_horror', count: 4, level: 13 }, { type: 'ash_imp', count: 3, level: 13 }]
      ],
      reward: { gold: 620, xp: 1500 }
    },
    void_sanctum: {
      id: 'void_sanctum', name: 'The Lost Dimension', region: 'The Void Gate',
      tagline: 'A place that was never meant to have a door.',
      description: 'The gate opens on nothing at all, and the nothing is looking back. Islands of broken world drift in a violet dark, and the keeper of the abyss counts every step you take. Whatever it offers you, do not accept.',
      level: 15, boss: 'void_sovereign', bossLevel: 16,
      portal: { x: 2160, y: 330 }, theme: 'void',
      color: '#b28cf5',
      material: 'void_dust', elite: 'crypt_horror',
      treasure: ['elixir', 'voidreaver', 'void_aegis'],
      requirement: { boss: 'ashen_dragon', text: 'Defeat the Ashen Dragon first' },
      waves: [
        [{ type: 'barrow_wisp', count: 3, level: 15 }, { type: 'ash_imp', count: 3, level: 15 }],
        [{ type: 'crypt_horror', count: 4, level: 15 }, { type: 'stone_sentinel', count: 2, level: 15 }],
        [{ type: 'crypt_horror', count: 3, level: 16 }, { type: 'barrow_wisp', count: 4, level: 16 }]
      ],
      reward: { gold: 900, xp: 2400 }
    },
    mirror_sanctum: {
      id: 'mirror_sanctum', name: 'The Mirror Sanctum', region: 'The Void Gate',
      tagline: 'Every reflection here has its own intentions.',
      description: 'A sanctum of black mirrors hangs at the edge of the void, and none of the reflections agree on who is standing before them. Their queen wears a hundred faces and offers each visitor the one they most want to see. Break the glass before it learns your name.',
      level: 16, boss: 'mirror_queen', bossLevel: 17,
      portal: { x: 800, y: 310 }, theme: 'void',
      color: '#d8c6ff',
      material: 'void_dust', elite: 'crypt_horror',
      treasure: ['elixir', 'voidreaver', 'void_aegis', 'rune_shard'],
      requirement: { boss: 'void_sovereign', text: 'Defeat the Abyss Keeper first' },
      waves: [
        [{ type: 'crypt_horror', count: 4, level: 16 }, { type: 'barrow_wisp', count: 2, level: 16 }],
        [{ type: 'stone_sentinel', count: 3, level: 16 }, { type: 'crypt_horror', count: 2, level: 16 }],
        [{ type: 'crypt_horror', count: 4, level: 17 }, { type: 'barrow_wisp', count: 3, level: 17 }]
      ],
      reward: { gold: 1050, xp: 3000 }
    },
    sky_citadel: {
      id: 'sky_citadel', name: 'The Sky Citadel', region: 'The Sundered Sky',
      tagline: 'The last throne, hanging above a broken heaven.',
      description: 'The citadel drifted free of the earth when its god fell, and it has been falling upward ever since. Broken bells ring without wind, and a winged shape sits the throne with a halo it no longer deserves. End the oldest story in the realms.',
      level: 18, boss: 'fallen_god', bossLevel: 19,
      portal: { x: 900, y: 120 }, theme: 'sky',
      color: '#ffe3a0',
      material: 'sky_marble', elite: 'stone_sentinel',
      treasure: ['elixir', 'void_aegis', 'voidreaver'],
      requirement: { boss: 'void_sovereign', text: 'Defeat the Abyss Keeper first' },
      waves: [
        [{ type: 'crypt_horror', count: 4, level: 18 }],
        [{ type: 'stone_sentinel', count: 3, level: 18 }, { type: 'barrow_wisp', count: 3, level: 18 }],
        [{ type: 'crypt_horror', count: 3, level: 19 }, { type: 'stone_sentinel', count: 3, level: 19 }]
      ],
      reward: { gold: 1400, xp: 4000 }
    }
  };

  const DIFFICULTY = {
    wanderer: {
      id: 'wanderer', name: 'Wanderer', tagline: 'The realm as it was written.',
      detail: 'Foes at their written level · tribute ×1',
      levelBonus: 0, hp: 1, atk: 1, reward: 1
    },
    veteran: {
      id: 'veteran', name: 'Veteran', tagline: 'Stronger foes, richer tribute.',
      detail: 'Foes 2 levels higher · tribute ×1.5',
      levelBonus: 2, hp: 1.35, atk: 1.2, reward: 1.5
    },
    legend: {
      id: 'legend', name: 'Legend', tagline: 'For those who do not fear the dark.',
      detail: 'Foes 4 levels higher · tribute ×2.2',
      levelBonus: 4, hp: 1.75, atk: 1.45, reward: 2.2
    }
  };

  const ORDER = ['hollow_barrow', 'drowned_abbey', 'cinder_crypt', 'ice_fortress', 'obsidian_pit', 'fire_ruins', 'void_sanctum', 'mirror_sanctum', 'sky_citadel'];

  const dungeons = {
    DB: DUNGEONS,
    DIFFICULTY,
    get(id) { return DUNGEONS[id] || null; },
    list() { return ORDER.map((id) => DUNGEONS[id]); },
    difficulty(id) { return DIFFICULTY[id] || DIFFICULTY.wanderer; },
    difficulties() { return [DIFFICULTY.wanderer, DIFFICULTY.veteran, DIFFICULTY.legend]; },

    isUnlocked(state, id) {
      const d = DUNGEONS[id];
      if (!d || !d.requirement) return true;
      const bosses = state.flags.bosses || {};
      if (d.requirement.boss) return !!bosses[d.requirement.boss];
      if (d.requirement.bosses) return d.requirement.bosses.every((b) => !!bosses[b]);
      return true;
    },

    lockReason(state, id) {
      const d = DUNGEONS[id];
      if (!d || this.isUnlocked(state, id)) return '';
      return d.requirement ? d.requirement.text : 'Sealed';
    },

    cleared(state, id) {
      return !!(state.flags.dungeons && state.flags.dungeons[id]);
    },

    foes(d) {
      const seen = {};
      const out = [];
      (d.waves || []).forEach((wave) => wave.forEach((g) => {
        const def = ROL.enemyDefs && ROL.enemyDefs[g.type];
        const name = def ? def.name : g.type;
        if (!seen[name]) { seen[name] = true; out.push(name); }
      }));
      return out;
    },

    loot(d) {
      const boss = ROL.enemyDefs && ROL.enemyDefs[d.boss];
      if (!boss || !boss.loot) return [];
      const out = [];
      boss.loot.forEach((l) => {
        const item = ROL.items && ROL.items.get(l.id);
        if (item && out.indexOf(item.name) < 0) out.push(item.name);
      });
      return out;
    }
  };

  ROL.dungeons = dungeons;
})();
