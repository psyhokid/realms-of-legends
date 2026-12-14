/* Elyria's interface: the merchant, the forge, the trainers, the vault and the gate. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const nf = (n) => String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  function goldLine(st) {
    return `${nf(st.player.gold)} gold in your purse`;
  }

  function priceRow(icon, name, desc, right) {
    return `<div class="shop-row"><span class="item-glyph">${icon}</span>
      <div class="sinfo"><div class="sname">${name}</div><div class="sdesc">${desc}</div></div>${right}</div>`;
  }

  function refreshScene(ui) {
    const st = ui.state();
    if (ui.scene && ui.scene.player && ui.scene.player.refreshStats) ui.scene.player.refreshStats();
    if (st && ui.scene && ui.scene.player) {
      st.player.hp = Math.min(st.player.hp, ui.scene.player.maxHp);
      st.player.mp = Math.min(st.player.mp, ui.scene.player.maxMp);
    }
    if (st) ROL.save.write(st);
    ui.updateHUD();
  }

  /* Ilya trades in draughts only. Gear, codices and auras are found in the
     wild or tempered at Dorn's forge; they are never sold for coin. */
  const CITY_STOCK = ['potion_hp', 'potion_mp', 'elixir'];

  const render = {
    merchant(ui) {
      const st = ui.state();
      const stock = CITY_STOCK;
      const rows = stock.map((id) => {
        const it = ROL.items.get(id);
        if (!it) return '';
        const can = st.player.gold >= it.price;
        return `<div class="shop-row">
          <span class="item-glyph ${ROL.items.rarityClass(id)}">${ROL.items.svg(id)}</span>
          <div class="sinfo"><div class="sname ${ROL.items.rarityClass(id)}">${it.name}</div><div class="sdesc">${it.desc}</div></div>
          <div class="price"><span class="coin"></span>${nf(it.price)}</div>
          <button class="btn btn-sm" data-buy="${id}" ${can ? '' : 'disabled'}>Buy</button>
        </div>`;
      }).join('');

      const sellRows = st.player.inv.map((slot) => {
        const it = ROL.items.get(slot.id);
        if (!it || !it.price) return '';
        const value = Math.max(1, Math.floor(it.price / 2));
        return `<div class="shop-row">
          <span class="item-glyph ${ROL.items.rarityClass(slot.id)}">${ROL.items.svg(slot.id)}</span>
          <div class="sinfo"><div class="sname ${ROL.items.rarityClass(slot.id)}">${it.name}${slot.q > 1 ? ` × ${slot.q}` : ''}</div><div class="sdesc">${it.kind === 'consumable' ? 'Draught' : it.kind === 'material' ? 'Material' : it.kind === 'skill' ? 'Codex' : it.kind === 'aura' ? 'Aura' : 'Gear'}</div></div>
          <div class="price"><span class="coin"></span>${nf(value)}</div>
          <button class="btn btn-sm btn-ghost" data-sell="${slot.id}">Sell</button>
        </div>`;
      }).join('') || '<p class="panel-sub">Nothing in your pack is worth coin to Ilya.</p>';

      return ui.head('Merchant of Elyria', 'Ilya Voss', goldLine(st)) +
        `<p class="dialog-text" style="min-height:0;font-size:17px">Draughts, bandages and a fair price for what you haul back. Ilya does not trade in steel or spells — those are earned on the road, or tempered at the forge.</p>
        <h3 class="panel-sub" style="margin-top:14px;color:#e3b667">Wares</h3>
        <div class="shop-list">${rows}</div>
        <h3 class="panel-sub" style="margin-top:18px;color:#e3b667">Sell from your pack</h3>
        <div class="shop-list">${sellRows}</div>
        <div class="panel-foot"><span class="hint">Prices are fixed. Ilya has a family.</span>
        <div class="panel-actions"><button class="btn btn-sm btn-ghost" data-close>Leave</button></div></div>`;
    },

    blacksmith(ui) {
      const st = ui.state();
      const eq = st.player.equip || {};
      const forge = ROL.forge;
      const ru = ROL.lang && ROL.lang.current === 'ru';

      const icon = (id) => `<img class="item-pix" src="${ROL.appearance ? ROL.appearance.itemIcon(id) : ''}" alt="">`;
      const matChip = (m) => {
        const def = ROL.items.get(m.id);
        const have = ROL.items.count(st.player.inv, m.id);
        const name = def ? def.name : m.id;
        return `<span class="forge-mat ${have >= m.qty ? '' : 'short'}" title="${name}" aria-label="${name}: ${have} of ${m.qty}">${icon(m.id)}<b>${have}/${m.qty}</b></span>`;
      };
      const bonusText = (kind, def, lvl) => {
        if (!lvl) return 'untempered';
        if (kind === 'weapon') return `+${forge.weaponBonus(def, lvl)} attack`;
        if (kind === 'armor') return `+${forge.armorBonus(def, lvl)} defence`;
        if (kind === 'aura') {
          return ru
            ? `ульта +${Math.round(6 * lvl)}% урона · −${Math.round(1.5 * lvl)}% перезарядки`
            : `ultimate +${Math.round(6 * lvl)}% damage · −${Math.round(1.5 * lvl)}% cooldown`;
        }
        return ru
          ? `+${Math.round(5 * lvl)}% урона · −${Math.round(2 * lvl)}% перезарядки`
          : `+${Math.round(5 * lvl)}% damage · −${Math.round(2 * lvl)}% cooldown`;
      };

      const row = (kind, id, def, label) => {
        if (!def) return '';
        const lvl = forge.level(st, kind, id);
        const c = forge.cost(st, kind, id);
        const can = c && forge.missing(st, c).length === 0;
        const right = !c
          ? '<span class="sold">Masterwork</span>'
          : `<div class="forge-cost"><span class="price"><span class="coin"></span>${nf(c.gold)}</span>
               <span class="forge-mats">${c.mats.map(matChip).join('')}</span></div>
             <button class="btn btn-sm" data-act="forge-item" data-kind="${kind}" data-id="${id}" ${can ? '' : 'disabled'}>Temper</button>`;
        return `<div class="shop-row forge-row">
          <span class="item-glyph ${ROL.items.rarityClass(id)}">${icon(id)}</span>
          <div class="sinfo"><div class="sname ${ROL.items.rarityClass(id)}">${def.name}</div>
            <div class="sdesc">${label} · temper ${lvl} of ${forge.MAX} · ${bonusText(kind, def, lvl)}</div></div>
          ${right}
        </div>`;
      };

      /* Every found piece can be tempered, not just what is currently worn.
         Equipped gear is listed first so the common case stays at the top. */
      const gearRows = [];
      const seen = {};
      const addGear = (id) => {
        if (!id || seen[id]) return;
        seen[id] = true;
        const def = ROL.items.get(id);
        if (!def) return;
        if (def.kind === 'weapon') gearRows.push(row('weapon', id, def, 'Weapon' + (eq.weapon === id ? ' · equipped' : '')));
        else if (def.kind === 'aura') gearRows.push(row('aura', id, def, 'Aura' + (eq.aura === id ? ' · equipped' : '')));
        else if (def.slot && def.slot !== 'weapon' && def.slot !== 'aura') {
          gearRows.push(row('armor', id, def, ROL.items.slotLabel(def.slot) + (eq[def.slot] === id ? ' · equipped' : '')));
        }
      };
      ['weapon', 'helmet', 'chest', 'gloves', 'boots', 'ring', 'amulet', 'aura'].forEach((slot) => addGear(eq[slot]));
      st.player.inv.forEach((entry) => addGear(entry.id));

      const learned = ROL.skills.list().filter((sp) => ROL.skills.isOwned(st, sp.id));
      const skillRows = learned.map((sp) => row('skill', sp.id, sp, 'Spell · ' + sp.element));

      return ui.head('The Forge', 'Dorn Hammerfall', goldLine(st)) +
        `<p class="dialog-text" style="min-height:0;font-size:17px">Tempering is not enchantment. It is patience, coal and a hammer that knows its work. Bring me the piece and the makings, and the rank stays with that piece alone.</p>
        <h3 class="panel-sub" style="margin-top:14px;color:#e3b667">Found equipment</h3>
        <div class="shop-list forge-list">${gearRows.join('') || '<p class="empty-note">No gear in your pack. Bring Dorn a piece worth the coal.</p>'}</div>
        <h3 class="panel-sub" style="margin-top:18px;color:#e3b667">Tempered spells</h3>
        <div class="shop-list forge-list">${skillRows.join('') || '<p class="empty-note">Learn a spell from a codex before I can sharpen it.</p>'}</div>
        <div class="stat-row" style="margin-top:14px"><span>Current attack</span><b>${ROL.progress.stats(st).atk}</b></div>
        <div class="stat-row" style="margin-top:6px"><span>Current defence</span><b>${ROL.progress.stats(st).def}</b></div>
        <div class="panel-foot"><span class="hint">Each rank belongs to the item you tempered. Rarity and name never change, and no second copy is made. The forge needs gold, rune shards and rarer materials from deeper dungeons.</span>
        <div class="panel-actions"><button class="btn btn-sm btn-ghost" data-close>Leave</button></div></div>`;
    },

    trainerSkills(ui) {
      const st = ui.state();
      const loadout = ROL.skills.normalizeLoadout(st);
      const owned = ROL.skills.list().filter((sp) => ROL.skills.isOwned(st, sp.id));
      const selects = loadout.map((id, i) => {
        const opts = ['<option value="">— Empty —</option>'].concat(owned.map((sp) => {
          const r = ROL.skills.rank(st, sp.id);
          return `<option value="${sp.id}" ${id === sp.id ? 'selected' : ''}>${sp.name}${r ? ' · ' + ROL.skills.RANK_LABEL[r] : ''}</option>`;
        })).join('');
        return `<label class="skill-slot-pick"><span class="slot-key">${i + 1}</span>
          <select data-skill-slot="${i}" aria-label="Active slot ${i + 1}">${opts}</select></label>`;
      }).join('');

      const codices = st.player.inv.filter((entry) => {
        const it = ROL.items.get(entry.id);
        return it && it.kind === 'skill';
      });
      const codexRows = codices.map((entry) => {
        const it = ROL.items.get(entry.id);
        const sp = ROL.skills.get(it.spell);
        if (!sp) return '';
        const r = ROL.skills.rank(st, sp.id);
        const max = r >= ROL.skills.MAX_RANK;
        return `<div class="shop-row">
          <span class="item-glyph ${ROL.items.rarityClass(it.id)}"><img class="item-pix" src="${ROL.appearance ? ROL.appearance.itemIcon(it.id) : ''}" alt=""></span>
          <div class="sinfo"><div class="sname">${it.name}${entry.q > 1 ? ' ×' + entry.q : ''}</div>
            <div class="sdesc">${sp.detail} ${r ? '· rank ' + ROL.skills.RANK_LABEL[r] : ''}</div></div>
          <button class="btn btn-sm" data-act="study-codex" data-id="${it.id}" ${max ? 'disabled' : ''}>${max ? 'Mastered' : r ? 'Raise rank' : 'Learn'}</button>
        </div>`;
      }).join('');

      const aura = ROL.auras ? ROL.auras.equipped(st) : null;
      const auraColor = aura
        ? (typeof aura.color === 'string' ? aura.color : '#e3b667') : '#5a5f6a';
      const ultCard = `<section class="ultimate-loadout">
          <div class="ultimate-loadout-icon" style="--ult:${auraColor}"><svg viewBox="0 0 24 24">${aura ? aura.icon : '<path d="M12 3v18M5 8h14M7 21h10"/>'}</svg></div>
          <div class="ultimate-loadout-copy"><span>Ultimate slot</span><h3>${aura ? aura.ult.name : 'No aura equipped'}</h3><p>${aura ? aura.ult.desc : 'Equip an aura in your satchel to unlock its ultimate. Without an aura there is no ultimate.'}</p></div>
          <div class="ultimate-loadout-meta"><b>Q</b><span class="sold">${aura ? aura.ult.mana + ' MP · ' + (ROL.forge ? ROL.forge.auraCd(st, aura.ult.auraId || aura.ult.id, aura.ult.cd) : aura.ult.cd) + 's' : 'Locked'}</span></div>
        </section>`;

      return ui.head('Hall of Arts', 'Veya Starweave', goldLine(st)) +
        `<p class="dialog-text" style="min-height:0;font-size:16px">No paths, no classes. Every art in the world is a codex waiting to be found, and any four can ride your hand at once. Bring me duplicates and I will deepen what you already know.</p>
        <section class="quick-loadout">
          <div class="quick-loadout-head"><div><h3>Active slots</h3><p>Choose four learned spells for the 1–4 keys.</p></div><span>${owned.length} spells known</span></div>
          <div class="skill-slot-grid">${selects}</div>
        </section>
        ${ultCard}
        <div class="shop-section-head"><h3>Your codices</h3><span>Learn or raise a rank</span></div>
        <div class="shop-list">${codexRows || '<p class="empty-note">No codices in your pack. They drop from enemies, and bosses guard the finest.</p>'}</div>
        <div class="shop-section-head"><h3>Where codices come from</h3><span>Found, never sold</span></div>
        <p class="empty-note">Veya keeps no stock for sale. Codices fall from enemies, elites and bosses; bring her what you find and she will teach or deepen it.</p>
        <div class="panel-foot"><span class="hint">Spell power comes from your attributes and the spell's rank — never from weapon rarity.</span>
        <div class="panel-actions"><button class="btn btn-sm btn-ghost" data-close>Leave</button></div></div>`;
    },

    trainerStats(ui) {
      const st = ui.state();
      const pts = ROL.progress.attrPoints(st);
      const attrs = ROL.attributes.normalize(st);
      const gear = ROL.attributes.gear(st);
      const totals = ROL.attributes.totals(st, true);
      const before = ROL.progress.stats(st, false);
      const after = ROL.progress.stats(st, true);
      const resetCost = ROL.attributes.resetCost(st);
      const spent = ROL.progress.attrSpent(st);
      const cards = ROL.attributes.list().map((a) => {
        const key = a.key;
        const gearBonus = gear[key] || 0;
        return `<article class="attr-card" style="--ac:${a.color}">
          <div class="attr-card-head">
            <span class="attr-icon"><svg viewBox="0 0 24 24">${a.icon}</svg></span>
            <span class="attr-title"><b>${a.name}</b><em>${a.short}</em></span>
            <strong class="attr-total">${totals[key] || 0}</strong>
          </div>
          <p class="attr-desc">${a.desc}</p>
          <div class="attr-card-foot">
            <span>Spent <b>${attrs[key] || 0}</b></span>
            <span class="${gearBonus ? 'has-gear' : ''}">Gear <b>+${gearBonus}</b></span>
            <button class="attr-plus" data-act="add-attr" data-attr="${key}" ${pts > 0 ? '' : 'disabled'} aria-label="Increase ${a.name}">+</button>
          </div>
        </article>`;
      }).join('');

      const pct = (v) => `${Math.round(v * 1000) / 10}%`;
      const one = (v) => (Math.round(v * 10) / 10).toFixed(1);
      const comparisons = [
        ['Health', before.maxHp, after.maxHp, (v) => Math.round(v)],
        ['Mana', before.maxMp, after.maxMp, (v) => Math.round(v)],
        ['Physical power', before.physicalPower, after.physicalPower, one],
        ['Magic power', before.magicPower, after.magicPower, one],
        ['Defense', before.def, after.def, one],
        ['Critical chance', before.crit, after.crit, pct],
        ['Attack speed', before.attackSpeed, after.attackSpeed, pct],
        ['Dodge chance', before.dodge, after.dodge, pct],
        ['Health regen', before.hpRegen, after.hpRegen, (v) => `${one(v)}/s`],
        ['Mana regen', before.mpRegen, after.mpRegen, (v) => `${one(v)}/s`]
      ].map(([label, from, to, fmt]) => {
        const diff = Math.round((to - from) * 1000) / 1000;
        const diffText = diff > 0 ? `+${fmt(diff)}` : (diff < 0 ? fmt(diff) : '—');
        return `<div class="cmp-card">
          <span>${label}</span>
          <div class="cmp-values"><b>${fmt(from)}</b><i>→</i><strong>${fmt(to)}</strong><em class="${diff > 0 ? 'up' : ''}">${diffText}</em></div>
        </div>`;
      }).join('');

      const resetText = resetCost === 0 ? 'This reset is free.' : `This reset costs ${resetCost} gold.`;
      const resetButton = spent > 0
        ? `<button class="btn btn-sm btn-ghost" data-act="reset-attrs">Reset path · ${resetCost === 0 ? 'Free' : resetCost + ' gold'}</button>`
        : '<span class="sold">Nothing to reset</span>';
      const resetPanel = ui.attrResetArmed ? `<div class="attr-reset-confirm">
          <div><b>Return every spent attribute point?</b><p><span>${resetText}</span> <span>Your equipment and levels are untouched.</span></p></div>
          <div class="attr-reset-actions">
            <button class="btn btn-sm btn-ghost" data-act="reset-attrs-cancel">Keep points</button>
            <button class="btn btn-sm" data-act="reset-attrs-confirm">Confirm reset</button>
          </div>
        </div>` : '';

      return ui.head('Hall of Paths', 'Kael Ironroot', `${pts} points unspent`) +
        `<p class="dialog-text attr-intro">Every scar is a lesson, but chosen training is better. Three points answer each level. Steel can lend its own strength — but only the path you choose is yours.</p>
        <div class="attr-points-banner">
          <div><span>Level</span><b>${st.player.level}</b></div>
          <div><span>Unspent points</span><b>${pts}</b></div>
          <div><span>Total earned</span><b>${st.player.level * 3}</b></div>
          <div><span>Resets</span><b>${Number(st.player.attrResets) || 0}</b></div>
        </div>
        <div class="attr-grid">${cards}</div>
        <div class="attr-compare-head">
          <div><h3>Final attributes</h3><p>What you carry, with and without the weight of your gear.</p></div>
          <div class="cmp-key"><span>Without gear</span><i>→</i><span>With gear</span></div>
        </div>
        <div class="cmp-grid">${comparisons}</div>
        ${resetPanel}
        <div class="panel-foot"><span class="hint">Resetting returns every spent point.</span>
        <div class="panel-actions">${resetButton}<button class="btn btn-sm btn-ghost" data-close>Leave</button></div>
        </div>`;
    },

    storage(ui) {
      const st = ui.state();
      if (!st.stash) st.stash = [];
      const stashRows = st.stash.map((slot) => {
        const it = ROL.items.get(slot.id);
        if (!it) return '';
        return `<div class="shop-row">
          <span class="item-glyph ${ROL.items.rarityClass(slot.id)}">${ROL.items.svg(slot.id)}</span>
          <div class="sinfo"><div class="sname ${ROL.items.rarityClass(slot.id)}">${it.name}${slot.q > 1 ? ` × ${slot.q}` : ''}</div><div class="sdesc">${it.kind === 'consumable' ? 'Draught' : it.kind}</div></div>
          <button class="btn btn-sm btn-ghost" data-act="stash-take" data-id="${slot.id}">Take</button>
        </div>`;
      }).join('') || '<p class="panel-sub">The vault is empty. It keeps what you cannot.</p>';

      const invRows = st.player.inv.map((slot) => {
        const it = ROL.items.get(slot.id);
        if (!it) return '';
        return `<div class="shop-row">
          <span class="item-glyph ${ROL.items.rarityClass(slot.id)}">${ROL.items.svg(slot.id)}</span>
          <div class="sinfo"><div class="sname ${ROL.items.rarityClass(slot.id)}">${it.name}${slot.q > 1 ? ` × ${slot.q}` : ''}</div><div class="sdesc">${it.kind === 'consumable' ? 'Draught' : it.kind}</div></div>
          <button class="btn btn-sm btn-ghost" data-act="stash-put" data-id="${slot.id}">Store</button>
        </div>`;
      }).join('') || '<p class="panel-sub">Your pack is empty.</p>';

      return ui.head('The Vault', 'Orin Vaultkeep', `${st.stash.length} of 40 vault slots`) +
        `<p class="dialog-text" style="min-height:0;font-size:17px">What you cannot carry, I will keep. Nothing walks out of this vault but by your word.</p>
        <h3 class="panel-sub" style="margin-top:10px;color:#e3b667">In the vault</h3>
        <div class="shop-list">${stashRows}</div>
        <h3 class="panel-sub" style="margin-top:18px;color:#e3b667">In your pack</h3>
        <div class="shop-list">${invRows}</div>
        <div class="panel-foot"><span class="hint">Stacks move whole. Equipment in the vault is safe from loss.</span>
        <div class="panel-actions"><button class="btn btn-sm btn-ghost" data-close>Leave</button></div></div>`;
    },

    portalMenu(ui) {
      const st = ui.state();
      const cards = ROL.dungeons.list().map((d) => {
        const open = ROL.dungeons.isUnlocked(st, d.id);
        const cleared = ROL.dungeons.cleared(st, d.id);
        const boss = ROL.enemyDefs[d.boss];
        const foes = ROL.dungeons.foes(d);
        const loot = ROL.dungeons.loot(d);
        const status = cleared ? 'Cleared' : (open ? 'Open' : 'Sealed');
        const cls = cleared ? 'is-cleared' : (open ? 'is-open' : 'is-locked');
        const art = ROL.previews ? ROL.previews.get(d.id) : '';
        return `<article class="dg-card ${cls}"${open ? ` data-act="portal-select" data-id="${d.id}" tabindex="0" role="button"` : ''}>
          <div class="dg-thumb">
            <img src="${art}" alt="" draggable="false">
            <span class="dg-status">${status}</span>
            <span class="dg-lv">Lv ${d.level}</span>
          </div>
          <div class="dg-body">
            <p class="dg-region">${d.region}</p>
            <h3 class="dg-name">${d.name}</h3>
            <p class="dg-tag">${d.tagline}</p>
            <div class="dg-lines">
              <p><span>Foes</span>${foes.join(' · ')}</p>
              <p><span>Guardian</span>${boss ? boss.name : 'Unknown'}</p>
              <p><span>Tribute</span>${d.reward.gold} gold · ${d.reward.xp} xp${loot.length ? ' · ' + loot.join(' · ') : ''}</p>
            </div>
            ${open ? '<span class="dg-go">Choose</span>' : `<p class="dg-lock">Sealed — ${ROL.dungeons.lockReason(st, d.id)}.</p>`}
          </div>
        </article>`;
      }).join('');
      const total = ROL.dungeons.list().length;
      return ui.head('The Gate', 'Dungeon Gate', total + ' thresholds, one choice') +
        `<p class="dialog-text dg-intro" style="min-height:0">The gate remembers every place you have bled in. ${total} doors hang in its light — some open, some still waiting for a name. Nothing opens until you choose it, and nothing follows you in.</p>
        <div class="dg-grid">${cards}</div>
        <div class="panel-foot"><span class="hint">Choose a threshold, or step back into Elyria.</span>
        <div class="panel-actions">
          <button class="btn btn-sm btn-ghost" data-close>Step back</button>
        </div></div>`;
    }
  };

  const actions = {
    'open-npc'(ui, data) {
      const npc = ROL.city && ROL.city.npcById(data.id);
      if (npc && npc.action) ui.openPanel(npc.action);
    },

    'forge-item'(ui, data) {
      const st = ui.state();
      const kind = data.kind === 'skill' || data.kind === 'aura' ? data.kind : (data.kind === 'armor' ? 'armor' : 'weapon');
      const def = kind === 'skill' ? ROL.skills.get(data.id) : ROL.items.get(data.id);
      if (!def) return;
      const res = ROL.forge.upgrade(st, kind, data.id);
      if (!res.ok) {
        ui.toast(res.reason === 'max' ? 'Already masterwork' : 'Not enough gold or materials', 'bad', 'coin');
        return;
      }
      ROL.audio.sfx('pickup');
      ui.toast(def.name + ' tempered to rank ' + res.level, 'gold', 'sword');
      refreshScene(ui);
      ui.openPanel('blacksmith');
    },

    'study-codex'(ui, data) {
      const st = ui.state();
      const it = ROL.items.get(data.id);
      if (!it || !it.spell) return;
      if (!ROL.items.has(st.player.inv, it.id)) return;
      const res = ROL.skills.learn(st, it.spell);
      if (!res || !res.ok) { ui.toast('Cannot learn this codex', 'bad', 'lock'); return; }
      ROL.items.remove(st.player.inv, it.id, 1);
      ROL.save.write(st);
      ROL.audio.sfx('skill');
      ui.toast((res.fresh ? 'Learned ' : 'Rank ' + res.rank + ' — ') + res.spell.name, 'gold', 'spark');
      refreshScene(ui);
      if (ui.scene && ui.scene.player) ui.syncSkillbar(ui.scene.player, st);
      ui.openPanel('trainerSkills');
    },

    'skill-view'(ui, data) {
      ui.skillView = data.view === 'common' ? 'common' : 'trees';
      ui.skillResetArmed = false;
      ui.openPanel('trainerSkills');
    },

    'skill-tree'(ui, data) {
      if (!ROL.skills.tree(data.tree)) return;
      ui.skillTree = data.tree;
      ui.skillResetArmed = false;
      ui.openPanel('trainerSkills');
    },

    'learn-tree'(ui, data) {
      const st = ui.state();
      const scroll = (ui.$ && ui.$.panel && ui.$.panel.scrollTop) || 0;
      const n = ROL.skills.node(data.id);
      if (!n) return;
      const res = ROL.skills.learn(st, data.id);
      if (!res.ok) {
        const msg = res.reason === 'points' ? 'Not enough skill points'
          : res.reason === 'prereq' ? 'Learn the branch root first'
          : res.reason === 'attr' ? 'Requirements not met' : 'Cannot learn this art';
        ui.toast(msg, 'bad', 'lock');
        return;
      }
      if (n.kind === 'active') ROL.skills.equipFree(st, data.id);
      ROL.audio.sfx('skill');
      ui.toast('Learned ' + n.name, 'gold', 'spark');
      refreshScene(ui);
      if (ui.scene && ui.scene.player) ui.syncSkillbar(ui.scene.player, st);
      ui.openPanel('trainerSkills');
      if (ui.$ && ui.$.panel) ui.$.panel.scrollTop = scroll;
    },

    'set-ultimate-slot'(ui, data) {
      const st = ui.state();
      const scroll = (ui.$ && ui.$.panel && ui.$.panel.scrollTop) || 0;
      if (!ROL.ultimates.equip(st, data.id || null)) return;
      ROL.save.write(st);
      ROL.audio.sfx('pickup');
      if (ui.scene && ui.scene.player) ui.syncSkillbar(ui.scene.player, st);
      ui.openPanel('trainerSkills');
      if (ui.$ && ui.$.panel) ui.$.panel.scrollTop = scroll;
    },

    'set-skill-slot'(ui, data) {
      const st = ui.state();
      const scroll = (ui.$ && ui.$.panel && ui.$.panel.scrollTop) || 0;
      const ok = ROL.skills.setSlot(st, data.slot, data.id || null);
      if (!ok) return;
      ROL.save.write(st);
      ROL.audio.sfx('pickup');
      if (ui.scene && ui.scene.player) ui.syncSkillbar(ui.scene.player, st);
      ui.openPanel('trainerSkills');
      if (ui.$ && ui.$.panel) ui.$.panel.scrollTop = scroll;
    },

    'reset-skill-tree'(ui) {
      const st = ui.state();
      if (ROL.skills.skillSpent(st) <= 0) { ui.toast('No tree points spent', 'bad', 'spark'); return; }
      ui.skillResetArmed = true;
      ui.openPanel('trainerSkills');
      setTimeout(() => {
        const box = ui.$ && ui.$.panel && ui.$.panel.querySelector('.skill-reset-confirm');
        if (box) box.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }, 60);
    },

    'reset-skill-tree-cancel'(ui) {
      const scroll = (ui.$ && ui.$.panel && ui.$.panel.scrollTop) || 0;
      ui.skillResetArmed = false;
      ui.openPanel('trainerSkills');
      if (ui.$ && ui.$.panel) ui.$.panel.scrollTop = scroll;
    },

    'reset-skill-tree-confirm'(ui) {
      const st = ui.state();
      const scroll = (ui.$ && ui.$.panel && ui.$.panel.scrollTop) || 0;
      const cost = 150;
      if (st.player.gold < cost) { ui.toast('Not enough gold', 'bad', 'coin'); return; }
      const removed = ROL.skills.resetTree(st);
      if (!removed) { ui.skillResetArmed = false; ui.openPanel('trainerSkills'); return; }
      st.player.gold -= cost;
      ui.skillResetArmed = false;
      ROL.audio.sfx('dodge');
      ui.toast('Skill path reset', 'good', 'spark');
      refreshScene(ui);
      if (ui.scene && ui.scene.player) ui.syncSkillbar(ui.scene.player, st);
      ui.openPanel('trainerSkills');
      if (ui.$ && ui.$.panel) ui.$.panel.scrollTop = scroll;
    },

    'learn-skill'(ui, data) {
      const st = ui.state();
      if (ROL.skills.isUnlocked(st, data.id)) return;
      const cost = ROL.skills.learnCost(st, data.id);
      if (st.player.gold < cost) { ui.toast('Not enough gold', 'bad', 'coin'); return; }
      st.player.gold -= cost;
      if (!st.player.taught) st.player.taught = [];
      st.player.taught.push(data.id);
      ROL.skills.equipFree(st, data.id);
      const s = ROL.skills.get(data.id);
      ROL.audio.sfx('skill');
      ui.toast('Learned ' + (s ? s.name : 'an art'), 'gold', 'spark');
      ROL.save.write(st);
      ui.updateHUD();
      if (ui.scene && ui.scene.player) ui.syncSkillbar(ui.scene.player, st);
      ui.openPanel('trainerSkills');
    },

    'mastery-skill'(ui, data) {
      const st = ui.state();
      const cost = ROL.skills.masteryCost(st, data.id);
      if (cost == null) return;
      if (st.player.gold < cost) { ui.toast('Not enough gold', 'bad', 'coin'); return; }
      if (!st.player.mastery) st.player.mastery = {};
      st.player.gold -= cost;
      st.player.mastery[data.id] = (st.player.mastery[data.id] || 0) + 1;
      ROL.audio.sfx('skill');
      ui.toast('Mastery raised to ' + st.player.mastery[data.id], 'gold', 'spark');
      ROL.save.write(st);
      ui.updateHUD();
      ui.openPanel('trainerSkills');
    },

    'reset-skills'(ui) {
      const st = ui.state();
      const ru = ROL.lang && ROL.lang.current === 'ru';
      const cost = 120;
      if (st.player.gold < cost) { ui.toast('Not enough gold', 'bad', 'coin'); return; }
      const ok = window.confirm(ru ? 'Сбросить изученные способности и мастерство за 120 золота?' : 'Forget taught arts and mastery for 120 gold?');
      if (!ok) return;
      st.player.gold -= cost;
      st.player.mastery = {};
      st.player.taught = [];
      ROL.audio.sfx('dodge');
      ui.toast('Arts reset', 'good', 'spark');
      ROL.save.write(st);
      ui.updateHUD();
      if (ui.scene && ui.scene.player) ui.syncSkillbar(ui.scene.player, st);
      ui.openPanel('trainerSkills');
    },

    'add-attr'(ui, data) {
      const st = ui.state();
      ui.attrResetArmed = false;
      if (!ROL.progress.addAttr(st, data.attr)) return;
      refreshScene(ui);
      ui.openPanel('trainerStats');
    },

    'reset-attrs'(ui) {
      const st = ui.state();
      if (ROL.progress.attrSpent(st) <= 0) return;
      ui.attrResetArmed = true;
      ui.openPanel('trainerStats');
    },

    'reset-attrs-cancel'(ui) {
      ui.attrResetArmed = false;
      ui.openPanel('trainerStats');
    },

    'reset-attrs-confirm'(ui) {
      const st = ui.state();
      if (ROL.progress.attrSpent(st) <= 0) return;
      const cost = ROL.attributes.resetCost(st);
      if (st.player.gold < cost) { ui.toast('Not enough gold', 'bad', 'coin'); return; }
      st.player.gold -= cost;
      ROL.progress.resetAttrs(st);
      ui.attrResetArmed = false;
      refreshScene(ui);
      ROL.audio.sfx('heal');
      ui.toast('Path reset', 'good', 'star');
      ui.openPanel('trainerStats');
    },

    'stash-put'(ui, data) {
      const st = ui.state();
      const idx = st.player.inv.findIndex((s) => s.id === data.id);
      if (idx < 0) return;
      const it = ROL.items.get(data.id);
      if (!it) return;
      if (!st.stash) st.stash = [];
      const dest = st.stash.find((s) => s.id === data.id && it.stack);
      const slot = st.player.inv[idx];
      if (dest) dest.q += slot.q;
      else {
        if (st.stash.length >= 40) { ui.toast('The vault is full', 'bad', 'bag'); return; }
        st.stash.push({ id: slot.id, q: slot.q });
      }
      st.player.inv.splice(idx, 1);
      ROL.audio.sfx('pickup');
      ui.toast('Stored ' + it.name, 'good', 'bag');
      ROL.save.write(st);
      ui.openPanel('storage');
    },

    'stash-take'(ui, data) {
      const st = ui.state();
      const idx = st.stash ? st.stash.findIndex((s) => s.id === data.id) : -1;
      if (idx < 0) return;
      const slot = st.stash[idx];
      const it = ROL.items.get(slot.id);
      if (!it) return;
      if (!ROL.items.add(st.player.inv, slot.id, slot.q)) { ui.toast('Your pack is full', 'bad', 'bag'); return; }
      st.stash.splice(idx, 1);
      ROL.audio.sfx('pickup');
      ui.toast('Retrieved ' + it.name, 'good', 'bag');
      ROL.save.write(st);
      ui.openPanel('storage');
    },

    'portal-select'(ui, data) {
      const d = ROL.dungeons.get(data.id);
      if (!d) return;
      ui.showPortal(d);
    },

    'travel-world'(ui) {
      ui.closePanel(true);
      if (ROL.game && ROL.game.travelWorld) ROL.game.travelWorld();
    }
  };

  ROL.cityUI = { render, actions };
})();
