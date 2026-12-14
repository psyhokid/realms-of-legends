/* Dorn's forge. Upgrades belong to the item that was tempered, never to a
   slot or to the hero, so swapping gear never carries a bonus across. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const MAX = 5;
  /* One rare material per tempering step, drawn from deeper and deeper
     dungeons. Common rune shards are the everyday cost. */
  const RARE_STEPS = ['forest_amber', 'grave_iron', 'frost_crystal', 'ember_core'];

  function forged(state) {
    const p = state && state.player;
    if (!p) return {};
    if (!p.forged || typeof p.forged !== 'object') p.forged = {};
    return p.forged;
  }

  function keyOf(kind, id) {
    return (kind === 'skill' ? 'spell:' : '') + String(id || '');
  }

  function level(state, kind, id) {
    if (!state || !id) return 0;
    const raw = forged(state)[keyOf(kind, id)];
    const n = Math.round(Number(raw) || 0);
    return Math.max(0, Math.min(MAX, n));
  }

  function definition(kind, id) {
    if (kind === 'skill') return ROL.skills && ROL.skills.get ? ROL.skills.get(id) : null;
    return ROL.items && ROL.items.get ? ROL.items.get(id) : null;
  }

  /* Generated gear carries its tier in the id; hand-written pieces fall
     back to their rarity, which keeps costs sensible for both. */
  function tierOf(def) {
    if (!def) return 1;
    if (Number.isFinite(Number(def.tier))) return Math.max(1, Math.min(5, Number(def.tier)));
    const parts = String(def.id || '').split('_');
    const tier = Number(parts[parts.length - 2]);
    if (parts[0] === 'g' && Number.isFinite(tier)) return Math.max(1, tier + 1);
    const order = (ROL.items && ROL.items.RARITY_ORDER) || [];
    const at = order.indexOf(def.rarity);
    return Math.max(1, at + 1);
  }

  function cost(state, kind, id) {
    const lvl = level(state, kind, id);
    if (lvl >= MAX) return null;
    const def = definition(kind, id);
    if (!def) return null;
    const order = (ROL.items && ROL.items.RARITY_ORDER) || [];
    const rIdx = Math.max(0, order.indexOf(def.rarity));
    const tier = tierOf(def);
    const gold = Math.round((45 + tier * 30 + rIdx * 35) * Math.pow(1.85, lvl));
    const mats = [{ id: 'rune_shard', qty: lvl + 1 }];
    const next = lvl + 1;
    if (next >= 2) {
      const rare = RARE_STEPS[Math.min(RARE_STEPS.length - 1, next - 2)];
      mats.push({ id: rare, qty: next >= 5 ? 2 : 1 });
    }
    return { level: lvl, next, max: MAX, gold, mats };
  }

  function missing(state, c) {
    const out = [];
    if (!c) return out;
    if (state.player.gold < c.gold) out.push({ id: 'gold', need: c.gold, have: state.player.gold });
    c.mats.forEach((m) => {
      const have = ROL.items.count(state.player.inv, m.id);
      if (have < m.qty) out.push({ id: m.id, need: m.qty, have });
    });
    return out;
  }

  function upgrade(state, kind, id) {
    const c = cost(state, kind, id);
    if (!c) return { ok: false, reason: 'max' };
    if (missing(state, c).length) return { ok: false, reason: 'resources', cost: c };
    state.player.gold -= c.gold;
    c.mats.forEach((m) => ROL.items.remove(state.player.inv, m.id, m.qty));
    const store = forged(state);
    const key = keyOf(kind, id);
    store[key] = c.next;
    return { ok: true, level: c.next, cost: c };
  }

  /* Forge bonuses are computed from the item's own base stats, so a rare
     weapon gains more absolute attack than a common one without ever
     touching spell damage. */
  function weaponBonus(def, lvl) {
    if (!def || !def.stats || !lvl) return 0;
    return Math.round(((def.stats.atk || 0) * 0.08 * lvl + 1.5 * lvl) * 10) / 10;
  }

  function armorBonus(def, lvl) {
    if (!def || !def.stats || !lvl) return 0;
    return Math.round(((def.stats.def || 0) * 0.07 * lvl + 0.8 * lvl) * 10) / 10;
  }

  function skillMods(state, id) {
    const lvl = level(state, 'skill', id);
    return { level: lvl, dmg: 1 + 0.05 * lvl, cd: 1 - 0.02 * lvl };
  }

  function auraMods(state, auraId) {
    const lvl = level(state, 'aura', auraId);
    return { level: lvl, dmg: 1 + 0.06 * lvl, cd: 1 - 0.015 * lvl, radius: 1 + 0.03 * lvl };
  }

  function skillCd(state, id, base) {
    return Math.round((Number(base) || 0) * skillMods(state, id).cd * 10) / 10;
  }

  function auraCd(state, auraId, base) {
    return Math.round((Number(base) || 0) * auraMods(state, auraId).cd * 10) / 10;
  }

  ROL.forge = {
    MAX,
    level,
    cost,
    missing,
    upgrade,
    skillCd,
    auraCd,
    canUpgrade(state, kind, id) {
      const c = cost(state, kind, id);
      return !!c && missing(state, c).length === 0;
    },
    weaponBonus,
    armorBonus,
    skillMods,
    auraMods
  };
})();
