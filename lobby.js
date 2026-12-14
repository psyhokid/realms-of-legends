/* Elyria — the safe city hub. No foes, no damage, only folk who trade, teach and remember. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const WIDTH = 1600;
  const HEIGHT = 1200;

  const buildings = [
    { type: 'bld_chronicle', x: 420, y: 350, scale: 1.05, label: 'Hall of Whispers', labelY: 188 },
    { type: 'bld_vault', x: 1180, y: 350, scale: 1.06, flip: true, label: 'The Vault', labelY: 184 },
    { type: 'bld_shop', x: 330, y: 760, scale: 1.04, label: 'The Gilded Scale', labelY: 190 },
    { type: 'bld_forge', x: 1270, y: 760, scale: 1.04, flip: true, label: 'The Forge', labelY: 206 },
    { type: 'bld_tower', x: 330, y: 1090, scale: 1, label: 'Hall of Arts', labelY: 250 },
    { type: 'bld_archive', x: 1270, y: 1090, scale: 1, flip: true, label: 'Hall of Paths', labelY: 190 },
    /* The gate temple is a facade behind the portal, not a walkable house. */
    { type: 'bld_depths', x: 800, y: 228, scale: 1.06, noSolid: true, noLabel: true, backdrop: true }
  ];

  const decor = [
    { type: 'well', x: 800, y: 640, scale: 1.42, solid: { w: 76, h: 36 } },
    { type: 'fountain', x: 1015, y: 535, scale: 0.9, water: true, solid: { w: 86, h: 32 } },
    { type: 'stall', x: 540, y: 790, scale: 0.95, solid: { w: 104, h: 30 } },
    { type: 'stall', x: 1030, y: 790, scale: 0.9, solid: { w: 100, h: 28 } },
    { type: 'tent', x: 480, y: 655, scale: 0.88, solid: { w: 92, h: 34 } },
    { type: 'cart', x: 182, y: 690, scale: 0.88, solid: { w: 90, h: 26 } },
    { type: 'cart', x: 1400, y: 700, scale: 0.82, solid: { w: 84, h: 24 } },
    { type: 'crate', x: 196, y: 748, scale: 0.9, solid: { w: 36, h: 20 } },
    { type: 'crate', x: 444, y: 718, scale: 0.8, solid: { w: 32, h: 18 } },
    { type: 'crate', x: 1188, y: 700, scale: 0.85, solid: { w: 34, h: 18 } },
    { type: 'barrel', x: 464, y: 746, scale: 0.9, solid: { w: 30, h: 18 } },
    { type: 'barrel', x: 1213, y: 722, scale: 0.9, solid: { w: 30, h: 18 } },
    { type: 'barrel', x: 1450, y: 746, scale: 0.85, solid: { w: 28, h: 16 } },
    { type: 'anvil', x: 1408, y: 823, scale: 1, solid: { w: 40, h: 18 } },
    { type: 'bookshelf', x: 455, y: 1035, scale: 1, solid: { w: 44, h: 20 }, glowY: 62, light: 0x9d7be2 },
    { type: 'statue', x: 1200, y: 985, scale: 1.05, solid: { w: 36, h: 20 } },
    { type: 'statue', x: 470, y: 560, scale: 0.9, solid: { w: 32, h: 18 } },
    { type: 'banner', x: 560, y: 340, scale: 1, sway: true },
    { type: 'banner', x: 1040, y: 340, scale: 1, sway: true },
    { type: 'banner', x: 480, y: 742, scale: 0.9, sway: true },
    { type: 'banner', x: 1120, y: 742, scale: 0.9, sway: true },
    { type: 'signpost', x: 675, y: 470, scale: 0.9, solid: { w: 18, h: 12 } },
    { type: 'signpost', x: 925, y: 470, scale: 0.9, solid: { w: 18, h: 12 } },
    { type: 'signpost', x: 815, y: 1000, scale: 1.05, solid: { w: 20, h: 14 } },
    { type: 'bench', x: 590, y: 705, scale: 1, solid: { w: 60, h: 18 } },
    { type: 'bench', x: 1010, y: 705, scale: 1, solid: { w: 60, h: 18 } },
    { type: 'bench', x: 505, y: 980, scale: 0.95, solid: { w: 56, h: 16 } },
    { type: 'bench', x: 850, y: 1040, scale: 0.95, solid: { w: 56, h: 16 } },
    { type: 'bench', x: 690, y: 1115, scale: 0.9, solid: { w: 52, h: 16 } },
    { type: 'bench', x: 910, y: 1115, scale: 0.9, solid: { w: 52, h: 16 } },
    { type: 'lamp_post', x: 545, y: 460, scale: 1, solid: { w: 14, h: 10 }, glowY: 70, light: 0xffc978 },
    { type: 'lamp_post', x: 1055, y: 460, scale: 1, solid: { w: 14, h: 10 }, glowY: 70, light: 0xffc978 },
    { type: 'lamp_post', x: 525, y: 870, scale: 1, solid: { w: 14, h: 10 }, glowY: 70, light: 0xffc978 },
    { type: 'lamp_post', x: 720, y: 1040, scale: 1, solid: { w: 14, h: 10 }, glowY: 70, light: 0xffc978 },
    { type: 'lamp_post', x: 620, y: 1045, scale: 0.95, solid: { w: 14, h: 10 }, glowY: 66, light: 0xffd28a },
    { type: 'lamp_post', x: 980, y: 1045, scale: 0.95, solid: { w: 14, h: 10 }, glowY: 66, light: 0xffd28a },
    { type: 'brazier', x: 705, y: 355, scale: 0.9, flame: true, light: 0xff9a52, solid: { w: 28, h: 16 } },
    { type: 'brazier', x: 895, y: 355, scale: 0.9, flame: true, light: 0xff9a52, solid: { w: 28, h: 16 } },
    { type: 'brazier', x: 610, y: 850, scale: 0.85, flame: true, light: 0xffae5c, solid: { w: 26, h: 14 } },
    { type: 'brazier', x: 650, y: 800, scale: 0.85, flame: true, light: 0xffae5c, solid: { w: 26, h: 14 } },
    { type: 'campfire', x: 700, y: 1140, scale: 0.95, flame: true, light: 0xff9a52 },
    { type: 'campfire', x: 900, y: 1140, scale: 0.95, flame: true, light: 0xffb070 },
    { type: 'crystal', x: 250, y: 985, scale: 1.1, crystal: true, light: 0xb28cff, solid: { w: 22, h: 14 } },
    { type: 'crystal', x: 1385, y: 1000, scale: 1.15, crystal: true, light: 0x9d7be2, solid: { w: 22, h: 14 } },
    { type: 'crystal', x: 930, y: 610, scale: 0.75, crystal: true, light: 0x8fd8ff, solid: { w: 18, h: 10 } },
    { type: 'flowerbed', x: 650, y: 570, scale: 1, solid: { w: 70, h: 12 } },
    { type: 'flowerbed', x: 950, y: 570, scale: 1, solid: { w: 70, h: 12 } },
    { type: 'flowerbed', x: 460, y: 1018, scale: 0.95 },
    { type: 'flowerbed', x: 1140, y: 1018, scale: 0.95 },
    { type: 'flowerbed', x: 630, y: 1085, scale: 0.9 },
    { type: 'flowerbed', x: 970, y: 1085, scale: 0.9 },
    { type: 'flowers', x: 560, y: 600, scale: 0.95 },
    { type: 'flowers', x: 1040, y: 600, scale: 0.95 },
    { type: 'bush', x: 600, y: 420, scale: 0.85 },
    { type: 'bush', x: 1000, y: 420, scale: 0.85 },
    { type: 'bush', x: 470, y: 900, scale: 0.9 },
    { type: 'bush', x: 830, y: 960, scale: 0.9 },
    { type: 'fern', x: 560, y: 1100, scale: 0.9 },
    { type: 'fern', x: 1035, y: 1100, scale: 0.9 },
    { type: 'tree_a', x: 150, y: 250, scale: 1.05, solid: { w: 30, h: 20 }, sway: true },
    { type: 'tree_b', x: 1450, y: 250, scale: 1.08, solid: { w: 30, h: 20 }, sway: true },
    { type: 'tree_a', x: 150, y: 1000, scale: 1.0, solid: { w: 30, h: 20 }, sway: true },
    { type: 'tree_b', x: 1450, y: 1010, scale: 1.05, solid: { w: 30, h: 20 }, sway: true },
    { type: 'tree_a', x: 240, y: 500, scale: 0.95, solid: { w: 28, h: 18 }, sway: true },
    { type: 'tree_b', x: 1360, y: 500, scale: 0.95, solid: { w: 28, h: 18 }, sway: true },
    { type: 'tree_b', x: 245, y: 850, scale: 0.92, solid: { w: 28, h: 18 }, sway: true },
    { type: 'tree_a', x: 1355, y: 870, scale: 0.92, solid: { w: 28, h: 18 }, sway: true },
    { type: 'tree_b', x: 580, y: 300, scale: 0.75, solid: { w: 24, h: 16 }, sway: true },
    { type: 'tree_a', x: 1015, y: 300, scale: 0.75, solid: { w: 24, h: 16 }, sway: true },
    { type: 'rock_a', x: 880, y: 1055, scale: 0.55 },
    { type: 'flowers', x: 800, y: 1120, scale: 1.15 },
    { type: 'bridge', x: 1120, y: 600, scale: 0.7 },
    { type: 'lamp_post', x: 760, y: 1010, scale: 0.8, glowY: 56, light: 0xffd28a },
    { type: 'lamp_post', x: 840, y: 1010, scale: 0.8, glowY: 56, light: 0xffd28a }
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

  const trainingDummies = [
    { id: 'wood', name: 'Straw Dummy', ru: 'Соломенное', tex: 'dummy_wood', x: 870, y: 930, maxHp: 1000000000, nameY: -144 },
    { id: 'armor', name: 'Armoured Dummy', ru: 'Бронированное', tex: 'dummy_armor', x: 945, y: 905, maxHp: 1000000000, nameY: -184 },
    { id: 'arcane', name: 'Arcane Dummy', ru: 'Магическое', tex: 'dummy_arcane', x: 1020, y: 905, maxHp: 1000000000, nameY: -152 },
    { id: 'crit', name: 'Critical Dummy', ru: 'Критическое', tex: 'dummy_crit', x: 1090, y: 930, maxHp: 1000000000, nameY: -144 }
  ];

  const residentSpawns = [
    [90, 180], [610, 190], [1010, 180], [1380, 170],
    [80, 430], [80, 680], [90, 900], [150, 1120],
    [330, 1160], [700, 1160], [900, 1150], [1180, 1120],
    [1450, 1140], [1510, 930], [1500, 680], [1480, 420],
    [360, 500], [900, 500], [1250, 480], [470, 700],
    [1120, 700], [1440, 780], [520, 850], [640, 960]
  ];

  const residentWaypoints = [
    /* Outer roads and the four corners of the city. */
    [90, 120], [260, 150], [600, 150], [650, 200], [940, 200], [1000, 150],
    [1350, 150], [1500, 300], [80, 400], [80, 700], [80, 950], [150, 1120],
    [300, 1160], [500, 1150], [700, 1160], [900, 1150], [1100, 1150], [1300, 1160],
    [1500, 1120], [1500, 800], [1500, 500], [1450, 380],
    /* Northern lawns, the gate road and the market ring. */
    [1300, 480], [1200, 500], [1000, 450], [900, 450], [800, 450], [700, 450],
    [600, 450], [500, 450], [350, 450], [200, 550], [550, 560], [650, 620],
    [750, 620], [850, 620], [950, 620], [1050, 620], [1120, 620], [1400, 620],
    /* Southern lawns and the lanes between the halls. */
    [500, 760], [650, 780], [800, 780], [950, 780], [1100, 780], [1300, 800],
    [1380, 950], [1400, 1050], [1420, 900], [600, 1000], [500, 900], [450, 1000],
    [600, 1080], [700, 1100], [850, 1120], [1000, 1120], [1080, 1080], [1400, 1120],
    [1500, 1150]
  ];

  class ElyriaScene extends ROL.CombatScene {
    constructor() { super('Elyria'); }

    create() {
      this.rol = ROL;
      this.audio = ROL.audio;
      this.dead = false;
      this.training = true;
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
      this.add.image(980, 900, 'training_yard').setScale(0.84).setDepth(-900).setAlpha(0.98);
      buildings.forEach((b) => this.addBuilding(b));
      decor.forEach((p) => this.addProp(p));
      lanterns.forEach(([x, y]) => this.addLantern(x, y));

      this.dummies = trainingDummies.map((d) => this.createDummy(d));
      this.trainingSign = { x: 815, y: 1000, label: 'Тренировочный двор — открыть результаты' };
      this.add.text(815, 895, 'ТРЕНИРОВОЧНЫЙ ДВОР', {
        fontFamily: 'Cormorant Garamond, serif', fontSize: '14px', color: '#e8cf9d',
        backgroundColor: 'rgba(14,11,7,.72)', padding: { x: 7, y: 3 }
      }).setOrigin(0.5).setDepth(899).setAlpha(0.92);

      // dungeon gate: six hand-painted pixel frames loop into a living vortex
      if (!this.anims.exists('lobby_gate_swirl')) {
        this.anims.create({
          key: 'lobby_gate_swirl',
          frames: [0, 1, 2, 3, 4, 5].map((i) => ({ key: 'portal_anim_' + i })),
          frameRate: 8,
          repeat: -1
        });
      }
      const glow = this.add.image(portal.x, portal.y - 40, 'glow').setTint(0x9b86ff).setAlpha(0.34).setScale(1.9).setDepth(portal.y - 2);
      const gate = this.add.sprite(portal.x, portal.y, 'portal_anim_0').setOrigin(0.5, 0.92).setTint(0xb49cff).setDepth(portal.y);
      gate.play('lobby_gate_swirl');
      this.addPulse(gate, { scale: [1, 1.035], alpha: [0.96, 0.84], duration: 1900 });
      this.addPulse(glow, { alpha: [0.34, 0.52], scale: [1.9, 2.15], duration: 2500 });
      if (this.textures.exists('spark')) {
        this.add.particles(portal.x, portal.y - 62, 'spark', {
          lifespan: 1800, speed: { min: 8, max: 26 }, angle: { min: 0, max: 360 },
          scale: { start: 0.45, end: 0 }, alpha: { start: 0.55, end: 0 }, frequency: 180,
          blendMode: 'ADD', tint: [0xc9b6ff, 0xffe3b0]
        }).setDepth(portal.y + 2);
      }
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
      this.createResidents();

      this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,SHIFT,K,R');
      this.input.on('pointerdown', (p, over) => {
        if (this.uiBlocked() || !this.player || this.player.dead) return;
        if (over && over.length) return;
        /* The training yard supports ordinary action combat: clicking a dummy,
           or anywhere while standing beside one, swings at the nearest target.
           The rest of Elyria remains a safe city with no combat. */
        const clicked = this.nearestDummy(p.worldX, p.worldY, 150);
        const nearby = clicked || this.nearestDummy(this.player.x, this.player.y, 300);
        if (!nearby) return;
        const a = Phaser.Math.Angle.Between(this.player.x, this.player.y, nearby.x, nearby.y);
        this.player.facing.set(Math.cos(a), Math.sin(a));
        this.doAttack();
      });

      ROL.ui.bindScene(this);
      ROL.ui.syncSkillbar(this.player, this.state);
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
      const img = this.add.image(b.x, b.y, b.type).setOrigin(0.5, 0.9).setDepth(b.backdrop ? b.y - 2 : b.y);
      if (b.scale) img.setScale(b.scale);
      if (b.flip) img.setFlipX(true);
      const sc = b.scale || 1;
      if (!b.noSolid) {
        const z = this.add.zone(b.x, b.y - 26, Math.min(190, img.width * 0.7 * sc), 52 * sc);
        this.physics.add.existing(z, true);
        this.blockers.add(z);
      }
      if (b.backdrop) return { img };
      const doorGlow = this.add.image(b.x, b.y - 30, 'glow').setTint(0xffcf8a)
        .setAlpha(0.24).setScale(1.05).setDepth(b.y - 2).setBlendMode(Phaser.BlendModes.ADD);
      this.addPulse(doorGlow, { alpha: [0.18, 0.3], scale: [1, 1.18], duration: 2400 + Math.random() * 700 });
      let label = null;
      if (!b.noLabel) {
        label = this.add.text(b.x, b.y - (b.labelY || 190), ROL.lang ? ROL.lang.t(b.label) : b.label, {
          fontFamily: 'Cormorant Garamond, serif', fontSize: '15px', color: '#f0dfb8',
          backgroundColor: 'rgba(10,12,10,0.62)', padding: { x: 8, y: 3 }
        }).setOrigin(0.5).setAlpha(0.92).setDepth(b.y + 1);
      }
      const sign = this.add.image(b.x + 58 * sc, b.y - 72, 'sign').setScale(0.62).setDepth(b.y + 2).setAlpha(0.85);
      return { img, label, sign };
    }

    addProp(p) {
      const img = this.add.image(p.x, p.y, p.type).setOrigin(0.5, 0.9).setDepth(p.y);
      if (p.scale) img.setScale(p.scale);
      if (p.type === 'tree_a' || p.type === 'tree_b') this.foliage.push({ img, x: p.x, y: p.y, scale: p.scale || 1 });
      if (p.sway) {
        this.tweens.add({
          targets: img, angle: { from: -1.1, to: 1.1 }, duration: 2600 + Math.random() * 1600,
          yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: Math.random() * 900
        });
      }
      const light = p.light || p.glow;
      if (light || p.crystal) {
        const gy = p.glowY != null ? p.glowY : 14;
        const g = this.add.image(p.x, p.y - gy, 'glow').setTint(p.light || 0xff8a4c)
          .setAlpha(p.crystal ? 0.26 : 0.3).setScale(p.crystal ? 0.72 : 1.2).setDepth(p.y - 1).setBlendMode(Phaser.BlendModes.ADD);
        this.addPulse(g, { alpha: [p.crystal ? 0.18 : 0.26, p.crystal ? 0.42 : 0.45], scale: [p.crystal ? 0.62 : 1.2, p.crystal ? 0.92 : 1.35], duration: 1400 + Math.random() * 800 });
      }
      if (p.crystal) {
        this.tweens.add({ targets: img, alpha: { from: 0.82, to: 1 }, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
      if (p.water && this.textures.exists('spark')) {
        this.add.particles(p.x, p.y - 18, 'spark', {
          lifespan: 1700, speedY: { min: -36, max: -16 }, speedX: { min: -16, max: 16 },
          scale: { start: 0.35, end: 0 }, alpha: { start: 0.5, end: 0 }, frequency: 260,
          blendMode: 'ADD', tint: 0xa8e0ef
        }).setDepth(p.y + 2);
      }
      if (p.flame && this.textures.exists('spark')) {
        this.add.particles(p.x, p.y - (p.type === 'campfire' ? 18 : 38), 'spark', {
          lifespan: 900, speedY: { min: -32, max: -10 }, speedX: { min: -9, max: 9 },
          scale: { start: 0.38, end: 0 }, alpha: { start: 0.8, end: 0 }, frequency: 170,
          blendMode: 'ADD', tint: p.light || 0xff9a52
        }).setDepth(p.y + 2);
        const core = this.add.image(p.x, p.y - (p.type === 'campfire' ? 20 : 38), 'glow').setTint(p.light || 0xff9a52)
          .setAlpha(0.35).setScale(0.55).setDepth(p.y + 1).setBlendMode(Phaser.BlendModes.ADD);
        this.addPulse(core, { alpha: [0.22, 0.45], scale: [0.48, 0.62], duration: 600 + Math.random() * 300 });
      }
      if (p.solid) {
        const z = this.add.zone(p.x, p.y - (p.solid.oy || 8) - p.solid.h / 2 + 4, p.solid.w, p.solid.h);
        this.physics.add.existing(z, true);
        this.blockers.add(z);
      }
      return img;
    }

    addLantern(x, y) {
      // floating wisps of lantern light — warmer and cleaner than posts
      const lamp = this.add.image(x, y - 26, 'glow').setTint(0xffc978).setAlpha(0.4).setScale(1.35).setDepth(y - 1);
      this.addPulse(lamp, { alpha: [0.3, 0.52], scale: [1.2, 1.5], duration: 2100 + Math.random() * 900, phase: Math.random() * 6.28 });
      const core = this.add.image(x, y - 26, 'spark').setTint(0xffe1a8).setScale(1.1).setDepth(y + 1).setAlpha(0.9);
      this.addPulse(core, { alpha: [0.65, 1], y: [0, -4], duration: 1800, phase: Math.random() * 6.28 });
      return { lamp, core };
    }

    createDummy(def) {
      const sc = 1.32;
      const spr = this.add.image(def.x, def.y, def.tex).setOrigin(0.5, 0.9).setScale(sc).setDepth(def.y);
      this.makeShadow(def.x, def.y + 2);
      const shown = ROL.lang && ROL.lang.current === 'ru' ? def.ru : def.name;
      const name = this.add.text(def.x, def.y + (def.nameY || -146), shown, {
        fontFamily: 'Cormorant Garamond, serif', fontSize: '12px', color: '#eadfc9',
        backgroundColor: 'rgba(12,9,6,.55)', padding: { x: 4, y: 2 }
      }).setOrigin(0.5).setAlpha(0.86).setDepth(def.y + 3);
      const d = {
        id: def.id, name: def.name, tex: def.tex, x: def.x, y: def.y,
        hp: def.maxHp, maxHp: def.maxHp, totalDamage: 0,
        active: true, dead: false, spr, nameTag: name, scale: sc
      };
      d.takeDamage = (amount, opts) => this.damageDummy(d, amount, opts);
      d.updateBar = () => {};
      return d;
    }

    damageDummy(d, amount, opts) {
      if (!d || !d.active || !(amount > 0)) return 0;
      opts = opts || {};
      /* Training targets are ordinary, stationary NPCs with effectively
         unlimited health. They never die, never restore and never move, so
         every art can be tested repeatedly. Damage is still shown by the
         shared floating combat text and recorded in the training ledger. */
      let mult = 1;
      if (d.id === 'armor') mult = opts.type === 'physical' ? 0.42 : 0.7;
      else if (d.id === 'arcane') mult = opts.type === 'physical' ? 0.72 : 1.25;
      const applied = Math.max(1, Math.round(amount * mult));
      d.totalDamage += applied;
      if (ROL.statbook) ROL.statbook.training(this, applied, { crit: opts.crit, skill: opts.skill || 'weapon' });
      d.spr.setTint(opts.crit ? 0xffd88a : 0xffb7a2);
      this.time.delayedCall(90, () => { if (d.spr && d.spr.active) d.spr.clearTint(); });
      return applied;
    }

    restoreDummy(d) {
      if (!d) return;
      d.hp = d.maxHp;
      d.dead = false;
      d.active = true;
      d.totalDamage = 0;
      if (d.spr && d.spr.active) { d.spr.clearTint(); d.spr.setAlpha(1); }
    }

    resetTraining() {
      if (!this.dummies) return;
      this.dummies.forEach((d) => this.restoreDummy(d));
    }

    updateDummies(dt) {
      if (!this.dummies) return;
      this.dummies.forEach((d) => {
        if (!d.spr) return;
        d.spr.setDepth(d.spr.y);
        d.nameTag.setDepth(d.spr.y + 3);
      });
    }

    enemiesList() {
      return this.dummies ? this.dummies.filter((d) => d && d.active && !d.dead) : [];
    }

    nearestDummy(x, y, maxDist) {
      let best = null, bestD = maxDist || 999999;
      (this.dummies || []).forEach((d) => {
        if (!d || !d.active || d.dead) return;
        const dist = Phaser.Math.Distance.Between(x, y, d.x, d.y);
        if (dist < bestD) { bestD = dist; best = d; }
      });
      return best;
    }

    /* In the training yard the arts aim at the target being practised on, not
       at a cursor that may be hidden under the HUD. This is what makes hotbar
       casts and ultimates land on dummies even when they were clicked from the
       action bar rather than aimed across the world. */
    getSkillAim(useFacing) {
      const target = this.player ? this.nearestDummy(this.player.x, this.player.y, 560) : null;
      if (target) {
        const dx = target.x - this.player.x;
        const dy = target.y - (this.player.y + 4);
        const len = Math.hypot(dx, dy) || 1;
        return {
          dir: new Phaser.Math.Vector2(dx / len, dy / len),
          point: new Phaser.Math.Vector2(target.x, target.y),
          fromCursor: false
        };
      }
      return super.getSkillAim(useFacing);
    }

    createResidents() {
      this.residents = [];
      this.residentGroup = this.physics.add.group();
      const variants = 5;
      residentSpawns.forEach(([x, y], i) => {
        const v = i % variants;
        const spr = this.residentGroup.create(x, y, 'resident_' + v + '_0');
        spr.setOrigin(0.5, 0.9).setScale(1.48).setDepth(y).setCollideWorldBounds(true);
        spr.body.setSize(13, 8);
        spr.body.setOffset(9, 36);
        const r = {
          spr, variant: v, frame: 0, anim: Math.random() * 0.2,
          tx: x, ty: y, speed: 30 + Math.random() * 20, pause: 0,
          think: 0, walk: false
        };
        this.chooseResidentTarget(r, true);
        this.residents.push(r);
      });
      this.physics.add.collider(this.residentGroup, this.blockers);
      this.physics.add.collider(this.residentGroup, this.residentGroup);
    }

    residentKeepOut(x, y) {
      /* The training yard stays clear: townsfolk should never hide a dummy,
         its health bar or its name plate while the player is practising. */
      const dx = (x - 980) / 235;
      const dy = (y - 900) / 178;
      return dx * dx + dy * dy < 1;
    }

    chooseResidentTarget(r, initial) {
      let tx, ty;
      for (let tryN = 0; tryN < 10; tryN++) {
        if (!initial && Math.random() < 0.22) {
          /* Small clusters gather near the market and the well. */
          const hubs = [[700, 760], [900, 760], [800, 590], [560, 900], [1040, 900]];
          const h = hubs[Math.floor(Math.random() * hubs.length)];
          tx = h[0] + Phaser.Math.Between(-45, 45);
          ty = h[1] + Phaser.Math.Between(-26, 26);
        } else {
          const w = residentWaypoints[Math.floor(Math.random() * residentWaypoints.length)];
          tx = w[0] + Phaser.Math.Between(-24, 24);
          ty = w[1] + Phaser.Math.Between(-16, 16);
        }
        tx = Phaser.Math.Clamp(tx, 90, WIDTH - 90);
        ty = Phaser.Math.Clamp(ty, 190, HEIGHT - 90);
        if (!this.residentKeepOut(tx, ty)) break;
      }
      r.tx = tx;
      r.ty = ty;
      r.think = 3 + Math.random() * 6;
      r.walk = true;
      if (!initial && Math.random() < 0.3) {
        r.pause = 1.4 + Math.random() * 3.4;
        r.walk = false;
      }
    }

    updateResidents(dt) {
      if (!this.residents) return;
      for (let i = 0; i < this.residents.length; i++) {
        const r = this.residents[i];
        const s = r.spr;
        if (!s || !s.active) continue;
        r.think -= dt;
        if (r.pause > 0) {
          r.pause -= dt;
          s.body.setVelocity(0, 0);
          if (r.pause <= 0) this.chooseResidentTarget(r);
          s.setTexture('resident_' + r.variant + '_0');
        } else {
          const dx = r.tx - s.x, dy = r.ty - s.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 8 || r.think <= 0) {
            this.chooseResidentTarget(r);
          } else {
            s.body.setVelocity((dx / dist) * r.speed, (dy / dist) * r.speed);
            if (Math.abs(dx) > 1) s.setFlipX(dx < 0);
            r.anim += dt;
            if (r.anim > 0.2) {
              r.anim = 0;
              r.frame = 1 - r.frame;
              s.setTexture('resident_' + r.variant + '_' + r.frame);
            }
          }
          const b = s.body;
          if (b && (b.blocked.left || b.blocked.right || b.blocked.up || b.blocked.down)) {
            this.chooseResidentTarget(r);
            r.pause = 0.25 + Math.random() * 0.55;
          }
        }
        s.setDepth(s.y);
      }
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
        else if (action === 'ultimate') this.castUltimate({ fromUI: true });
        else if (action.startsWith('skill-ui:')) this.castSkill(action.split(':')[1], { fromUI: true });
        else if (action.startsWith('skill:')) this.castSkill(action.split(':')[1]);
      };
      ROL.bus.on('action', this._busHandler);
      this.events.once('shutdown', () => { ROL.bus.off('action', this._busHandler); });
    }

    uiBlocked() { return ROL.ui.isOpen() || this.dead; }

    doAttack() {
      if (this.uiBlocked() || !this.player || this.player.dead) return;
      this.player.attack(this.enemiesList());
    }

    doDash() {
      if (this.uiBlocked() || !this.player || this.player.dead) return;
      this.player.dash();
    }

    doInteract() {
      const t = this.interactTarget;
      if (!t) return;
      if (t.kind === 'npc') ROL.ui.showDialog(t.data);
      else if (t.kind === 'portal') ROL.ui.openPanel('portalMenu');
      else if (t.kind === 'training') {
        ROL.ui.statTab = 'training';
        ROL.ui.openPanel('statistics');
      }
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
      if (this.trainingSign) {
        const td = Phaser.Math.Distance.Between(px, py, this.trainingSign.x, this.trainingSign.y);
        if (td < bestD) { bestD = td; best = { kind: 'training', data: this.trainingSign, label: this.trainingSign.label }; }
      }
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
      this.updateDummies(dt);
      this.updateResidents(dt);

      if (ROL.ui.isOpen()) {
        this.player.setVelocity(0, 0);
        return;
      }
      let mx = 0, my = 0;
      if (ROL.controls) {
        if (ROL.controls.isDown('moveLeft')) mx -= 1;
        if (ROL.controls.isDown('moveRight')) mx += 1;
        if (ROL.controls.isDown('moveUp')) my -= 1;
        if (ROL.controls.isDown('moveDown')) my += 1;
      }
      const joy = ROL.input ? ROL.input.joy : null;
      if (joy && (Math.abs(joy.x) > 0.12 || Math.abs(joy.y) > 0.12)) { mx = joy.x; my = joy.y; }

      this.player.update(dt, { x: mx, y: my });
      this.updateProjectiles(dt);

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
