/* Interface layer — HUD, panels, dialogs, toasts and the touch controls. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const closeSvg = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

  /* Touch-first devices get the compact two-thumb layout and lighter effects. */
  const coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  if (ROL.isMobile == null) ROL.isMobile = coarse || window.innerWidth <= 820;

  const TOAST_ICONS = {
    sword: '<path d="M14.5 3.5L20 9l-8.5 8.5-2-2L18 7"/><path d="M9.5 15.5L4 21"/>',
    heart: '<path d="M12 21s-7-4.6-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.4-7 10-7 10z"/>',
    star: '<path d="M12 3l2.7 5.8L21 10l-4.6 4.2 1.2 6.3L12 17.3 6.4 20.5l1.2-6.3L3 10l6.3-1.2z"/>',
    book: '<path d="M4 4h7a3 3 0 013 3v14a3 3 0 00-3-3H4z"/><path d="M20 4h-3a3 3 0 00-3 3v14a3 3 0 013-3h3z"/>',
    gem: '<path d="M7 3h10l4 6-9 12L3 9z"/><path d="M3 9h18"/>',
    bag: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 016 0v2"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    mana: '<path d="M12 3c4 5 6 7 6 10a6 6 0 01-12 0c0-3 2-5 6-10z"/>',
    flask: '<path d="M10 3h4M11 3v5L6 18a3 3 0 002.6 4h6.8A3 3 0 0018 18L13 8V3"/><path d="M8 15h8"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>',
    coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10h5M9.5 14h5"/>'
  };

  const ui = {
    scene: null,
    openName: null,
    lockedOpen: false,
    selected: null,
    attrResetArmed: false,
    skillResetArmed: false,
    skillView: 'trees',
    skillTree: null,
    location: '',
    busy: false,

    el(id) { return document.getElementById(id); },

    init() {
      this.$ = {
        title: this.el('title-screen'),
        root: this.el('game-root'),
        hud: this.el('hud'),
        hp: this.el('hud-hp-fill'),
        hpText: this.el('hud-hp-text'),
        mp: this.el('hud-mp-fill'),
        mpText: this.el('hud-mp-text'),
        xp: this.el('hud-xp-fill'),
        gold: this.el('hud-gold'),
        level: this.el('hud-level'),
        playerName: this.el('hud-player-name'),
        rune: this.el('portrait-rune'),
        bossBar: this.el('boss-bar'),
        bossName: this.el('boss-name'),
        bossFill: this.el('boss-fill'),
        toasts: this.el('toasts'),
        prompt: this.el('interact-prompt'),
        promptLabel: this.el('interact-label'),
        skillbar: this.el('skillbar'),
        overlay: this.el('overlay'),
        panel: this.el('overlay-panel'),
        scrim: this.el('overlay-scrim'),
        cinematic: this.el('cinematic'),
        cineText: this.el('cinematic-text'),
        flash: this.el('flash'),
        joystick: this.el('joystick'),
        knob: this.el('joystick-knob')
      };

      this.slots = {};
      this.combat = {};
      ROL.input = ROL.input || { joy: { x: 0, y: 0 }, active: false };

      this.$.overlay.addEventListener('click', (e) => {
        if (e.target === this.$.scrim && !this.lockedOpen) this.closePanel();
      });
      this.$.panel.addEventListener('click', (e) => this.onPanelClick(e));
      this.$.panel.addEventListener('change', (e) => {
        const ultSel = e.target.closest('[data-ultimate-slot]');
        if (ultSel) {
          this.doAction('set-ultimate-slot', { id: ultSel.value });
          return;
        }
        const sel = e.target.closest('[data-skill-slot]');
        if (!sel) return;
        this.doAction('set-skill-slot', { slot: sel.dataset.skillSlot, id: sel.value });
      });
      if (this.$.prompt) {
        this.$.prompt.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          const sc = this.scene;
          if (sc && sc.doInteract && !sc.uiBlocked()) sc.doInteract();
        });
      }

      const activate = (e) => {
        if (!e.target || !e.target.closest) return;
        const combat = e.target.closest('[data-combat]');
        if (combat) {
          const action = combat.dataset.combat;
          if (ROL.bus) ROL.bus.emit('action', action === 'ultimate' ? 'ultimate' : action);
          return;
        }
        const slot = e.target.closest('[data-skill]');
        if (!slot) return;
        if (ROL.bus) ROL.bus.emit('action', 'skill-ui:' + slot.dataset.skill);
      };
      /* Touch and mouse act on press so a cast lands instantly and still fires
         while the other thumb holds the joystick; click stays for keyboards. */
      let lastPress = 0;
      this.$.skillbar.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        lastPress = performance.now();
        activate(e);
      });
      this.$.skillbar.addEventListener('click', (e) => {
        if (performance.now() - lastPress < 700) return;
        activate(e);
      });

      document.querySelectorAll('[data-panel]').forEach((btn) => {
        btn.addEventListener('click', () => this.togglePanel(btn.dataset.panel));
      });
      document.querySelectorAll('[data-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const a = btn.dataset.action;
          if (a === 'dash') { if (ROL.bus) ROL.bus.emit('action', 'dash'); }
          else if (a === 'attack') { if (ROL.bus) ROL.bus.emit('action', 'attack'); }
          else if (a === 'potion') { this.useItemQuick(); }
        });
      });

      this.bindJoystick();
      this.applyControlPrefs();
    },

    controlPrefs() {
      const st = this.state();
      const s = (st && st.settings) || {};
      return { lefty: !!s.lefty, autoAim: s.autoAim !== false, touchSize: s.touchSize || 'standard' };
    },

    applyControlPrefs() {
      const prefs = this.controlPrefs();
      const root = document.getElementById('game-root') || document.body;
      if (root) {
        root.classList.toggle('ctl-lefty', prefs.lefty);
        root.classList.toggle('ctl-touch', ROL.isMobile === true);
        root.classList.toggle('touch-compact', prefs.touchSize === 'compact');
        root.classList.toggle('touch-large', prefs.touchSize === 'large');
      }
    },

    bindJoystick() {
      const joy = this.$.joystick;
      if (!joy) return;
      let id = null;
      const radius = 46;
      const move = (e) => {
        if (id === null || e.pointerId !== id) return;
        const r = joy.getBoundingClientRect();
        let dx = e.clientX - (r.left + r.width / 2);
        let dy = e.clientY - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy);
        if (d > radius) { dx = (dx / d) * radius; dy = (dy / d) * radius; }
        this.$.knob.style.transform = `translate(${dx}px,${dy}px)`;
        ROL.input.joy.x = dx / radius;
        ROL.input.joy.y = dy / radius;
      };
      const end = (e) => {
        if (id !== null && e.pointerId !== id) return;
        id = null;
        this.$.knob.style.transform = '';
        ROL.input.joy.x = 0;
        ROL.input.joy.y = 0;
      };
      joy.addEventListener('pointerdown', (e) => {
        id = e.pointerId;
        joy.setPointerCapture(e.pointerId);
        move(e);
        e.preventDefault();
      });
      joy.addEventListener('pointermove', move);
      joy.addEventListener('pointerup', end);
      joy.addEventListener('pointercancel', end);
    },

    showGame() {
      if (this.$) this.$.title.classList.add('hidden');
      this.$ = this.$ || {};
      const root = document.getElementById('game-root');
      if (root) { root.classList.remove('hidden'); root.setAttribute('aria-hidden', 'false'); }
    },

    showTitle() {
      const root = document.getElementById('game-root');
      const title = document.getElementById('title-screen');
      if (root) { root.classList.add('hidden'); root.setAttribute('aria-hidden', 'true'); }
      if (title) title.classList.remove('hidden');
      if (ROL.game) ROL.game.pauseWorld(false);
    },

    bindScene(scene) {
      this.scene = scene;
      this.closePanel(true);
    },

    state() { return ROL.state ? ROL.state.data : null; },

    /* ------------------------------- HUD ------------------------------- */
    updateHUD() {
      const st = this.state();
      if (!st) return;
      const p = this.scene && this.scene.player ? this.scene.player : null;
      const stats = ROL.progress.stats(st);
      const hp = p ? p.hp : st.player.hp;
      const mp = p ? p.mp : st.player.mp;
      const maxHp = stats.maxHp;
      const maxMp = stats.maxMp;
      const hpPct = Math.max(0, Math.min(1, hp / maxHp));
      const mpPct = Math.max(0, Math.min(1, mp / maxMp));
      const xpNeed = ROL.progress.xpFor(st.player.level);
      const xpPct = Math.max(0, Math.min(1, st.player.xp / xpNeed));

      if (this.$.hp) this.$.hp.style.transform = `scaleX(${hpPct})`;
      if (this.$.mp) this.$.mp.style.transform = `scaleX(${mpPct})`;
      if (this.$.xp) this.$.xp.style.transform = `scaleX(${xpPct})`;
      if (this.$.hpText) this.$.hpText.textContent = `${Math.ceil(hp)} / ${maxHp}`;
      if (this.$.mpText) this.$.mpText.textContent = `${Math.ceil(mp)} / ${maxMp}`;
      if (this.$.level) this.$.level.textContent = st.player.level;
      const className = ROL.items.archetypeName(st);
      if (this.$.playerName && this.$.playerName.dataset.className !== className) {
        this.$.playerName.dataset.className = className;
        this.$.playerName.textContent = className;
      }
      if (this.$.rune) this.$.rune.textContent = roman[Math.min(roman.length - 1, Math.floor((st.player.level - 1) / 4))];
      if (this.$.gold) {
        const b = this.$.gold.querySelector('b');
        if (b) b.textContent = this.nf(st.player.gold);
      }
    },

    paintCooldown(el, rem, total) {
      if (!el) return;
      const pct = total > 0 ? Math.max(0, Math.min(100, (rem / total) * 100)) : 0;
      const cd = el.querySelector('.cd');
      const cdText = el.querySelector('.cd-text');
      /* Cooldowns tick several times a second; repainting a conic gradient or
         rewriting the same text when nothing moved is wasted work. */
      const pctStr = pct.toFixed(1) + '%';
      if (cd && el._cdPct !== pctStr) {
        el._cdPct = pctStr;
        cd.style.setProperty('--p', pctStr);
      }
      const label = rem > 0 ? (rem >= 10 ? Math.ceil(rem) : Math.ceil(rem * 10) / 10) : '';
      const labelStr = String(label);
      if (cdText && cdText.textContent !== labelStr) cdText.textContent = labelStr;
      const onCd = rem > 0;
      if (el._onCd !== onCd) {
        el._onCd = onCd;
        el.classList.toggle('on-cooldown', onCd);
      }
    },

    updateCooldowns(player) {
      if (!player || !this.slots) return;
      const safeHub = !!(this.scene && this.scene.scene && this.scene.scene.key === 'Elyria');
      Object.keys(this.slots).forEach((id) => {
        const el = this.slots[id];
        const sk = ROL.skills.get(id);
        if (!el || !sk) return;
        const rem = player.skillsCd[id] || 0;
        this.paintCooldown(el, rem, ROL.forge ? ROL.forge.skillCd(this.state(), sk.id, sk.cd) : sk.cd);
        el.classList.toggle('no-mana', !safeHub && rem <= 0 && player.mp < sk.mana);
      });

      const st = this.state();
      const ultEl = this.combat && this.combat.ultimate;
      if (ultEl) {
        const ult = ROL.ultimates ? ROL.ultimates.get(ultEl.dataset.ult) : null;
        const rem = player.ultCd || 0;
        this.paintCooldown(ultEl, rem, ult ? (ROL.forge ? ROL.forge.auraCd(this.state(), ult.auraId || ult.id, ult.cd) : ult.cd) : 1);
        ultEl.classList.toggle('no-mana', !safeHub && rem <= 0 && ult && player.mp < ult.mana);
      }
      const dodgeEl = this.combat && this.combat.dodge;
      if (dodgeEl) this.paintCooldown(dodgeEl, player.dashCd || 0, player.stats.dashCooldown || 1.4);

      const potionEl = this.combat && this.combat.potion;
      if (potionEl && st) {
        const count = ROL.items.count(st.player.inv, 'potion_hp');
        const countEl = this.combat.potionCount;
        if (countEl) countEl.textContent = count;
        this.paintCooldown(potionEl, player.potionCd || 0, 3);
        potionEl.classList.toggle('is-empty', count <= 0);
        potionEl.classList.toggle('no-mana', count > 0 && (player.potionCd || 0) <= 0 && player.hp >= player.maxHp * 0.999);
      }
    },

    syncSkillbar(player, st) {
      if (!this.$.skillbar) return;
      const state = st || this.state();
      if (!state) return;
      const safeHub = !!(this.scene && this.scene.scene && this.scene.scene.key === 'Elyria');
      this.$.skillbar.classList.toggle('is-safe', safeHub);
      const loadout = ROL.skills.normalizeLoadout(state);
      const ult = ROL.ultimates ? ROL.ultimates.forState(state) : null;
      const ultKey = ult ? ult.id : 'none';
      const forgeKey = ROL.forge
        ? loadout.map((id) => (id ? ROL.forge.level(state, 'skill', id) : 0)).join('') + '|' + (ult ? ROL.forge.level(state, 'aura', ult.auraId || ult.id) : 0)
        : '';
      const kb = (a) => (ROL.controls ? ROL.controls.keyLabel(ROL.controls.bindingOf(a)) : '');
      const keyLabels = ['attack', 'dodge', 'potion', 'ultimate', 'skill1', 'skill2', 'skill3', 'skill4'].map(kb).join('|');
      const key = JSON.stringify(loadout) + '|' + loadout.map((id) => (id ? ROL.skills.mastery(state, id) : 0)).join('') + '|' + ultKey + '|' + forgeKey + '|' + keyLabels;
      if (this._skillKey !== key) {
        this._skillKey = key;
        const slots = loadout.map((id, i) => {
          const s = id ? ROL.skills.get(id) : null;
          if (!s) return `<button class="skill-slot empty" disabled aria-label="Empty skill slot">
            <span class="key">${kb('skill' + (i + 1))}</span><span class="empty-mark">·</span>
          </button>`;
          return `<button class="skill-slot ready" data-skill="${s.id}" title="${s.name} — ${s.mana} MP · ${ROL.forge ? ROL.forge.skillCd(state, s.id, s.cd) : s.cd}s" aria-label="${s.name}">
            <span class="key">${kb('skill' + (i + 1))}</span>
            <img class="skill-pix" src="${ROL.spellfx ? ROL.spellfx.icon(s) : ''}" alt="">
            <span class="cd"></span><span class="cd-text"></span>
          </button>`;
        }).join('');
        const ultColor = ult
          ? (typeof ult.color === 'string' ? ult.color : '#' + (ult.color || 0xe3b667).toString(16).padStart(6, '0'))
          : '#e3b667';
        const ultHtml = ult ? `<button class="combat-action combat-ultimate" style="--ult:${ultColor}" data-combat="ultimate" data-ult="${ult.id}" title="${ult.name} — ${ult.mana} MP · ${ROL.forge ? ROL.forge.auraCd(state, ult.auraId || ult.id, ult.cd) : ult.cd}s" aria-label="Ultimate ability: ${ult.name}">
            <span class="key">${kb('ultimate')}</span>
            <svg viewBox="0 0 24 24">${ult.icon}</svg>
            <span class="ult-tag">ULT</span>
            <span class="cd"></span><span class="cd-text"></span>
          </button>` : '';
        this.$.skillbar.innerHTML = `
          <button class="combat-action combat-attack" data-combat="attack" title="Attack — ${kb('attack')}" aria-label="Attack">
            <span class="key">${kb('attack')}</span>
            <svg viewBox="0 0 32 32"><path d="M8 24L24 8M20 8h4v4M8 24l-2 2 2 2 2-2z"/></svg>
          </button>
          <div class="combat-arts">${slots}</div>
          ${ultHtml}
          <div class="combat-utils">
            <button class="combat-action combat-util combat-dodge" data-combat="dash" title="Dodge — ${kb('dodge')}" aria-label="Dodge">
              <span class="key">${kb('dodge')}</span>
              <svg viewBox="0 0 24 24"><path d="M4 12h11M10 7l5 5-5 5"/><path d="M19 5v14"/></svg>
              <span class="cd"></span><span class="cd-text"></span>
            </button>
            <button class="combat-action combat-util combat-potion" data-combat="potion" title="Health potion — ${kb('potion')}" aria-label="Health potion">
              <span class="key">${kb('potion')}</span>
              <svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-4 8a3 3 0 002.6 4h6.8A3 3 0 0018 17l-4-8V3"/><path d="M8 16h8"/></svg>
              <span class="potion-count">0</span>
              <span class="cd"></span><span class="cd-text"></span>
            </button>
          </div>`;
        this.slots = {};
        this.$.skillbar.querySelectorAll('[data-skill]').forEach((el) => { this.slots[el.dataset.skill] = el; });
        this.combat = {
          attack: this.$.skillbar.querySelector('[data-combat="attack"]'),
          ultimate: this.$.skillbar.querySelector('[data-combat="ultimate"]'),
          dodge: this.$.skillbar.querySelector('[data-combat="dash"]'),
          potion: this.$.skillbar.querySelector('[data-combat="potion"]'),
          potionCount: this.$.skillbar.querySelector('.potion-count')
        };
      }
      if (player) this.updateCooldowns(player);
    },

    setBoss(name, pct) {
      if (!this.$.bossBar) return;
      this.$.bossBar.classList.remove('hidden');
      if (this.$.bossName) this.$.bossName.textContent = name;
      if (this.$.bossFill) this.$.bossFill.style.width = Math.max(0, Math.min(1, pct)) * 100 + '%';
    },

    clearBoss() {
      if (this.$.bossBar) this.$.bossBar.classList.add('hidden');
    },

    setInteract(label) {
      if (!this.$.prompt) return;
      if (!label) { this.$.prompt.classList.add('hidden'); return; }
      this.$.prompt.classList.remove('hidden');
      if (this.$.promptLabel) this.$.promptLabel.textContent = label;
      const kbd = this.$.prompt.querySelector('kbd');
      if (kbd) {
        const touch = window.matchMedia && window.matchMedia('(hover:none)').matches;
        kbd.textContent = touch ? 'Tap' : (ROL.controls ? ROL.controls.keyLabel(ROL.controls.bindingOf('interact')) : 'E');
      }
    },

    setLocation(name) { this.location = name || ''; },

    toast(text, type, icon) {
      if (!this.$.toasts) return;
      while (this.$.toasts.children.length >= 4) this.$.toasts.firstChild.remove();
      const div = document.createElement('div');
      div.className = 'toast ' + (type || '');
      div.innerHTML = `<span class="t-icon"><svg viewBox="0 0 24 24">${TOAST_ICONS[icon] || TOAST_ICONS.spark}</svg></span><span>${text}</span>`;
      this.$.toasts.appendChild(div);
      setTimeout(() => {
        div.classList.add('out');
        setTimeout(() => div.remove(), 380);
      }, 2800);
    },

    cinematic(text) {
      if (!this.$.cinematic) return;
      this.$.cineText.textContent = text;
      this.$.cinematic.classList.remove('hidden');
      this.$.cineText.style.animation = 'none';
      void this.$.cineText.offsetWidth;
      this.$.cineText.style.animation = '';
      clearTimeout(this._cineT);
      this._cineT = setTimeout(() => this.$.cinematic.classList.add('hidden'), 3700);
    },

    flash(color) {
      if (!this.$.flash) return;
      this.$.flash.style.background = color || '#fff';
      this.$.flash.classList.remove('fire');
      void this.$.flash.offsetWidth;
      this.$.flash.classList.add('fire');
    },

    flashDamage() {
      this.flash('rgba(209,80,72,.55)');
    },

    nf(n) { return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); },

    /* ------------------------------ panels ------------------------------ */
    isOpen() {
      return !!this.$ && !!this.$.overlay && !this.$.overlay.classList.contains('hidden');
    },

    togglePanel(name) {
      if (this.isOpen() && this.openName === name) this.closePanel();
      else this.openPanel(name);
    },

    openPanel(name, opts) {
      if (!this.$ || !this.state()) return;
      this.openName = name;
      this.opts = opts || {};
      this.lockedOpen = name === 'death' || name === 'victory' || name === 'dungeonClear';
      let html = '';
      try {
        html = this.panelHTML(name, this.opts);
      } catch (err) {
        console.warn('panel error', err);
        html = '<p>Something went wrong.</p>';
      }
      if (!html) return;
      this.$.panel.className = 'panel' + (name === 'death' || name === 'victory' ? ' end-panel' : '') + (name === 'dialog' ? ' dialog-panel' : '');
      this.$.panel.innerHTML = html;
      this.$.overlay.classList.remove('hidden');
      if (ROL.game) ROL.game.pauseWorld(true);
      if (this.scene && this.scene.player) this.scene.player.setVelocity(0, 0);
      if (name === 'map') this.drawMap();
      const focus = this.$.panel.querySelector('button');
      if (focus) setTimeout(() => { try { focus.focus({ preventScroll: true }); } catch (e) {} }, 60);
    },

    closePanel(force) {
      if (!this.$ || !this.$.overlay) return;
      if (this.lockedOpen && !force) return;
      const was = this.openName;
      this.$.overlay.classList.add('hidden');
      this.$.panel.className = 'panel';
      this.$.panel.innerHTML = '';
      this.openName = null;
      this.lockedOpen = false;
      this.attrResetArmed = false;
      this.skillResetArmed = false;
      if (ROL.game) ROL.game.pauseWorld(false);
      if (was && this.state()) {
        const st = this.state();
        if (this.scene && this.scene.player && this.scene.scene && this.scene.scene.key === 'World') {
          st.player.pos = { x: Math.round(this.scene.player.x), y: Math.round(this.scene.player.y) };
        }
        ROL.save.write(st);
      }
      this.updateHUD();
      if (this.scene && this.scene.player) this.syncSkillbar(this.scene.player, this.state());
    },

    panelHTML(name, opts) {
      const st = this.state();
      if (!st) return '';
      if (name === 'inventory') return this.renderInventory();
      if (name === 'character') return this.renderCharacter();
      if (name === 'skills') return this.renderSkills();
      if (name === 'map') return this.renderMap();
      if (name === 'shop') return this.renderShop();
      if (name === 'pause') return this.renderPause();
      if (name === 'settings') return this.renderSettings();
      if (name === 'controls') return this.renderControls();
      if (name === 'statistics') return this.renderStatistics();
      if (name === 'dialog') return this.renderDialog(opts.npc);
      if (name === 'portal') return this.renderPortal(opts.dungeon);
      if (name === 'death') return this.renderDeath(opts.kind);
      if (name === 'victory') return this.renderVictory();
      if (name === 'dungeonClear') return this.renderDungeonClear(opts.dungeon, opts.reward);
      if (name === 'retreatConfirm') return this.renderRetreatConfirm();
      if (ROL.cityUI && ROL.cityUI.render[name]) return ROL.cityUI.render[name](this, opts);
      return '';
    },

    head(eyebrow, title, sub) {
      return `<div class="panel-head"><div><p class="eyebrow">${eyebrow}</p><h2>${title}</h2>${sub ? `<p class="panel-sub">${sub}</p>` : ''}</div>
        <button class="panel-close" data-close aria-label="Close">${closeSvg}</button></div>`;
    },

    renderInventory() {
      const st = this.state();
      const inv = st.player.inv;
      const eq = st.player.equip || {};
      const cat = this.invCat || 'all';
      const list = inv.filter((entry) => {
        const it = ROL.items.get(entry.id);
        if (!it) return false;
        return cat === 'all' || ROL.items.categoryOf(it) === cat;
      });
      if (!this.selected || !list.some((e) => e.id === this.selected)) {
        this.selected = list.length ? list[0].id : null;
      }
      const tabs = ROL.items.CATEGORIES.map((c) => {
        const n = c.key === 'all' ? inv.length : inv.filter((e) => {
          const it = ROL.items.get(e.id);
          return it && ROL.items.categoryOf(it) === c.key;
        }).length;
        return `<button class="inv-tab ${cat === c.key ? 'on' : ''}" data-invcat="${c.key}">${c.label}<span>${n}</span></button>`;
      }).join('');
      const cells = [];
      const count = Math.max(20, Math.ceil(list.length / 5) * 5);
      for (let i = 0; i < count; i++) {
        const slot = list[i];
        if (!slot) { cells.push('<div class="inv-cell empty"></div>'); continue; }
        const it = ROL.items.get(slot.id);
        if (!it) continue;
        cells.push(`<button class="inv-cell ${this.selected === slot.id ? 'selected' : ''}" data-item="${slot.id}" aria-label="${it.name}">
          <span class="item-glyph ${ROL.items.rarityClass(slot.id)}"><img class="item-pix" src="${ROL.appearance ? ROL.appearance.itemIcon(slot.id) : ''}" alt=""></span>
          <span class="qty">${slot.q > 1 ? slot.q : ''}</span></button>`);
      }
      let detail = '<div class="item-detail"><p class="empty-note">Your pack is empty. The road ahead is generous with loot — and with teeth.</p></div>';
      if (this.selected) {
        const it = ROL.items.get(this.selected);
        const chips = ROL.items.statChips(this.selected).map((c) => `<span class="stat-chip">${c}</span>`).join('');
        const heal = ROL.items.healText(this.selected);
        const actions = [];
        const know = it.kind === 'skill' && it.spell ? ROL.skills.rank(st, it.spell) : 0;
        if (it.kind === 'skill' && it.spell) {
          const atMax = know >= ROL.skills.MAX_RANK;
          actions.push(`<button class="btn btn-sm" data-learn="${it.id}" ${atMax ? 'disabled' : ''}>${atMax ? 'Mastered' : know ? 'Raise to rank ' + (know + 1) : 'Learn'}</button>`);
        }
        if (it.slot && it.kind !== 'skill') {
          const on = eq[it.slot] === it.id;
          actions.push(`<button class="btn btn-sm" data-equip="${it.id}" ${on ? 'disabled' : ''}>${on ? 'Equipped' : 'Equip'}</button>`);
        }
        if (it.use) actions.push(`<button class="btn btn-sm" data-use="${it.id}">Use</button>`);
        if (it.price > 0) actions.push(`<button class="btn btn-sm btn-ghost" data-sell="${it.id}">Sell ${Math.floor(it.price / 2)}</button>`);

        /* Comparison against what is currently worn in the same slot. */
        const cmp = ROL.items.compare(st, this.selected);
        const cmpHtml = cmp.length ? `<div class="cmp-list">${cmp.map((c) => {
          const d = c.diff > 0 ? '+' + c.diff : String(c.diff);
          const cls = c.diff > 0 ? 'up' : c.diff < 0 ? 'down' : 'same';
          return `<span class="cmp-row ${cls}"><b>${c.label}</b> ${c.next} <em>(${d})</em></span>`;
        }).join('')}</div>` : '';

        let extra = '';
        if (it.kind === 'aura' && it.aura && ROL.auras) {
          const a = ROL.auras.get(it.aura);
          if (a) extra = `<div class="ult-note"><b>Ultimate · ${a.ult.name}</b><p data-rol-raw>${a.ult.desc}</p><span>${a.ult.mana} MP · ${ROL.forge ? ROL.forge.auraCd(st, a.ult.auraId || a.ult.id, a.ult.cd) : a.ult.cd}s</span></div>`;
        }
        if (it.kind === 'skill' && it.spell) {
          const sp = ROL.skills.get(it.spell);
          if (sp) extra = `<div class="ult-note"><b>${sp.element} · tier ${sp.tier}</b><p data-rol-raw>${sp.detail}</p><span>${sp.mana} MP · ${ROL.forge ? ROL.forge.skillCd(st, sp.id, sp.cd) : sp.cd}s${know ? ' · rank ' + ROL.skills.RANK_LABEL[know] : ''}</span></div>`;
        }

        const rar = ROL.items.rarity(it.rarity);
        const forgeKind = it.kind === 'weapon' ? 'weapon'
          : it.kind === 'aura' ? 'aura'
            : (it.slot && it.slot !== 'weapon' ? 'armor' : null);
        const forgeRank = forgeKind && ROL.forge ? ROL.forge.level(st, forgeKind, it.id) : 0;
        detail = `<div class="item-detail">
          <div class="glyph ${ROL.items.rarityClass(it.id)}"><img class="item-pix large" src="${ROL.appearance ? ROL.appearance.itemIcon(it.id) : ''}" alt=""></div>
          <h3 class="${ROL.items.rarityClass(it.id)}">${it.name}</h3>
          <p class="kind"><span style="color:${rar.color}">${rar.label}</span> · ${it.kind}${it.slot ? ' · ' + ROL.items.slotLabel(it.slot) : ''}${forgeRank ? ' · temper ' + forgeRank + '/' + ROL.forge.MAX : ''}</p>
          <p class="desc">${it.desc}</p>
          <div class="item-stats">${chips}${heal ? `<span class="stat-chip">${heal}</span>` : ''}</div>
          ${cmpHtml}${extra}
          <div class="spacer"></div>
          <div class="actions">${actions.join('') || '<span class="empty-note">No use for this.</span>'}</div>
        </div>`;
      }

      // ---- paper doll: the hero as they actually look, with gear menus ----
      const slotLabels = [
        ['weapon', 'Weapon'], ['helmet', 'Helmet'], ['chest', 'Chest'], ['gloves', 'Gloves'],
        ['boots', 'Boots'], ['ring', 'Ring'], ['amulet', 'Amulet'], ['aura', 'Aura']
      ];
      const dollSlots = slotLabels.map(([key, label]) => {
        const id = eq[key];
        const it = id ? ROL.items.get(id) : null;
        if (!it) return `<div class="doll-slot"><span>${label}</span><b class="empty">empty</b></div>`;
        return `<div class="doll-slot filled ${ROL.items.rarityClass(id)}">
          <img class="doll-slot-ico" src="${ROL.appearance ? ROL.appearance.itemIcon(id) : ''}" alt="">
          <span>${label}</span><b>${it.name}</b></div>`;
      }).join('');
      const owned = (slots) => {
        const ids = [];
        inv.forEach((entry) => {
          const it = ROL.items.get(entry.id);
          if (it && slots.includes(it.slot) && !ids.includes(entry.id)) ids.push(entry.id);
        });
        slots.forEach((k) => { if (eq[k] && !ids.includes(eq[k])) ids.push(eq[k]); });
        return ids.map((id) => ROL.items.get(id)).filter(Boolean);
      };
      const gearMenu = (title, slots) => {
        const list2 = owned(slots);
        if (!list2.length) return `<div class="doll-menu"><h4>${title}</h4><p class="empty-note">Nothing owned yet.</p></div>`;
        const btns = list2.map((it) => {
          const on = eq[it.slot] === it.id;
          return `<button class="gear-btn ${ROL.items.rarityClass(it.id)} ${on ? 'on' : ''}" ${on ? 'disabled' : `data-equip="${it.id}"`}>
            <img class="gear-ico" src="${ROL.appearance ? ROL.appearance.itemIcon(it.id) : ''}" alt="">
            <span>${it.name}</span>${on ? '<em>worn</em>' : ''}</button>`;
        }).join('');
        return `<div class="doll-menu"><h4>${title}</h4><div class="gear-row">${btns}</div></div>`;
      };
      const doll = `<div class="doll-card">
        <div class="doll-art-wrap">
          <img class="doll-art" src="${ROL.appearance ? ROL.appearance.portrait(st) : ''}" alt="Your hero">
          <span class="doll-name">${ROL.items.archetypeName(st)} · Level ${st.player.level}</span>
        </div>
        <div class="doll-side">
          <div class="doll-slots">${dollSlots}</div>
          <div class="doll-menus">${gearMenu('Weapons', ['weapon'])}${gearMenu('Armor', ['helmet', 'chest', 'gloves', 'boots'])}${gearMenu('Jewelry', ['ring', 'amulet'])}${gearMenu('Auras', ['aura'])}</div>
        </div>
      </div>`;

      return this.head('Satchel', 'Inventory', `${inv.length} of ${ROL.items.CAP} slots · ${this.nf(st.player.gold)} gold`) +
        `<div class="inv-tabs">${tabs}</div>` +
        doll +
        `<div class="inv-layout"><div><div class="inv-grid">${cells.join('')}</div>
        <div class="gold-line"><span class="coin"></span><span>${this.nf(st.player.gold)} gold pieces</span></div></div>${detail}</div>`;
    },

    renderCharacter() {
      const st = this.state();
      const stats = ROL.progress.stats(st);
      const eq = st.player.equip || {};
      const xpNeed = ROL.progress.xpFor(st.player.level);
      const className = ROL.items.archetypeName(st);
      const slot = (key, label) => {
        const id = eq[key];
        const it = id ? ROL.items.get(id) : null;
        if (!it) return `<div class="equip-slot">${label}<span>empty</span></div>`;
        return `<div class="equip-slot filled ${ROL.items.rarityClass(id)}"><img class="item-pix" src="${ROL.appearance ? ROL.appearance.itemIcon(id) : ''}" alt=""><b class="${ROL.items.rarityClass(id)}">${it.name}</b></div>`;
      };
      const row = (label, val, note) => `<div class="stat-row"><span>${label}</span><b>${val}${note ? `<em>${note}</em>` : ''}</b></div>`;
      const totals = ROL.attributes.totals(st, true);
      const points = ROL.progress.attrPoints(st);
      const attrMini = ROL.attributes.list().map((a) => `<div class="char-attr" style="--ac:${a.color}">
        <span>${a.name}</span><b>${totals[a.key] || 0}</b>
      </div>`).join('');
      return this.head(className, 'Character', 'The road has changed you.') +
        `<div class="char-layout"><div class="char-portrait">
          <div class="big-rune">${roman[Math.min(roman.length - 1, Math.floor((st.player.level - 1) / 4))]}</div>
          <div><div class="lvl">Level ${st.player.level}</div><div class="xp-note">${st.player.xp} / ${xpNeed} to next</div></div>
        </div><div><div class="char-stats">
          ${row('Weapon style', ROL.items.equippedStyle(st).label)}
          ${row('Physical power', stats.physicalPower)}
          ${row('Magic power', stats.magicPower)}
          ${row('Defense', stats.def)}
          ${row('Critical', Math.round(stats.crit * 1000) / 10 + '%')}
          ${row('Health', stats.maxHp)}
          ${row('Mana', stats.maxMp)}
          ${row('Attack speed', Math.round(stats.attackSpeed * 100) + '%')}
          ${row('Dodge', Math.round(stats.dodge * 1000) / 10 + '%')}
        </div><div class="equip-grid">${slot('weapon', 'Weapon')}${slot('helmet', 'Helmet')}${slot('chest', 'Chest')}${slot('gloves', 'Gloves')}${slot('boots', 'Boots')}${slot('ring', 'Ring')}${slot('amulet', 'Amulet')}${slot('aura', 'Aura')}</div></div></div>
        <div class="char-attr-head"><h3>Attributes</h3><div class="char-attr-note"><span>${points} points unspent</span><span>Kael in Elyria can reset your path</span></div></div>
        <div class="char-attr-grid">${attrMini}</div>
        <div class="panel-foot"><span class="hint">Equipment shapes every stat above.</span>
        <div class="panel-actions"><button class="btn btn-sm" data-nav="inventory">Open Satchel</button></div></div>`;
    },

    renderSkills() {
      const st = this.state();
      const loadout = ROL.skills.normalizeLoadout(st);
      const owned = ROL.skills.list().filter((sp) => ROL.skills.isOwned(st, sp.id));
      const selects = loadout.map((id, i) => {
        const opts = ['<option value="">— empty —</option>'].concat(owned.map((sp) => {
          const r = ROL.skills.rank(st, sp.id);
          return `<option value="${sp.id}" ${id === sp.id ? 'selected' : ''}>${sp.name}${r ? ' · ' + ROL.skills.RANK_LABEL[r] : ''}</option>`;
        })).join('');
        return `<label class="loadout-slot"><span>Slot ${i + 1}</span><select data-skill-slot="${i}">${opts}</select></label>`;
      }).join('');
      const rows = owned.map((sp) => {
        const r = ROL.skills.rank(st, sp.id);
        return `<div class="skill-row">
          <img class="skill-pix" src="${ROL.spellfx ? ROL.spellfx.icon(sp) : ''}" alt="">
          <div><div class="sname">${sp.name}${r ? ` · ${ROL.skills.RANK_LABEL[r]}` : ''}</div><div class="sdesc" data-rol-raw>${sp.detail}</div></div>
          <div class="smeta"><b>${sp.mana} MP</b><br>${ROL.forge ? ROL.forge.skillCd(st, sp.id, sp.cd) : sp.cd}s cooldown<br><em>${sp.element}</em></div>
        </div>`;
      }).join('');
      const aura = ROL.auras ? ROL.auras.equipped(st) : null;
      const ultRow = aura
        ? `<div class="ult-row"><b>Ultimate · ${aura.ult.name}</b><span data-rol-raw>${aura.ult.desc}</span><em>${aura.ult.mana} MP · ${ROL.forge ? ROL.forge.auraCd(st, aura.ult.auraId || aura.ult.id, aura.ult.cd) : aura.ult.cd}s</em></div>`
        : '<div class="ult-row empty"><b>No ultimate</b><span>Equip an aura to unlock its ultimate.</span></div>';
      return this.head('Spellcraft', 'Skills', 'Found as codices, learned once, mastered by finding them again.') +
        `<div class="loadout-grid">${selects}</div>${ultRow}
        <div class="skill-list">${rows || '<p class="empty-note">No spells learned yet. Codices drop from enemies — especially elites and bosses.</p>'}</div>
        <div class="panel-foot"><span class="hint">Press 1–4 to cast. Q casts your aura ultimate. ${owned.length} of ${ROL.skills.list().length} spells known.</span></div>`;
    },

    renderMap() {
      const st = this.state();
      const cleared = st.flags.dungeons || {};
      const markers = ROL.world.portals.map((p) => {
        const d = ROL.dungeons.get(p.id);
        const open = ROL.dungeons.isUnlocked(st, p.id);
        return `<span><i style="background:${open ? d.color : '#555b6b'}"></i>${d.name}${cleared[p.id] ? ' · cleared' : ''}</span>`;
      }).join('');
      return this.head('The Known World', 'Map of the Realms', this.location || 'Emberfall') +
        `<div class="map-wrap"><canvas id="map-canvas" width="640" height="480"></canvas></div>
        <div class="map-legend">${markers}<span><i style="background:#e3b667"></i>You</span></div>
        <div class="panel-foot"><span class="hint">Shrines restore health and mana. Portals lead to dungeons.</span></div>`;
    },

    drawMap() {
      const cv = document.getElementById('map-canvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      const W = ROL.world.WIDTH, H = ROL.world.HEIGHT;
      const sx = cv.width / W, sy = cv.height / H;
      ctx.clearRect(0, 0, cv.width, cv.height);
      const g = ctx.createLinearGradient(0, 0, cv.width, cv.height);
      g.addColorStop(0, '#101720');
      g.addColorStop(1, '#0a0d14');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cv.width, cv.height);

      ROL.world.regions.forEach((r) => {
        ctx.beginPath();
        ctx.ellipse(r.cx * sx, r.cy * sy, r.r * sx, r.r * sy * 0.92, 0, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.globalAlpha = 0.55;
        ctx.fill();
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = '#e3b667';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = '#e8dfcb';
        ctx.font = '600 11px Cormorant Garamond, serif';
        ctx.textAlign = 'center';
        ctx.fillText(ROL.lang ? ROL.lang.t(r.name) : r.name, r.cx * sx, r.cy * sy - r.r * sy * 0.72);
        ctx.globalAlpha = 1;
      });

      ctx.strokeStyle = 'rgba(224,176,92,.28)';
      ctx.lineWidth = 2;
      ROL.world.paths.forEach((p) => {
        ctx.beginPath();
        p.pts.forEach((pt, i) => {
          if (i === 0) ctx.moveTo(pt[0] * sx, pt[1] * sy);
          else ctx.lineTo(pt[0] * sx, pt[1] * sy);
        });
        ctx.stroke();
      });

      const st = this.state();
      ROL.world.portals.forEach((p) => {
        const open = ROL.dungeons.isUnlocked(st, p.id);
        const dg = ROL.dungeons.get(p.id);
        ctx.beginPath();
        ctx.arc(p.x * sx, p.y * sy, 5, 0, Math.PI * 2);
        ctx.fillStyle = open ? dg.color : '#5b6172';
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.6)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      ROL.world.npcs.forEach((n) => {
        ctx.beginPath();
        ctx.arc(n.x * sx, n.y * sy, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = '#8fd0b0';
        ctx.fill();
      });

      let px = ROL.world.playerStart.x, py = ROL.world.playerStart.y;
      if (this.scene && this.scene.player) { px = this.scene.player.x; py = this.scene.player.y; }
      else if (st.player.pos) { px = st.player.pos.x; py = st.player.pos.y; }
      ctx.beginPath();
      ctx.arc(px * sx, py * sy, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#f6d59a';
      ctx.shadowColor = '#e3b667';
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#2a1f0c';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    },

    renderShop() {
      const st = this.state();
      const lvl = st.player.level;
      /* Brann sells what keeps a hero walking: draughts and nothing else.
         Weapons, armour, codices and auras only enter the world as loot. */
      const stock = [
        { id: 'potion_hp', lvl: 1 }, { id: 'potion_mp', lvl: 1 }, { id: 'elixir', lvl: 3 }
      ];

      const rows = stock.map((s) => {
        const it = ROL.items.get(s.id);
        if (!it) return '';
        const locked = lvl < s.lvl;
        const can = st.player.gold >= it.price && !locked;
        return `<div class="shop-row">
          <span class="item-glyph ${ROL.items.rarityClass(s.id)}">${ROL.items.svg(s.id)}</span>
          <div class="sinfo"><div class="sname ${ROL.items.rarityClass(s.id)}">${it.name}</div><div class="sdesc">${it.desc}</div></div>
          <div class="price"><span class="coin"></span>${this.nf(it.price)}</div>
          ${locked ? `<span class="sold">Lv ${s.lvl}</span>`
            : `<button class="btn btn-sm" data-buy="${s.id}" ${can ? '' : 'disabled'}>Buy</button>`}
        </div>`;
      }).join('');

      return this.head('Brann Coalfist', 'Provisions', `${this.nf(st.player.gold)} gold in your purse`) +
        `<p class="dialog-text" style="min-height:0;font-size:16px">Steel and spellwork are not for sale. Brann keeps draughts for the road, and pays half the listed price for anything you drag back.</p>
        <div class="shop-list">${rows}</div>
        <div class="panel-foot"><span class="hint">Gear, codices and auras come from enemies alone.</span>
        <div class="panel-actions"><button class="btn btn-sm btn-ghost" data-close>Leave</button></div></div>`;
    },

    renderPause() {
      const st = this.state();
      const inDungeon = ROL.game && ROL.game.current !== 'World' && ROL.game.current !== 'Elyria';
      const mins = Math.floor((st.stats.playtime || 0) / 60);
      const kb = (a) => (ROL.controls ? ROL.controls.keyLabel(ROL.controls.bindingOf(a)) : '');
      return this.head('Respite', 'Paused', this.location || 'Emberfall') +
        `<div class="stats-mini">
          <div><b>${st.stats.kills || 0}</b><span>Foes Felled</span></div>
          <div><b>${st.stats.deaths || 0}</b><span>Falls</span></div>
          <div><b>${mins}m</b><span>Journey</span></div>
        </div>
        <div class="menu-list" style="margin-top:14px">
          <button class="menu-item" data-close><span class="mi-left">Resume</span><kbd>${kb('menu')}</kbd></button>
          <button class="menu-item" data-nav="character"><span class="mi-left">Character</span><kbd>${kb('character')}</kbd></button>
          <button class="menu-item" data-nav="skills"><span class="mi-left">Skills</span><kbd>K</kbd></button>
          <button class="menu-item" data-nav="inventory"><span class="mi-left">Inventory</span><kbd>${kb('inventory')}</kbd></button>
          <button class="menu-item" data-nav="statistics"><span class="mi-left">Statistics</span></button>
          <button class="menu-item" data-nav="settings"><span class="mi-left">Settings</span></button>
          ${inDungeon ? '<button class="menu-item" data-act="retreat"><span class="mi-left">Leave dungeon</span></button>'
            : (ROL.ElyriaScene && ROL.game && ROL.game.current === 'World' ? '<button class="menu-item" data-act="return-city"><span class="mi-left">Return to Elyria</span></button>' : '')}
          <button class="menu-item" data-act="quit"><span class="mi-left">Save &amp; Return to Title</span></button>
        </div>
        <p class="save-note">Progress saves whenever you close a panel or level up.</p>`;
    },

    renderSettings() {
      const music = ROL.audio.musicOn !== false;
      const sfx = ROL.audio.sfxOn !== false;
      const prefs = this.controlPrefs();
      const touchRows = ROL.isMobile
        ? `<div class="settings-row"><span>Left-handed controls</span><button class="switch ${prefs.lefty ? 'on' : ''}" data-toggle="lefty" aria-label="Left-handed controls"></button></div>
        <div class="settings-row"><span>Auto-aim</span><button class="switch ${prefs.autoAim ? 'on' : ''}" data-toggle="autoaim" aria-label="Auto-aim"></button></div>
        <div class="settings-row"><span>Screen orientation</span><button class="btn btn-sm btn-ghost" data-act="orientation-landscape">Landscape</button></div>`
        : '';
      return this.head('Options', 'Settings', 'Tune the experience.') +
        `<div class="settings-row"><span>Music</span><button class="switch ${music ? 'on' : ''}" data-toggle="music" aria-label="Music"></button></div>
        <div class="settings-row"><span>Sound effects</span><button class="switch ${sfx ? 'on' : ''}" data-toggle="sfx" aria-label="Sound effects"></button></div>
        ${touchRows}
        <div class="settings-row"><span>Controls</span><button class="btn btn-sm btn-ghost" data-nav="controls">Rebind keys</button></div>
        <div class="settings-row"><span>Language</span><button class="btn btn-sm btn-ghost" data-act="lang">${ROL.lang && ROL.lang.current === 'ru' ? 'Русский' : 'English'}</button></div>
        <div class="settings-row"><span>Reset chronicle</span><button class="btn btn-sm btn-ghost" data-act="reset">Erase</button></div>
        <p class="save-note">Saves live in this browser and, inside Telegram, in your cloud storage.</p>
        <div class="panel-foot"><div class="panel-actions"><button class="btn btn-sm" data-nav="pause">Back</button></div></div>`;
    },

    beginRebind(action) {
      if (!ROL.controls) return;
      this.captureAction = action;
      this.controlWarning = null;
      ROL.controls.beginCapture(action, (code) => {
        this.captureAction = null;
        const res = ROL.controls.setBinding(action, code);
        if (!res.ok && res.reason === 'conflict') {
          const other = res.action && typeof res.action === 'object' ? res.action : ROL.controls.BY_ID[res.action];
          const isRu = ROL.lang && ROL.lang.current === 'ru';
          const label = other ? (isRu ? other.ru : other.en) : String(res.action || '');
          this.controlWarning = isRu
            ? 'Эта клавиша уже используется действием «' + label + '». Выберите другую.'
            : 'That key is already used by “' + label + '”. Choose another.';
          ROL.ui.toast(isRu ? 'Клавиша уже занята: ' + label : 'Key already in use: ' + label, 'bad', 'lock');
        } else if (res.ok) {
          const st = this.state();
          if (st) ROL.save.write(st);
          ROL.audio.sfx('pickup');
          this.controlWarning = null;
          if (this.scene && this.scene.player) this.syncSkillbar(this.scene.player, st);
        }
        if (this.openName === 'controls') this.openPanel('controls');
      });
      this.openPanel('controls');
    },

    renderControls() {
      if (!ROL.controls) return '';
      const act = this.captureAction;
      const rus = ROL.lang && ROL.lang.current === 'ru';
      const groups = [
        ['movement', rus ? 'Передвижение' : 'Movement'],
        ['combat', rus ? 'Бой' : 'Combat'],
        ['world', rus ? 'Мир' : 'World'],
        ['panels', rus ? 'Панели' : 'Panels']
      ];
      const rows = groups.map(([g, title]) => {
        const list = ROL.controls.ACTIONS.filter((a) => a.group === g).map((a) => {
          const waiting = act === a.id;
          return `<div class="bind-row${waiting ? ' is-waiting' : ''}" data-binding="${a.id}" role="button" tabindex="0">
            <span class="bind-name">${rus ? a.ru : a.en}</span>
            <span class="bind-key">${waiting ? (rus ? 'Нажмите клавишу…' : 'Press a key…') : ROL.controls.keyLabel(ROL.controls.bindingOf(a.id))}</span>
          </div>`;
        }).join('');
        return `<h3 class="bind-group">${title}</h3><div class="bind-grid">${list}</div>`;
      }).join('');
      const prefs = this.controlPrefs();
      const touch = ROL.isMobile ? `<h3 class="bind-group">${rus ? 'Сенсорное управление' : 'Touch layout'}</h3>
        <div class="settings-row"><span>${rus ? 'Расположение для левшей' : 'Left-handed layout'}</span><button class="switch ${prefs.lefty ? 'on' : ''}" data-toggle="lefty" aria-label="${rus ? 'Расположение для левшей' : 'Left-handed layout'}"></button></div>
        <div class="settings-row"><span>${rus ? 'Автонаведение' : 'Auto-aim'}</span><button class="switch ${prefs.autoAim ? 'on' : ''}" data-toggle="autoaim" aria-label="${rus ? 'Автонаведение' : 'Auto-aim'}"></button></div>
        <div class="settings-row"><span>${rus ? 'Ориентация экрана' : 'Screen orientation'}</span><button class="btn btn-sm btn-ghost" data-act="orientation-landscape">${rus ? 'Горизонтально' : 'Landscape'}</button></div>
        <div class="settings-row"><span>${rus ? 'Размер кнопок' : 'Button size'}</span><div class="seg-row">
          <button class="seg ${prefs.touchSize === 'compact' ? 'on' : ''}" data-act="touch-size" data-size="compact">${rus ? 'Малые' : 'Small'}</button>
          <button class="seg ${prefs.touchSize === 'standard' ? 'on' : ''}" data-act="touch-size" data-size="standard">${rus ? 'Обычные' : 'Normal'}</button>
          <button class="seg ${prefs.touchSize === 'large' ? 'on' : ''}" data-act="touch-size" data-size="large">${rus ? 'Крупные' : 'Large'}</button>
        </div></div>` : '';
      const warning = this.controlWarning ? `<p class="control-warning">${this.controlWarning}</p>` : '';
      const title = rus ? 'Управление' : 'Controls';
      const sub = rus ? 'Каждое действие можно переназначить. Клавиши сохраняются в хронике.' : 'Every action can be rebound. Keys are saved with your chronicle.';
      const note = rus
        ? 'Нажмите на действие, затем на нужную клавишу. Занятые клавиши отклоняются, а во время назначения игровые действия не срабатывают.'
        : 'Click an action, then press the key you want. Conflicting keys are rejected and nothing fires while a key is being captured.';
      return this.head(rus ? 'Параметры' : 'Options', title, sub) +
        `${warning}<p class="control-note">${note}</p>
        ${rows}${touch}
        <div class="panel-foot"><span class="hint">${rus ? 'Изменения сохраняются сразу.' : 'Changes save immediately.'}</span>
        <div class="panel-actions"><button class="btn btn-sm btn-ghost" data-act="controls-reset">${rus ? 'Сбросить по умолчанию' : 'Reset to defaults'}</button>
        <button class="btn btn-sm" data-nav="settings">${rus ? 'Назад' : 'Back'}</button></div></div>`;
    },

    statRow(label, value, note) {
      return `<div class="stat-ledger-row"><span>${label}</span><b>${value}</b>${note ? `<em>${note}</em>` : ''}</div>`;
    },

    renderStatistics() {
      const st = this.state();
      if (!st) return '';
      const tab = this.statTab || 'current';
      const rus = ROL.lang && ROL.lang.current === 'ru';
      const L = (ru, en) => rus ? ru : en;
      const tabs = [
        ['current', L('Текущие', 'Current stats'), L('Текущие характеристики', 'Current stats')],
        ['lifetime', L('За всё время', 'Lifetime'), L('Общая статистика', 'Lifetime')],
        ['dungeon', L('Подземелье', 'This dungeon'), L('Текущее подземелье', 'This dungeon')],
        ['training', L('Тренировка', 'Training'), L('Тренировка', 'Training')]
      ].map(([id, label, title]) => `<button class="stat-tab${tab === id ? ' on' : ''}" data-stat-tab="${id}" title="${title}">${label}</button>`).join('');
      const stats = ROL.progress.stats(st);
      let body = '';
      if (tab === 'current') {
        const dps = ROL.statbook ? ROL.statbook.currentDps(st, stats) : 0;
        const fmt = (v) => Math.round(v * 10) / 10;
        body = this.statRow(L('Физический урон', 'Physical damage'), fmt(stats.physicalPower)) +
          this.statRow(L('Магический урон', 'Magic damage'), fmt(stats.magicPower)) +
          this.statRow(L('DPS (обычная атака)', 'DPS (basic attack)'), fmt(dps)) +
          this.statRow(L('Шанс критического попадания', 'Critical chance'), fmt(stats.crit * 100) + '%') +
          this.statRow(L('Множитель критического урона', 'Critical multiplier'), '185%') +
          this.statRow(L('Защита', 'Defense'), fmt(stats.def)) +
          this.statRow(L('Максимальное здоровье', 'Maximum health'), stats.maxHp) +
          this.statRow(L('Максимальная мана', 'Maximum mana'), stats.maxMp) +
          this.statRow(L('Скорость атаки', 'Attack speed'), fmt(stats.attackSpeed * 100) + '%') +
          this.statRow(L('Скорость передвижения', 'Movement speed'), fmt(stats.speed)) +
          this.statRow(L('Восстановление здоровья', 'Health regeneration'), fmt(stats.hpRegen) + ' /с') +
          this.statRow(L('Восстановление маны', 'Mana regeneration'), fmt(stats.mpRegen) + ' /с');
      } else if (tab === 'lifetime') {
        const s = ROL.statbook ? ROL.statbook.normalize(st) : st.stats;
        const secs = ROL.statbook ? ROL.statbook.playtime(s.playtime) : '0с';
        body = this.statRow(L('Общее время в игре', 'Total time in game'), secs) +
          this.statRow(L('Побеждено обычных врагов', 'Common enemies defeated'), s.kills) +
          this.statRow(L('Побеждено мини-боссов', 'Mini-bosses defeated'), s.eliteKills) +
          this.statRow(L('Побеждено боссов', 'Bosses defeated'), s.bossKills) +
          this.statRow(L('Смертей', 'Deaths'), s.deaths) +
          this.statRow(L('Пройдено подземелий', 'Dungeons completed'), (st.flags && st.flags.clearedCount) || 0) +
          this.statRow(L('Общий нанесённый урон', 'Total damage dealt'), this.nf(s.damageDealt)) +
          this.statRow(L('Общий полученный урон', 'Total damage received'), this.nf(s.damageTaken)) +
          this.statRow(L('Найдено предметов', 'Items found'), this.nf(s.itemsFound)) +
          this.statRow(L('Найдено легендарных предметов', 'Legendary items found'), this.nf(s.legendaryFound)) +
          this.statRow(L('Найдено мифических предметов', 'Mythic items found'), this.nf(s.mythicFound));
      } else if (tab === 'dungeon') {
        const r = this.scene && this.scene.runSummary;
        if (!r) {
          body = `<p class="ledger-empty">${L('Подземелье не начато. Войдите в подземелье, чтобы начать новую запись.', 'No dungeon run is active. Enter a dungeon to begin a fresh record.')}</p>`;
        } else {
          const mins = Math.max(0, Math.round((Date.now() - (r.startTime || Date.now())) / 60000));
          body = this.statRow(L('Время в подземелье', 'Time in this dungeon'), mins + L(' мин', ' min')) +
            this.statRow(L('Побеждено обычных врагов', 'Common enemies defeated'), r.normalKills || 0) +
            this.statRow(L('Побеждено мини-боссов', 'Mini-bosses defeated'), r.eliteKills || 0) +
            this.statRow(L('Побеждено боссов', 'Bosses defeated'), r.bossKills || 0) +
            this.statRow(L('Смертей', 'Deaths'), r.deaths || 0) +
            this.statRow(L('Нанесённый урон', 'Damage dealt'), this.nf(r.damageDealt || 0)) +
            this.statRow(L('Полученный урон', 'Damage received'), this.nf(r.damageTaken || 0)) +
            this.statRow(L('Найдено предметов', 'Items found'), this.nf(r.itemsFound || 0)) +
            this.statRow(L('Легендарные / мифические', 'Legendary / mythic'), (r.legendaryFound || 0) + ' / ' + (r.mythicFound || 0)) +
            this.statRow(L('Собрано золота', 'Gold collected'), this.nf(r.gold || 0));
        }
      } else {
        const tr = (ROL.statbook ? ROL.statbook.normalize(st) : st.stats).training;
        const dps = tr.seconds > 0 ? tr.damage / tr.seconds : 0;
        const skillRows = Object.keys(tr.skills || {}).sort((a, b) => tr.skills[b].damage - tr.skills[a].damage).map((key) => {
          const sk = tr.skills[key];
          const name = key === 'weapon' ? L('Обычная атака', 'Basic attack')
            : (key === 'ultimate' ? L('Ультимативная способность', 'Ultimate')
            : ((ROL.skills && ROL.skills.get(key) && ROL.skills.get(key).name) || key));
          return `<div class="training-skill"><b>${name}</b><span>${this.nf(sk.damage)} ${L('урона', 'damage')} · ${sk.hits} ${L('попаданий', 'hits')} · ${L('макс.', 'max')} ${this.nf(sk.maxHit)}</span></div>`;
        }).join('');
        body = this.statRow(L('Нанесённый урон', 'Training damage'), this.nf(tr.damage)) +
          this.statRow(L('Количество попаданий', 'Hits landed'), this.nf(tr.hits)) +
          this.statRow(L('Критических попаданий', 'Critical hits'), this.nf(tr.crits)) +
          this.statRow(L('Максимальный урон за удар', 'Maximum hit'), this.nf(tr.maxHit)) +
          this.statRow(L('Время тренировки', 'Training time'), (Math.round(tr.seconds * 10) / 10) + L(' с', 's')) +
          this.statRow(L('DPS', 'DPS'), Math.round(dps * 10) / 10) +
          this.statRow(L('Лучший DPS', 'Best DPS'), Math.round(tr.bestDps * 10) / 10) +
          `<h3 class="bind-group">${L('По способностям', 'Per ability')}</h3><div class="training-skills">${skillRows || `<p class="ledger-empty">${L('Ударьте тренировочное чучело, чтобы заполнить журнал.', 'Strike a training dummy to fill this ledger.')}</p>`}</div>
           <div class="panel-foot"><span class="hint">${L('Тренировка не увеличивает общую статистику убийств и урона.', 'Training does not count toward lifetime kills or damage.')}</span>
           <div class="panel-actions"><button class="btn btn-sm btn-ghost" data-act="training-reset">${L('Сбросить результаты тренировки', 'Reset training results')}</button></div></div>`;
      }
      return this.head(L('Хроника', 'Chronicle'), L('Статистика', 'Statistics'), L('Каждое значение рассчитано из сохранения и текущего забега.', 'Every number is drawn from your save and the current run.')) +
        `<div class="stat-tabs">${tabs}</div><div class="stat-ledger">${body}</div>`;
    },

    renderDialog(npc) {
      if (!npc) return '';
      let text = '';
      let choices = '';
      if (npc.id === 'maren') {
        text = 'The road is long, wanderer, and the night is longer. Rest when you can — the realms are quiet for now.';
        choices = `<button class="btn btn-primary" data-close>Rest a while</button>`;
      } else if (npc.id === 'brann') {
        text = 'Steel, leather, and something for the road. Coin first, questions later — my forge does not run on goodwill.';
        choices = `<button class="btn btn-primary" data-nav="shop">Show me your wares</button>
          <button class="btn btn-ghost" data-close>Another time</button>`;
      } else if (npc.action) {
        text = npc.line || 'The road is long and the night is longer. Keep your blade close.';
        choices = `<button class="btn btn-primary" data-act="open-npc" data-id="${npc.id}">${npc.actionLabel || 'Speak'}</button>
          <button class="btn btn-ghost" data-close>Another time</button>`;
      } else {
        text = 'The road is long and the night is longer. Keep your blade close.';
        choices = `<button class="btn" data-close>Farewell</button>`;
      }
      return `<div class="dialog-speaker"><div class="dialog-avatar">${(ROL.lang ? ROL.lang.t(npc.name) : npc.name).split(' ').map((x) => x[0]).slice(0, 2).join('')}</div>
        <div><div class="dialog-name">${npc.name}</div><div class="dialog-role">${npc.role || ''}</div></div></div>
        <p class="dialog-text">${text}</p><div class="dialog-choices">${choices}</div>`;
    },

    renderPortal(d) {
      if (!d) return '';
      const st = this.state();
      const open = ROL.dungeons.isUnlocked(st, d.id);
      const cleared = ROL.dungeons.cleared(st, d.id);
      const boss = ROL.enemyDefs[d.boss];
      const foes = ROL.dungeons.foes(d);
      const loot = ROL.dungeons.loot(d);
      const diffs = ROL.dungeons.difficulties();
      const cur = ROL.dungeons.difficulty(this.portalDiff || 'wanderer');
      const art = ROL.previews ? ROL.previews.get(d.id) : '';
      const status = cleared ? 'Cleared' : (open ? 'Open' : 'Sealed');
      const diffBtns = diffs.map((f) => `<button class="dg-diff-btn${f.id === cur.id ? ' is-on' : ''}" data-act="dungeon-diff" data-diff="${f.id}" aria-pressed="${f.id === cur.id}">
          <b>${f.name}</b><span>${f.detail}</span>
        </button>`).join('');
      return `<div class="dg-confirm">
        <div class="dg-hero">
          <img src="${art}" alt="">
          <div class="dg-hero-grad"></div>
          <button class="panel-close dg-hero-close" data-act="portal-back" aria-label="Close">${closeSvg}</button>
          <div class="dg-hero-text">
            <p class="eyebrow">${d.region} · level ${d.level}</p>
            <h2>${d.name}</h2>
            <span class="dg-status ${cleared ? 'is-cleared' : (open ? 'is-open' : 'is-locked')}">${status}</span>
          </div>
        </div>
        <p class="dg-desc">${d.description}</p>
        <div class="dg-facts">
          <div class="dg-fact"><h4>Recommended level</h4><b>${d.level}</b><p>${cleared ? 'Already cleared once.' : (open ? 'The gate is open to you.' : ROL.dungeons.lockReason(st, d.id) + '.')}</p></div>
          <div class="dg-fact"><h4>Main foes</h4><ul>${foes.map((f) => `<li>${f}</li>`).join('')}</ul></div>
          <div class="dg-fact"><h4>Guardian</h4><b>${boss ? boss.name : 'Unknown'}</b><p>${boss ? 'Boss of this place. It will not share the hall.' : ''}</p></div>
          <div class="dg-fact"><h4>Rewards</h4><b>${d.reward.gold} gold · ${d.reward.xp} xp</b><p>${loot.length ? loot.join(' · ') : 'Coin and experience'}</p></div>
        </div>
        <div class="dg-sealed-note ${open ? 'is-hidden' : ''}">Sealed — ${ROL.dungeons.lockReason(st, d.id)}.</div>
        <h3 class="dg-sub">Difficulty</h3>
        <div class="dg-diffs">${diffBtns}</div>
        <p class="dg-warn">The gate opens only on your word. Select a difficulty, then begin the descent — nothing starts by standing near the portal.</p>
        <div class="panel-foot"><div class="panel-actions">
          <button class="btn btn-sm btn-ghost" data-act="portal-back">Not yet</button>
          <button class="btn btn-sm btn-primary" data-act="enter-dungeon" data-id="${d.id}" data-diff="${cur.id}" ${open ? '' : 'disabled'}>${open ? 'Begin the descent' : 'Sealed'}</button>
        </div></div>
      </div>`;
    },

    renderDeath(kind) {
      const st = this.state();
      return `<div class="end-rune">†</div><h2>You Have Fallen</h2>
        <p>The dark takes what it can. You wake in Elyria, lighter by a tenth of your coin — but alive, and wiser.</p>
        <div class="end-stats"><span>Level <b>${st.player.level}</b></span><span>Foes felled <b>${st.stats.kills || 0}</b></span><span>Falls <b>${st.stats.deaths || 0}</b></span></div>
        <div class="btn-row"><button class="btn btn-primary" data-act="respawn">Rise in Elyria</button>
        <button class="btn btn-ghost" data-act="quit">Return to Title</button></div>`;
    },

    renderVictory() {
      const st = this.state();
      return `<div class="end-rune" style="border-color:rgba(224,176,92,.5);color:#f6d59a;background:radial-gradient(circle,rgba(224,176,92,.18),transparent 70%)">✦</div>
        <h2>The Chronicle Is Complete</h2>
        <p>The Fallen God is unmade. Six sigils cool in your pack, and for the first time in an age the night over Emberfall is only night. The bards will get most of it wrong, but they will sing it anyway.</p>
        <div class="end-stats"><span>Level <b>${st.player.level}</b></span><span>Foes felled <b>${st.stats.kills || 0}</b></span><span>Gold <b>${this.nf(st.player.gold)}</b></span></div>
        <div class="btn-row"><button class="btn btn-primary" data-act="victory-continue">Keep exploring</button></div>`;
    },

    renderDungeonClear(d, reward) {
      const rw = reward || { gold: d.reward.gold, xp: d.reward.xp, items: [], materials: [], achievements: [] };
      const name = (id) => {
        const it = ROL.items && ROL.items.get ? ROL.items.get(id) : null;
        return it ? it.name : id;
      };
      const lootRows = (list) => (list || []).map((e) => `<li><span class="res-loot-name">${name(e.id)}</span><span class="res-loot-q">×${e.qty || 1}</span></li>`).join('');
      const items = lootRows(rw.items);
      const mats = lootRows(rw.materials);
      const ach = (rw.achievements || []).map((a) => `<span class="res-ach">${a}</span>`).join('');
      const chestLine = rw.chestTotal ? `${rw.chests || 0}/${rw.chestTotal}` : String(rw.chests || 0);
      return `<div class="res-wrap">
        <div class="res-rune">✓</div>
        <p class="eyebrow">Dungeon Cleared</p>
        <h2>${d.name} Cleared</h2>
        <p class="res-sub"><span class="res-sub-label">Guardian defeated</span>: <b>${rw.boss || (ROL.enemyDefs[d.boss] && ROL.enemyDefs[d.boss].name) || d.boss}</b>${rw.difficulty ? ` <span class="res-diff">· ${rw.difficulty}</span>` : ''}</p>
        <div class="res-stats">
          <div><b>${this.nf(rw.xp || 0)}</b><span>Experience earned</span></div>
          <div><b>${this.nf(rw.gold || 0)}</b><span>Gold earned</span></div>
          <div><b>${chestLine}</b><span>Chests opened</span></div>
          <div><b>${rw.kills || 0}</b><span>Foes felled</span></div>
        </div>
        <div class="res-cols">
          <section class="res-box">
            <h3>Spoils</h3>
            ${items ? `<ul class="res-loot">${items}</ul>` : '<p class="res-empty">No equipment was recovered.</p>'}
          </section>
          <section class="res-box">
            <h3>Materials</h3>
            ${mats ? `<ul class="res-loot">${mats}</ul>` : '<p class="res-empty">No materials were recovered.</p>'}
          </section>
        </div>
        ${ach ? `<section class="res-box res-ach-box"><h3>Achievements</h3><div class="res-ach-list">${ach}</div></section>` : ''}
        <p class="res-note">Rewards have been added to your character.</p>
        <div class="btn-row res-actions"><button class="btn btn-primary" data-act="leave-dungeon">Return to Elyria</button></div>
      </div>`;
    },

    renderRetreatConfirm() {
      return `<div class="confirm-wrap">
        <div class="confirm-rune">!</div>
        <h2>Leave the dungeon?</h2>
        <p>You will keep the gold, items and materials you have already found, but you will forfeit the completion reward and the guardian's tribute.</p>
        <div class="btn-row confirm-actions">
          <button class="btn btn-primary" data-nav="pause">Stay</button>
          <button class="btn btn-ghost confirm-leave" data-act="retreat-confirm">Leave dungeon</button>
        </div>
      </div>`;
    },

    /* ------------------------------ actions ------------------------------ */
    onPanelClick(e) {
      const t = e.target;
      const closeBtn = t.closest('[data-close]');
      if (closeBtn) { this.closePanel(); return; }
      const nav = t.closest('[data-nav]');
      if (nav) { this.openPanel(nav.dataset.nav); return; }
      const invTab = t.closest('[data-invcat]');
      if (invTab) { this.invCat = invTab.dataset.invcat; this.selected = null; this.openPanel('inventory'); return; }
      const item = t.closest('[data-item]');
      if (item) { this.selected = item.dataset.item; this.openPanel('inventory'); return; }
      const learn = t.closest('[data-learn]');
      if (learn) { this.learnCodex(learn.dataset.learn); return; }
      const buy = t.closest('[data-buy]');
      if (buy) { this.buy(buy.dataset.buy); return; }
      const equip = t.closest('[data-equip]');
      if (equip) { this.equip(equip.dataset.equip); return; }
      const use = t.closest('[data-use]');
      if (use) { this.useItem(use.dataset.use); return; }
      const sell = t.closest('[data-sell]');
      if (sell) { this.sell(sell.dataset.sell); return; }
      const toggle = t.closest('[data-toggle]');
      if (toggle) { this.toggleSetting(toggle.dataset.toggle); return; }
      const statTab = t.closest('[data-stat-tab]');
      if (statTab) { this.statTab = statTab.dataset.statTab; this.openPanel('statistics'); return; }
      const bind = t.closest('[data-binding]');
      if (bind) { this.beginRebind(bind.dataset.binding); return; }
      const act = t.closest('[data-act]');
      if (act) { this.doAction(act.dataset.act, act.dataset); return; }
    },

    doAction(act, data) {
      if (act === 'set-skill-slot') {
        const st = this.state();
        const idx = Math.max(0, Math.min(3, Number(data.slot)));
        ROL.skills.setSlot(st, idx, data.id || null);
        ROL.save.write(st);
        if (this.scene && this.scene.player) this.syncSkillbar(this.scene.player, st);
        this.openPanel('skills');
        return;
      }
      if (act === 'controls-reset') {
        if (ROL.controls) { ROL.controls.resetBindings(); ROL.save.write(this.state()); }
        this.captureAction = null;
        this.controlWarning = null;
        ROL.ui.toast('Controls reset to defaults', 'good', 'spark');
        this.openPanel('controls');
        if (this.scene && this.scene.player) this.syncSkillbar(this.scene.player, this.state());
        return;
      }
      if (act === 'touch-size') {
        const st = this.state();
        st.settings = st.settings || {};
        st.settings.touchSize = data.size || 'standard';
        ROL.save.write(st);
        this.applyControlPrefs();
        this.openPanel('controls');
        return;
      }
      if (act === 'orientation-landscape') {
        if (ROL.orientation) ROL.orientation.requestLandscape();
        return;
      }
      if (act === 'training-reset') {
        if (ROL.statbook && this.scene) ROL.statbook.resetTraining(this.scene);
        else if (ROL.statbook) ROL.statbook.resetTraining(null);
        ROL.save.write(this.state());
        ROL.ui.toast('Training results cleared', 'good', 'spark');
        this.openPanel('statistics');
        return;
      }
      if (act === 'enter-dungeon') {
        if (ROL.game) ROL.game.enterDungeon(data.id, data.diff || 'wanderer');
      } else if (act === 'dungeon-diff') {
        this.portalDiff = data.diff;
        this.openPanel('portal', { dungeon: this.portalDungeon });
      } else if (act === 'portal-back') {
        this.openPanel('portalMenu');
      } else if (act === 'leave-dungeon' || act === 'victory-continue') {
        this.closePanel(true);
        if (ROL.game) ROL.game.leaveDungeon();
      } else if (act === 'retreat') {
        this.openPanel('retreatConfirm');
      } else if (act === 'retreat-confirm') {
        this.closePanel(true);
        if (ROL.game) ROL.game.leaveDungeon();
      } else if (act === 'return-city') {
        this.closePanel(true);
        if (ROL.game && ROL.game.returnToCity) ROL.game.returnToCity();
      } else if (act === 'respawn') {
        const st = this.state();
        st.player.gold = Math.floor(st.player.gold * 0.9);
        this.closePanel(true);
        if (ROL.game) ROL.game.restartAtVillage();
      } else if (act === 'quit') {
        const st = this.state();
        if (st && this.scene && this.scene.player && this.scene.scene && this.scene.scene.key === 'World') {
          st.player.pos = { x: Math.round(this.scene.player.x), y: Math.round(this.scene.player.y) };
        }
        if (st) ROL.save.write(st);
        this.closePanel(true);
        if (ROL.game && ROL.game.phaser) {
          ROL.game.phaser.scene.stop('World');
          ROL.game.phaser.scene.stop('Dungeon');
        }
        this.showTitle();
        if (ROL.titleRefresh) ROL.titleRefresh();
      } else if (act === 'lang') {
        if (ROL.lang) ROL.lang.set(ROL.lang.current === 'ru' ? 'en' : 'ru');
        this.openPanel('settings');
        if (ROL.titleRefresh) ROL.titleRefresh();
      } else if (act === 'reset') {
        if (window.confirm('Erase this chronicle and start over? This cannot be undone.')) {
          ROL.save.clear();
          window.location.reload();
        }
      } else if (ROL.cityUI && ROL.cityUI.actions[act]) {
        ROL.cityUI.actions[act](this, data);
      }
    },

    toggleSetting(key) {
      if (key === 'music') {
        const on = ROL.audio.musicOn === false;
        ROL.audio.setMusic(on);
        ROL.audio.unlock();
      } else if (key === 'sfx') {
        ROL.audio.setSfx(ROL.audio.sfxOn === false);
      } else if (key === 'lefty' || key === 'autoaim') {
        const st = this.state();
        if (!st) return;
        st.settings = st.settings || {};
        if (key === 'lefty') st.settings.lefty = !st.settings.lefty;
        else st.settings.autoAim = st.settings.autoAim === false;
        ROL.save.write(st);
        this.applyControlPrefs();
      }
      this.openPanel('settings');
    },

    learnCodex(id) {
      const st = this.state();
      const it = ROL.items.get(id);
      if (!it || !it.spell) return;
      if (!ROL.items.has(st.player.inv, id)) return;
      const res = ROL.skills.learn(st, it.spell);
      if (!res || !res.ok) {
        this.toast(res && res.reason === 'max' ? 'Already mastered' : 'Cannot learn this', 'bad', 'lock');
        return;
      }
      ROL.items.remove(st.player.inv, id, 1);
      ROL.save.write(st);
      ROL.audio.sfx('level');
      this.toast((res.fresh ? 'Learned ' : 'Rank ' + res.rank + ' — ') + res.spell.name, 'gold', 'spark');
      if (this.scene && this.scene.player) this.syncSkillbar(this.scene.player, st);
      this.openPanel('inventory');
    },

    equip(id) {
      const st = this.state();
      const it = ROL.items.get(id);
      if (!it || !it.slot) return;
      const eq = st.player.equip || (st.player.equip = {});
      const prev = eq[it.slot];
      if (!ROL.items.remove(st.player.inv, id, 1)) return;
      if (prev) ROL.items.add(st.player.inv, prev, 1);
      eq[it.slot] = id;
      this.afterGearChange('Equipped ' + it.name);
    },

    afterGearChange(msg) {
      const st = this.state();
      if (this.scene && this.scene.player) {
        this.scene.player.refreshStats();
        st.player.hp = Math.min(st.player.hp, this.scene.player.maxHp);
        st.player.mp = Math.min(st.player.mp, this.scene.player.maxMp);
      }
      ROL.save.write(st);
      ROL.audio.sfx('pickup');
      this.toast(msg, 'gold', 'sword');
      this.updateHUD();
      this.openPanel('inventory');
    },

    useItem(id) {
      const ok = this.consumeItem(id);
      if (ok && this.openName === 'inventory') this.openPanel('inventory');
      return ok;
    },

    consumeItem(id) {
      const st = this.state();
      const it = ROL.items.get(id);
      if (!it || !it.use) return false;
      if (!ROL.items.has(st.player.inv, id)) return false;
      const stats = ROL.progress.stats(st);
      const hpGain = it.use.hp ? Math.round(stats.maxHp * it.use.hp) : 0;
      const mpGain = it.use.mp ? Math.round(stats.maxMp * it.use.mp) : 0;
      const needHp = st.player.hp < stats.maxHp - 1;
      const needMp = st.player.mp < stats.maxMp - 1;
      if ((!hpGain || !needHp) && (!mpGain || !needMp)) {
        this.toast('Already at full strength', 'bad', 'heart');
        return false;
      }
      ROL.items.remove(st.player.inv, id, 1);
      let healed = 0, mana = 0;
      if (hpGain) { const b = st.player.hp; st.player.hp = Math.min(stats.maxHp, st.player.hp + hpGain); healed = st.player.hp - b; }
      if (mpGain) { const b = st.player.mp; st.player.mp = Math.min(stats.maxMp, st.player.mp + mpGain); mana = st.player.mp - b; }
      if (this.scene && this.scene.player) this.scene.player.hp = st.player.hp;
      if (this.scene && this.scene.player) this.scene.player.mp = st.player.mp;
      ROL.audio.sfx('heal');
      if (this.scene && this.scene.emitBurstAt && this.scene.player) {
        this.scene.emitBurstAt(this.scene.player.x, this.scene.player.y, 0x8ef0b4, 14);
      }
      const parts = [];
      if (healed) parts.push('+' + healed + ' health');
      if (mana) parts.push('+' + mana + ' mana');
      this.toast(parts.join(' · '), 'good', 'flask');
      ROL.save.write(st);
      this.updateHUD();
      return true;
    },

    useItemQuick() {
      const st = this.state();
      if (!st) return;
      const stats = ROL.progress.stats(st);
      const options = [];
      if (st.player.hp < stats.maxHp * 0.55) options.push('potion_hp');
      options.push('potion_hp', 'elixir', 'potion_mp');
      const id = options.find((x) => ROL.items.has(st.player.inv, x));
      if (!id) { this.toast('No draughts left', 'bad', 'flask'); return; }
      this.consumeItem(id);
    },

    sell(id) {
      const st = this.state();
      const it = ROL.items.get(id);
      if (!it || !it.price) return;
      if (!ROL.items.has(st.player.inv, id)) return;
      ROL.items.remove(st.player.inv, id, 1);
      const gold = Math.max(1, Math.floor(it.price / 2));
      st.player.gold += gold;
      ROL.audio.sfx('coin');
      this.toast('Sold ' + it.name + ' for ' + gold + ' gold', 'gold', 'coin');
      ROL.save.write(st);
      this.updateHUD();
      this.openPanel(this.openName === 'merchant' ? 'merchant' : 'inventory');
    },

    buy(id) {
      const st = this.state();
      const it = ROL.items.get(id);
      if (!it) return;
      /* Guard the whole game, not just the two visible shop lists: only
         consumables may ever be bought. */
      if (it.kind !== 'consumable') {
        this.toast('Merchants do not sell gear, codices or auras', 'bad', 'lock');
        return;
      }
      if (st.player.gold < it.price) { this.toast('Not enough gold', 'bad', 'coin'); return; }
      if (!ROL.items.add(st.player.inv, id, 1)) { this.toast('Your pack is full', 'bad', 'bag'); return; }
      st.player.gold -= it.price;
      ROL.audio.sfx('coin');
      this.toast('Bought ' + it.name, 'gold', 'gem');
      ROL.save.write(st);
      this.updateHUD();
      this.openPanel(this.openName === 'merchant' ? 'merchant' : 'shop');
    },

    showDialog(npc) { this.openPanel('dialog', { npc }); },
    showPortal(d) {
      const dungeon = (ROL.dungeons.get && ROL.dungeons.get(d.id)) || d;
      this.portalDungeon = dungeon;
      this.portalDiff = this.portalDiff || 'wanderer';
      this.openPanel('portal', { dungeon });
    },
    showDeath(kind) {
      if (this.scene && this.scene.player) this.scene.player.setVelocity(0, 0);
      this.openPanel('death', { kind });
    },
    showVictory() { this.openPanel('victory', {}); },
    showDungeonClear(d, reward) { this.openPanel('dungeonClear', { dungeon: d, reward }); }
  };

  ROL.ui = ui;
})();
