/* Gear art direction — shared palettes, silhouettes and effect identities for
   the generated armour sets, weapons and their rarity progression. The tables
   here are intentionally data-only so the character painter and the particle
   layer agree on what a "frost wyrm cuirass" should look like. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const RARITY = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4, mythic: 5 };

  const ARMOR = {
    knight: {
      label: 'Knight', helm: 'crest', chest: 'plate',
      armor: '#53627a', light: '#9fb0c7', trim: '#d9c488', accent: '#dceaff',
      legs: '#303846', boots: '#66758b', glove: '#8798ae', glow: '#a8cfff', shape: 'knight'
    },
    dark: {
      label: 'Duskbound', helm: 'horns', chest: 'spiked',
      armor: '#292636', light: '#5f5278', trim: '#8d69b4', accent: '#b893ff',
      legs: '#24202e', boots: '#423552', glove: '#59476f', glow: '#a77dff', shape: 'dark'
    },
    arcane: {
      label: 'Arcanist', helm: 'circlet', chest: 'runed',
      armor: '#3d3266', light: '#8874ca', trim: '#d8baff', accent: '#c6a2ff',
      legs: '#2c2548', boots: '#514184', glove: '#6d58a3', glow: '#c9a6ff', shape: 'arcane'
    },
    frost: {
      label: 'Rimeguard', helm: 'crystal', chest: 'crystal',
      armor: '#385a73', light: '#8fc5df', trim: '#c9f4ff', accent: '#a9e8ff',
      legs: '#2b4354', boots: '#537f97', glove: '#6f9fb8', glow: '#9fe3ff', shape: 'frost'
    },
    flame: {
      label: 'Emberwrought', helm: 'flame', chest: 'jagged',
      armor: '#5b2b22', light: '#b35b35', trim: '#ffc56f', accent: '#ff8a45',
      legs: '#3a211b', boots: '#6e3c2b', glove: '#8e4e33', glow: '#ff7a3c', shape: 'flame'
    },
    storm: {
      label: 'Stormcaller', helm: 'fins', chest: 'storm',
      armor: '#343e5d', light: '#7483ad', trim: '#ffe066', accent: '#fff0a0',
      legs: '#283047', boots: '#4a587d', glove: '#607094', glow: '#ffe066', shape: 'storm'
    },
    ancient: {
      label: 'Warden', helm: 'antlers', chest: 'rooted',
      armor: '#3e4536', light: '#7f8868', trim: '#cbbd88', accent: '#d8d68a',
      legs: '#303528', boots: '#5a6046', glove: '#6f7656', glow: '#d6d276', shape: 'ancient'
    },
    dragon: {
      label: 'Drakebound', helm: 'winged', chest: 'scaled',
      armor: '#2e4038', light: '#5f846f', trim: '#d5b56d', accent: '#82e6b2',
      legs: '#26332d', boots: '#486555', glove: '#5b7b68', glow: '#7fe0b3', shape: 'dragon'
    },
    demon: {
      label: 'Infernal', helm: 'demon', chest: 'demon',
      armor: '#3d2025', light: '#833b44', trim: '#ff9a68', accent: '#ff604c',
      legs: '#2d191d', boots: '#57292f', glove: '#74353c', glow: '#ff5d4a', shape: 'demon'
    },
    celestial: {
      label: 'Astral', helm: 'halo', chest: 'winged',
      armor: '#4b4763', light: '#aaa2c9', trim: '#ffe6a0', accent: '#fff0b8',
      legs: '#38344c', boots: '#67617f', glove: '#827b9d', glow: '#ffe8a8', shape: 'celestial'
    },
    mythic: {
      label: 'Worldroot', helm: 'crown', chest: 'ornate',
      armor: '#3b284e', light: '#7e5a9d', trim: '#ffb066', accent: '#ff8a5c',
      legs: '#2b1d39', boots: '#5c3d72', glove: '#735187', glow: '#ff9a6a', shape: 'mythic'
    }
  };

  const WEAPON = {
    steel:   { label: 'Steel',   blade: '#d8dfe9', edge: '#ffffff', grip: '#6b4a2a', glow: '#cfe2ff', element: 'physical' },
    ember:   { label: 'Ember',   blade: '#e06b3a', edge: '#ffd39a', grip: '#4a2a1e', glow: '#ff7a3c', element: 'fire' },
    frost:   { label: 'Frost',   blade: '#9fd8ef', edge: '#effdff', grip: '#375364', glow: '#9fe3ff', element: 'frost' },
    storm:   { label: 'Storm',   blade: '#c7d6ff', edge: '#fff7b5', grip: '#414767', glow: '#ffe066', element: 'storm' },
    shadow:  { label: 'Shadow',  blade: '#6b5889', edge: '#c6b0ff', grip: '#2c2438', glow: '#9b86ff', element: 'shadow' },
    arcane:  { label: 'Arcane',  blade: '#a98be8', edge: '#f2e4ff', grip: '#413263', glow: '#c9a6ff', element: 'arcane' },
    light:   { label: 'Dawn',    blade: '#ffe6a0', edge: '#fffbe0', grip: '#6f5a2e', glow: '#fff0b8', element: 'light' },
    dragon:  { label: 'Dragon',  blade: '#7fc9a0', edge: '#e0ffd0', grip: '#344b3d', glow: '#6fe8a8', element: 'nature' },
    demon:   { label: 'Infernal',blade: '#b34040', edge: '#ffd0b0', grip: '#321b1b', glow: '#ff5d4a', element: 'fire' },
    ancient: { label: 'Ancient', blade: '#b9a56b', edge: '#f5e6b0', grip: '#50452b', glow: '#e8d17a', element: 'arcane' },
    celestial:{ label: 'Astral', blade: '#d9d0ff', edge: '#ffffff', grip: '#544a72', glow: '#ffe6a0', element: 'light' },
    void:    { label: 'Void',    blade: '#6d4a8f', edge: '#d3a5ff', grip: '#281e33', glow: '#ff8a5c', element: 'shadow' },
    boss:    { label: 'Sovereign', blade: '#d4a64a', edge: '#fff0b0', grip: '#3a2414', glow: '#ffb84a', element: 'fire' },
    mythic:  { label: 'Eternal', blade: '#e09a5a', edge: '#ffe6c0', grip: '#3b2330', glow: '#ff8a5c', element: 'arcane' }
  };

  function rank(rarity) {
    return RARITY[rarity] != null ? RARITY[rarity] : 0;
  }

  function armor(item) {
    if (!item || !item.theme || !ARMOR[item.theme]) return null;
    return Object.assign({ key: item.theme, rarity: item.rarity, tier: item.tier || 0 }, ARMOR[item.theme]);
  }

  function weapon(item) {
    if (!item || !item.theme || !WEAPON[item.theme]) return null;
    return Object.assign({ key: item.theme, rarity: item.rarity, tier: item.tier || 0 }, WEAPON[item.theme]);
  }

  function accent(item) {
    const a = armor(item);
    if (a) return a.accent || a.glow;
    const w = weapon(item);
    if (w) return w.glow || w.edge;
    if (item && item.tint) return item.tint;
    return null;
  }

  function rarityGlow(item) {
    const r = rank(item && item.rarity);
    if (!item) return 0;
    if (r >= 5) return 1;
    if (r === 4) return 0.8;
    if (r === 3) return 0.55;
    if (r === 2) return 0.3;
    if (r === 1) return 0.12;
    return 0;
  }

  ROL.gearart = {
    RARITY,
    ARMOR,
    WEAPON,
    rank,
    armor,
    weapon,
    accent,
    rarityGlow,
    armorThemes() { return Object.keys(ARMOR).map((key) => Object.assign({ key }, ARMOR[key])); },
    weaponThemes() { return Object.keys(WEAPON).map((key) => Object.assign({ key }, WEAPON[key])); }
  };
})();
