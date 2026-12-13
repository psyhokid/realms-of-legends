/* Elyria — the safe city hub. No foes, no damage, only folk who trade, teach and remember. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const WIDTH = 1600;
  const HEIGHT = 1200;

  const buildings = [
    { type: 'house_c', x: 420, y: 350, scale: 1.18, label: 'Hall of Whispers' },
    { type: 'house_b', x: 1180, y: 350, scale: 1.15, label: 'The Vault' },
    { type: 'house_a', x: 330, y: 760, scale: 1.15, label: 'The Gilded Scale' },
    { type: 'house_c', x: 1270, y: 760, scale: 1.15, flip: true, label: 'The Forge' },
    { type: 'house_b', x: 330, y: 1090, scale: 1.1, label: 'Hall of Arts' },
    { type: 'house_a', x: 1270, y: 1090, scale: 1.1, flip: true, label: 'Hall of Paths' }
  ];

  const decor = [
    { type: 'well', x: 800, y: 640, scale: 1.45, solid: { w: 76, h: 36 } },
    { type: 'stall', x: 560, y: 720, scale: 0.95, solid: { w: 104, h: 30 } },
    { type: 'campfire', x: 640, y: 860, scale: 1, glow: true, light: 0xff9a52 },
    { type: 'campfire', x: 960, y: 860, scale: 1, glow: true, light: 0xffb070 },
    { type: 'fence', x: 220, y: 610, scale: 1, solid: { w: 12, h: 10 } },
    { type: 'fence', x: 1380, y: 610, scale: 1, solid: { w: 12, h: 10 } },
    { type: 'sign', x: 800, y: 960, scale: 1, solid: { w: 14, h: 10 } },
    { type: 'tree_a', x: 170, y: 240, scale: 1.05, solid: { w: 30, h: 20 }, sway: true },
    { type: 'tree_b', x: 1440, y: 240, scale: 1.1, solid: { w: 30, h: 20 }, sway: true },
    { type: 'tree_a', x: 170, y: 1010, scale: 1.0, solid: { w: 30, h: 20 }, sway: true },
    { type: 'tree_b', x: 1440, y: 1010, scale: 1.05, solid: { w: 30, h: 20 }, sway: true },
    { type: 'bush', x: 520, y: 200, scale: 0.9 },
    { type: 'flowers', x: 1000, y: 210, scale: 1 },
    { type: 'tree_a', x: 250, y: 440, scale: 0.95, solid: { w: 28, h: 18 }, sway: true },
    { type: 'tree_b', x: 1350, y: 440, scale: 0.95, solid: { w: 28, h: 18 }, sway: true },
    { type: 'tree_b', x: 250, y: 880, scale: 0.9, solid: { w: 28, h: 18 }, sway: true },
    { type: 'tree_a', x: 1350, y: 880, scale: 0.9, solid: { w: 28, h: 18 }, sway: true },
    { type: 'tree_a', x: 565, y: 505, scale: 0.72, solid: { w: 24, h: 16 }, sway: true },
    { type: 'tree_b', x: 1035, y: 505, scale: 0.72, solid: { w: 24, h: 16 }, sway: true },
    { type: 'flowers', x: 530, y: 800, scale: 0.95 },
    { type: 'flowers', x: 1070, y: 800, scale: 0.95 },
    { type: 'bush', x: 470, y: 250, scale: 0.85 },
    { type: 'bush', x: 1130, y: 250, scale: 0.85 },
    { type: 'fern', x: 540, y: 1035, scale: 0.9 },
    { type: 'fern', x: 1060, y: 1035, scale: 0.9 },
    { type: 'flowers', x: 800, y: 1080, scale: 1.1 },
    { type: 'rock_a', x: 900, y: 1100, scale: 0.7 },
    { type: 'flowers', x: 700, y: 1000, scale: 1.05 },
    { type: 'bush', x: 1100, y: 1000, scale: 0.95 },
    { type: 'pillar', x: 690, y: 300, scale: 0.95, solid: { w: 26, h: 18 } },
    { type: 'pillar', x: 910, y: 300, scale: 0.95, solid: { w: 26, h: 18 } }
  ];

  const npcs = [
    {
      id: 'merchant_ilya', name: 'Ilya Voss', role: 'Merchant of Elyria', x: 330, y: 850, tex: 'npc_brann', tint: 0xffd9a0,
      action: 'merchant', actionLabel: 'Show me your wares',
      line: 'Coin, herbs and honest steel — Elyria runs on all three. Have a look, and mind the prices.'
    },
    {
      id: 'smith_dorn', name: 'Dorn Hammerfall', role: 'Master Smith', x: 1270, y: 850, tex: 'npc_brann', tint: 0xffb27a,
      action: 'blacksmith', actionLabel: 'Temper my gear',
      line: 'Give me your blade and enough coin, and I will make it remember what it was forged for.'
    },
    {
      id: 'mentor_veya', name: 'Veya Starweave', role: 'Mistress of Arts', x: 330, y: 1180, tex: 'npc_maren', tint: 0xa9c8ff,
      action: 'trainerSkills', actionLabel: 'Teach me an art',
      line: 'Arts are not learned in a hurry. Pay for the lesson, and I will shorten the road for you.'
    },
    {
      id: 'mentor_kael', name: 'Kael Ironroot', role: 'Master of Paths', x: 1270, y: 1180, tex: 'npc_maren', tint: 0xd2b38a,
      action: 'trainerStats', actionLabel: 'Shape my path',
      line: 'Every scar is a lesson, but chosen training is better. Where shall your strength go?'
    },
    {
      id: 'keeper_orin', name: 'Orin Vaultkeep', role: 'Keeper of the Vault', x: 1180, y: 440, tex: 'npc_brann', tint: 0x9fd6b0,
      action: 'storage', actionLabel: 'Open the vault',
      line: 'What you cannot carry, I will keep. Nothing walks out of this vault but by your word.'
    },
    {
      id: 'maren', name: 'Elder Maren', role: 'Keeper of the Chronicle', x: 420, y: 440, tex: 'npc_maren', quest: true
    }
  ];

  const portal = { id: 'elyria_gate', name: 'Dungeon Gate', x: 800, y: 250 };

  const lanterns = [[690, 470], [910, 470], [690, 810], [910, 810], [560, 610], [1040, 610]];

  class ElyriaScene extends ROL.CombatScene {
    constructor() { super('Elyria'); }

    create() {
      this.rol = ROL;
      this.audio = ROL.audio;
      this.dead = false;
      this.state = ROL.state.data;
      this.arenaW = WIDTH;
      this.arenaH = HEIGHT;
      this.hudT = 0;
      this.saveT = 0;
      this.interactTarget = null;
      this.foliage = [];

      this.physics.world.setBounds(40, 40, WIDTH - 80, HEIGHT - 80);
      this.cameras.main.setBounds(0, 0, WIDTH, HEIGHT);
      this.cameras.main.setBackgroundColor('#101a15');
      this.add.image(0, 0, 'ground_city').setOrigin(0, 0).setDepth(-1000);

      this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0xffd9a0, 0.06)
        .setBlendMode(Phaser.BlendModes.ADD).setDepth(-980);

      this.blockers = this.physics.add.staticGroup();
      buildings.forEach((b) => this.addBuilding(b));
      decor.forEach((p) => this.addProp(p));
      lanterns.forEach(([x, y]) => this.addLantern(x, y));

      // dungeon gate
      const glow = this.add.image(portal.x, portal.y - 40, 'glow').setTint(0x9b86ff).setAlpha(0.34).setScale(1.9).setDepth(portal.y - 2);
      const gate = this.add.image(portal.x, portal.y, 'portal').setOrigin(0.5, 0.92).setTint(0xb49cff).setDepth(portal.y);
      this.addPulse(gate, { scale: [1, 1.035], alpha: [0.95, 0.82], duration: 1900 });
      this.addPulse(glow, { alpha: [0.34, 0.52], scale: [1.9, 2.15], duration: 2500 });
      const gateLabel = this.add.text(portal.x, portal.y + 12, ROL.lang ? ROL.lang.t(portal.name) : portal.name, {
        fontFamily: 'Cormorant Garamond, serif', fontSize: '16px', color: '#ded4ff'
      }).setOrigin(0.5).setAlpha(0.8).setDepth(portal.y + 1);
      this.portalObj = { data: portal, img: gate, glow, label: gateLabel };

      // npcs
      // the well catches the lantern light
      const water = this.add.image(800, 628, 'glow').setTint(0x7fc3d8).setAlpha(0.13).setScale(1.35)
        .setDepth(638).setBlendMode(Phaser.BlendModes.ADD);
      this.addPulse(water, { alpha: [0.1, 0.17], scale: [1.3, 1.45], duration: 2600 });
      if (this.textures.exists('spark')) {
        this.add.particles(800, 618, 'spark', {
          lifespan: 2600, speedY: { min: -16, max: -4 }, speedX: { min: -10, max: 10 },
          scale: { start: 0.5, end: 0 }, alpha: { start: 0.5, end: 0 }, frequency: 420,
          blendMode: 'ADD', tint: 0xa8e0ef
        }).setDepth(639);
      }

      this.npcObjs = [];
      npcs.forEach((n) => {
        const img = this.add.image(n.x, n.y, n.tex).setOrigin(0.5, 0.9).setDepth(n.y);
        if (n.tint) img.setTint(n.tint);
        const marker = this.add.text(n.x, n.y - 100, '◆', { fontFamily: 'serif', fontSize: '14px', color: '#e3b667' })
          .setOrigin(0.5).setAlpha(0.8).setDepth(n.y + 1);
        this.addPulse(marker, { alpha: [0.8, 0.35], y: [0, -6], duration: 1700 });
        const nameTag = this.add.text(n.x, n.y - 80, ROL.lang ? ROL.lang.t(n.name) : n.name, {
          fontFamily: 'Cormorant Garamond, serif', fontSize: '13px', color: '#e8dfcb'
        }).setOrigin(0.5).setAlpha(0.6).setDepth(n.y + 1);
        this.npcObjs.push({ data: n, img, marker, nameTag });
      });

      // drifting motes of lantern light
      if (this.textures.exists('dust')) {
        this.add.particles(0, 0, 'dust', {
          x: { min: 250, max: WIDTH - 250 },
          y: { min: 200, max: HEIGHT - 160 },
          lifespan: { min: 3200, max: 6200 },
          speedY: { min: -14, max: -4 },
          speedX: { min: -8, max: 8 },
          scale: { start: 0.9, end: 0.2 },
          alpha: { start: 0.45, end: 0 },
          frequency: 260,
          blendMode: 'ADD',
          tint: 0xffe0a8
        }).setDepth(6200);
      }

      // player
      this.player = new ROL.Player(this, 800, 1010, this.state);
      this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
      this.fitCamera();
      const baseZoom = this.cameras.main.zoom;
      if (baseZoom > 1.2) this.cameras.main.setZoom(baseZoom * 0.8);
      this.scale.on('resize', this.onResize, this);
      this.events.once('shutdown', () => this.scale.off('resize', this.onResize, this));

      this.enemies = this.add.group();
      this.physics.add.collider(this.player, this.blockers);

      this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,SHIFT,K,R');
      this.input.on('pointerdown', (p, over) => {
        if (this.uiBlocked()) return;
        // tapping the world walks toward the touch point, no combat in the city
        if (over && over.length) return;
      });

      ROL.ui.bindScene(this);
      ROL.ui.syncSkillbar(this.player, this.state);
      ROL.ui.refreshQuest();
      ROL.ui.updateHUD();
      ROL.ui.setLocation('Elyria');
      ROL.ui.clearBoss();
      this.cameras.main.fadeIn(500, 4, 6, 10);

      this.bindActionBus();
      this.time.addEvent({ delay: 25000, loop: true, callback: () => this.autosave() });
      this.events.once('shutdown', () => { ROL.ui.setInteract(null); ROL.ui.clearBoss(); });
      this.updateInteract();

      if (!this.state.flags.seenElyria) {
        this.state.flags.seenElyria = true;
        this.time.delayedCall(650, () => this.showCinematic('Elyria'));
        this.time.delayedCall(4200, () => ROL.ui.toast('Elyria is a safe haven — no foes walk these streets.', 'good', 'star'));
      }
      if (ROL.game) ROL.game.current = 'Elyria';
      ROL.save.write(this.state);
    }

    addBuilding(b) {
      const img = this.add.image(b.x, b.y, b.type).setOrigin(0.5, 0.9).setDepth(b.y);
      if (b.scale) img.setScale(b.scale);
      if (b.flip) img.setFlipX(true);
      const sc = b.scale || 1;
      const z = this.add.zone(b.x, b.y - 12 - 23 + 4, 148 * sc, 46 * sc);
      this.physics.add.existing(z, true);
      this.blockers.add(z);
      const doorGlow = this.add.image(b.x, b.y - 34, 'glow').setTint(0xffcf8a)
        .setAlpha(0.24).setScale(1.05).setDepth(b.y - 2).setBlendMode(Phaser.BlendModes.ADD);
      this.addPulse(doorGlow, { alpha: [0.18, 0.3], scale: [1, 1.18], duration: 2400 + Math.random() * 700 });
      const label = this.add.text(b.x, b.y - 172, ROL.lang ? ROL.lang.t(b.label) : b.label, {
        fontFamily: 'Cormorant Garamond, serif', fontSize: '15px', color: '#f0dfb8',
        backgroundColor: 'rgba(10,12,10,0.62)', padding: { x: 8, y: 3 }
      }).setOrigin(0.5).setAlpha(0.92).setDepth(b.y + 1);
      const sign = this.add.image(b.x + 58 * sc, b.y - 72, 'sign').setScale(0.62).setDepth(b.y + 2).setAlpha(0.85);
      return { img, label, sign };
    }

    addProp(p) {
      const img = this.add.image(p.x, p.y, p.type).setOrigin(0.5, 0.9).setDepth(p.y);
      if (p.scale) img.setScale(p.scale);
      if (p.type === 'tree_a' || p.type === 'tree_b') this.foliage.push({ img, x: p.x, y: p.y, scale: p.scale || 1 });
      if (p.glow) {
        const g = this.add.image(p.x, p.y - 8, 'glow').setTint(p.light || 0xff8a4c).setAlpha(0.3).setScale(1.2).setDepth(p.y - 1);
        this.addPulse(g, { alpha: [0.3, 0.45], scale: [1.2, 1.35], duration: 1400 });
      }
      if (p.solid) {
        const z = this.add.zone(p.x, p.y - (p.solid.oy || 8) - p.solid.h / 2 + 4, p.solid.w, p.solid.h);
        this.physics.add.existing(z, true);
        this.blockers.add(z);
      }
    }

    addLantern(x, y) {
      // floating wisps of lantern light — warmer and cleaner than posts
      const lamp = this.add.image(x, y - 26, 'glow').setTint(0xffc978).setAlpha(0.4).setScale(1.35).setDepth(y - 1);
      this.addPulse(lamp, { alpha: [0.3, 0.52], scale: [1.2, 1.5], duration: 2100 + Math.random() * 900, phase: Math.random() * 6.28 });
      const core = this.add.image(x, y - 26, 'spark').setTint(0xffe1a8).setScale(1.1).setDepth(y + 1).setAlpha(0.9);
      this.addPulse(core, { alpha: [0.65, 1], y: [0, -4], duration: 1800, phase: Math.random() * 6.28 });
      return { lamp, core };
    }

    autosave() {
      if (!this.state) return;
      ROL.save.write(this.state);
    }

    bindActionBus() {
      if (this._busHandler) ROL.bus.off('action', this._busHandler);
      this._busHandler = (action) => {
        if (!this.scene.isActive()) return;
        if (action === 'interact') this.doInteract();
        else if (action === 'dash') this.doDash();
        else if (action === 'potion') ROL.ui.useItemQuick(this);
        else if (action === 'attack') this.doAttack();
      };
      ROL.bus.on('action', this._busHandler);
      this.events.once('shutdown', () => { ROL.bus.off('action', this._busHandler); });
    }

    uiBlocked() { return ROL.ui.isOpen() || this.dead; }

    doAttack() { /* the city is a safe zone */ }

    doDash() {
      if (this.uiBlocked() || !this.player || this.player.dead) return;
      this.player.dash();
    }

    doInteract() {
      const t = this.interactTarget;
      if (!t) return;
      if (t.kind === 'npc') ROL.ui.showDialog(t.data);
      else if (t.kind === 'portal') ROL.ui.openPanel('portalMenu');
    }

    updateInteract() {
      if (!this.player) return;
      const px = this.player.x, py = this.player.y;
      let best = null, bestD = 96;
      this.npcObjs.forEach((n) => {
        const d = Phaser.Math.Distance.Between(px, py, n.data.x, n.data.y);
        if (d < bestD) { bestD = d; best = { kind: 'npc', data: n.data, label: 'Speak with ' + n.data.name }; }
      });
      const d = Phaser.Math.Distance.Between(px, py, this.portalObj.data.x, this.portalObj.data.y - 30);
      if (d < bestD) { bestD = d; best = { kind: 'portal', data: this.portalObj.data, label: 'Open the dungeon gate' }; }
      this.interactTarget = best;
      const label = best ? best.label : null;
      if (label !== this._interactLabel) {
        this._interactLabel = label;
        ROL.ui.setInteract(label);
      }
    }

    fadeFoliage(dt) {
      if (!this.foliage) return;
      const px = this.player.x, py = this.player.y;
      for (let i = 0; i < this.foliage.length; i++) {
        const f = this.foliage[i];
        if (f.img.depth < py + 10) {
          if (f.img.alpha !== 1) f.img.alpha += (1 - f.img.alpha) * Math.min(1, dt * 10);
          continue;
        }
        const cy = f.y - 48 * f.scale;
        const dx = px - f.x, dy = py - cy;
        const r = 70 * f.scale;
        const near = dx * dx + dy * dy < r * r;
        const target = near ? 0.45 : 1;
        if (Math.abs(f.img.alpha - target) > 0.01) f.img.alpha += (target - f.img.alpha) * Math.min(1, dt * 10);
      }
    }

    update(time, delta) {
      if (!this.player || this.dead) return;
      const dt = Math.min(delta, 50) / 1000;
      this.updatePulses(delta);
      this.updateInteract();
      this.fadeFoliage(dt);

      if (ROL.ui.isOpen()) {
        this.player.setVelocity(0, 0);
        return;
      }
      const k = this.keys;
      let mx = 0, my = 0;
      if (k.A.isDown || k.LEFT.isDown) mx -= 1;
      if (k.D.isDown || k.RIGHT.isDown) mx += 1;
      if (k.W.isDown || k.UP.isDown) my -= 1;
      if (k.S.isDown || k.DOWN.isDown) my += 1;
      const joy = ROL.input ? ROL.input.joy : null;
      if (joy && (Math.abs(joy.x) > 0.12 || Math.abs(joy.y) > 0.12)) { mx = joy.x; my = joy.y; }

      this.player.update(dt, { x: mx, y: my });
      if (Phaser.Input.Keyboard.JustDown(k.E)) this.doInteract();
      if (Phaser.Input.Keyboard.JustDown(k.K) || Phaser.Input.Keyboard.JustDown(k.R) || Phaser.Input.Keyboard.JustDown(k.SHIFT)) this.doDash();

      this.state.stats.playtime = (this.state.stats.playtime || 0) + dt;
      this.hudT -= dt;
      if (this.hudT <= 0) { this.hudT = 0.2; ROL.ui.updateHUD(); }
      this.saveT += dt;
      if (this.saveT > 30) { this.saveT = 0; this.autosave(); }
      if (ROL.ui.isOpen()) this.player.setVelocity(0, 0);
    }
  }

  ROL.ElyriaScene = ElyriaScene;
  ROL.city = { WIDTH, HEIGHT, buildings, decor, npcs, portal, npcById: (id) => npcs.find((n) => n.id === id) };
})();
