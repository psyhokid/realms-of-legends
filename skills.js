/* Active arts, four class skill trees and the four-slot active loadout. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const SKILLS = {
    /* ---------------- common arts ---------------- */
    cleave: {
      id: 'cleave', name: 'Cleave', level: 1, mana: 8, cd: 4.0,
      desc: 'A wide sweeping cut that strikes every foe around you.',
      detail: 'Deals 150% physical attack damage in a full circle.',
      dmg: 1.5, radius: 98, dmgType: 'physical',
      icon: '<path d="M4 18C8 8 14 5 21 4c-1 7-4 12-13 14"/><path d="M4 20l4-4"/>'
    },
    emberbolt: {
      id: 'emberbolt', name: 'Emberbolt', level: 2, mana: 12, cd: 3.2,
      desc: 'Hurl a shard of living flame at a distant enemy.',
      detail: 'Deals 200% fire attack damage on impact and burns nearby foes.',
      dmg: 2.0, speed: 660, dmgType: 'fire',
      icon: '<path d="M13 2c2 4 6 5 6 10a6 6 0 01-12 0c0-3 2-4 2-7 2 1 3 2 4 4 1-3 0-5 0-7z"/><path d="M12 14a2 2 0 104 0"/>'
    },
    mend: {
      id: 'mend', name: 'Mending Light', level: 4, mana: 26, cd: 16,
      desc: 'Draw warm light into your wounds and close them.',
      detail: 'Restores 35% of maximum health.',
      heal: 0.35,
      icon: '<path d="M12 21s-7-4.6-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.4-7 10-7 10z"/><path d="M12 9v6M9 12h6"/>'
    },
    whirlwind: {
      id: 'whirlwind', name: 'Whirlwind', level: 6, mana: 20, cd: 9,
      desc: 'Become a storm of steel, cutting everything nearby twice.',
      detail: 'Two hits of 90% physical attack damage in a wide ring.',
      dmg: 0.9, radius: 112, dmgType: 'physical',
      icon: '<path d="M4 12a8 8 0 018-8c3 0 5 2 5 4s-2 4-4 4-3-1-3-2.5"/><path d="M20 12a8 8 0 01-8 8c-3 0-5-2-5-4s2-4 4-4 3 1 3 2.5"/>'
    },
    starfall: {
      id: 'starfall', name: 'Starfall', level: 8, mana: 34, cd: 14,
      desc: 'Call a shard of the night sky down upon your enemies.',
      detail: 'Deals 320% arcane attack damage in a large area at your aim.',
      dmg: 3.2, radius: 150, dmgType: 'arcane',
      icon: '<path d="M12 2l2.2 6.4L21 10l-5.4 4 1.7 7-5.3-3.6L6.7 21l1.7-7L3 10l6.8-1.6z"/>'
    },

    /* ---------------- warrior tree ---------------- */
    iron_bulwark: {
      id: 'iron_bulwark', name: 'Iron Bulwark', level: 1, mana: 24, cd: 18,
      desc: 'Wrap yourself in unyielding steel, closing wounds and turning aside blows.',
      detail: 'Restores 22% health and grants 2.4 seconds of invulnerability.',
      shape: 'guard', heal: 0.22, invuln: 2.4,
      icon: '<path d="M12 2l8 3v6c0 5-3.4 9.2-8 11-4.6-1.8-8-6-8-11V5z"/><path d="M8 12l3 3 5-6"/>'
    },
    rending_arc: {
      id: 'rending_arc', name: 'Rending Arc', level: 1, mana: 18, cd: 7,
      desc: 'A brutal crescent of steel that tears through everything close.',
      detail: 'Deals 240% physical attack damage in a wide ring.',
      dmg: 2.4, radius: 112, dmgType: 'physical', shape: 'melee',
      icon: '<path d="M3 18C7 7 14 4 22 3c-1 8-5 14-16 15"/><path d="M3 21l5-5M9 4l3 3M5 9l3 3"/>'
    },
    battle_roar: {
      id: 'battle_roar', name: 'Battle Roar', level: 1, mana: 22, cd: 12,
      desc: 'A command that shakes the field, breaking nearby foes and steadying you.',
      detail: 'Deals 130% physical attack damage around you and restores 10% health.',
      dmg: 1.3, radius: 140, dmgType: 'physical', shape: 'nova', heal: 0.1,
      icon: '<path d="M4 9c4-3 12-3 16 0M4 15c4 3 12 3 16 0"/><path d="M12 3v18"/><path d="M8 6l4 3 4-3M8 18l4-3 4 3"/>'
    },

    /* ---------------- mage tree ---------------- */
    firestorm: {
      id: 'firestorm', name: 'Firestorm', level: 1, mana: 36, cd: 13,
      desc: 'Break the sky open and pour living flame onto a chosen place.',
      detail: 'Deals 300% fire attack damage in a large area after a short delay.',
      dmg: 3.0, radius: 150, dmgType: 'fire', shape: 'ground', delay: 450,
      icon: '<path d="M12 2c2 4 5 5 5 9a5 5 0 01-10 0c0-2 1-3 2-4 1 2 2 2 3 3 1-2 0-5 0-8z"/><path d="M4 17h16M6 21h12"/>'
    },
    frost_nova: {
      id: 'frost_nova', name: 'Frost Nova', level: 1, mana: 28, cd: 11,
      desc: 'Release a ring of killing cold from your feet.',
      detail: 'Deals 180% frost attack damage around you.',
      dmg: 1.8, radius: 145, dmgType: 'frost', shape: 'nova',
      icon: '<path d="M12 2v20M3 7l18 10M21 7L3 17"/><path d="M9 4l3 2 3-2M9 20l3-2 3 2"/>'
    },
    storm_chain: {
      id: 'storm_chain', name: 'Storm Chain', level: 1, mana: 30, cd: 9,
      desc: 'Loose three forks of storm light that hunt across the field.',
      detail: 'Three projectiles, each dealing 145% arcane attack damage.',
      dmg: 1.45, dmgType: 'arcane', shape: 'volley', count: 3, spread: 0.17, speed: 700,
      icon: '<path d="M13 2L5 13h6l-1 9 9-12h-6z"/>'
    },

    /* ---------------- assassin tree ---------------- */
    shadowstep: {
      id: 'shadowstep', name: 'Shadowstep', level: 1, mana: 16, cd: 8,
      desc: 'Vanish through the space between heartbeats and strike from behind.',
      detail: 'Blinks up to 200 distance and deals 200% physical attack damage nearby.',
      dmg: 2.0, radius: 90, range: 200, dmgType: 'physical', shape: 'blink',
      icon: '<path d="M4 20L19 5"/><path d="M12 4h8v8"/><path d="M6 12l6 6"/>'
    },
    venom_burst: {
      id: 'venom_burst', name: 'Venom Burst', level: 1, mana: 24, cd: 10,
      desc: 'Shatter a flask of black venom beneath your enemies.',
      detail: 'Deals 190% physical attack damage as poison in a small area.',
      dmg: 1.9, radius: 105, dmgType: 'poison', scale: 'physical', shape: 'ground', delay: 500,
      icon: '<path d="M9 3h6M10 3v5l-4 8a4 4 0 003.6 5h4.8A4 4 0 0018 16l-4-8V3"/><path d="M8 15c2-1 4 1 8 0"/>'
    },
    death_mark: {
      id: 'death_mark', name: 'Death Mark', level: 1, mana: 26, cd: 12,
      desc: 'Mark a soul for the final cut. Distance offers no mercy.',
      detail: 'A shadow projectile dealing 310% physical attack damage on impact.',
      dmg: 3.1, dmgType: 'shadow', scale: 'physical', shape: 'projectile', speed: 820,
      icon: '<circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><path d="M9 9l6 6M15 9l-6 6"/>'
    },

    /* ---------------- ranger tree ---------------- */
    piercing_shot: {
      id: 'piercing_shot', name: 'Piercing Shot', level: 1, mana: 20, cd: 7,
      desc: 'A full-draw arrow meant to find the seam in any armour.',
      detail: 'Deals 260% physical attack damage with a fast, heavy arrow.',
      dmg: 2.6, dmgType: 'physical', shape: 'projectile', speed: 980,
      icon: '<path d="M3 20L20 4M13 4h7v7"/><path d="M5 14l5 5"/>'
    },
    snare_trap: {
      id: 'snare_trap', name: 'Snare Trap', level: 1, mana: 22, cd: 12,
      desc: 'Set a hidden ring of teeth and cord where the enemy will step.',
      detail: 'After a pause, deals 170% physical attack damage in the marked area.',
      dmg: 1.7, radius: 115, dmgType: 'physical', shape: 'ground', delay: 750,
      icon: '<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3L6.3 17.7"/>'
    },
    hawk_volley: {
      id: 'hawk_volley', name: 'Hawk Volley', level: 1, mana: 32, cd: 14,
      desc: 'Five arrows leave the string as one, sweeping a wide arc.',
      detail: 'Fires five arrows, each dealing 120% physical attack damage.',
      dmg: 1.2, dmgType: 'physical', shape: 'volley', count: 5, spread: 0.14, speed: 850,
      icon: '<path d="M3 20C6 10 13 4 21 3c-1 8-5 15-15 17"/><path d="M5 18l4-4M11 4l3 3M4 11l3 3"/>'
    }
  };

  const NODES = {
    iron_hide: {
      id: 'iron_hide', kind: 'passive', cost: 1, name: 'Iron Hide',
      desc: 'Scarred skin and stubborn bone. Maximum health rises by 8%.',
      icon: '<path d="M12 2l8 3v6c0 5-3.4 9.2-8 11-4.6-1.8-8-6-8-11V5z"/><path d="M8 12h8M12 8v8"/>',
      passive: { hpPct: 0.08 }
    },
    iron_bulwark: { id: 'iron_bulwark', kind: 'active', cost: 2, parent: 'iron_hide', req: { vit: 12 } },
    keen_edge: {
      id: 'keen_edge', kind: 'passive', cost: 1, name: 'Keen Edge',
      desc: 'Every blow finds a weaker line. Physical power rises by 6%.',
      icon: '<path d="M14.5 3.5L20 9l-8.5 8.5-2-2L18 7"/><path d="M9.5 15.5L4 21"/>',
      passive: { physicalPct: 0.06 }
    },
    rending_arc: { id: 'rending_arc', kind: 'active', cost: 2, parent: 'keen_edge', req: { str: 14 } },
    unyielding: {
      id: 'unyielding', kind: 'passive', cost: 1, name: 'Unyielding',
      desc: 'You bend, but do not break. Defence rises by 10%.',
      icon: '<path d="M12 21s-7-4.6-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.4-7 10-7 10z"/><path d="M9 12l2 2 4-5"/>',
      passive: { defPct: 0.1 }
    },
    battle_roar: { id: 'battle_roar', kind: 'active', cost: 2, parent: 'unyielding', req: { str: 8, vit: 10 } },

    inner_flame: {
      id: 'inner_flame', kind: 'passive', cost: 1, name: 'Inner Flame',
      desc: 'The fire answers sooner. Magic power rises by 6%.',
      icon: '<path d="M13 2c2 4 6 5 6 10a6 6 0 01-12 0c0-3 2-4 2-7 2 1 3 2 4 4 1-3 0-5 0-7z"/>',
      passive: { magicPct: 0.06 }
    },
    firestorm: { id: 'firestorm', kind: 'active', cost: 2, parent: 'inner_flame', req: { int: 14 } },
    deep_well: {
      id: 'deep_well', kind: 'passive', cost: 1, name: 'Deep Well',
      desc: 'A deeper reserve behind every spell. Maximum mana rises by 12%.',
      icon: '<path d="M12 3c4 5 6 7 6 10a6 6 0 01-12 0c0-3 2-5 6-10z"/><path d="M9 13h6"/>',
      passive: { mpPct: 0.12 }
    },
    frost_nova: { id: 'frost_nova', kind: 'active', cost: 2, parent: 'deep_well', req: { int: 10, spi: 8 } },
    storm_focus: {
      id: 'storm_focus', kind: 'passive', cost: 1, name: 'Storm Focus',
      desc: 'Stillness before the strike. Critical chance rises by 4%.',
      icon: '<path d="M13 2L5 13h6l-1 9 9-12h-6z"/><circle cx="19" cy="5" r="2"/>',
      passive: { crit: 0.04 }
    },
    storm_chain: { id: 'storm_chain', kind: 'active', cost: 2, parent: 'storm_focus', req: { int: 12, per: 8 } },

    night_veil: {
      id: 'night_veil', kind: 'passive', cost: 1, name: 'Night Veil',
      desc: 'The dark closes around you. Dodge chance rises by 4%.',
      icon: '<path d="M19 15A8 8 0 019 5a8 8 0 1010 10z"/><path d="M17 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>',
      passive: { dodge: 0.04 }
    },
    shadowstep: { id: 'shadowstep', kind: 'active', cost: 2, parent: 'night_veil', req: { agi: 14 } },
    cruel_eye: {
      id: 'cruel_eye', kind: 'passive', cost: 1, name: 'Cruel Eye',
      desc: 'You see where the wound will open. Critical chance rises by 5%.',
      icon: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
      passive: { crit: 0.05 }
    },
    venom_burst: { id: 'venom_burst', kind: 'active', cost: 2, parent: 'cruel_eye', req: { per: 10, agi: 10 } },
    swift_death: {
      id: 'swift_death', kind: 'passive', cost: 1, name: 'Swift Death',
      desc: 'Finish it before it answers. Physical power rises by 8%.',
      icon: '<path d="M4 20L19 5"/><path d="M14 4h6v6"/><path d="M9 7l8 8"/>',
      passive: { physicalPct: 0.08 }
    },
    death_mark: { id: 'death_mark', kind: 'active', cost: 2, parent: 'swift_death', req: { per: 14 } },

    steady_aim: {
      id: 'steady_aim', kind: 'passive', cost: 1, name: 'Steady Aim',
      desc: 'Breath, string and target become one. Critical chance rises by 4%.',
      icon: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
      passive: { crit: 0.04 }
    },
    piercing_shot: { id: 'piercing_shot', kind: 'active', cost: 2, parent: 'steady_aim', req: { per: 14 } },
    pathfinder: {
      id: 'pathfinder', kind: 'passive', cost: 1, name: 'Pathfinder',
      desc: 'No ground is too rough. Movement speed rises by 6%.',
      icon: '<path d="M4 20C7 14 6 9 10 5c3-3 7-2 9 0"/><path d="M4 20l5-1M10 5l2 5"/>',
      passive: { speedPct: 0.06 }
    },
    snare_trap: { id: 'snare_trap', kind: 'active', cost: 2, parent: 'pathfinder', req: { agi: 10, per: 8 } },
    wild_heart: {
      id: 'wild_heart', kind: 'passive', cost: 1, name: 'Wild Heart',
      desc: 'The old wilds lend their endurance. Maximum health rises by 10%.',
      icon: '<path d="M12 21s-7-4.6-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.4-7 10-7 10z"/><path d="M12 9c2-2 4-1 5 1-2 0-3 1-5 3-2-2-3-3-5-3 1-2 3-3 5-1z"/>',
      passive: { hpPct: 0.1 }
    },
    hawk_volley: { id: 'hawk_volley', kind: 'active', cost: 2, parent: 'wild_heart', req: { agi: 12, per: 12 } }
  };

  const TREES = [
    {
      id: 'warrior', name: 'Discipline of Iron', branches: [
        { id: 'bulwark', name: 'Bulwark', nodes: ['iron_hide', 'iron_bulwark'] },
        { id: 'blade', name: 'Bladecraft', nodes: ['keen_edge', 'rending_arc'] },
        { id: 'command', name: 'Command', nodes: ['unyielding', 'battle_roar'] }
      ]
    },
    {
      id: 'mage', name: 'Discipline of Flame', branches: [
        { id: 'flame', name: 'Flame', nodes: ['inner_flame', 'firestorm'] },
        { id: 'frost', name: 'Frost', nodes: ['deep_well', 'frost_nova'] },
        { id: 'storm', name: 'Storm', nodes: ['storm_focus', 'storm_chain'] }
      ]
    },
    {
      id: 'assassin', name: 'Discipline of Shadow', branches: [
        { id: 'shadow', name: 'Shadow', nodes: ['night_veil', 'shadowstep'] },
        { id: 'venom', name: 'Venom', nodes: ['cruel_eye', 'venom_burst'] },
        { id: 'execution', name: 'Execution', nodes: ['swift_death', 'death_mark'] }
      ]
    },
    {
      id: 'ranger', name: 'Discipline of the Wild', branches: [
        { id: 'marksman', name: 'Marksman', nodes: ['steady_aim', 'piercing_shot'] },
        { id: 'trapper', name: 'Traps', nodes: ['pathfinder', 'snare_trap'] },
        { id: 'beast', name: 'Wild Heart', nodes: ['wild_heart', 'hawk_volley'] }
      ]
    }
  ];

  const TREE_BY_ID = {};
  const BRANCH_BY_NODE = {};
  TREES.forEach((tree) => {
    TREE_BY_ID[tree.id] = tree;
    tree.branches.forEach((branch) => {
      branch.nodes.forEach((id) => { BRANCH_BY_NODE[id] = { tree, branch }; });
    });
  });

  function node(id) {
    const meta = NODES[id];
    if (!meta) return null;
    if (meta.kind === 'active') {
      const s = SKILLS[id];
      if (!s) return null;
      return {
        id, kind: 'active', cost: meta.cost, parent: meta.parent || null,
        req: meta.req || {}, name: s.name, desc: s.desc, detail: s.detail,
        icon: s.icon, mana: s.mana, cd: s.cd, skill: s
      };
    }
    return Object.assign({}, meta, { kind: 'passive', req: meta.req || {} });
  }

  function taught(state) {
    const p = state && state.player;
    if (!p.taught || !Array.isArray(p.taught)) p.taught = [];
    return p.taught;
  }

  const skills = {
    DB: SKILLS,
    TREES,
    list() { return Object.values(SKILLS).sort((a, b) => (a.level - b.level) || a.name.localeCompare(b.name)); },
    commonList() { return Object.values(SKILLS).filter((s) => !NODES[s.id]).sort((a, b) => a.level - b.level); },
    activeOwned(state) {
      return this.list().filter((s) => this.isUnlocked(state, s.id));
    },
    get(id) { return SKILLS[id] || null; },
    tree(id) { return TREE_BY_ID[id] || null; },
    branchOf(id) { return BRANCH_BY_NODE[id] || null; },
    node,
    isTree(id) { return !!(NODES[id] && NODES[id].kind === 'active'); },
    isPassive(id) { return !!(NODES[id] && NODES[id].kind === 'passive'); },
    unlocked(state) {
      return this.list().filter((s) => this.isUnlocked(state, s.id));
    },
    isUnlocked(state, id) {
      const known = taught(state);
      if (known.includes(id)) return true;
      const s = SKILLS[id];
      if (!s) return false;
      if (NODES[id]) return false;
      return state.player.level >= s.level;
    },
    mastery(state, id) {
      return (state.player.mastery && state.player.mastery[id]) || 0;
    },
    masteryCost(state, id) {
      const rank = this.mastery(state, id);
      if (rank >= 5) return null;
      return 90 + rank * 70;
    },
    learnCost(state, id) {
      const s = SKILLS[id];
      if (!s || NODES[id]) return null;
      return 120 + s.level * 45;
    },
    nextUnlock(state) {
      const lvl = state.player.level;
      return this.commonList().find((s) => s.level > lvl) || null;
    },

    skillSpent(state) {
      return taught(state).reduce((sum, id) => {
        const n = NODES[id];
        return sum + (n ? n.cost : 0);
      }, 0);
    },
    skillPoints(state) {
      if (!state || !state.player) return 0;
      return Math.max(0, Math.max(1, state.player.level || 1) - this.skillSpent(state));
    },
    skillTotal(state) {
      return Math.max(1, state.player.level || 1);
    },
    requirements(state, id) {
      const n = NODES[id];
      if (!n || !n.req) return [];
      const totals = ROL.attributes ? ROL.attributes.totals(state, true) : {};
      return Object.keys(n.req).map((key) => ({
        key, need: n.req[key], have: totals[key] || 0, met: (totals[key] || 0) >= n.req[key]
      }));
    },
    canLearn(state, id) {
      const n = NODES[id];
      if (!n) return { ok: false, reason: 'missing' };
      if (this.isUnlocked(state, id)) return { ok: false, reason: 'known' };
      if (n.parent && !this.isUnlocked(state, n.parent)) return { ok: false, reason: 'prereq' };
      if (this.skillPoints(state) < n.cost) return { ok: false, reason: 'points' };
      const reqs = this.requirements(state, id);
      if (reqs.some((r) => !r.met)) return { ok: false, reason: 'attr', reqs };
      return { ok: true, reason: '' };
    },
    learn(state, id) {
      const check = this.canLearn(state, id);
      if (!check.ok) return check;
      const list = taught(state);
      list.push(id);
      return { ok: true };
    },
    resetTree(state) {
      const list = taught(state);
      let removed = 0;
      const keep = [];
      list.forEach((id) => {
        if (NODES[id]) {
          removed += 1;
          if (state.player.mastery) delete state.player.mastery[id];
        } else keep.push(id);
      });
      state.player.taught = keep;
      if (Array.isArray(state.player.loadout)) {
        state.player.loadout = state.player.loadout.map((id) => (id && NODES[id] ? null : id));
      }
      return removed;
    },
    passiveMods(state) {
      const out = { hpPct: 0, mpPct: 0, physicalPct: 0, magicPct: 0, defPct: 0, crit: 0, dodge: 0, speedPct: 0 };
      const known = taught(state);
      known.forEach((id) => {
        const n = NODES[id];
        if (!n || !n.passive) return;
        Object.keys(n.passive).forEach((key) => {
          out[key] = (out[key] || 0) + n.passive[key];
        });
      });
      return out;
    },

    normalizeLoadout(state) {
      const p = state && state.player;
      if (!p) return [null, null, null, null];
      if (!Array.isArray(p.loadout)) {
        p.loadout = [null, null, null, null];
        const owned = this.activeOwned(state).slice(0, 4);
        owned.forEach((s, i) => { p.loadout[i] = s.id; });
      }
      // Older chronicles stored five quick slots. Keep the first four and
      // discard only the surplus slot, so every learned art remains available
      // in the trainer's selection.
      const out = p.loadout.slice(0, 4);
      while (out.length < 4) out.push(null);
      const seen = {};
      p.loadout = out.map((id) => {
        if (!id || seen[id] || !this.get(id) || !this.isUnlocked(state, id)) return null;
        seen[id] = true;
        return id;
      });
      return p.loadout;
    },
    setSlot(state, index, id) {
      const i = Number(index);
      if (!(i >= 0 && i < 4)) return false;
      this.normalizeLoadout(state);
      if (id) {
        if (!this.get(id) || !this.isUnlocked(state, id)) return false;
        state.player.loadout = state.player.loadout.map((x) => (x === id ? null : x));
      }
      state.player.loadout[i] = id || null;
      return true;
    },
    equipFree(state, id) {
      if (!id || !this.get(id) || !this.isUnlocked(state, id)) return false;
      const slots = this.normalizeLoadout(state);
      if (slots.includes(id)) return true;
      const i = slots.indexOf(null);
      if (i < 0) return false;
      slots[i] = id;
      return true;
    },
    slot(state, index) {
      const slots = this.normalizeLoadout(state);
      const id = slots[index];
      return id && this.isUnlocked(state, id) ? id : null;
    }
  };

  ROL.skills = skills;
})();
