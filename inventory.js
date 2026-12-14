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
    gloves: '<path d="M7 21V9a2 2 0 014 0v4h1V5a2 2 0 014 0v8h1V7a2 2 0 014 0v9a5 5 0 01-5 5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/><path d="M9 14c-1.4-2.6 0-5 3-5"/>',
    scroll: '<path d="M6 4h11a2 2 0 010 4H8"/><path d="M6 4a2 2 0 000 4h2v12h10a2 2 0 000-4H8V4"/><path d="M10 11h6M10 14h4"/>',
    coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10h5M9.5 14h5"/>',
    crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/><path d="M5 19h14"/>',
    key: '<circle cx="8" cy="8" r="4"/><path d="M11 11l9 9M17 17l2-2M14 14l2-2"/>',
    cloak: '<path d="M12 3c4 2 7 5 7 10v7H5v-7c0-5 3-8 7-10z"/><path d="M9 4l3 6 3-6"/><path d="M12 10v10"/>',
    bow: '<path d="M5 3c8 3 8 15 0 18"/><path d="M5 3l14 9-14 9"/><path d="M5 12h15"/><path d="M17 9l3 3-3 3"/>',
    staff: '<path d="M7 21L16 5"/><circle cx="17.5" cy="3.5" r="2.5"/><path d="M9 17l3 2M11 13l3 2"/>',
    daggers: '<path d="M6 18L16 4l2 2L8 20z"/><path d="M6 4l10 14-2 2L4 6z"/><path d="M10 18l-2 2M14 6l2-2"/>'
  };


  /* ---------------- rarity ---------------- */
  const RARITY_ORDER = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
  const RARITY = {
    common:    { key: 'common',    label: 'Common',    color: '#cfcabd', ink: '#b9b4a8', mult: 1.00, price: 1.0,  weight: 1000 },
    uncommon:  { key: 'uncommon',  label: 'Uncommon',  color: '#8ec08a', ink: '#8ec08a', mult: 1.26, price: 1.55, weight: 380 },
    rare:      { key: 'rare',      label: 'Rare',      color: '#7cb0ea', ink: '#7cb0ea', mult: 1.58, price: 2.5,  weight: 120 },
    epic:      { key: 'epic',      label: 'Epic',      color: '#b48be0', ink: '#b48be0', mult: 1.98, price: 4.1,  weight: 34 },
    legendary: { key: 'legendary', label: 'Legendary', color: '#e8b45a', ink: '#e8b45a', mult: 2.5,  price: 6.8,  weight: 7 },
    mythic:    { key: 'mythic',    label: 'Mythic',    color: '#ff8a5c', ink: '#ff8a5c', mult: 3.15, price: 11,   weight: 1 }
  };
  function rarity(key) { return RARITY[key] || RARITY.common; }

  const SLOTS = [
    { key: 'weapon', label: 'Weapon',    category: 'weapons' },
    { key: 'helmet', label: 'Helmet',    category: 'armor' },
    { key: 'chest',  label: 'Chest',     category: 'armor' },
    { key: 'gloves', label: 'Gloves',    category: 'armor' },
    { key: 'boots',  label: 'Boots',     category: 'armor' },
    { key: 'ring',   label: 'Ring',      category: 'armor' },
    { key: 'amulet', label: 'Amulet',    category: 'armor' },
    { key: 'aura',   label: 'Aura',      category: 'auras' }
  ];
  const SLOT_LABEL = {};
  SLOTS.forEach((s) => { SLOT_LABEL[s.key] = s.label; });

  const CATEGORIES = [
    { key: 'all',      label: 'All' },
    { key: 'weapons',  label: 'Weapons' },
    { key: 'armor',    label: 'Armor' },
    { key: 'skills',   label: 'Skills' },
    { key: 'auras',    label: 'Auras' },
    { key: 'materials',label: 'Materials' },
    { key: 'potions',  label: 'Potions' }
  ];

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
      id: 'iron_longsword', name: 'Iron Longsword', kind: 'weapon', slot: 'weapon', rarity: 'uncommon', price: 130,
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
      id: 'voidreaver', name: 'Voidreaver', kind: 'weapon', slot: 'weapon', rarity: 'legendary', price: 1400,
      desc: 'A sword made from the silence between stars. It cuts what should not be cuttable.',
      wclass: 'greatsword',
      stats: { atk: 32, crit: 0.1 },
      attrs: { str: 5, agi: 4, per: 4 }
    },
    hunting_bow: {
      id: 'hunting_bow', name: 'Hunting Bow', kind: 'weapon', slot: 'weapon', rarity: 'uncommon', price: 125,
      desc: 'Ash and sinew, drawn a thousand times in the Whisperwood. It asks for patience, not strength.',
      wclass: 'bow',
      stats: { atk: 7, crit: 0.02 },
      attrs: { agi: 2, per: 1 }
    },
    ash_staff: {
      id: 'ash_staff', name: 'Ashwood Staff', kind: 'weapon', slot: 'weapon', rarity: 'uncommon', price: 130,
      desc: 'A staff of grey ash with a rune burnt into the crown. The rune is still warm.',
      wclass: 'staff',
      stats: { atk: 6, mp: 14 },
      attrs: { int: 3, spi: 1 }
    },
    twin_daggers: {
      id: 'twin_daggers', name: 'Twin Daggers', kind: 'weapon', slot: 'weapon', rarity: 'uncommon', price: 120,
      desc: 'A matched pair, short and wicked. Made for the space between two heartbeats.',
      wclass: 'daggers',
      stats: { atk: 6, crit: 0.05 },
      attrs: { agi: 2, per: 1 }
    },
    traveler_coat: {
      id: 'traveler_coat', name: "Traveler's Coat", kind: 'chest', slot: 'chest', rarity: 'common', price: 25,
      desc: 'Waxed canvas and a warm hood. It smells faintly of woodsmoke and rain.',
      stats: { def: 2, hp: 12 },
      attrs: { vit: 1 }
    },
    leather_vest: {
      id: 'leather_vest', name: 'Studded Leather Vest', kind: 'chest', slot: 'chest', rarity: 'uncommon', price: 120,
      desc: 'Boiled leather with iron studs. Lighter than plate, and far more forgiving.',
      stats: { def: 5, hp: 30 },
      attrs: { vit: 2, agi: 1 }
    },
    warden_plate: {
      id: 'warden_plate', name: "Warden's Plate", kind: 'chest', slot: 'chest', rarity: 'rare', price: 360,
      desc: 'Barrow-iron, cold to the touch. The dead warden wore it for three hundred years.',
      stats: { def: 10, hp: 70 },
      attrs: { vit: 4, spi: 2 }
    },
    ember_mail: {
      id: 'ember_mail', name: 'Ember Mail', kind: 'chest', slot: 'chest', rarity: 'epic', price: 780,
      desc: 'Links of blackened steel that glow like coals when struck. It does not rust.',
      stats: { def: 16, hp: 120 },
      attrs: { vit: 5, int: 2, spi: 2 }
    },
    void_aegis: {
      id: 'void_aegis', name: 'Aegis of the Void', kind: 'chest', slot: 'chest', rarity: 'legendary', price: 1500,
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
      id: 'iron_helm', name: 'Iron Helm', kind: 'helmet', slot: 'helmet', rarity: 'uncommon', price: 150,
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
      id: 'void_crown', name: 'Crown of the Silent Void', kind: 'helmet', slot: 'helmet', rarity: 'legendary', price: 0,
      desc: 'A circlet of night that never touches the brow. Thoughts arrive quieter beneath it.',
      stats: { def: 7, hp: 34, crit: 0.03 },
      attrs: { int: 3, spi: 2 }
    },
    worn_cloak: {
      id: 'worn_cloak', name: 'Worn Cloak', kind: 'amulet', slot: 'amulet', rarity: 'common', price: 35,
      desc: 'Heavy wool, patched at the hem. It keeps the wind off, and that is enough.',
      stats: { def: 1, mp: 4 },
      attrs: { vit: 1 }
    },
    forest_cloak: {
      id: 'forest_cloak', name: 'Whisperwood Cloak', kind: 'amulet', slot: 'amulet', rarity: 'uncommon', price: 140,
      desc: 'Woven from moss-dyed wool. Hunters swear the trees lean in to listen when it is worn.',
      stats: { def: 2, hp: 12 },
      attrs: { agi: 1, per: 1 }
    },
    ember_cloak: {
      id: 'ember_cloak', name: 'Cinder Cloak', kind: 'amulet', slot: 'amulet', rarity: 'rare', price: 360,
      desc: 'Charred at the edges, warm to the touch. Ash never quite settles on it.',
      stats: { def: 4, hp: 22, mp: 8 },
      attrs: { vit: 2, int: 1 }
    },
    void_mantle: {
      id: 'void_mantle', name: 'Mantle of the Void', kind: 'amulet', slot: 'amulet', rarity: 'legendary', price: 0,
      desc: 'It casts no shadow of its own. The fabric drinks the light and gives back a colder one.',
      stats: { def: 6, hp: 28, mp: 16 },
      attrs: { spi: 2, int: 2 }
    },
    wolf_fang: {
      id: 'wolf_fang', name: 'Wolf-Fang Charm', kind: 'ring', slot: 'ring', rarity: 'uncommon', price: 95,
      desc: 'A gloom-wolf fang on a leather cord. The forest respects it, grudgingly.',
      stats: { atk: 4, crit: 0.02 },
      attrs: { agi: 1, per: 2 }
    },
    sigil_embers: {
      id: 'sigil_embers', name: 'Sigil of Embers', kind: 'ring', slot: 'ring', rarity: 'rare', price: 0,
      desc: 'The Emberlord’s heart, cooled into a sigil. It answers to no one now.',
      stats: { atk: 7, mp: 25, crit: 0.03 },
      attrs: { int: 2, per: 1, spi: 1 }
    },
    heart_void: {
      id: 'heart_void', name: 'Heart of the Void', kind: 'ring', slot: 'ring', rarity: 'legendary', price: 0,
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
      id: 'rune_shard', name: 'Rune Shard', kind: 'material', rarity: 'uncommon', price: 18, stack: true,
      desc: 'A splinter of humming stone. Brann pays well for these.'
    },
    ash_relic: {
      id: 'ash_relic', name: 'Ash Relic', kind: 'material', rarity: 'rare', price: 45, stack: true,
      desc: 'A blackened disc etched with a forgotten house sigil.'
    },
    forest_amber: {
      id: 'forest_amber', name: 'Forest Amber', kind: 'material', rarity: 'uncommon', price: 26, stack: true,
      desc: "Tree sap that set around a moth's wing. The old wood remembers what it trapped."
    },
    grave_iron: {
      id: 'grave_iron', name: 'Grave Iron', kind: 'material', rarity: 'uncommon', price: 34, stack: true,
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


  /* ---------------- generated arsenal ----------------
     Every piece below is built from a family, a tier and a rarity. Rarity is
     the only multiplier on weapon damage and armour defence, so a legendary
     blade hits harder while a spell's own numbers stay untouched. */
  const RARITY_ADJ = { common: '', uncommon: 'Tempered', rare: 'Runed', epic: 'Dread', legendary: 'Ancient', mythic: 'Eternal' };
  const TIER_MAT = ['Iron', 'Steel', 'Silvered', 'Obsidian', 'Starforged'];
  const WEAPON_FAMILIES = [
    { key: 'sword',      base: 'Arming Sword', wclass: 'sword',      atk: 1.00, crit: 0.012, attrs: { str: 1 }, theme: 'steel' },
    { key: 'greatsword', base: 'Greatsword',  wclass: 'greatsword', atk: 1.22, crit: 0.015, attrs: { str: 1, vit: 1 }, theme: 'steel' },
    { key: 'axe',        base: 'War Axe',     wclass: 'axe',        atk: 1.18, crit: 0.018, attrs: { str: 1 }, theme: 'steel' },
    { key: 'daggers',    base: 'Twin Daggers',wclass: 'daggers',    atk: 0.72, crit: 0.045, attrs: { agi: 1, per: 1 }, theme: 'shadow' },
    { key: 'bow',        base: 'Longbow',     wclass: 'bow',        atk: 0.86, crit: 0.032, attrs: { agi: 1, per: 1 }, theme: 'steel' },
    { key: 'staff',      base: 'Runed Staff', wclass: 'staff',      atk: 0.80, crit: 0.008, attrs: { int: 2 }, theme: 'arcane' },
    /* Named families below are visual variants: the weapon class still drives
       the real attack animation, while the elemental identity drives its
       metal, glow and particle signature. */
    { key: 'ember_blade', base: 'Emberfang Arming Sword', wclass: 'sword', atk: 1.02, crit: 0.014, attrs: { str: 1 }, theme: 'ember' },
    { key: 'rime_blade', base: 'Rimeglass Blade', wclass: 'sword', atk: 0.98, crit: 0.016, attrs: { str: 1, int: 1 }, theme: 'frost' },
    { key: 'storm_edge', base: 'Stormedge', wclass: 'sword', atk: 1.04, crit: 0.018, attrs: { agi: 1 }, theme: 'storm' },
    { key: 'runeblade', base: 'Runeblade', wclass: 'sword', atk: 1.00, crit: 0.012, attrs: { int: 2 }, theme: 'arcane' },
    { key: 'dusk_daggers', base: 'Duskfang Daggers', wclass: 'daggers', atk: 0.76, crit: 0.052, attrs: { agi: 1, per: 1 }, theme: 'shadow' },
    { key: 'dragon_greatsword', base: 'Drakefang Greatsword', wclass: 'greatsword', atk: 1.26, crit: 0.017, attrs: { str: 2 }, theme: 'dragon' },
    { key: 'demon_axe', base: 'Hellcleaver', wclass: 'axe', atk: 1.24, crit: 0.02, attrs: { str: 2 }, theme: 'demon' },
    { key: 'sovereign_axe', base: 'Sovereign War Axe', wclass: 'axe', atk: 1.28, crit: 0.022, attrs: { str: 2, vit: 1 }, theme: 'boss' },
    { key: 'glacier_bow', base: 'Glacier Bow', wclass: 'bow', atk: 0.88, crit: 0.034, attrs: { agi: 1, per: 1 }, theme: 'frost' },
    { key: 'void_bow', base: 'Voidstring Bow', wclass: 'bow', atk: 0.9, crit: 0.038, attrs: { agi: 2 }, theme: 'void' },
    { key: 'sun_bow', base: 'Dawnstring Bow', wclass: 'bow', atk: 0.87, crit: 0.032, attrs: { agi: 1, per: 1 }, theme: 'light' },
    { key: 'worldroot_staff', base: 'Worldroot Staff', wclass: 'staff', atk: 0.84, crit: 0.01, attrs: { int: 2, spi: 1 }, theme: 'ancient' },
    { key: 'astral_staff', base: 'Astral Staff', wclass: 'staff', atk: 0.86, crit: 0.012, attrs: { int: 2, spi: 1 }, theme: 'celestial' },
    { key: 'void_staff', base: 'Staff of Unmaking', wclass: 'staff', atk: 0.9, crit: 0.014, attrs: { int: 3 }, theme: 'void' },
    { key: 'eternal_greatsword', base: 'Eclipse Greatblade', wclass: 'greatsword', atk: 1.32, crit: 0.024, attrs: { str: 2, vit: 1 }, theme: 'mythic' }
  ];
  const ARMOR_FAMILIES = {
    chest:  [{ base: 'Cuirass', def: 1.00, hp: 1.00, attrs: { vit: 1 } }, { base: 'Hauberk', def: 1.18, hp: 1.18, attrs: { vit: 1, str: 1 } }],
    helmet: [{ base: 'Helm', def: 0.62, hp: 0.55, attrs: { vit: 1 } }, { base: 'Cowl', def: 0.48, hp: 0.62, attrs: { int: 1 } }],
    gloves: [{ base: 'Gauntlets', def: 0.46, hp: 0.38, attrs: { str: 1 } }, { base: 'Grips', def: 0.34, hp: 0.4, attrs: { agi: 1, per: 1 } }],
    boots:  [{ base: 'Greaves', def: 0.5, hp: 0.42, attrs: { vit: 1 } }, { base: 'Treads', def: 0.36, hp: 0.36, attrs: { agi: 1 } }],
    ring:   [{ base: 'Signet', def: 0.12, hp: 0.16, atk: 0.34, crit: 0.006, attrs: { per: 1 } }, { base: 'Band', def: 0.1, hp: 0.2, atk: 0.24, crit: 0.01, attrs: { agi: 1 } }],
    amulet: [{ base: 'Amulet', def: 0.16, hp: 0.24, mp: 0.9, attrs: { spi: 1 } }, { base: 'Talisman', def: 0.14, hp: 0.2, mp: 1.3, attrs: { int: 1 } }]
  };
  /* Eleven complete armour sets. Every set has four distinct silhouettes and
     its own palette/trim identity; the chest piece is not a recoloured copy of
     the same cuirass. They are appended to the original families so old saved
     item ids remain valid forever. */
  const ARMOR_SETS = [
    { key: 'knight', label: 'Knight', def: 1.10, hp: 1.04, attrs: { vit: 1, str: 1 },
      names: { helmet: "Knight's Greathelm", chest: "Knight's Cuirass", gloves: "Knight's Gauntlets", boots: "Knight's Sabatons" } },
    { key: 'dark', label: 'Duskbound', def: 0.94, hp: 1.00, attrs: { agi: 1, per: 1 },
      names: { helmet: 'Duskbound Hood', chest: 'Duskbound Harness', gloves: 'Duskbound Claws', boots: 'Duskbound Treads' } },
    { key: 'arcane', label: 'Arcanist', def: 0.84, hp: 0.94, attrs: { int: 2 },
      names: { helmet: 'Arcanist Crown', chest: 'Arcanist Robe', gloves: 'Arcanist Handwraps', boots: 'Arcanist Steps' } },
    { key: 'frost', label: 'Rimeguard', def: 1.03, hp: 1.01, attrs: { vit: 1, int: 1 },
      names: { helmet: 'Rimeguard Helm', chest: 'Rimeguard Plate', gloves: 'Rimeguard Grips', boots: 'Rimeguard Boots' } },
    { key: 'flame', label: 'Emberwrought', def: 1.01, hp: 1.05, attrs: { str: 1, vit: 1 },
      names: { helmet: 'Emberwrought Helm', chest: 'Emberwrought Mail', gloves: 'Emberwrought Fists', boots: 'Emberwrought Greaves' } },
    { key: 'storm', label: 'Stormcaller', def: 0.92, hp: 0.96, attrs: { agi: 1, int: 1 },
      names: { helmet: 'Stormcaller Helm', chest: 'Stormcaller Cuirass', gloves: 'Stormcaller Grips', boots: 'Stormcaller Striders' } },
    { key: 'ancient', label: 'Warden', def: 1.13, hp: 1.10, attrs: { vit: 2, spi: 1 },
      names: { helmet: 'Warden Antlers', chest: 'Warden Barkplate', gloves: 'Warden Gauntlets', boots: 'Warden Roots' } },
    { key: 'dragon', label: 'Drakebound', def: 1.16, hp: 1.12, attrs: { str: 1, vit: 1 },
      names: { helmet: 'Drakebound Helm', chest: 'Drakebound Scale', gloves: 'Drakebound Talons', boots: 'Drakebound Claws' } },
    { key: 'demon', label: 'Infernal', def: 1.05, hp: 1.08, attrs: { str: 2 },
      names: { helmet: 'Infernal Horns', chest: 'Infernal Carapace', gloves: 'Infernal Grips', boots: 'Infernal Hooves' } },
    { key: 'celestial', label: 'Astral', def: 0.96, hp: 1.02, attrs: { int: 1, spi: 2 },
      names: { helmet: 'Astral Diadem', chest: 'Astral Aegis', gloves: 'Astral Handguards', boots: 'Astral Steps' } },
    { key: 'mythic', label: 'Worldroot', def: 1.21, hp: 1.15, attrs: { vit: 2, str: 1, int: 1 },
      names: { helmet: 'Worldroot Crown', chest: 'Worldroot Heartplate', gloves: 'Worldroot Claws', boots: 'Worldroot Walkers' } }
  ];
  const SET_SLOTS = ['helmet', 'chest', 'gloves', 'boots'];
  ARMOR_SETS.forEach((set) => {
    SET_SLOTS.forEach((slot) => {
      ARMOR_FAMILIES[slot].push({
        key: 'set_' + set.key + '_' + slot,
        base: set.names[slot],
        def: set.def, hp: set.hp, attrs: set.attrs,
        theme: set.key, set: set.label
      });
    });
  });

  const SLOT_DESC = {
    weapon: 'Balanced for the hand that carries it.',
    chest: 'Layered plate and padding, built to outlast a bad day.',
    helmet: 'A shell for the head and the thoughts inside it.',
    gloves: 'Thin enough to feel a hilt, thick enough to keep the fingers.',
    boots: 'Good ground is rare. These make the most of it.',
    ring: 'A small circle with a long memory.',
    amulet: 'Something old hangs here, warm against the chest.'
  };
  const RARITY_DESC = {
    common: 'Plain work, honestly made.',
    uncommon: 'A craftsman took his time with this one.',
    rare: 'Runes move faintly under the surface.',
    epic: 'It hums when danger is near.',
    legendary: 'Songs argue about who first carried it.',
    mythic: 'The metal remembers a world that has not happened yet.'
  };

  function attrBonus(fam, tier, rIdx) {
    const out = {};
    Object.keys(fam.attrs || {}).forEach((k) => {
      out[k] = Math.max(1, Math.round(fam.attrs[k] + tier * 0.6 + rIdx * 0.8));
    });
    return out;
  }

  function makeGear(kind, slot, fam, fi, tier, rKey) {
    const r = RARITY[rKey];
    const rIdx = RARITY_ORDER.indexOf(rKey);
    const t = tier + 1;
    const stats = {};
    if (kind === 'weapon') {
      stats.atk = Math.round((4 + t * 5.2) * fam.atk * r.mult * 10) / 10;
      stats.crit = Math.round(fam.crit * (1 + rIdx * 0.45) * 1000) / 1000;
    } else {
      stats.def = Math.round((1.6 + t * 3.1) * fam.def * r.mult * 10) / 10;
      stats.hp = Math.round((8 + t * 13) * fam.hp * r.mult);
      if (fam.mp) stats.mp = Math.round((3 + t * 5) * fam.mp * r.mult);
      if (fam.atk) stats.atk = Math.round((2 + t * 2.4) * fam.atk * r.mult * 10) / 10;
      if (fam.crit) stats.crit = Math.round(fam.crit * (1 + rIdx * 0.4) * 1000) / 1000;
    }
    const adj = RARITY_ADJ[rKey] ? RARITY_ADJ[rKey] + ' ' : '';
    const name = adj + TIER_MAT[tier] + ' ' + fam.base;
    const id = (kind === 'weapon' ? 'g_w_' : 'g_a_') + fam.key + '_' + fi + '_' + tier + '_' + rKey;
    const price = Math.round((18 + t * 24) * r.price * (kind === 'weapon' ? 1.25 : 1));
    return {
      id, name, kind, slot, rarity: rKey, price, generated: true,
      wclass: kind === 'weapon' ? fam.wclass : undefined,
      theme: fam.theme || undefined,
      set: fam.set || undefined,
      tier,
      stats, attrs: rIdx >= 2 ? attrBonus(fam, tier, rIdx) : {},
      desc: SLOT_DESC[slot] + ' ' + RARITY_DESC[rKey]
    };
  }

  let stamp = 0;
  WEAPON_FAMILIES.forEach((fam) => {
    for (let tier = 0; tier < 5; tier++) {
      RARITY_ORDER.forEach((rk) => {
        const def = makeGear('weapon', 'weapon', fam, 0, tier, rk);
        ITEMS[def.id] = def;
        stamp++;
      });
    }
  });
  Object.keys(ARMOR_FAMILIES).forEach((slot) => {
    ARMOR_FAMILIES[slot].forEach((fam, fi) => {
      for (let tier = 0; tier < 5; tier++) {
        RARITY_ORDER.forEach((rk) => {
          const def = makeGear(slot, slot, fam, fi, tier, rk);
          ITEMS[def.id] = def;
          stamp++;
        });
      }
    });
  });

  function register(def) {
    if (!def || !def.id) return null;
    ITEMS[def.id] = def;
    return def;
  }

  function kindOf(it) {
    if (!it) return '';
    if (it.kind) return it.kind;
    return it.slot || '';
  }

  function categoryOf(it) {
    const kind = kindOf(it);
    if (kind === 'weapon') return 'weapons';
    if (kind === 'skill') return 'skills';
    if (kind === 'aura') return 'auras';
    if (kind === 'consumable') return 'potions';
    if (kind === 'material') return 'materials';
    return 'armor';
  }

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
    staff: { look: 'mage', label: 'Staff', ranged: true, cd: 0.55, mult: 1, scale: 'magic', dmgType: 'arcane', range: 520, speed: 610, tint: 0xb28cf5 }
  };
  const BARE_HANDS = { look: 'warrior', label: 'Bare hands', ranged: false, cd: 0.4, mult: 0.8, scale: 'physical', dmgType: 'physical', arc: 40, reach: 30 };

  const CAP = 60;

  function baseIconFor(it) {
    if (!it) return 'gem';
    if (it.kind === 'skill') return 'book';
    if (it.kind === 'aura') return 'sun';
    if (it.kind === 'weapon') {
      const map = { sword: 'sword', greatsword: 'greatsword', axe: 'axe', bow: 'bow', staff: 'staff', daggers: 'daggers' };
      return map[it.wclass] || 'sword';
    }
    if (it.kind === 'chest') return 'armor';
    if (it.kind === 'helmet') return 'helm';
    if (it.kind === 'boots') return 'boot';
    if (it.kind === 'gloves') return 'gloves';
    if (it.kind === 'ring') return 'ring';
    if (it.kind === 'amulet') return 'amulet';
    if (it.kind === 'consumable') return 'flask';
    if (it.kind === 'material') return 'gem';
    return 'gem';
  }

  function compare(state, id) {
    const it = ITEMS[id];
    if (!it || !it.slot) return [];
    const eq = (state && state.player && state.player.equip) || {};
    const cur = ITEMS[eq[it.slot]];
    const keys = ['atk', 'def', 'hp', 'mp', 'crit'];
    const labels = { atk: 'Attack', def: 'Defense', hp: 'Health', mp: 'Mana', crit: 'Crit' };
    const out = [];
    keys.forEach((k) => {
      const a = (it.stats && it.stats[k]) || 0;
      const b = (cur && cur.stats && cur.stats[k]) || 0;
      if (!a && !b) return;
      const diff = k === 'crit' ? Math.round((a - b) * 1000) / 10 : Math.round((a - b) * 10) / 10;
      out.push({ key: k, label: labels[k], now: cur ? b : 0, next: a, diff, pct: k === 'crit' });
    });
    return out;
  }

  const items = {
    DB: ITEMS,
    CAP,
    RARITY,
    RARITY_ORDER,
    SLOTS,
    CATEGORIES,
    rarity,
    get(id) { return ITEMS[id] || null; },
    iconFor(id) { const it = ITEMS[id]; return ICON_MAP[id] || baseIconFor(it); },
    svg(id, cls) { return icon(ICON_MAP[id] || baseIconFor(ITEMS[id]), cls); },
    register,
    kindOf,
    categoryOf,
    slotLabel(key) { return SLOT_LABEL[key] || key; },
    rarityName(key) { return rarity(key).label; },
    rarityColor(key) { return rarity(key).color; },
    rarityClass(id) {
      const it = ITEMS[id];
      return it ? 'r-' + it.rarity : 'r-common';
    },
    catalog(filter) {
      filter = filter || {};
      return Object.keys(ITEMS).map((id) => ITEMS[id]).filter((it) => {
        if (!it.generated) return false;
        if (filter.kind && it.kind !== filter.kind) return false;
        if (filter.slot && it.slot !== filter.slot) return false;
        if (filter.rarity && it.rarity !== filter.rarity) return false;
        return true;
      });
    },
    compare,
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
      if (inv.length >= CAP) return false;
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
