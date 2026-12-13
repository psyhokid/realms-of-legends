/* Four starting callings — a beginning advantage, never a limit on what can be learned. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const CLASSES = [
    {
      id: 'warrior',
      name: 'Warrior',
      role: 'Steel and endurance',
      blurb: 'A shield between the dark and the people behind you. Slow to fall, heavy to answer.',
      perks: [
        'High health and defence',
        'Heavy physical strikes',
        'Chance to counter melee blows'
      ],
      bonuses: { hp: 42, def: 4, atk: 1, physical: 0.08, counter: 0.12 },
      icon: '<path d="M12 2l8 3v6c0 5-3.4 9.2-8 11-4.6-1.8-8-6-8-11V5z"/><path d="M12 7v7M9 10h6"/>'
    },
    {
      id: 'mage',
      name: 'Mage',
      role: 'Flame and hidden lore',
      blurb: 'Knowledge sharpened into fire. Fragile, but the world bends around a spoken word.',
      perks: [
        'Extra mana and magic power',
        'Elemental arts hit harder',
        'More casts before the well runs dry'
      ],
      bonuses: { mp: 38, magic: 0.18, atk: 0.4 },
      icon: '<path d="M12 2c4 5 6.5 8.2 6.5 11.5A6.5 6.5 0 015.5 14c0-2 1-3.8 3-6 0 2 1 3.2 2.2 3.4C11.2 8.8 11.4 5.5 12 2z"/><path d="M12 14c1.4 1.7 2 2.7 2 3.8a2 2 0 11-4 0c0-1.1.6-2.1 2-3.8z"/>'
    },
    {
      id: 'assassin',
      name: 'Assassin',
      role: 'Shadow and precision',
      blurb: 'The strike that lands before the warning. Speed, precision and a short way out.',
      perks: [
        'Higher critical chance',
        'Faster movement',
        'Shorter dash recovery'
      ],
      bonuses: { crit: 0.075, speed: 15, dashCooldown: 0.95 },
      icon: '<path d="M4 20L18 6"/><path d="M14 4h6v6"/><path d="M9 7l8 8"/><path d="M4 20l4.5-1.2"/>'
    },
    {
      id: 'ranger',
      name: 'Ranger',
      role: 'Bow and cunning',
      blurb: 'Distance is the safest armour. Every arrow finds the seam in the plate.',
      perks: [
        'Basic attacks fire arrows',
        'Long reach and sure aim',
        'Heightened critical eye'
      ],
      bonuses: { ranged: true, crit: 0.035, speed: 6, physical: 0.04 },
      icon: '<path d="M4 20C4 10.5 10.5 4 20 4"/><path d="M4 20L19 5"/><path d="M6.5 16.5l2 2M9.8 13.2l2 2M13.1 9.9l2 2"/>'
    }
  ];

  const byId = {};
  CLASSES.forEach((c) => { byId[c.id] = c; });

  ROL.classes = {
    list() { return CLASSES.slice(); },
    get(id) { return byId[id] || null; },
    name(id) { const c = byId[id]; return c ? c.name : 'Wanderer'; },
    role(id) { const c = byId[id]; return c ? c.role : ''; }
  };
})();
