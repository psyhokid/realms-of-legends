/* Spellcraft — loot-driven abilities, five ranks each, four active slots.
   Nothing here is tied to a class. A spell is found as a codex, learned once,
   then improved by finding the same codex again. Its damage comes from the
   spell and the caster's own attributes, never from weapon rarity. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const MAX_RANK = 5;
  const RANK_LABEL = ['', 'I', 'II', 'III', 'IV', 'V'];

  /* shape tells the effect engine how the spell behaves and looks; sprite
     picks the pixel art used in flight and in the interface. */
  const SPELLS = {
    /* ------------------------------- fire ------------------------------- */
    fireball: {
      name: 'Fireball', element: 'fire', dmgType: 'fire', tier: 1, rarity: 'common',
      mana: 10, cd: 2.6, dmg: 1.7, shape: 'bolt', sprite: 'flame', color: '#ff8a3c',
      speed: 620, aoe: 48, desc: 'A rolling sphere of flame that bursts on impact.',
      detail: 'Hurls a fireball that explodes for 170% spell power in a small area.'
    },
    fire_rain: {
      name: 'Fire Rain', element: 'fire', dmgType: 'fire', tier: 2, rarity: 'rare',
      mana: 28, cd: 9, dmg: 0.85, shape: 'rain', sprite: 'ember', color: '#ff6a2a',
      radius: 145, count: 6, delay: 620, desc: 'The sky opens and burning stones fall.',
      detail: 'Six burning stones fall over the target area, each dealing 85% spell power.'
    },
    fire_wave: {
      name: 'Fire Wave', element: 'fire', dmgType: 'fire', tier: 2, rarity: 'uncommon',
      mana: 22, cd: 7, dmg: 1.35, shape: 'wave', sprite: 'flame', color: '#ff7a30',
      range: 340, width: 96, speed: 520, desc: 'A waist-high wall of flame rolls forward.',
      detail: 'Sends a wave of fire forward, burning everything in its path for 135% spell power.'
    },
    flame_burst: {
      name: 'Flame Burst', element: 'fire', dmgType: 'fire', tier: 1, rarity: 'uncommon',
      mana: 20, cd: 6, dmg: 1.6, shape: 'nova', sprite: 'ember', color: '#ff9a45',
      radius: 125, desc: 'Fire erupts from the ground around you.',
      detail: 'Deals 160% spell power to everything within 125 distance.'
    },
    fire_lance: {
      name: 'Fire Lance', element: 'fire', dmgType: 'fire', tier: 2, rarity: 'rare',
      mana: 20, cd: 6.5, dmg: 2.2, shape: 'lance', sprite: 'flame', color: '#ffb45e',
      range: 560, speed: 900, pierce: true, desc: 'A spear of compressed flame that punches through ranks.',
      detail: 'Pierces every enemy in a line for 220% spell power.'
    },
    meteor: {
      name: 'Meteor', element: 'fire', dmgType: 'fire', tier: 4, rarity: 'epic',
      mana: 40, cd: 14, dmg: 3.4, shape: 'meteor', sprite: 'ember', color: '#ff5a24',
      radius: 135, delay: 760, desc: 'Call down a burning stone from the upper dark.',
      detail: 'After a short fall, deals 340% spell power in a wide crater.'
    },
    cinder_halo: {
      name: 'Cinder Halo', element: 'fire', dmgType: 'fire', tier: 3, rarity: 'rare',
      mana: 26, cd: 12, dmg: 0.55, shape: 'orbit', sprite: 'spark', color: '#ffab4f',
      radius: 105, duration: 4.2, desc: 'Coals circle you, searing anything that comes close.',
      detail: 'Burning coals orbit you for 4 seconds, striking nearby foes for 55% spell power each pass.'
    },
    dragon_breath: {
      name: 'Dragon Breath', element: 'fire', dmgType: 'fire', tier: 4, rarity: 'epic',
      mana: 34, cd: 12, dmg: 0.95, shape: 'cone', sprite: 'flame', color: '#ff7f35',
      range: 240, angle: 0.75, ticks: 3, desc: 'A long cone of fire pours from your hands.',
      detail: 'Three scorching breaths, each dealing 95% spell power in a wide cone.'
    },

    /* ------------------------------- frost ------------------------------ */
    ice_shards: {
      name: 'Ice Shards', element: 'frost', dmgType: 'frost', tier: 1, rarity: 'common',
      mana: 16, cd: 5, dmg: 0.62, shape: 'multi', sprite: 'shard', color: '#9fe3ff',
      count: 5, spread: 0.2, speed: 720, slow: 0.25, slowMs: 1500,
      desc: 'Five splinters of ice fly in a fan.',
      detail: 'Each shard deals 62% spell power and slows the target.'
    },
    ice_spike: {
      name: 'Ice Spike', element: 'frost', dmgType: 'frost', tier: 1, rarity: 'uncommon',
      mana: 18, cd: 5.5, dmg: 1.75, shape: 'spikes', sprite: 'shard', color: '#b6ecff',
      range: 320, count: 5, desc: 'Spikes of ice erupt from the ground in a line.',
      detail: 'Five ice spikes burst upward toward the target, each dealing 175% spell power.'
    },
    ice_storm: {
      name: 'Ice Storm', element: 'frost', dmgType: 'frost', tier: 3, rarity: 'rare',
      mana: 32, cd: 13, dmg: 0.5, shape: 'orbit', sprite: 'shard', color: '#c8f2ff',
      radius: 115, duration: 4.6, slow: 0.3, slowMs: 1200,
      desc: 'Shards of ice circle you in a biting ring.',
      detail: 'Frozen shards orbit for 4.6 seconds, dealing 50% spell power and slowing on contact.'
    },
    freezing_wave: {
      name: 'Freezing Wave', element: 'frost', dmgType: 'frost', tier: 2, rarity: 'uncommon',
      mana: 24, cd: 8, dmg: 1.1, shape: 'wave', sprite: 'shard', color: '#a9e6ff',
      range: 320, width: 100, speed: 480, slow: 0.45, slowMs: 2000,
      desc: 'A tide of cold rushes forward, freezing the ground it crosses.',
      detail: 'Deals 110% spell power in a path and heavily slows everything caught.'
    },
    ice_barrier: {
      name: 'Ice Barrier', element: 'frost', dmgType: 'frost', tier: 2, rarity: 'rare',
      mana: 30, cd: 18, dmg: 0, shape: 'barrier', sprite: 'shard', color: '#bdefff',
      radius: 74, duration: 6, shield: 0.32, desc: 'A dome of packed ice closes around you.',
      detail: 'Absorbs damage equal to 32% of your maximum health for 6 seconds.'
    },
    glacial_lance: {
      name: 'Glacial Lance', element: 'frost', dmgType: 'frost', tier: 3, rarity: 'rare',
      mana: 26, cd: 8, dmg: 2.6, shape: 'lance', sprite: 'shard', color: '#d6f6ff',
      range: 600, speed: 860, pierce: true, slow: 0.35, slowMs: 1800,
      desc: 'A single spear of ancient ice, long as a lance.',
      detail: 'Pierces a line for 260% spell power and chills every target hit.'
    },
    frost_nova: {
      name: 'Frost Nova', element: 'frost', dmgType: 'frost', tier: 2, rarity: 'rare',
      mana: 26, cd: 9, dmg: 1.7, shape: 'nova', sprite: 'shard', color: '#b9eaff',
      radius: 155, slow: 0.4, slowMs: 1800, desc: 'A ring of killing cold bursts from your feet.',
      detail: 'Deals 170% spell power around you and slows all survivors.'
    },
    blizzard: {
      name: 'Blizzard', element: 'frost', dmgType: 'frost', tier: 5, rarity: 'legendary',
      mana: 44, cd: 16, dmg: 0.6, shape: 'rain', sprite: 'shard', color: '#dcf8ff',
      radius: 190, count: 8, delay: 700, slow: 0.5, slowMs: 1600,
      desc: 'Winter answers. The air itself turns to knives.',
      detail: 'Eight waves of ice fall across a wide area, each dealing 60% spell power and slowing.'
    },

    /* ----------------------------- lightning ---------------------------- */
    chain_lightning: {
      name: 'Chain Lightning', element: 'storm', dmgType: 'arcane', tier: 2, rarity: 'rare',
      mana: 24, cd: 7, dmg: 1.5, shape: 'chain', sprite: 'bolt', color: '#ffe680',
      range: 430, jumps: 4, falloff: 0.82, desc: 'A bolt that leaps from foe to foe.',
      detail: 'Strikes up to four enemies in a chain for 150% spell power, weakening with each jump.'
    },
    thunderfall: {
      name: 'Thunderfall', element: 'storm', dmgType: 'arcane', tier: 2, rarity: 'uncommon',
      mana: 24, cd: 8, dmg: 2.8, shape: 'execute', sprite: 'bolt', color: '#fff0a8',
      radius: 65, range: 480, delay: 280, desc: 'A single bolt falls exactly where you point.',
      detail: 'After a heartbeat, lightning strikes the marked spot for 280% spell power.'
    },
    electric_discharge: {
      name: 'Electric Discharge', element: 'storm', dmgType: 'arcane', tier: 2, rarity: 'uncommon',
      mana: 26, cd: 10, dmg: 0.9, shape: 'field', sprite: 'spark', color: '#ffe06a',
      radius: 125, duration: 3, interval: 0.5, desc: 'Your body crackles, discharging into everything near.',
      detail: 'For 3 seconds, arcs shock nearby foes for 90% spell power every half second.'
    },
    thunderstorm: {
      name: 'Thunderstorm', element: 'storm', dmgType: 'arcane', tier: 4, rarity: 'epic',
      mana: 42, cd: 15, dmg: 0.8, shape: 'rain', sprite: 'bolt', color: '#ffe98a',
      radius: 175, count: 8, delay: 660, desc: 'A storm front gathers and begins to strike.',
      detail: 'Eight bolts hammer a wide area, each dealing 80% spell power.'
    },
    storm_bolt: {
      name: 'Storm Bolt', element: 'storm', dmgType: 'arcane', tier: 1, rarity: 'uncommon',
      mana: 14, cd: 4, dmg: 2.1, shape: 'bolt', sprite: 'bolt', color: '#ffe066',
      speed: 880, aoe: 40, desc: 'A fast, hard crack of lightning.',
      detail: 'Deals 210% spell power on impact with a small shock burst.'
    },
    thunder_step: {
      name: 'Thunder Step', element: 'storm', dmgType: 'arcane', tier: 3, rarity: 'rare',
      mana: 20, cd: 9, dmg: 1.9, shape: 'dash', sprite: 'bolt', color: '#fff2b0',
      range: 280, radius: 105, desc: 'Become a streak of sky-fire and reappear striking.',
      detail: 'Blinks up to 280 distance, dealing 190% spell power where you land.'
    },
    static_snare: {
      name: 'Static Snare', element: 'storm', dmgType: 'arcane', tier: 2, rarity: 'rare',
      mana: 24, cd: 12, dmg: 0.5, shape: 'cloud', sprite: 'spark', color: '#ffe37a',
      radius: 140, duration: 3.5, interval: 0.7, slow: 0.55, slowMs: 900,
      desc: 'A field of clinging charge locks the ground down.',
      detail: 'A charged field deals 50% spell power per pulse and slows everything inside.'
    },

    /* ------------------------------ shadow ------------------------------ */
    shadow_bolt: {
      name: 'Shadow Bolt', element: 'shadow', dmgType: 'shadow', tier: 1, rarity: 'common',
      mana: 12, cd: 3, dmg: 1.8, shape: 'bolt', sprite: 'skull', color: '#a98bff',
      speed: 640, aoe: 38, desc: 'A knot of cold dark, thrown like a stone.',
      detail: 'Deals 180% spell power to the target and a little around it.'
    },
    shadow_burst: {
      name: 'Shadow Burst', element: 'shadow', dmgType: 'shadow', tier: 2, rarity: 'rare',
      mana: 26, cd: 8, dmg: 2.0, shape: 'nova', sprite: 'skull', color: '#9d7bf0',
      radius: 135, desc: 'Darkness detonates outward from you.',
      detail: 'Deals 200% spell power in a ring and leaves a pool of clinging shade.'
    },
    curse: {
      name: 'Curse', element: 'shadow', dmgType: 'shadow', tier: 2, rarity: 'rare',
      mana: 24, cd: 10, dmg: 0.7, shape: 'cloud', sprite: 'eye', color: '#b08cff',
      radius: 130, duration: 3, interval: 0.6, slow: 0.25, slowMs: 800,
      desc: 'A sigil of bad intent is written on the ground.',
      detail: 'Hexes an area for 3 seconds, dealing 70% spell power per pulse and slowing.'
    },
    dark_spikes: {
      name: 'Dark Spikes', element: 'shadow', dmgType: 'shadow', tier: 2, rarity: 'uncommon',
      mana: 24, cd: 7, dmg: 2.0, shape: 'spikes', sprite: 'spike', color: '#9b7be8',
      range: 330, count: 6, desc: 'Black thorns tear up through the floor.',
      detail: 'Six shadow spikes erupt toward the target, each dealing 200% spell power.'
    },
    shadow_dash: {
      name: 'Shadow Dash', element: 'shadow', dmgType: 'shadow', tier: 3, rarity: 'rare',
      mana: 22, cd: 8, dmg: 2.4, shape: 'dash', sprite: 'skull', color: '#8b6ae0',
      range: 300, radius: 110, desc: 'Slip through the dark and strike from behind it.',
      detail: 'Blinks up to 300 distance, leaving a shadow trail and dealing 240% spell power on arrival.'
    },
    void_rift: {
      name: 'Void Rift', element: 'shadow', dmgType: 'shadow', tier: 4, rarity: 'epic',
      mana: 38, cd: 14, dmg: 0.8, shape: 'vortex', sprite: 'void', color: '#8f6cff',
      radius: 155, duration: 2.6, interval: 0.4, pull: 110,
      desc: 'A hole opens and politely asks everything to fall in.',
      detail: 'A rift pulls enemies inward for 2.6 seconds, dealing 80% spell power per pulse.'
    },
    life_drain: {
      name: 'Life Drain', element: 'shadow', dmgType: 'shadow', tier: 3, rarity: 'rare',
      mana: 26, cd: 9, dmg: 2.2, shape: 'beam', sprite: 'eye', color: '#b26ae6',
      range: 480, healRatio: 0.45, desc: 'A thread of stolen life runs back to your hand.',
      detail: 'Deals 220% spell power in a beam and heals you for 45% of the damage.'
    },
    night_terror: {
      name: 'Night Terror', element: 'shadow', dmgType: 'shadow', tier: 4, rarity: 'epic',
      mana: 38, cd: 14, dmg: 2.8, shape: 'nova', sprite: 'skull', color: '#7d5ce0',
      radius: 165, desc: 'Every fear you have ever had, given a voice.',
      detail: 'Deals 280% spell power around you and leaves enemies shaken and slowed.'
    },

    /* ----------------------------- physical ----------------------------- */
    power_strike: {
      name: 'Power Strike', element: 'physical', dmgType: 'physical', tier: 1, rarity: 'common',
      mana: 8, cd: 4, dmg: 2.2, shape: 'cone', sprite: 'blade', color: '#ffe3ad',
      range: 120, angle: 1.1, desc: 'One heavy blow, all of your weight behind it.',
      detail: 'Deals 220% spell power in a short arc in front of you.'
    },
    blade_whirl: {
      name: 'Blade Whirl', element: 'physical', dmgType: 'physical', tier: 1, rarity: 'uncommon',
      mana: 18, cd: 8, dmg: 1.35, shape: 'nova', sprite: 'blade', color: '#d8e6ff',
      radius: 125, ticks: 2, desc: 'Two full turns, steel out.',
      detail: 'Two sweeping hits of 135% spell power around you.'
    },
    charge: {
      name: 'Charge', element: 'physical', dmgType: 'physical', tier: 2, rarity: 'uncommon',
      mana: 16, cd: 8, dmg: 1.7, shape: 'dash', sprite: 'fist', color: '#ffcf8a',
      range: 280, radius: 95, desc: 'Close the distance with your shoulder first.',
      detail: 'Rushes up to 280 distance and deals 170% spell power on impact.'
    },
    earthquake: {
      name: 'Earthquake', element: 'physical', dmgType: 'physical', tier: 3, rarity: 'rare',
      mana: 30, cd: 13, dmg: 2.4, shape: 'quake', sprite: 'stone', color: '#d8b184',
      radius: 185, delay: 420, slow: 0.35, slowMs: 1500,
      desc: 'You drive your weapon down and the ground answers.',
      detail: 'After a heartbeat, the ground breaks for 240% spell power and slows everything.'
    },
    circular_slash: {
      name: 'Circular Slash', element: 'physical', dmgType: 'physical', tier: 2, rarity: 'common',
      mana: 16, cd: 6, dmg: 1.9, shape: 'nova', sprite: 'blade', color: '#f2f6ff',
      radius: 135, desc: 'A clean circle cut at waist height.',
      detail: 'Deals 190% spell power to everything around you.'
    },
    rend: {
      name: 'Rend', element: 'physical', dmgType: 'physical', tier: 2, rarity: 'uncommon',
      mana: 14, cd: 5, dmg: 2.1, shape: 'cone', sprite: 'blade', color: '#ffb099',
      range: 140, angle: 0.9, bleed: true, desc: 'A tearing cut that keeps on hurting.',
      detail: 'Deals 210% spell power in an arc and leaves a bleeding wound.'
    },
    spear_thrust: {
      name: 'Spear Thrust', element: 'physical', dmgType: 'physical', tier: 3, rarity: 'rare',
      mana: 16, cd: 6, dmg: 2.6, shape: 'lance', sprite: 'blade', color: '#ffe6b8',
      range: 320, speed: 800, pierce: true, desc: 'A straight, unforgiving line of violence.',
      detail: 'Pierces everything in a line for 260% spell power.'
    },
    execute: {
      name: 'Execute', element: 'physical', dmgType: 'physical', tier: 4, rarity: 'epic',
      mana: 28, cd: 12, dmg: 3.2, shape: 'execute', sprite: 'blade', color: '#ff9a7a',
      range: 220, radius: 55, delay: 240, execute: true,
      desc: 'A finishing cut for a foe already losing.',
      detail: 'Deals 320% spell power, doubled against enemies below 30% health.'
    },
    shockwave: {
      name: 'Shockwave', element: 'physical', dmgType: 'physical', tier: 3, rarity: 'rare',
      mana: 24, cd: 9, dmg: 1.8, shape: 'wave', sprite: 'stone', color: '#e8c79a',
      range: 310, width: 120, speed: 560, slow: 0.3, slowMs: 900,
      desc: 'You hit the ground and the ground hits back.',
      detail: 'A shockwave travels forward for 180% spell power and staggers the hit.'
    },

    /* ------------------------------- light ------------------------------ */
    holy_lance: {
      name: 'Holy Lance', element: 'light', dmgType: 'light', tier: 3, rarity: 'rare',
      mana: 24, cd: 7, dmg: 2.4, shape: 'lance', sprite: 'sun', color: '#fff1b8',
      range: 540, speed: 900, pierce: true, desc: 'A spear of clean white light.',
      detail: 'Pierces a line for 240% spell power.'
    },
    radiant_burst: {
      name: 'Radiant Burst', element: 'light', dmgType: 'light', tier: 2, rarity: 'rare',
      mana: 26, cd: 9, dmg: 1.9, shape: 'nova', sprite: 'sun', color: '#ffe6a0',
      radius: 155, desc: 'Light breaks outward in every direction.',
      detail: 'Deals 190% spell power around you in a burst of dawn.'
    },
    healing_light: {
      name: 'Healing Light', element: 'light', dmgType: 'light', tier: 1, rarity: 'uncommon',
      mana: 30, cd: 16, dmg: 0, shape: 'heal', sprite: 'sun', color: '#b9f0c8',
      heal: 0.3, desc: 'Warm light knits what is torn.',
      detail: 'Restores 30% of your maximum health.'
    },
    sanctuary: {
      name: 'Sanctuary', element: 'light', dmgType: 'light', tier: 4, rarity: 'epic',
      mana: 40, cd: 22, dmg: 0, shape: 'barrier', sprite: 'sun', color: '#fff4c4',
      radius: 82, duration: 8, shield: 0.42, heal: 0.15,
      desc: 'A circle of consecrated ground, and you inside it.',
      detail: 'Shields you for 42% of maximum health for 8 seconds and heals 15% at once.'
    },

    /* ------------------------------ arcane ------------------------------ */
    arcane_beam: {
      name: 'Arcane Beam', element: 'arcane', dmgType: 'arcane', tier: 4, rarity: 'epic',
      mana: 30, cd: 10, dmg: 3.0, shape: 'beam', sprite: 'rune', color: '#c9a6ff',
      range: 560, desc: 'A sustained ray of pure, humming geometry.',
      detail: 'Deals 300% spell power along a beam.'
    },
    arcane_orb: {
      name: 'Arcane Orb', element: 'arcane', dmgType: 'arcane', tier: 3, rarity: 'rare',
      mana: 24, cd: 7, dmg: 2.3, shape: 'bolt', sprite: 'rune', color: '#d3b3ff',
      speed: 380, aoe: 95, desc: 'A slow sphere that detonates with a sound like a struck bell.',
      detail: 'Travels slowly and bursts for 230% spell power in a wide area.'
    },
    rune_mine: {
      name: 'Rune Mine', element: 'arcane', dmgType: 'arcane', tier: 3, rarity: 'rare',
      mana: 26, cd: 11, dmg: 3.0, shape: 'ground', sprite: 'rune', color: '#b895ff',
      radius: 115, delay: 900, desc: 'A trap written in the air, waiting to be stepped through.',
      detail: 'After a pause, the rune detonates for 300% spell power in its area.'
    },
    time_freeze: {
      name: 'Time Freeze', element: 'arcane', dmgType: 'arcane', tier: 5, rarity: 'legendary',
      mana: 40, cd: 18, dmg: 1.2, shape: 'nova', sprite: 'rune', color: '#bcd8ff',
      radius: 205, slow: 0.7, slowMs: 3200, desc: 'For a breath, the world forgets to move.',
      detail: 'Deals 120% spell power in a wide ring and slows everything almost to a stop.'
    },

    /* ------------------------------ nature ------------------------------ */
    poison_cloud: {
      name: 'Poison Cloud', element: 'poison', dmgType: 'poison', tier: 2, rarity: 'uncommon',
      mana: 24, cd: 10, dmg: 0.55, shape: 'cloud', sprite: 'leaf', color: '#a8d86a',
      radius: 135, duration: 3.2, interval: 0.55, desc: 'A green fog that gets into everything.',
      detail: 'A cloud deals 55% spell power per pulse for 3 seconds.'
    },
    thorn_vines: {
      name: 'Thorn Vines', element: 'poison', dmgType: 'poison', tier: 2, rarity: 'common',
      mana: 20, cd: 7, dmg: 1.6, shape: 'spikes', sprite: 'leaf', color: '#8fc060',
      range: 300, count: 5, slow: 0.3, slowMs: 1200,
      desc: 'Barbed vines whip up from the soil and hold fast.',
      detail: 'Vines erupt toward the target, each dealing 160% spell power and slowing.'
    },
    swarm: {
      name: 'Swarm', element: 'poison', dmgType: 'poison', tier: 3, rarity: 'rare',
      mana: 26, cd: 9, dmg: 0.45, shape: 'multi', sprite: 'leaf', color: '#b6e26a',
      count: 9, spread: 0.45, speed: 600, desc: 'A cloud of biting insects, hungry and personal.',
      detail: 'Nine stinging motes fly out, each dealing 45% spell power.'
    },
    venom_burst: {
      name: 'Venom Burst', element: 'poison', dmgType: 'poison', tier: 3, rarity: 'rare',
      mana: 24, cd: 8, dmg: 2.2, shape: 'ground', sprite: 'leaf', color: '#9ed45c',
      radius: 125, delay: 450, desc: 'A flask of black venom shatters underfoot.',
      detail: 'After a short delay, deals 220% spell power in a toxic splash.'
    }
  };

  const ids = Object.keys(SPELLS);
  const byId = {};
  ids.forEach((id) => {
    const s = SPELLS[id];
    s.id = id;
    s.scale = s.element === 'physical' ? 'physical' : 'magic';
    s.mana = Math.max(4, Math.round(s.mana));
    s.cd = Math.max(1.5, s.cd);
    byId[id] = s;
  });

  function list() { return ids.map((id) => byId[id]); }

  function rank(state, id) {
    const p = state && state.player;
    if (!p || !p.spells) return 0;
    return Math.max(0, Math.min(MAX_RANK, Math.round(p.spells[id] || 0)));
  }

  function isOwned(state, id) { return rank(state, id) > 0; }

  function power(state, sp) {
    const p = state && state.player;
    if (!p || !sp) return 0;
    const attrs = ROL.attributes ? ROL.attributes.totals(state, false) : { str: 0, int: 0 };
    const lvl = Math.max(1, p.level || 1);
    const stat = sp.scale === 'physical' ? (attrs.str || 0) * 2.05 : (attrs.int || 0) * 2.3;
    const r = rank(state, sp.id);
    const base = 16 + lvl * 2.35 + stat;
    /* A tempered codex sharpens its own spell only. Equipment rarity and
       weapon upgrades never enter this number. */
    const forged = ROL.forge ? ROL.forge.skillMods(state, sp.id).dmg : 1;
    return Math.round(base * (1 + 0.14 * Math.max(0, r - 1)) * forged * 10) / 10;
  }

  /* Learning consumes a codex. A duplicate raises the rank instead of being
     wasted, which keeps every drop meaningful deep into a chronicle. */
  function learn(state, id) {
    const sp = byId[id];
    if (!sp) return { ok: false, reason: 'missing' };
    const p = state.player;
    p.spells = p.spells || {};
    const cur = rank(state, id);
    if (cur >= MAX_RANK) return { ok: false, reason: 'max', spell: sp };
    p.spells[id] = cur + 1;
    let slot = -1;
    if (cur === 0) {
      normalizeLoadout(state);
      const at = p.loadout.indexOf(null);
      if (at >= 0) { p.loadout[at] = id; slot = at; }
    }
    return { ok: true, spell: sp, rank: p.spells[id], fresh: cur === 0, slot };
  }

  function normalizeLoadout(state) {
    const p = state && state.player;
    if (!p) return [null, null, null, null];
    if (!Array.isArray(p.loadout)) p.loadout = [null, null, null, null];
    const out = p.loadout.slice(0, 4);
    while (out.length < 4) out.push(null);
    const seen = {};
    p.loadout = out.map((id) => {
      if (!id || seen[id] || !byId[id] || !isOwned(state, id)) return null;
      seen[id] = true;
      return id;
    });
    return p.loadout;
  }

  /* Every spell has a codex item so it can exist in the satchel like any
     other drop. The codex is consumed on learning; a second copy raises rank. */
  const TOME_TINT = {
    fire: '#ff8a3c', frost: '#9fe3ff', storm: '#ffe066', shadow: '#a98bff',
    physical: '#ffe3ad', light: '#ffe6a0', arcane: '#c9a6ff', poison: '#a8d86a'
  };
  if (ROL.items && ROL.items.register) {
    ids.forEach((id) => {
      const sp = SPELLS[id];
      ROL.items.register({
        id: 'tome_' + id,
        name: sp.name + ' Codex',
        kind: 'skill', rarity: sp.rarity, price: 40 + sp.tier * 45,
        spell: id, tint: TOME_TINT[sp.element] || '#cfcabd',
        desc: sp.detail,
        stack: false
      });
    });
  }

  const skills = {
    DB: SPELLS,
    SPELLS,
    MAX_RANK,
    RANK_LABEL,
    list,
    get(id) { return byId[id] || null; },
    all() { return list(); },
    byElement(el) { return list().filter((s) => s.element === el); },
    byTier(t) { return list().filter((s) => s.tier === t); },
    rank,
    mastery(state, id) { return rank(state, id); },
    isOwned,
    isUnlocked(state, id) { return isOwned(state, id); },
    owned(state) { return list().filter((s) => isOwned(state, s.id)); },
    activeOwned(state) { return this.owned(state); },
    power,
    learn,
    tomeId(id) { return 'tome_' + id; },
    spellFromTome(itemId) { return itemId && itemId.indexOf('tome_') === 0 ? byId[itemId.slice(5)] : null; },
    rarityForTier(tier) {
      return ({ 1: 'common', 2: 'uncommon', 3: 'rare', 4: 'epic', 5: 'legendary' })[tier] || 'common';
    },
    normalizeLoadout,
    slot(state, index) {
      const slots = normalizeLoadout(state);
      const id = slots[index];
      return id && isOwned(state, id) ? id : null;
    },
    setSlot(state, index, id) {
      const i = Number(index);
      if (!(i >= 0 && i < 4)) return false;
      normalizeLoadout(state);
      if (id) {
        if (!byId[id] || !isOwned(state, id)) return false;
        state.player.loadout = state.player.loadout.map((x) => (x === id ? null : x));
      }
      state.player.loadout[i] = id || null;
      return true;
    },
    equipFree(state, id) {
      if (!id || !byId[id] || !isOwned(state, id)) return false;
      const slots = normalizeLoadout(state);
      if (slots.includes(id)) return true;
      const i = slots.indexOf(null);
      if (i < 0) return false;
      slots[i] = id;
      return true;
    },
    /* Passive tree mods are gone with the classes; the hook stays so old
       saves and older callers still get a clean, empty answer. */
    passiveMods() { return null; },
    skillPoints() { return 0; },
    resetTree() { return 0; }
  };

  ROL.skills = skills;
  ROL.spells = skills;
})();
