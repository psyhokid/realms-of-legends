/* World layout — Emberfall and the lands beyond. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const WIDTH = 2400;
  const HEIGHT = 1800;

  const regions = [
    { id: 'emberfall', name: 'Emberfall', cx: 400, cy: 1040, r: 270, color: '#3a2f24' },
    { id: 'whisperwood', name: 'Whisperwood', cx: 1160, cy: 620, r: 520, color: '#1d3329' },
    { id: 'cinder', name: 'Cinder Wastes', cx: 1840, cy: 1360, r: 470, color: '#3a2a24' },
    { id: 'void', name: 'The Void Gate', cx: 2080, cy: 300, r: 300, color: '#241f38' }
  ];

  const paths = [
    { pts: [[420, 1060], [700, 980], [880, 860], [1080, 720], [1300, 610], [1490, 500]], w: 34 },
    { pts: [[1080, 720], [1300, 880], [1520, 1060], [1740, 1220], [1960, 1330]], w: 30 },
    { pts: [[420, 990], [560, 760], [820, 520], [1180, 380], [1600, 300], [1960, 300], [2160, 330]], w: 26 },
    { pts: [[420, 1060], [420, 1300], [640, 1460], [900, 1520]], w: 20 }
  ];

  function distToSeg(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const wx = px - ax, wy = py - ay;
    const t = Math.max(0, Math.min(1, (wx * vx + wy * vy) / (vx * vx + vy * vy || 1)));
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
  }

  function distToPaths(x, y) {
    let best = 9999;
    for (const p of paths) {
      for (let i = 0; i < p.pts.length - 1; i++) {
        const a = p.pts[i], b = p.pts[i + 1];
        best = Math.min(best, distToSeg(x, y, a[0], a[1], b[0], b[1]));
      }
    }
    return best;
  }

  function mulberry(seed) {
    let t = seed;
    return function () {
      t |= 0; t = (t + 0x6d2b79f5) | 0;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  const rnd = mulberry(20261212);

  const props = [];
  const trees = [];

  // Forest trees
  let guard = 0;
  while (trees.length < 62 && guard < 3000) {
    guard++;
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd()) * 500;
    const x = 1160 + Math.cos(a) * r;
    const y = 620 + Math.sin(a) * r * 0.86;
    if (x < 240 || x > 1600 || y < 120 || y > 1080) continue;
    if (distToPaths(x, y) < 58) continue;
    if (Math.hypot(x - 1490, y - 470) < 120) continue;
    if (trees.some((t) => Math.hypot(t.x - x, t.y - y) < 62)) continue;
    trees.push({ x, y });
  }
  trees.forEach((t, i) => {
    props.push({ type: i % 3 === 0 ? 'tree_b' : 'tree_a', x: t.x, y: t.y, scale: 0.86 + rnd() * 0.4, solid: { w: 30, h: 20, oy: 0 }, sway: true, seed: rnd() * 6 });
  });

  // A handful of lone trees in the meadow
  [[690, 1230], [260, 1300], [980, 1150], [160, 760], [840, 320], [520, 380], [1650, 980], [1180, 1610]].forEach((p, i) => {
    props.push({ type: i % 2 ? 'tree_b' : 'tree_a', x: p[0], y: p[1], scale: 0.9 + rnd() * 0.3, solid: { w: 30, h: 20 }, sway: true, seed: rnd() * 6 });
  });

  // Wastes rocks
  for (let i = 0; i < 30; i++) {
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd()) * 440;
    const x = 1840 + Math.cos(a) * r;
    const y = 1360 + Math.sin(a) * r * 0.9;
    if (x < 1450 || y < 950) continue;
    if (distToPaths(x, y) < 46) continue;
    if (Math.hypot(x - 1960, y - 1330) < 110) continue;
    props.push({ type: rnd() > 0.55 ? 'rock_b' : 'rock_a', x, y, scale: 0.7 + rnd() * 0.7, solid: { w: 34, h: 20 }, seed: rnd() * 6 });
  }

  // Ruins near the void gate
  for (let i = 0; i < 9; i++) {
    const x = 1880 + rnd() * 440;
    const y = 180 + rnd() * 330;
    if (distToPaths(x, y) < 50) continue;
    props.push({ type: 'pillar', x, y, scale: 0.8 + rnd() * 0.5, solid: { w: 28, h: 18 }, seed: rnd() * 6 });
  }

  // Bushes and flowers (no collision)
  for (let i = 0; i < 46; i++) {
    const x = 200 + rnd() * 2000;
    const y = 150 + rnd() * 1500;
    if (distToPaths(x, y) < 34) continue;
    const inForest = Math.hypot((x - 1160) / 1, (y - 620) / 0.9) < 520;
    const inWaste = Math.hypot((x - 1840), (y - 1360)) < 460;
    if (inWaste) continue;
    props.push({
      type: inForest ? (rnd() > 0.5 ? 'bush' : 'fern') : (rnd() > 0.55 ? 'bush' : 'flowers'),
      x, y, scale: 0.7 + rnd() * 0.6, seed: rnd() * 6, sway: true
    });
  }

  // Emberfall village
  const houses = [
    { kind: 'house_a', x: 300, y: 930, scale: 1.05 },
    { kind: 'house_b', x: 560, y: 930, scale: 1.0 },
    { kind: 'house_c', x: 300, y: 1180, scale: 1.0 },
    { kind: 'house_a', x: 590, y: 1180, scale: 0.95, flip: true }
  ];
  houses.forEach((h) => props.push({ type: h.kind, x: h.x, y: h.y, scale: h.scale, flip: h.flip, solid: { w: 148, h: 46, oy: -10 } }));
  props.push({ type: 'well', x: 430, y: 1120, scale: 1, solid: { w: 52, h: 26 } });
  props.push({ type: 'stall', x: 520, y: 1060, scale: 1, solid: { w: 100, h: 30 } });
  props.push({ type: 'campfire', x: 380, y: 1080, scale: 1, glow: true, light: 0xff8a4c });
  props.push({ type: 'fence', x: 210, y: 1080, scale: 1, solid: { w: 12, h: 10 } });
  props.push({ type: 'fence', x: 660, y: 1040, scale: 1, solid: { w: 12, h: 10 } });
  props.push({ type: 'sign', x: 700, y: 960, scale: 1, solid: { w: 14, h: 10 } });

  const npcs = [
    { id: 'maren', name: 'Elder Maren', role: 'Keeper of Emberfall', x: 352, y: 1024, tex: 'npc_maren', quest: true },
    { id: 'brann', name: 'Brann Coalfist', role: 'Smith & Merchant', x: 540, y: 1100, tex: 'npc_brann', shop: true }
  ];

  const portals = [
    { id: 'hollow_barrow', x: 1490, y: 470, name: 'Hollow Barrow', color: 0x9b86ff },
    { id: 'cinder_crypt', x: 1960, y: 1330, name: 'Cinder Crypt', color: 0xff8a4c },
    { id: 'void_sanctum', x: 2160, y: 330, name: 'Void Sanctum', color: 0xb28cf5 }
  ];

  const shrines = [
    { id: 'shrine_village', x: 470, y: 990, name: 'Shrine of the Hearth' },
    { id: 'shrine_waste', x: 1700, y: 1470, name: 'Shrine of Cinders' },
    { id: 'shrine_wood', x: 1240, y: 500, name: 'Shrine of Roots' }
  ];

  const spawns = [
    { type: 'gloom_wolf', x: 900, y: 830, level: 2, r: 70 },
    { type: 'gloom_wolf', x: 760, y: 700, level: 1, r: 60 },
    { type: 'gloom_wolf', x: 1080, y: 780, level: 2, r: 70 },
    { type: 'gloom_wolf', x: 1180, y: 520, level: 3, r: 80 },
    { type: 'gloom_wolf', x: 980, y: 420, level: 3, r: 70 },
    { type: 'gloom_wolf', x: 1380, y: 700, level: 3, r: 80 },
    { type: 'thornback', x: 1290, y: 590, level: 3, r: 55 },
    { type: 'thornback', x: 1520, y: 800, level: 4, r: 55 },
    { type: 'gloom_wolf', x: 620, y: 1420, level: 1, r: 70 },
    { type: 'gloom_wolf', x: 860, y: 1500, level: 2, r: 70 },
    { type: 'ash_imp', x: 1700, y: 1240, level: 5, r: 70 },
    { type: 'ash_imp', x: 1900, y: 1500, level: 6, r: 70 },
    { type: 'ash_imp', x: 2120, y: 1280, level: 6, r: 70 },
    { type: 'stone_sentinel', x: 1800, y: 1450, level: 6, r: 50 },
    { type: 'stone_sentinel', x: 2020, y: 1180, level: 5, r: 50 },
    { type: 'stone_sentinel', x: 2140, y: 1560, level: 7, r: 50 },
    { type: 'barrow_wisp', x: 1720, y: 420, level: 4, r: 80 },
    { type: 'barrow_wisp', x: 1960, y: 520, level: 5, r: 80 }
  ];

  function regionAt(x, y) {
    for (const r of regions) {
      if (Math.hypot(x - r.cx, y - r.cy) < r.r) return r;
    }
    return { id: 'meadow', name: 'The Green Reach', color: '#26362b' };
  }

  const world = {
    WIDTH, HEIGHT, regions, paths, props, npcs, portals, shrines, spawns,
    playerStart: { x: 452, y: 1240 },
    regionAt, distToPaths,
    portalById(id) { return portals.find((p) => p.id === id); },
    npcById(id) { return npcs.find((n) => n.id === id); }
  };

  ROL.world = world;
})();
