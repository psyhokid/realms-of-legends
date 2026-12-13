/* Items, equipment and inventory helpers. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const ICONS = {
    sword: '<path d="M14.5 3.5L20 9l-8.5 8.5-2-2L18 7"/><path d="M9.5 15.5L4 21"/><path d="M7 13l4 4"/><path d="M4.5 16.5l3 3"/>',
    greatsword: '<path d="M12 2l2.4 11.2L12 20l-2.4-6.8L12 2z"/><path d="M7 17h10"/><path d="M12 17v4"/>',
    axe: '<path d="M6 21L16 5"/><path d="M13 4c3 0 6 1.5 7 4-2.5 1-5 .8-7-.6"/><path d="M14 6.5c-1.6 2-2.4 4-2.4 6.4"/>',
    armor: '<path d="M8 3l4 2 4-2 3 3-2 3v12H7V9L5 6z"/><path d="M10 8h4M10 12h4"/>',
    robe: '<path d="M9 3l3 2 3-2 3 4-2 3 2 10H6L8 10 6 7z"/><path d="M12 6v13"/>',
    amulet: '<path d="M8 3c0 4 8 4 8 0"/><circle cx="12" cy="14" r="5"/><path d="M12 11l1.4 2.8L16 15l-2.2 2 .5 3-2.3-1.7L9.7 20l.5-3L8 15l2.6-1.2z"/>',
    ring: '<circle cx="12" cy="14" r="6"/><path d="M9 6l3-3 3 3-3 3z"/>',
    flask: '<path d="M10 3h4M11 3v5L6 18a3 3 0 002.6 4h6.8A3 3 0 0018 18L13 8V3"/><path d="M8 15h8"/>',
    elixir: '<path d="M9 2h6v4l2 3v10a3 3 0 01-3 3h-4a3 3 0 01-3-3V9l2-3z"/><path d="M8 14c2 1 6 1 8 0"/><path d="M11 2h2"/>',
    gem: '<path d="M7 3h10l4 6-9 12L3 9z"/><path d="M3 9h18M7 3l5 18 5-18"/>',
    fang: '<path d="M6 3c3 5 4 11 3 18 5-4 8-10 8-16-3 1-6 0-8-2z"/><path d="M9 8c1 3 1 6 0 9"/>',
    skull: '<path d="M5 11a7 7 0 1114 0v4l-2 1v3h-3v2h-4v-2H7v-3l-2-1z"/><circle cx="9" cy="11" r="1.4"/><circle cx="15" cy="11" r="1.4"/>',
    shield: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M12 8v6"/>',
    helm: '<path d="M5 12a7 7 0 0114 0v6l-3-1v3h-8v-3l-3 1z"/><path d="M9 12h6"/>',
    boot: '<path d="M7 3v10l-3 4v3h13v-3c0-2-1-3-3-4l-2-1V3z"/><path d="M7 12h3"/>',
    book: '<path d="M4 4h7a3 3 0 013 3v14a3 3 0 00-3-3H4z"/><path d="M20 4h-3a3 3 0 00-3 3v14a3 3 0 013-3h3z"/>',
    scroll: '<path d="M6 4h11a2 2 0 010 4H8"/><path d="M6 4a2 2 0 000 4h2v12h10a2 2 0 000-4H8V4"/><path d="M10 11h6M10 14h4"/>',
    coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10h5M9.5 14h5"/>',
    crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/><path d="M5 19h14"/>',
    key: '<circle cx="8" cy="8" r="4"/><path d="M11 11l9 9M17 17l2-2M14 14l2-2"/>',
    cloak: '<path d="M12 3c4 2 7 5 7 10v7H5v-7c0-5 3-8 7-10z"/><path d="M9 4l3 6 3-6"/><path d="M12 10v10"/>',
    bow: '<path d="M5 3c8 3 8 15 0 18"/><path d="M5 3l14 9-14 9"/><path d="M5 12h15"/><path d="M17 9l3 3-3 3"/>',
    staff: '<path d="M7 21L16 5"/><circle cx="17.5" cy="3.5" r="2.5"/><path d="M9 17l3 2M11 13l3 2"/>',
    daggers: '<path d="M6 18L16 4l2 2L8 20z"/><path d="M6 4l10 14-2 2L4 6z"/><path d="M10 18l-2 2M14 6l2-2"/>'
  };

  const ICON_MAP = {
    rusty_blade: 'sword', iron_longsword: 'sword', wardens_edge: 'greatsword', emberfang: 'axe', voidreaver: 'greatsword',
    hunting_bow: 'bow', ash_staff: 'staff', twin_daggers: 'daggers',
    traveler_coat: 'robe', leather_vest: 'armor', warden_plate: 'armor', ember_mail: 'armor', void_aegis: 'shield',
    wolf_fang: 'fang', sigil_embers: 'amulet', heart_void: 'skull',
    potion_hp: 'flask', potion_mp: 'flask', elixir: 'elixir', rune_shard: 'gem', ash_relic: 'gem',
    leather_cap: 'helm', iron_helm: 'helm', ember_helm: 'helm', void_crown: 'crown',
    worn_cloak: 'cloak', forest_cloak: 'cloak', ember_cloak: 'cloak', void_mantle: 'cloak',
    forest_amber: 'gem', grave_iron: 'gem', frost_crystal: 'gem', ember_core: 'gem', void_dust: 'gem', sky_marble: 'gem'
  };

  const ITEMS = {
    rusty_blade: {
      id: 'rusty_blade', name: 'Rusted Shortsword', kind: 'weapon', slot: 'weapon', rarity: 'common', price: 30,
      desc: 'Pitted, notched, and older than the village well. It has kept a dozen watchmen alive.',
      wclass: 'sword',
      stats: { atk: 3 },
      attrs: { str: 1 }
    },
    iron_longsword: {
      id: 'iron_longsword', name: 'Iron Longsword', kind: 'weapon', slot: 'weapon', rarity: 'fine', price: 130,
      desc: 'Brann’s best work in years. Balanced, honest steel for an honest blade.',
      wclass: 'sword',
      stats: { atk: 8 },
      attrs: { str: 2, per: 1 }
    },
    wardens_edge: {
      id: 'wardens_edge', name: "Warden's Edge", kind: 'weapon', slot: 'weapon', rarity: 'rare', price: 340,
      desc: 'Taken from the Hollow Warden. The runes along the fuller still remember the light.',
      wclass: 'greatsword',
      stats: { atk: 15, crit: 0.04 },
      attrs: { str: 3, vit: 2, per: 1 }
    },
    emberfang: {
      id: 'emberfang', name: 'Emberfang', kind: 'weapon', slot: 'weapon', rarity: 'epic', price: 720,
      desc: 'Forged in the Cinder Crypt. The blade runs warm even in deep winter.',
      wclass: 'axe',
      stats: { atk: 22, crit: 0.06 },
      attrs: { str: 4, agi: 2, int: 2 }
    },
    voidreaver: {
      id: 'voidreaver', name: 'Voidreaver', kind: 'weapon', slot: 'weapon', rarity: 'legend', price: 1400,
      desc: 'A sword made from the silence between stars. It cuts what should not be cuttable.',
      wclass: 'greatsword',
      stats: { atk: 32, crit: 0.1 },
      attrs: { str: 5, agi: 4, per: 4 }
    },
    hunting_bow: {
      id: 'hunting_bow', name: 'Hunting Bow', kind: 'weapon', slot: 'weapon', rarity: 'fine', price: 125,
      desc: 'Ash and sinew, drawn a thousand times in the Whisperwood. It asks for patience, not strength.',
      wclass: 'bow',
      stats: { atk: 7, crit: 0.02 },
      attrs: { agi: 2, per: 1 }
    },
    ash_staff: {
      id: 'ash_staff', name: 'Ashwood Staff', kind: 'weapon', slot: 'weapon', rarity: 'fine', price: 130,
      desc: 'A staff of grey ash with a rune burnt into the crown. The rune is still warm.',
      wclass: 'staff',
      stats: { atk: 6, mp: 14 },
      attrs: { int: 3, spi: 1 }
    },
    twin_daggers: {
      id: 'twin_daggers', name: 'Twin Daggers', kind: 'weapon', slot: 'weapon', rarity: 'fine', price: 120,
      desc: 'A matched pair, short and wicked. Made for the space between two heartbeats.',
      wclass: 'daggers',
      stats: { atk: 6, crit: 0.05 },
      attrs: { agi: 2, per: 1 }
    },
    traveler_coat: {
      id: 'traveler_coat', name: "Traveler's Coat", kind: 'armor', slot: 'armor', rarity: 'common', price: 25,
      desc: 'Waxed canvas and a warm hood. It smells faintly of woodsmoke and rain.',
      stats: { def: 2, hp: 12 },
      attrs: { vit: 1 }
    },
    leather_vest: {
      id: 'leather_vest', name: 'Studded Leather Vest', kind: 'armor', slot: 'armor', rarity: 'fine', price: 120,
      desc: 'Boiled leather with iron studs. Lighter than plate, and far more forgiving.',
      stats: { def: 5, hp: 30 },
      attrs: { vit: 2, agi: 1 }
    },
    warden_plate: {
      id: 'warden_plate', name: "Warden's Plate", kind: 'armor', slot: 'armor', rarity: 'rare', price: 360,
      desc: 'Barrow-iron, cold to the touch. The dead warden wore it for three hundred years.',
      stats: { def: 10, hp: 70 },
      attrs: { vit: 4, spi: 2 }
    },
    ember_mail: {
      id: 'ember_mail', name: 'Ember Mail', kind: 'armor', slot: 'armor', rarity: 'epic', price: 780,
      desc: 'Links of blackened steel that glow like coals when struck. It does not rust.',
      stats: { def: 16, hp: 120 },
      attrs: { vit: 5, int: 2, spi: 2 }
    },
    void_aegis: {
      id: 'void_aegis', name: 'Aegis of the Void', kind: 'armor', slot: 'armor', rarity: 'legend', price: 1500,
      desc: 'A mantle of night sky. Arrows seem to forget it is there.',
      stats: { def: 24, hp: 190 },
      attrs: { vit: 7, agi: 2, spi: 3 }
    },
    leather_cap: {
      id: 'leather_cap', name: 'Leather Cap', kind: 'helmet', slot: 'helmet', rarity: 'common', price: 40,
      desc: 'Boiled leather over a wooden frame. It will not stop a maul, but it stops the rain.',
      stats: { def: 1, hp: 8 },
      attrs: { vit: 1 }
    },
    iron_helm: {
      id: 'iron_helm', name: 'Iron Helm', kind: 'helmet', slot: 'helmet', rarity: 'fine', price: 150,
      desc: 'A plain soldier’s helm. Dented twice, and both times the head beneath it was grateful.',
      stats: { def: 3, hp: 16 },
      attrs: { vit: 1, str: 1 }
    },
    ember_helm: {
      id: 'ember_helm', name: 'Emberforged Helm', kind: 'helmet', slot: 'helmet', rarity: 'rare', price: 380,
      desc: 'Forged with a horn of the Cinder Crypt’s beasts. The metal still remembers the heat.',
      stats: { def: 5, hp: 26 },
      attrs: { vit: 2, str: 1 }
    },
    void_crown: {
      id: 'void_crown', name: 'Crown of the Silent Void', kind: 'helmet', slot: 'helmet', rarity: 'legend', price: 0,
      desc: 'A circlet of night that never touches the brow. Thoughts arrive quieter beneath it.',
      stats: { def: 7, hp: 34, crit: 0.03 },
      attrs: { int: 3, spi: 2 }
    },
    worn_cloak: {
      id: 'worn_cloak', name: 'Worn Cloak', kind: 'cloak', slot: 'cloak', rarity: 'common', price: 35,
      desc: 'Heavy wool, patched at the hem. It keeps the wind off, and that is enough.',
      stats: { def: 1, mp: 4 },
      attrs: { vit: 1 }
    },
    forest_cloak: {
      id: 'forest_cloak', name: 'Whisperwood Cloak', kind: 'cloak', slot: 'cloak', rarity: 'fine', price: 140,
      desc: 'Woven from moss-dyed wool. Hunters swear the trees lean in to listen when it is worn.',
      stats: { def: 2, hp: 12 },
      attrs: { agi: 1, per: 1 }
    },
    ember_cloak: {
      id: 'ember_cloak', name: 'Cinder Cloak', kind: 'cloak', slot: 'cloak', rarity: 'rare', price: 360,
      desc: 'Charred at the edges, warm to the touch. Ash never quite settles on it.',
      stats: { def: 4, hp: 22, mp: 8 },
      attrs: { vit: 2, int: 1 }
    },
    void_mantle: {
      id: 'void_mantle', name: 'Mantle of the Void', kind: 'cloak', slot: 'cloak', rarity: 'legend', price: 0,
      desc: 'It casts no shadow of its own. The fabric drinks the light and gives back a colder one.',
      stats: { def: 6, hp: 28, mp: 16 },
      attrs: { spi: 2, int: 2 }
    },
    wolf_fang: {
      id: 'wolf_fang', name: 'Wolf-Fang Charm', kind: 'trinket', slot: 'trinket', rarity: 'fine', price: 95,
      desc: 'A gloom-wolf fang on a leather cord. The forest respects it, grudgingly.',
      stats: { atk: 4, crit: 0.02 },
      attrs: { agi: 1, per: 2 }
    },
    sigil_embers: {
      id: 'sigil_embers', name: 'Sigil of Embers', kind: 'trinket', slot: 'trinket', rarity: 'rare', price: 0,
      desc: 'The Emberlord’s heart, cooled into a sigil. It answers to no one now.',
      stats: { atk: 7, mp: 25, crit: 0.03 },
      attrs: { int: 2, per: 1, spi: 1 }
    },
    heart_void: {
      id: 'heart_void', name: 'Heart of the Void', kind: 'trinket', slot: 'trinket', rarity: 'legend', price: 0,
      desc: 'A single point of absolute dark. Looking at it too long makes your ears ring.',
      stats: { atk: 12, hp: 80, crit: 0.05 },
      attrs: { str: 2, int: 3, spi: 2 }
    },
    potion_hp: {
      id: 'potion_hp', name: 'Crimson Draught', kind: 'consumable', rarity: 'common', price: 25, stack: true,
      desc: 'Bitter herbs and honey. Restores 40% of your health.', use: { hp: 0.4 }
    },
    potion_mp: {
      id: 'potion_mp', name: 'Azure Phial', kind: 'consumable', rarity: 'common', price: 20, stack: true,
      desc: 'Cold as river water. Restores 50% of your mana.', use: { mp: 0.5 }
    },
    elixir: {
      id: 'elixir', name: 'Elixir of Dawn', kind: 'consumable', rarity: 'rare', price: 90, stack: true,
      desc: 'Bottled sunrise. Fully restores health and mana.', use: { hp: 1, mp: 1 }
    },
    rune_shard: {
      id: 'rune_shard', name: 'Rune Shard', kind: 'material', rarity: 'fine', price: 18, stack: true,
      desc: 'A splinter of humming stone. Brann pays well for these.'
    },
    ash_relic: {
      id: 'ash_relic', name: 'Ash Relic', kind: 'material', rarity: 'rare', price: 45, stack: true,
      desc: 'A blackened disc etched with a forgotten house sigil.'
    },
    forest_amber: {
      id: 'forest_amber', name: 'Forest Amber', kind: 'material', rarity: 'fine', price: 26, stack: true,
      desc: "Tree sap that set around a moth's wing. The old wood remembers what it trapped."
    },
    grave_iron: {
      id: 'grave_iron', name: 'Grave Iron', kind: 'material', rarity: 'fine', price: 34, stack: true,
      desc: 'Cold iron pried from a coffin hinge. It rings like a bell when struck.'
    },
    frost_crystal: {
      id: 'frost_crystal', name: 'Frost Crystal', kind: 'material', rarity: 'rare', price: 52, stack: true,
      desc: 'A shard of blue ice that never melts, even over an open flame.'
    },
    ember_core: {
      id: 'ember_core', name: 'Ember Core', kind: 'material', rarity: 'rare', price: 68, stack: true,
      desc: 'A coal that has burned for a century and is still warm to the touch.'
    },
    void_dust: {
      id: 'void_dust', name: 'Void Dust', kind: 'material', rarity: 'epic', price: 95, stack: true,
      desc: 'Fine black grit that falls upward when you are not looking.'
    },
    sky_marble: {
      id: 'sky_marble', name: 'Sky Marble', kind: 'material', rarity: 'epic', price: 130, stack: true,
      desc: 'White stone veined with gold, broken from the floor of a fallen heaven.'
    }
  };

  function icon(key, cls) {
    const body = ICONS[key] || ICONS.gem;
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" class="${cls || ''}">${body}</svg>`;
  }

  const WEAPON_STYLES = {
    sword: { look: 'warrior', label: 'Blade', ranged: false, cd: 0.36, mult: 1, scale: 'physical', dmgType: 'physical', arc: 46, reach: 34 },
    greatsword: { look: 'warrior', label: 'Greatblade', ranged: false, cd: 0.5, mult: 1.28, scale: 'physical', dmgType: 'physical', arc: 58, reach: 40 },
    axe: { look: 'warrior', label: 'Axe', ranged: false, cd: 0.5, mult: 1.3, scale: 'physical', dmgType: 'physical', arc: 56, reach: 36 },
    daggers: { look: 'assassin', label: 'Daggers', ranged: false, cd: 0.26, mult: 0.82, scale: 'physical', dmgType: 'physical', arc: 38, reach: 28 },
    bow: { look: 'ranger', label: 'Bow', ranged: true, cd: 0.44, mult: 0.72, scale: 'physical', dmgType: 'physical', range: 560, speed: 760, tint: 0xffe3ad },
    staff: { look: 'mage', label: 'Staff', ranged: true, cd: 0.55, mult: 1, scale: 'magic', dmgType: 'arcane', range: 520, speed: 520, tint: 0xb28cf5 }
  };
  const BARE_HANDS = { look: 'warrior', label: 'Bare hands', ranged: false, cd: 0.4, mult: 0.8, scale: 'physical', dmgType: 'physical', arc: 40, reach: 30 };

  const items = {
    DB: ITEMS,
    get(id) { return ITEMS[id] || null; },
    iconFor(id) { return ICON_MAP[id] || 'gem'; },
    svg(id, cls) { return icon(ICON_MAP[id] || 'gem', cls); },
    rarityClass(id) {
      const it = ITEMS[id];
      return it ? 'r-' + it.rarity : 'r-common';
    },
    price(id) { const it = ITEMS[id]; return it ? it.price : 0; },
    /* What the equipped weapon does to your basic attack. A blade swings,
       a bow looses arrows, a staff throws arcane bolts, daggers strike fast
       and light. With no weapon you still fight, just badly. */
    weaponStyle(id) {
      const it = ITEMS[id];
      if (!it || it.kind !== 'weapon') return Object.assign({ id: null, kind: null }, BARE_HANDS);
      const kind = it.wclass || 'sword';
      const base = WEAPON_STYLES[kind] || WEAPON_STYLES.sword;
      return Object.assign({ id: it.id, kind, name: it.name }, base);
    },
    equippedStyle(state) {
      const eq = (state && state.player && state.player.equip) || {};
      return this.weaponStyle(eq.weapon);
    },
    archetype(state) {
      return this.equippedStyle(state).look || 'warrior';
    },
    archetypeName(state) {
      const names = { warrior: 'Wanderer', mage: 'Spellcaster', assassin: 'Shadow', ranger: 'Hunter' };
      const p = this.equippedStyle(state);
      if (!p.id) return 'Wanderer';
      return names[p.look] || 'Wanderer';
    },

    add(inv, id, qty) {
      if (!ITEMS[id]) return false;
      qty = qty || 1;
      const it = ITEMS[id];
      if (it.stack) {
        const found = inv.find((s) => s.id === id);
        if (found) { found.q += qty; return true; }
      }
      if (inv.length >= 40) return false;
      inv.push({ id, q: qty });
      return true;
    },
    remove(inv, id, qty) {
      qty = qty || 1;
      const i = inv.findIndex((s) => s.id === id);
      if (i < 0) return false;
      inv[i].q -= qty;
      if (inv[i].q <= 0) inv.splice(i, 1);
      return true;
    },
    count(inv, id) {
      const s = inv.find((x) => x.id === id);
      return s ? s.q : 0;
    },
    has(inv, id) { return this.count(inv, id) > 0; },
    gearOwned(state, id) {
      if (state.player.inv.some((s) => s.id === id)) return true;
      const eq = state.player.equip || {};
      return Object.values(eq).includes(id);
    },
    healText(id) {
      const it = ITEMS[id];
      if (!it || !it.use) return '';
      const parts = [];
      if (it.use.hp) parts.push(`+${Math.round(it.use.hp * 100)}% health`);
      if (it.use.mp) parts.push(`+${Math.round(it.use.mp * 100)}% mana`);
      return parts.join(' · ');
    },
    statChips(id) {
      const it = ITEMS[id];
      if (!it) return [];
      const labels = {
        atk: 'Attack', def: 'Defense', hp: 'Health', mp: 'Mana', crit: 'Crit',
        str: 'Strength', agi: 'Agility', int: 'Intelligence', per: 'Precision',
        vit: 'Endurance', spi: 'Spirit'
      };
      const out = [];
      Object.entries(it.stats || {}).forEach(([k, v]) => {
        out.push(k === 'crit' ? `+${Math.round(v * 100)}% ${labels[k]}` : `+${v} ${labels[k] || k}`);
      });
      Object.entries(it.attrs || {}).forEach(([k, v]) => {
        out.push(`+${v} ${labels[k] || k}`);
      });
      return out;
    }
  };

  ROL.items = items;
  ROL.icon = icon;
})();
