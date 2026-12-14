/* Central statistics ledger. Everything shown in the chronicle is derived
   from these counters; no screen invents a number of its own. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const NUMERIC = [
    'kills', 'eliteKills', 'bossKills', 'deaths', 'playtime',
    'damageDealt', 'damageTaken', 'hits', 'critHits', 'maxHit',
    'itemsFound', 'legendaryFound', 'mythicFound'
  ];

  function blankTraining() {
    const now = Date.now();
    return {
      damage: 0, hits: 0, crits: 0, maxHit: 0, bestDps: 0,
      seconds: 0, skills: {}, startedAt: now, lastHitAt: now
    };
  }

  function normalize(state) {
    if (!state) return null;
    state.stats = state.stats && typeof state.stats === 'object' ? state.stats : {};
    const s = state.stats;
    NUMERIC.forEach((k) => {
      s[k] = typeof s[k] === 'number' && isFinite(s[k]) ? Math.max(0, s[k]) : 0;
    });
    if (!s.training || typeof s.training !== 'object') s.training = blankTraining();
    const t = s.training;
    ['damage', 'hits', 'crits', 'maxHit', 'bestDps', 'seconds', 'startedAt', 'lastHitAt'].forEach((k) => {
      t[k] = typeof t[k] === 'number' && isFinite(t[k]) ? Math.max(0, t[k]) : 0;
    });
    if (!t.startedAt) t.startedAt = Date.now();
    if (!t.lastHitAt) t.lastHitAt = t.startedAt;
    if (!t.skills || typeof t.skills !== 'object' || Array.isArray(t.skills)) t.skills = {};
    Object.keys(t.skills).forEach((k) => {
      const v = t.skills[k];
      if (!v || typeof v !== 'object') { delete t.skills[k]; return; }
      v.damage = typeof v.damage === 'number' && isFinite(v.damage) ? Math.max(0, v.damage) : 0;
      v.hits = typeof v.hits === 'number' && isFinite(v.hits) ? Math.max(0, v.hits) : 0;
      v.maxHit = typeof v.maxHit === 'number' && isFinite(v.maxHit) ? Math.max(0, v.maxHit) : 0;
      v.crits = typeof v.crits === 'number' && isFinite(v.crits) ? Math.max(0, v.crits) : 0;
    });
    return s;
  }

  function stateOf(scene) {
    return (scene && scene.state) || (ROL.state && ROL.state.data) || null;
  }

  function dealt(scene, amount, opts) {
    const st = stateOf(scene);
    if (!st || !(amount > 0)) return;
    const s = normalize(st);
    const dmg = Math.round(amount);
    s.damageDealt += dmg;
    s.hits += 1;
    if (opts && opts.crit) s.critHits += 1;
    if (dmg > s.maxHit) s.maxHit = dmg;
    if (scene && scene.runSummary) {
      scene.runSummary.damageDealt = (scene.runSummary.damageDealt || 0) + dmg;
    }
  }

  function taken(scene, amount) {
    const st = stateOf(scene);
    if (!st || !(amount > 0)) return;
    const s = normalize(st);
    const dmg = Math.round(amount);
    s.damageTaken += dmg;
    if (scene && scene.runSummary) {
      scene.runSummary.damageTaken = (scene.runSummary.damageTaken || 0) + dmg;
    }
  }

  function kill(scene, kind) {
    const st = stateOf(scene);
    if (!st) return;
    const s = normalize(st);
    if (kind === 'boss') s.bossKills += 1;
    else if (kind === 'elite') { s.eliteKills += 1; s.kills += 1; }
    else s.kills += 1;
    if (scene && scene.runSummary) {
      if (kind === 'boss') scene.runSummary.bossKills = (scene.runSummary.bossKills || 0) + 1;
      else if (kind === 'elite') scene.runSummary.eliteKills = (scene.runSummary.eliteKills || 0) + 1;
      else scene.runSummary.normalKills = (scene.runSummary.normalKills || 0) + 1;
    }
  }

  function itemFound(scene, id, qty) {
    const st = stateOf(scene);
    if (!st || !id) return;
    const item = ROL.items && ROL.items.get ? ROL.items.get(id) : null;
    if (!item) return;
    const n = Math.max(1, Math.round(qty || 1));
    const s = normalize(st);
    s.itemsFound += n;
    if (item.rarity === 'legendary') s.legendaryFound += n;
    if (item.rarity === 'mythic') s.mythicFound += n;
    if (scene && scene.runSummary) {
      scene.runSummary.itemsFound = (scene.runSummary.itemsFound || 0) + n;
      if (item.rarity === 'legendary') scene.runSummary.legendaryFound = (scene.runSummary.legendaryFound || 0) + n;
      if (item.rarity === 'mythic') scene.runSummary.mythicFound = (scene.runSummary.mythicFound || 0) + n;
    }
  }

  function training(scene, amount, opts) {
    const st = stateOf(scene);
    if (!st || !(amount > 0)) return;
    const s = normalize(st);
    const dmg = Math.round(amount);
    const tag = (opts && opts.skill) || 'weapon';
    const c = s.training;
    const now = Date.now();
    /* Time counts only while the hero is actually training: each hit adds
       the gap since the previous one, capped so a break does not poison DPS. */
    if (c.hits === 0) c.seconds = 0.8;
    else if (c.lastHitAt) c.seconds += Math.min(3, Math.max(0.15, (now - c.lastHitAt) / 1000));
    c.lastHitAt = now;
    if (!c.startedAt) c.startedAt = now;
    c.damage += dmg;
    c.hits += 1;
    if (opts && opts.crit) c.crits += 1;
    if (dmg > c.maxHit) c.maxHit = dmg;
    if (!c.skills[tag]) c.skills[tag] = { damage: 0, hits: 0, maxHit: 0, crits: 0 };
    const sk = c.skills[tag];
    sk.damage += dmg;
    sk.hits += 1;
    if (opts && opts.crit) sk.crits += 1;
    if (dmg > sk.maxHit) sk.maxHit = dmg;
    const dps = c.damage / Math.max(0.5, c.seconds);
    if (dps > c.bestDps) c.bestDps = Math.round(dps * 10) / 10;
  }

  function resetTraining(scene) {
    const st = stateOf(scene);
    if (!st) return;
    const s = normalize(st);
    s.training = blankTraining();
    if (scene && typeof scene.resetTraining === 'function') scene.resetTraining();
  }

  function playtime(seconds) {
    const total = Math.max(0, Math.floor(seconds || 0));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) return h + 'h ' + m + 'm';
    if (m > 0) return m + 'm ' + s + 's';
    return s + 's';
  }

  function currentDps(state, stats) {
    if (!stats) return 0;
    const style = ROL.items && ROL.items.equippedStyle ? ROL.items.equippedStyle(state) : null;
    const cooldown = Math.max(0.18, (style && style.cd ? style.cd : 0.78) / (stats.attackSpeed || 1));
    const power = style && style.scale === 'magic' ? stats.magicPower : stats.physicalPower;
    const mult = (style && style.mult) || 1;
    const critMult = stats.critMult || 1.85;
    const average = power * mult * (1 + (stats.crit || 0) * (critMult - 1));
    return Math.round((average / cooldown) * 10) / 10;
  }

  ROL.statbook = {
    normalize, blankTraining, dealt, taken, kill, itemFound,
    training, resetTraining, playtime, currentDps
  };
})();
