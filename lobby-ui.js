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

  const CITY_STOCK = [
    'potion_hp', 'potion_mp', 'elixir', 'traveler_coat', 'leather_vest', 'iron_longsword', 'wolf_fang',
    'warden_plate', 'ember_mail', 'emberfang', 'void_aegis', 'voidreaver'
  ];

  const render = {
    merchant(ui) {
      const st = ui.state();
      const bosses = st.flags.bosses || {};
      const stock = CITY_STOCK.filter((id) => {
        if (id === 'warden_plate' || id === 'wardens_edge') return bosses.hollow_warden;
        if (id === 'ember_mail' || id === 'emberfang') return bosses.emberlord;
        if (id === 'void_aegis' || id === 'voidreaver') return bosses.void_sovereign;
        return true;
      });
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
          <div class="sinfo"><div class="sname ${ROL.items.rarityClass(slot.id)}">${it.name}${slot.q > 1 ? ` × ${slot.q}` : ''}</div><div class="sdesc">${it.kind === 'consumable' ? 'Draught' : 'Gear'}</div></div>
          <div class="price"><span class="coin"></span>${nf(value)}</div>
          <button class="btn btn-sm btn-ghost" data-sell="${slot.id}">Sell</button>
        </div>`;
      }).join('') || '<p class="panel-sub">Nothing in your pack is worth coin to Ilya.</p>';

      return ui.head('Merchant of Elyria', 'Ilya Voss', goldLine(st)) +
        `<p class="dialog-text" style="min-height:0;font-size:17px">Coin, herbs and honest steel. Ilya pays half the listed price for anything you no longer need.</p>
        <h3 class="panel-sub" style="margin-top:14px;color:#e3b667">Wares</h3>
        <div class="shop-list">${rows}</div>
        <h3 class="panel-sub" style="margin-top:18px;color:#e3b667">Sell from your pack</h3>
        <div class="shop-list">${sellRows}</div>
        <div class="panel-foot"><span class="hint">Prices are fixed. Ilya has a family.</span>
        <div class="panel-actions"><button class="btn btn-sm btn-ghost" data-close>Leave</button></div></div>`;
    },

    blacksmith(ui) {
      const st = ui.state();
      const up = st.player.upgrades || { weapon: 0, armor: 0 };
      const eq = st.player.equip || {};
      const weapon = ROL.items.get(eq.weapon);
      const armor = ROL.items.get(eq.armor);
      const rows = [
        { slot: 'weapon', label: 'Weapon', item: weapon, bonus: `+${((up.weapon || 0) * 3.2).toFixed(1)} attack` },
        { slot: 'armor', label: 'Armor', item: armor, bonus: `+${((up.armor || 0) * 2.4).toFixed(1)} defence · +${(up.armor || 0) * 14} health` }
      ].map((r) => {
        const lvl = up[r.slot] || 0;
        const maxed = lvl >= ROL.progress.UPGRADE_MAX;
        const cost = ROL.progress.upgradeCost(st, r.slot);
        const can = st.player.gold >= cost;
        return `<div class="shop-row">
          <span class="item-glyph">${r.item ? ROL.items.svg(r.item.id) : '?'}</span>
          <div class="sinfo"><div class="sname">${r.item ? r.item.name : 'Nothing equipped'}</div>
            <div class="sdesc">${r.label} · temper ${lvl} of ${ROL.progress.UPGRADE_MAX} · ${r.bonus}</div></div>
          ${maxed ? '<span class="sold">Masterwork</span>'
            : `<div class="price"><span class="coin"></span>${nf(cost)}</div>
               <button class="btn btn-sm" data-act="upgrade-gear" data-slot="${r.slot}" ${r.item && can ? '' : 'disabled'}>Temper</button>`}
        </div>`;
      }).join('');

      return ui.head('The Forge', 'Dorn Hammerfall', goldLine(st)) +
        `<p class="dialog-text" style="min-height:0;font-size:17px">Tempering is not enchantment. It is patience, coal and a hammer that knows its work. Every rank holds.</p>
        <div class="shop-list">${rows}</div>
        <div class="stat-row" style="margin-top:14px"><span>Current attack</span><b>${ROL.progress.stats(st).atk}</b></div>
        <div class="stat-row" style="margin-top:6px"><span>Current defence</span><b>${ROL.progress.stats(st).def}</b></div>
        <div class="panel-foot"><span class="hint">Upgrades apply to whatever you have equipped, now and later.</span>
        <div class="panel-actions"><button class="btn btn-sm btn-ghost" data-close>Leave</button></div></div>`;
    },

    trainerSkills(ui) {
      const st = ui.state();
      const view = ui.skillView === 'common' ? 'common' : 'trees';
      const tabs = `<div class="skill-view-tabs">
        <button class="skill-view-tab ${view === 'trees' ? 'is-on' : ''}" data-act="skill-view" data-view="trees">Skill trees</button>
        <button class="skill-view-tab ${view === 'common' ? 'is-on' : ''}" data-act="skill-view" data-view="common">Common arts</button>
      </div>`;
      if (view === 'common') return this.trainerCommonArts(ui, st, tabs);

      const treeId = ROL.skills.tree(ui.skillTree) ? ui.skillTree : (st.player.class || 'warrior');
      const tree = ROL.skills.tree(treeId) || ROL.skills.TREES[0];
      const points = ROL.skills.skillPoints(st);
      const spent = ROL.skills.skillSpent(st);
      const knownTree = (st.player.taught || []).filter((id) => ROL.skills.node(id)).length;
      const totalNodes = ROL.skills.TREES.reduce((sum, t) => sum + t.branches.reduce((n, b) => n + b.nodes.length, 0), 0);
      const sp = (n) => (n === 1 ? '1 skill point' : n + ' skill points');

      const treeTabs = ROL.skills.TREES.map((t) => {
        const cls = ROL.classes.get(t.id);
        const learned = t.branches.reduce((sum, b) => sum + b.nodes.filter((id) => ROL.skills.isUnlocked(st, id)).length, 0);
        const nodes = t.branches.reduce((sum, b) => sum + b.nodes.length, 0);
        return `<button class="tree-tab ${t.id === tree.id ? 'is-on' : ''}" data-act="skill-tree" data-tree="${t.id}">
          <span class="tree-tab-icon"><svg viewBox="0 0 24 24">${cls ? cls.icon : ''}</svg></span>
          <span><b>${t.name}</b><em>${learned} of ${nodes}</em></span>
        </button>`;
      }).join('');

      const branches = tree.branches.map((branch) => {
        const cards = branch.nodes.map((id) => {
          const n = ROL.skills.node(id);
          if (!n) return '';
          const known = ROL.skills.isUnlocked(st, id);
          const check = ROL.skills.canLearn(st, id);
          const parent = n.parent ? ROL.skills.node(n.parent) : null;
          const reqs = ROL.skills.requirements(st, id);
          const reqChips = reqs.map((r) => {
            const attr = ROL.attributes.get(r.key);
            return `<span class="tree-req ${r.met ? 'met' : 'unmet'}">${attr ? attr.name : r.key} ${r.have}/${r.need}</span>`;
          });
          if (parent && !ROL.skills.isUnlocked(st, parent.id)) {
            reqChips.unshift(`<span class="tree-req unmet">${parent.name} first</span>`);
          }
          let action = '';
          if (known) {
            action = '<span class="tree-learned">Learned</span>';
            if (n.kind === 'active') {
              const equipped = ROL.skills.normalizeLoadout(st).includes(n.id);
              action = `<span class="tree-learned">${equipped ? 'Equipped' : 'Ready'}</span>`;
            }
          } else if (check.ok) {
            action = `<button class="btn btn-sm" data-act="learn-tree" data-id="${n.id}">Learn · ${sp(n.cost)}</button>`;
          } else {
            const reason = check.reason === 'prereq' ? 'Learn the branch root first'
              : check.reason === 'points' ? 'Not enough skill points'
              : check.reason === 'attr' ? 'Requirements not met' : 'Unavailable';
            action = `<button class="btn btn-sm" disabled>${reason}</button>`;
          }
          return `<article class="tree-node ${known ? 'is-known' : ''} ${check.ok ? 'is-ready' : ''} kind-${n.kind}">
            <div class="tree-node-head">
              <span class="tree-node-icon ${n.kind}"><svg viewBox="0 0 24 24">${n.icon}</svg></span>
              <div class="tree-node-title"><b>${n.name}</b><em>${n.kind === 'active' ? `${n.mana} MP · ${n.cd}s` : 'Passive'}</em></div>
              <span class="tree-node-cost">${sp(n.cost)}</span>
            </div>
            <p>${n.desc}</p>
            <div class="tree-reqs">${reqChips.join('') || '<span class="tree-req met">No attribute requirement</span>'}</div>
            <div class="tree-node-foot">${action}</div>
          </article>`;
        }).join('');
        return `<section class="tree-branch">
          <div class="tree-branch-head"><span>Branch</span><b>${branch.name}</b></div>
          <div class="tree-branch-nodes">${cards}</div>
        </section>`;
      }).join('');

      const slots = ROL.skills.normalizeLoadout(st);
      const owned = ROL.skills.activeOwned(st);
      const options = owned.map((s) => `<option value="${s.id}">${s.name}</option>`).join('');
      const slotRows = slots.map((id, i) => {
        const sel = owned.map((s) => `<option value="${s.id}" ${s.id === id ? 'selected' : ''}>${s.name}</option>`).join('');
        return `<label class="skill-slot-pick"><span class="slot-key">${i + 1}</span>
          <select data-skill-slot="${i}" aria-label="Active slot ${i + 1}"><option value="">— Empty —</option>${sel || options}</select>
        </label>`;
      }).join('');
      const ult = ROL.ultimates ? ROL.ultimates.forState(st) : null;
      const ultCard = ult ? `<section class="ultimate-loadout">
          <div class="ultimate-loadout-icon" style="--ult:#${(ult.color || 0xe3b667).toString(16).padStart(6, '0')}"><svg viewBox="0 0 24 24">${ult.icon}</svg></div>
          <div class="ultimate-loadout-copy"><span>Class ultimate</span><h3>${ult.name}</h3><p>${ult.desc}</p></div>
          <div class="ultimate-loadout-meta"><b>Q</b><span>${ult.mana} MP · ${ult.cd}s</span></div>
        </section>` : '';

      const resetButton = spent > 0
        ? `<button class="btn btn-sm btn-ghost" data-act="reset-skill-tree">Change learned arts · 150 gold</button>`
        : '<span class="sold">No tree points spent</span>';
      const resetPanel = ui.skillResetArmed ? `<div class="skill-reset-confirm">
          <div><b>Refund every spent skill point?</b><p>This costs 150 gold. Tree arts and their mastery will be forgotten. Common arts remain.</p></div>
          <div class="skill-reset-actions">
            <button class="btn btn-sm btn-ghost" data-act="reset-skill-tree-cancel">Keep arts</button>
            <button class="btn btn-sm" data-act="reset-skill-tree-confirm" ${st.player.gold >= 150 ? '' : 'disabled'}>Confirm change</button>
          </div>
        </div>` : '';

      return ui.head('Hall of Arts', 'Veya Starweave', goldLine(st)) +
        `<p class="dialog-text" style="min-height:0;font-size:16px">Every calling may borrow from every other. Four trees stand open to all, and no class bars the road. Strong arts ask for attributes and skill points.</p>
        ${tabs}
        <div class="skill-points-banner">
          <div><span>Level</span><b>${st.player.level}</b></div>
          <div><span>Skill points</span><b>${points}</b></div>
          <div><span>Spent</span><b>${spent}</b></div>
          <div><span>Tree arts</span><b>${knownTree} of ${totalNodes}</b></div>
        </div>
        <div class="tree-tabs">${treeTabs}</div>
        <div class="tree-grid">${branches}</div>
        <section class="quick-loadout">
          <div class="quick-loadout-head"><div><h3>Active slots</h3><p>Choose four learned arts for the 1–4 keys. Your ultimate answers Q.</p></div><span>${owned.length} arts known</span></div>
          <div class="skill-slot-grid">${slotRows}</div>
        </section>
        ${ultCard}
        ${resetPanel}
        <div class="panel-foot"><span class="hint">Cross-class learning is always open. A branch's strong art requires the root before it.</span>
        <div class="panel-actions">${resetButton}<button class="btn btn-sm btn-ghost" data-close>Leave</button></div></div>`;
    },

    trainerCommonArts(ui, st, tabs) {
      const rows = ROL.skills.commonList().map((s) => {
        const known = ROL.skills.isUnlocked(st, s.id);
        const taught = (st.player.taught || []).includes(s.id);
        const rank = ROL.skills.mastery(st, s.id);
        const learn = ROL.skills.learnCost(st, s.id);
        const mCost = ROL.skills.masteryCost(st, s.id);
        let right = '';
        if (!known) {
          right = `<div class="price"><span class="coin"></span>${nf(learn)}</div>
            <button class="btn btn-sm" data-act="learn-skill" data-id="${s.id}" ${st.player.gold >= learn ? '' : 'disabled'}>Learn</button>`;
        } else if (mCost == null) {
          right = '<span class="sold">Mastered</span>';
        } else {
          right = `<div class="price"><span class="coin"></span>${nf(mCost)}</div>
            <button class="btn btn-sm" data-act="mastery-skill" data-id="${s.id}" ${st.player.gold >= mCost ? '' : 'disabled'}>Rank ${rank} → ${rank + 1}</button>`;
        }
        return `<div class="shop-row">
          <span class="item-glyph"><svg viewBox="0 0 24 24">${s.icon}</svg></span>
          <div class="sinfo"><div class="sname">${s.name}${taught ? ' · taught' : ''}</div>
            <div class="sdesc">${known ? `Mastery ${rank} of 5 · +${rank * 12}% power` : `Requires level ${s.level} · ${s.desc}`}</div></div>
          ${right}
        </div>`;
      }).join('');
      return ui.head('Hall of Arts', 'Veya Starweave', goldLine(st)) +
        `<p class="dialog-text" style="min-height:0;font-size:17px">These five arts belong to no single calling. They may be bought early, mastered for greater power, and placed in any active slot.</p>
        ${tabs}
        <div class="shop-list">${rows}</div>
        <div class="panel-foot"><span class="hint">Resetting common arts forgets their teaching and mastery, but never the levels you earned.</span>
        <div class="panel-actions">
          <button class="btn btn-sm btn-ghost" data-act="reset-skills">Reset common arts · 120</button>
          <button class="btn btn-sm btn-ghost" data-close>Leave</button>
        </div></div>`;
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
      return ui.head('The Gate', 'Dungeon Gate', 'Six thresholds, one choice') +
        `<p class="dialog-text dg-intro" style="min-height:0">The gate remembers every place you have bled in. Six doors hang in its light — some open, some still waiting for a name. Nothing opens until you choose it, and nothing follows you in.</p>
        <div class="dg-grid">${cards}</div>
        <div class="panel-foot"><span class="hint">The wilds of Emberfall are still open to you.</span>
        <div class="panel-actions">
          <button class="btn btn-sm btn-ghost" data-act="travel-world">Walk the wilds</button>
          <button class="btn btn-sm btn-ghost" data-close>Step back</button>
        </div></div>`;
    }
  };

  const actions = {
    'open-npc'(ui, data) {
      const npc = ROL.city && ROL.city.npcById(data.id);
      if (npc && npc.action) ui.openPanel(npc.action);
    },

    'claim-quest'(ui) {
      const st = ui.state();
      const q = ROL.progress.currentQuest(st);
      if (!q || !ROL.progress.canClaim(st, q)) return;
      const out = ROL.progress.completeQuest(st, q);
      ROL.audio.sfx('victory');
      if (ui.scene && ui.scene.emitBurstAt && ui.scene.player) {
        ui.scene.emitBurstAt(ui.scene.player.x, ui.scene.player.y, 0xffd166, 24);
      }
      const parts = [];
      if (q.reward && q.reward.gold) parts.push(`+${q.reward.gold} gold`);
      if (q.reward && q.reward.items) q.reward.items.forEach((it) => {
        const def = ROL.items.get(it.id);
        if (def) parts.push(`${def.name}${it.q > 1 ? ' × ' + it.q : ''}`);
      });
      ui.toast('Reward claimed: ' + parts.join(' · '), 'gold', 'book');
      if (ui.scene && ui.scene.player && ui.scene.player.refreshStats) {
        ui.scene.player.refreshStats();
        if (out.levels) { st.player.hp = ui.scene.player.maxHp; st.player.mp = ui.scene.player.maxMp; }
      }
      ROL.save.write(st);
      ui.updateHUD();
      ui.refreshQuest();
      if (ui.scene && ui.scene.player) ui.syncSkillbar(ui.scene.player, st);
      ui.showDialog(ROL.city.npcById('maren'));
    },

    'upgrade-gear'(ui, data) {
      const st = ui.state();
      const res = ROL.progress.upgradeGear(st, data.slot);
      if (!res.ok) {
        ui.toast(res.reason === 'gold' ? 'Not enough gold' : 'Already masterwork', 'bad', 'coin');
        return;
      }
      ROL.audio.sfx('pickup');
      ui.toast('Tempered to rank ' + res.level, 'gold', 'sword');
      refreshScene(ui);
      ui.openPanel('blacksmith');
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
