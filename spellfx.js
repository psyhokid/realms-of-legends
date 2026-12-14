/* Spell effects — every ability gets a hand-built pixel-art presentation:
   generated sprite sheets, chunky particles, dashed rune rings and elemental
   shards. Nothing here falls back to a bare vector circle. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const ELEMENT_SPRITE = {
    fire: 'fx_flame', frost: 'fx_shard', storm: 'fx_bolt', shadow: 'fx_void',
    light: 'fx_sun', arcane: 'fx_rune', poison: 'fx_leaf', physical: 'fx_blade'
  };

  const ELEMENT_ICON = {
    fire: 'flame', frost: 'shard', storm: 'bolt', shadow: 'skull', light: 'sun',
    arcane: 'rune', poison: 'leaf', physical: 'sword'
  };

  function alive(scene) {
    return !!(scene && scene.scene && scene.scene.isActive && scene.scene.isActive());
  }

  function tex(scene, key, w, h, draw) {
    if (!scene || !scene.textures || scene.textures.exists(key)) return;
    const t = scene.textures.createCanvas(key, w, h);
    const ctx = t.getContext();
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    draw(ctx, w, h);
    t.refresh();
  }

  function px(ctx, x, y, w, h, a) {
    ctx.fillStyle = 'rgba(255,255,255,' + (a == null ? 1 : a) + ')';
    ctx.fillRect(x, y, w, h);
  }

  function ensure(scene) {
    if (!scene || !scene.textures || scene.textures.exists('fx_dot')) return;

    tex(scene, 'fx_dot', 4, 4, (c) => { px(c, 1, 1, 2, 2, 1); px(c, 0, 1, 1, 2, 0.5); px(c, 1, 0, 2, 1, 0.5); });
    tex(scene, 'fx_spark', 7, 7, (c) => {
      px(c, 3, 1, 1, 5); px(c, 1, 3, 5, 1); px(c, 2, 2, 3, 3, 0.8); px(c, 3, 3, 1, 1, 1);
    });
    tex(scene, 'fx_glow', 16, 16, (c) => {
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)) + Math.abs(x - 7.5) + Math.abs(y - 7.5);
        if (d < 10) px(c, x, y, 1, 1, d < 5 ? 0.55 : d < 7 ? 0.32 : 0.16);
      }
    });
    /* Dashed ring: pixel segments with gaps, so an area marker reads as a rune
       circle instead of a smooth stroke. */
    tex(scene, 'fx_ring', 96, 96, (c) => {
      /* a dense pixel band, not a thin outline: scaled up it reads as a
         chunky shockwave instead of a handful of floating squares */
      for (let a = 0; a < 360; a += 1.2) {
        const rad = (a / 180) * Math.PI;
        const wob = Math.sin(a * 0.11) * 1.6;
        const rOuter = 45 + wob;
        px(c, Math.round(48 + Math.cos(rad) * rOuter), Math.round(48 + Math.sin(rad) * rOuter), 1, 1, 0.95);
        px(c, Math.round(48 + Math.cos(rad) * (rOuter - 1.6)), Math.round(48 + Math.sin(rad) * (rOuter - 1.6)), 1, 1, 0.8);
        px(c, Math.round(48 + Math.cos(rad) * (rOuter - 3.2)), Math.round(48 + Math.sin(rad) * (rOuter - 3.2)), 1, 1, 0.5);
        if (a % 12 < 1.2) {
          px(c, Math.round(48 + Math.cos(rad) * (rOuter - 5.2)), Math.round(48 + Math.sin(rad) * (rOuter - 5.2)), 1, 1, 0.35);
        }
      }
    });
    tex(scene, 'fx_scorch', 40, 40, (c) => {
      for (let i = 0; i < 260; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * 18;
        const edge = 1 - r / 20;
        px(c, Math.round(20 + Math.cos(a) * r), Math.round(20 + Math.sin(a) * r * 0.7), 1, 1, 0.35 + edge * 0.5);
      }
    });
    tex(scene, 'fx_flame', 9, 13, (c) => {
      px(c, 4, 0, 1, 2); px(c, 3, 2, 3, 3); px(c, 2, 5, 5, 4, 0.95);
      px(c, 1, 8, 7, 3, 0.85); px(c, 2, 11, 5, 2, 0.6); px(c, 3, 6, 3, 5, 1);
      px(c, 3, 3, 1, 4, 0.9); px(c, 5, 4, 1, 4, 0.8);
    });
    tex(scene, 'fx_shard', 9, 13, (c) => {
      px(c, 4, 0, 1, 3); px(c, 3, 3, 3, 3); px(c, 2, 6, 5, 3);
      px(c, 3, 9, 3, 3); px(c, 4, 12, 1, 1);
      px(c, 1, 5, 1, 3, 0.7); px(c, 7, 5, 1, 3, 0.7);
    });
    tex(scene, 'fx_bolt', 9, 14, (c) => {
      px(c, 5, 0, 3, 2); px(c, 4, 2, 3, 3); px(c, 3, 5, 3, 2);
      px(c, 2, 7, 3, 3); px(c, 3, 10, 2, 2); px(c, 2, 12, 2, 2);
      px(c, 6, 4, 2, 2, 0.6); px(c, 1, 6, 2, 2, 0.6);
    });
    tex(scene, 'fx_leaf', 11, 11, (c) => {
      px(c, 5, 0, 1, 11, 0.9); px(c, 3, 2, 3, 2); px(c, 2, 4, 6, 3);
      px(c, 3, 7, 5, 2); px(c, 4, 9, 3, 1); px(c, 7, 3, 2, 2, 0.7);
    });
    tex(scene, 'fx_void', 12, 12, (c) => {
      for (let y = 1; y < 11; y++) for (let x = 1; x < 11; x++) {
        const d = Math.abs(x - 5.5) + Math.abs(y - 5.5);
        if (d > 3 && d < 5.5) px(c, x, y, 1, 1, 0.95);
        else if (d >= 5.5 && d < 7) px(c, x, y, 1, 1, 0.4);
      }
    });
    tex(scene, 'fx_sun', 13, 13, (c) => {
      px(c, 5, 4, 3, 5); px(c, 4, 5, 5, 3); px(c, 6, 0, 1, 3); px(c, 6, 10, 1, 3);
      px(c, 0, 6, 3, 1); px(c, 10, 6, 3, 1);
      px(c, 2, 2, 2, 2, 0.7); px(c, 9, 2, 2, 2, 0.7); px(c, 2, 9, 2, 2, 0.7); px(c, 9, 9, 2, 2, 0.7);
    });
    tex(scene, 'fx_rune', 12, 12, (c) => {
      px(c, 5, 1, 2, 10); px(c, 1, 5, 10, 2, 0.85); px(c, 2, 2, 2, 2, 0.7);
      px(c, 8, 2, 2, 2, 0.7); px(c, 2, 8, 2, 2, 0.7); px(c, 8, 8, 2, 2, 0.7);
      px(c, 5, 5, 2, 2, 1);
    });
    tex(scene, 'fx_blade', 16, 6, (c) => {
      px(c, 0, 2, 12, 2, 0.9); px(c, 11, 1, 3, 4); px(c, 14, 2, 2, 1, 0.7);
      px(c, 1, 1, 8, 1, 0.4);
    });
    tex(scene, 'fx_rock', 13, 15, (c) => {
      px(c, 4, 0, 5, 2); px(c, 2, 2, 9, 4); px(c, 1, 6, 11, 5);
      px(c, 3, 11, 7, 3); px(c, 5, 14, 3, 1);
      px(c, 3, 4, 2, 2, 0.4); px(c, 8, 8, 2, 2, 0.4);
    });
    tex(scene, 'fx_beam', 32, 8, (c) => {
      px(c, 0, 2, 32, 4, 0.5); px(c, 0, 3, 32, 2, 0.9);
      px(c, 0, 0, 32, 1, 0.2); px(c, 0, 7, 32, 1, 0.2);
    });
    tex(scene, 'fx_slash', 26, 26, (c) => {
      for (let a = -0.9; a <= 0.9; a += 0.06) {
        const r = 11;
        px(c, Math.round(13 + Math.cos(a) * r), Math.round(13 + Math.sin(a) * r), 2, 2, 0.95);
        px(c, Math.round(13 + Math.cos(a) * (r + 2)), Math.round(13 + Math.sin(a) * (r + 2)), 1, 1, 0.45);
      }
    });
    tex(scene, 'fx_ember', 8, 8, (c) => {
      px(c, 3, 2, 2, 2); px(c, 2, 4, 4, 2); px(c, 3, 6, 2, 1); px(c, 4, 1, 1, 1, 0.7);
      px(c, 1, 5, 1, 1, 0.5); px(c, 6, 4, 1, 1, 0.5);
    });
    tex(scene, 'fx_eye', 13, 9, (c) => {
      px(c, 2, 3, 9, 3); px(c, 4, 2, 5, 5); px(c, 6, 4, 2, 2, 0.4);
      px(c, 6, 4, 1, 1, 1); px(c, 1, 4, 1, 1, 0.6); px(c, 11, 4, 1, 1, 0.6);
    });
    tex(scene, 'fx_fist', 11, 11, (c) => {
      px(c, 2, 4, 7, 5); px(c, 3, 3, 2, 1); px(c, 5, 3, 2, 1); px(c, 7, 3, 2, 1);
      px(c, 1, 6, 1, 2, 0.6); px(c, 2, 9, 7, 1, 0.5);
    });
    tex(scene, 'fx_skull', 12, 12, (c) => {
      px(c, 3, 2, 6, 5); px(c, 2, 4, 8, 4); px(c, 4, 7, 4, 3);
      px(c, 4, 11, 1, 1); px(c, 7, 11, 1, 1);
      px(c, 4, 4, 1, 2, 0.25); px(c, 7, 4, 1, 2, 0.25); px(c, 5, 8, 2, 1, 0.25);
    });
    tex(scene, 'fx_spike', 10, 14, (c) => {
      px(c, 4, 0, 2, 3); px(c, 3, 3, 4, 3); px(c, 2, 6, 6, 4);
      px(c, 1, 10, 8, 3); px(c, 0, 13, 10, 1, 0.7);
      px(c, 4, 3, 1, 6, 0.5);
    });
    tex(scene, 'fx_stone', 12, 11, (c) => {
      px(c, 3, 1, 6, 2); px(c, 1, 3, 10, 4); px(c, 2, 7, 8, 3); px(c, 4, 10, 4, 1);
      px(c, 3, 4, 2, 2, 0.4); px(c, 7, 6, 2, 2, 0.4);
    });
    tex(scene, 'fx_arrow', 18, 5, (c) => {
      px(c, 1, 2, 12, 1, 0.95); px(c, 0, 1, 2, 3, 0.8); px(c, 12, 1, 3, 3);
      px(c, 14, 2, 3, 1, 0.7); px(c, 9, 0, 2, 1, 0.6); px(c, 9, 4, 2, 1, 0.6);
    });
    tex(scene, 'fx_crack', 18, 5, (c) => {
      px(c, 0, 2, 18, 1, 0.85); px(c, 4, 1, 4, 1, 0.6); px(c, 9, 3, 5, 1, 0.6);
    });
  }

  function tintOf(sk, fallback) {
    const c = (sk && sk.color) || fallback || '#fdf0d5';
    return Phaser.Display.Color.HexStringToColor(c).color;
  }

  function sprite(scene, x, y, key, color, scale) {
    const img = scene.add.image(x, y, key).setTint(color).setDepth(y + 90);
    if (scale) img.setScale(scale);
    return img;
  }

  function burst(scene, x, y, color, count, opts) {
    ensure(scene);
    opts = opts || {};
    const n = Math.max(1, Math.round((count || 8) * (scene.fx || 1)));
    const key = opts.sprite || 'fx_spark';
    for (let i = 0; i < n; i++) {
      const a = opts.angle != null ? opts.angle + (Math.random() - 0.5) * (opts.spread || 1.2) : Math.random() * Math.PI * 2;
      const d = (opts.dist || 60) * (0.35 + Math.random() * 0.9);
      const s = sprite(scene, x + (Math.random() - 0.5) * 8, y + (Math.random() - 0.5) * 8, key, color, (opts.scale || 0.8) * (0.6 + Math.random() * 0.8));
      s.setBlendMode(Phaser.BlendModes.ADD);
      scene.tweens.add({
        targets: s, x: s.x + Math.cos(a) * d, y: s.y + Math.sin(a) * d - (opts.lift || 10),
        alpha: 0, scale: s.scale * 0.2, angle: s.angle + (Math.random() - 0.5) * 180,
        duration: (opts.dur || 380) + Math.random() * 220, ease: 'Quad.easeOut',
        onComplete: () => s.destroy()
      });
    }
  }

  function ring(scene, x, y, radius, color, opts) {
    ensure(scene);
    opts = opts || {};
    const img = sprite(scene, x, y, 'fx_ring', color, (radius || 80) / 45);
    img.setAlpha(opts.alpha == null ? 0.95 : opts.alpha).setBlendMode(Phaser.BlendModes.ADD);
    if (opts.flat) img.setScale(img.scaleX, img.scaleY * 0.55);
    scene.tweens.add({
      targets: img, scaleX: img.scaleX * (opts.grow || 1.22), scaleY: img.scaleY * (opts.grow || 1.22),
      alpha: 0, angle: opts.spin || 40, duration: opts.dur || 420, ease: 'Cubic.easeOut',
      onComplete: () => img.destroy()
    });
    return img;
  }

  function beam(scene, x1, y1, x2, y2, color, width) {
    ensure(scene);
    const len = Phaser.Math.Distance.Between(x1, y1, x2, y2);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const b = sprite(scene, (x1 + x2) / 2, (y1 + y2) / 2, 'fx_beam', color, 1);
    b.setRotation(ang).setScale(len / 32, (width || 26) / 8, 1, 1);
    b.setAlpha(0.85).setBlendMode(Phaser.BlendModes.ADD);
    const core = sprite(scene, (x1 + x2) / 2, (y1 + y2) / 2, 'fx_beam', 0xffffff, 1);
    core.setRotation(ang).setScale(len / 32, (width || 26) / 22, 1, 1);
    core.setAlpha(0.7).setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({
      targets: [b, core], alpha: 0, scaleY: 0.1, duration: 260, ease: 'Quad.easeOut',
      onComplete: () => { b.destroy(); core.destroy(); }
    });
  }

  /* Jagged lightning built from pixel segments rather than a smooth line. */
  function arc(scene, x1, y1, x2, y2, color) {
    ensure(scene);
    const segs = 7;
    let px1 = x1, py1 = y1;
    for (let i = 1; i <= segs; i++) {
      const t = i / segs;
      const jitter = i === segs ? 0 : (Math.random() - 0.5) * 26;
      const nx = Phaser.Math.Linear(x1, x2, t) + jitter;
      const ny = Phaser.Math.Linear(y1, y2, t) + (Math.random() - 0.5) * 18;
      const len = Phaser.Math.Distance.Between(px1, py1, nx, ny);
      const s = sprite(scene, (px1 + nx) / 2, (py1 + ny) / 2, 'fx_beam', color, 1);
      s.setRotation(Math.atan2(ny - py1, nx - px1)).setScale(len / 32, 0.45);
      s.setAlpha(0.95).setBlendMode(Phaser.BlendModes.ADD);
      scene.tweens.add({ targets: s, alpha: 0, duration: 210 + Math.random() * 120, onComplete: () => s.destroy() });
      burst(scene, nx, ny, color, 3, { sprite: 'fx_spark', dist: 16, dur: 240 });
      px1 = nx; py1 = ny;
    }
  }

  function glyph(scene, x, y, key, color, fromY, opts) {
    ensure(scene);
    opts = opts || {};
    const s = sprite(scene, x, fromY == null ? y : fromY, key, color, opts.scale || 1);
    s.setBlendMode(Phaser.BlendModes.ADD);
    if (fromY != null) {
      scene.tweens.add({
        targets: s, y, duration: opts.dur || 420, ease: 'Quad.easeIn',
        onComplete: () => {
          burst(scene, x, y, color, opts.burst || 14, { sprite: key, dist: 40, dur: 320 });
          if (opts.onLand) opts.onLand();
          s.destroy();
        }
      });
    }
    return s;
  }

  function trail(scene, x, y, color, key, scale) {
    const s = sprite(scene, x, y, key || 'fx_dot', color, scale || 0.9);
    s.setAlpha(0.7).setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({ targets: s, alpha: 0, scale: 0.1, duration: 260, onComplete: () => s.destroy() });
  }

  function tintPlayer(scene, color) {
    const p = scene.player;
    if (!p) return;
    if (p.setTint) p.setTint(color);
    scene.time.delayedCall(140, () => { if (p && p.clearTint) p.clearTint(); });
  }

  /* Visual layer for one cast. Gameplay is applied by the scene; this only
     draws, so the same shape always looks the same wherever it is used. */
  function visual(scene, sk, ctx) {
    ensure(scene);
    const color = tintOf(sk, ctx.color);
    const shape = sk.shape || 'nova';
    const key = sk.sprite ? 'fx_' + sk.sprite : (ELEMENT_SPRITE[sk.element] || 'fx_spark');
    if (!scene.textures.exists(key)) ensure(scene);
    const safeKey = scene.textures.exists(key) ? key : 'fx_spark';
    const x = ctx.x, y = ctx.y, angle = ctx.angle || 0;
    const crit = !!ctx.crit;

    const impact = (ix, iy, big) => {
      burst(scene, ix, iy, color, big ? 22 : 12, { sprite: safeKey, dist: big ? 70 : 40, dur: 420 });
      burst(scene, ix, iy, 0xffffff, big ? 8 : 4, { sprite: 'fx_spark', dist: 34, dur: 260 });
      if (big) ring(scene, ix, iy, 46, color, { dur: 340, alpha: 0.8 });
    };

    switch (shape) {
      case 'bolt':
      case 'projectile': {
        burst(scene, x + Math.cos(angle) * 20, y + Math.sin(angle) * 20, color, 8, { sprite: safeKey, angle, spread: 0.9, dist: 26, dur: 260 });
        break;
      }
      case 'lance': {
        const m = sprite(scene, x + Math.cos(angle) * 30, y + Math.sin(angle) * 30, safeKey, color, 1.5);
        m.setRotation(angle + Math.PI / 2).setScale(1.1, 2.4).setBlendMode(Phaser.BlendModes.ADD);
        scene.tweens.add({ targets: m, x: x + Math.cos(angle) * 280, y: y + Math.sin(angle) * 280, alpha: 0, duration: 210, onComplete: () => m.destroy() });
        burst(scene, x + Math.cos(angle) * 24, y + Math.sin(angle) * 24, color, 10, { sprite: 'fx_spark', angle, spread: 0.5, dist: 40 });
        break;
      }
      case 'multi': {
        const n = sk.count || 3;
        for (let i = 0; i < n; i++) {
          const a = angle + (i - (n - 1) / 2) * (sk.spread || 0.14);
          burst(scene, x + Math.cos(a) * 22, y + Math.sin(a) * 22, color, 3, { sprite: safeKey, angle: a, spread: 0.4, dist: 20 });
        }
        break;
      }
      case 'nova':
      case 'quake':
      case 'guard': {
        const radius = sk.radius || 120;
        ring(scene, x, y + 8, radius * 0.55, color, { dur: 460, alpha: 0.9, grow: 1.3, flat: true });
        ring(scene, x, y + 8, radius, color, { dur: 560, alpha: 0.55, grow: 1.15, flat: true, spin: -30 });
        burst(scene, x, y, color, shape === 'quake' ? 26 : 20, { sprite: safeKey, dist: radius * 0.55, dur: 520 });
        burst(scene, x, y, 0xffffff, 6, { sprite: 'fx_spark', dist: radius * 0.3, dur: 340 });
        /* tongues of fire climbing out of the blast, so the nova is an
           explosion rather than a bare ring */
        const tongues = shape === 'guard' ? 0 : 18;
        for (let i = 0; i < tongues; i++) {
          const a = (i / tongues) * Math.PI * 2 + Math.random() * 0.18;
          const r0 = radius * (0.14 + Math.random() * 0.08);
          const tongue = sprite(scene, x + Math.cos(a) * r0, y + 6 + Math.sin(a) * r0 * 0.6, 'fx_flame', color, 1.1 + Math.random() * 0.7);
          tongue.setAlpha(0.95).setBlendMode(Phaser.BlendModes.ADD).setAngle((a * 180) / Math.PI + 90);
          const r1 = radius * (0.62 + Math.random() * 0.22);
          scene.tweens.add({
            targets: tongue,
            x: x + Math.cos(a) * r1,
            y: y + 4 + Math.sin(a) * r1 * 0.58 - 10 - Math.random() * 10,
            scaleX: tongue.scaleX * 1.5, scaleY: tongue.scaleY * 1.9,
            alpha: 0, duration: 420 + Math.random() * 220, delay: i * 9, ease: 'Cubic.easeOut',
            onComplete: () => tongue.destroy()
          });
        }
        if (scene.textures.exists('fx_scorch')) {
          const scorch = sprite(scene, x, y + 12, 'fx_scorch', 0x120c08, 1.15 + radius / 420);
          scorch.setDepth(y - 40).setAlpha(0.55).clearTint();
          scorch.setTint(0x1a120c);
          scene.tweens.add({ targets: scorch, alpha: 0, duration: 1100, delay: 240, onComplete: () => scorch.destroy() });
        }
        if (shape === 'quake') {
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            const cr = sprite(scene, x + Math.cos(a) * 40, y + Math.sin(a) * 22, 'fx_crack', color, 1);
            cr.setRotation(a).setScale(1.4, 1).setAlpha(0.8).setDepth(y + 30);
            scene.tweens.add({ targets: cr, alpha: 0, duration: 700, onComplete: () => cr.destroy() });
          }
        }
        break;
      }
      case 'cone': {
        const spread = sk.spread || 0.9;
        for (let i = 0; i < 7; i++) {
          const a = angle - spread / 2 + (i / 6) * spread;
          const d = 30 + i * 12;
          burst(scene, x + Math.cos(a) * d, y + Math.sin(a) * d, color, 3, { sprite: safeKey, angle: a, spread: 0.5, dist: 30, dur: 360 });
        }
        break;
      }
      case 'wave': {
        for (let i = 0; i < 3; i++) {
          scene.time.delayedCall(i * 90, () => {
            if (!alive(scene)) return;
            const w = sprite(scene, x + Math.cos(angle) * (40 + i * 4), y + Math.sin(angle) * (40 + i * 4), 'fx_ring', color, 1.1);
            w.setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.8).setRotation(0);
            w.setScale(0.7 + i * 0.2, 0.5 + i * 0.14);
            scene.tweens.add({
              targets: w, x: w.x + Math.cos(angle) * 120, y: w.y + Math.sin(angle) * 120,
              scaleX: w.scaleX * 1.6, scaleY: w.scaleY * 1.7, alpha: 0,
              duration: 420, onComplete: () => w.destroy()
            });
          });
        }
        break;
      }
      case 'rain': {
        const count = sk.count || 8;
        const radius = sk.radius || 190;
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const d = Math.random() * radius;
          const ix = x + Math.cos(a) * d;
          const iy = y + Math.sin(a) * d;
          scene.time.delayedCall(i * (sk.interval ? sk.interval * 1000 : 80) + Math.random() * 90, () => {
            if (!alive(scene)) return;
            ring(scene, ix, iy, 16, color, { dur: 240, alpha: 0.5, flat: true, grow: 1.5 });
            glyph(scene, ix, iy, safeKey, color, iy - 260, { dur: 260 + Math.random() * 160, burst: 6, scale: 1.1 });
          });
        }
        break;
      }
      case 'spikes': {
        const range = sk.range || 300;
        const count = sk.count || 6;
        for (let i = 0; i < count; i++) {
          const d = 40 + (range / count) * i;
          const ix = x + Math.cos(angle) * d;
          const iy = y + Math.sin(angle) * d;
          scene.time.delayedCall(i * 55, () => {
            if (!alive(scene)) return;
            const s = sprite(scene, ix, iy, safeKey, color, 1.2);
            s.setScale(0.4, 0.15).setAlpha(0.9).setBlendMode(Phaser.BlendModes.ADD);
            siteScale(s, ix, iy, 1.1, 1.5, angle);
            scene.time.delayedCall(220, () => {
              if (s.active) scene.tweens.add({ targets: s, alpha: 0, scaleY: 0.2, duration: 260, onComplete: () => s.destroy() });
            });
          });
        }
        break;
      }
      case 'chain': {
        break;
      }
      case 'beam': {
        const range = sk.range || 620;
        beam(scene, x, y, x + Math.cos(angle) * range, y + Math.sin(angle) * range, color, sk.width || 26);
        burst(scene, x + Math.cos(angle) * range, y + Math.sin(angle) * range, color, 16, { sprite: safeKey, dist: 46 });
        break;
      }
      case 'dash': {
        const dx = ctx.toX != null ? ctx.toX : x + Math.cos(angle) * (sk.range || 220);
        const dy = ctx.toY != null ? ctx.toY : y + Math.sin(angle) * (sk.range || 220);
        for (let i = 0; i <= 6; i++) {
          const t = i / 6;
          burst(scene, Phaser.Math.Linear(x, dx, t), Phaser.Math.Linear(y, dy, t), color, 3, { sprite: 'fx_spark', dist: 18, dur: 280 });
        }
        burst(scene, dx, dy, color, 16, { sprite: safeKey, dist: 50 });
        ring(scene, dx, dy + 6, 48, color, { dur: 320, flat: true });
        break;
      }
      case 'barrier': {
        const r = sk.radius || 56;
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          const s = sprite(scene, x + Math.cos(a) * r, y + 4 + Math.sin(a) * r * 0.5, 'fx_rune', color, 0.8);
          s.setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.9);
          scene.tweens.add({ targets: s, angle: 180, alpha: 0, duration: 700, onComplete: () => s.destroy() });
        }
        ring(scene, x, y + 6, r, color, { dur: 520, flat: true });
        break;
      }
      case 'heal': {
        for (let i = 0; i < 10; i++) {
          const ix = x + (Math.random() - 0.5) * 46;
          const iy = y + (Math.random() - 0.5) * 20;
          const s = sprite(scene, ix, iy, 'fx_spark', color, 0.9);
          s.setBlendMode(Phaser.BlendModes.ADD);
          scene.tweens.add({ targets: s, y: iy - 64 - Math.random() * 30, alpha: 0, duration: 600 + Math.random() * 260, onComplete: () => s.destroy() });
        }
        ring(scene, x, y + 8, 54, color, { dur: 500, flat: true, alpha: 0.7 });
        break;
      }
      case 'vortex': {
        const radius = sk.radius || 180;
        ring(scene, x, y, radius, color, { dur: 900, alpha: 0.5, grow: 0.8, spin: 160, flat: true });
        for (let i = 0; i < 12; i++) {
          const a = Math.random() * Math.PI * 2;
          const d = radius * (0.6 + Math.random() * 0.4);
          const s = sprite(scene, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6, 'fx_dot', color, 1.2);
          s.setBlendMode(Phaser.BlendModes.ADD);
          scene.tweens.add({
            targets: s, x, y, alpha: 0, scale: 0.2,
            duration: 700 + Math.random() * 500, ease: 'Quad.easeIn', onComplete: () => s.destroy()
          });
        }
        break;
      }
      case 'orbit': {
        const n = sk.count || 3;
        const radius = sk.radius || 64;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          const s = sprite(scene, x + Math.cos(a) * radius, y + Math.sin(a) * radius * 0.6, safeKey, color, 0.9);
          s.setBlendMode(Phaser.BlendModes.ADD).setData('orb', true);
          scene.tweens.add({ targets: s, angle: 360, duration: 800, onComplete: () => s.destroy() });
        }
        ring(scene, x, y + 6, radius, color, { dur: 620, flat: true, alpha: 0.5 });
        break;
      }
      case 'meteor': {
        const tx = ctx.toX != null ? ctx.toX : x + Math.cos(angle) * 200;
        const ty = ctx.toY != null ? ctx.toY : y + Math.sin(angle) * 200;
        ring(scene, tx, ty, sk.radius || 110, color, { dur: 600, flat: true, alpha: 0.55 });
        const m = sprite(scene, tx + 70, ty - 340, 'fx_rock', 0x9a7d6a, 1.4);
        m.setDepth(4300);
        const fire = scene.add.image(m.x, m.y, 'fx_flame').setTint(color).setScale(1.1).setDepth(4299).setBlendMode(Phaser.BlendModes.ADD);
        scene.tweens.add({
          targets: m, x: tx, y: ty, duration: sk.delay || 520, ease: 'Quad.easeIn',
          onUpdate: () => { fire.setPosition(m.x, m.y - 8); trail(scene, m.x, m.y - 6, color, 'fx_flame', 0.8); },
          onComplete: () => { m.destroy(); fire.destroy(); }
        });
        break;
      }
      case 'execute': {
        const tx = ctx.toX != null ? ctx.toX : x + Math.cos(angle) * 90;
        const ty = ctx.toY != null ? ctx.toY : y + Math.sin(angle) * 90;
        const s = sprite(scene, tx, ty - 30, 'fx_slash', color, 1.6);
        s.setRotation(angle + Math.PI / 2).setBlendMode(Phaser.BlendModes.ADD);
        scene.tweens.add({ targets: s, scaleX: 2, scaleY: 2, alpha: 0, duration: 260, onComplete: () => s.destroy() });
        burst(scene, tx, ty, color, 18, { sprite: 'fx_spark', dist: 48 });
        break;
      }
      case 'field':
      case 'cloud': {
        const radius = sk.radius || 120;
        ring(scene, x, y, radius, color, { dur: 700, flat: true, alpha: 0.5, grow: 1.1 });
        for (let i = 0; i < 10; i++) {
          const a = Math.random() * Math.PI * 2;
          const d = Math.random() * radius * 0.8;
          const s = sprite(scene, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6, safeKey, color, 0.7 + Math.random() * 0.4);
          s.setAlpha(0.4).setBlendMode(Phaser.BlendModes.ADD);
          scene.tweens.add({ targets: s, y: s.y - 18, alpha: 0, duration: 900 + Math.random() * 700, onComplete: () => s.destroy() });
        }
        break;
      }
      case 'ground': {
        const tx = ctx.toX != null ? ctx.toX : x + Math.cos(angle) * 200;
        const ty = ctx.toY != null ? ctx.toY : y + Math.sin(angle) * 200;
        const r = sk.radius || 110;
        const mark = ring(scene, tx, ty, r * 0.7, color, { dur: 200, alpha: 0.7, flat: true, grow: 0.68, spin: 30 });
        mark.setAlpha(0.7);
        glyph(scene, tx, ty, safeKey, color, ty - 150, { dur: sk.delay || 420, burst: 20, scale: 1.2 });
        break;
      }
      default: {
        burst(scene, x, y, color, 12, { sprite: safeKey, dist: 50 });
      }
    }

    if (crit) {
      burst(scene, x, y - 10, 0xffd166, 6, { sprite: 'fx_spark', dist: 30, dur: 260 });
    }
    return { color, key: safeKey, impact };
  }

  function siteScale(img, x, y, sx, sy, angle) {
    img.setPosition(x, y).setScale(sx, sy).setRotation(angle || 0);
  }

  /* --- pixel icons for the satchel, skill bar and trainer panel --- */
  const iconCache = {};

  function drawIcon(element, shape, rarityColor) {
    const S = 22;
    const c = document.createElement('canvas');
    c.width = S; c.height = S;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const bg = '#141019';
    ctx.fillStyle = bg; ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(1, 1, S - 2, 1); ctx.fillRect(1, S - 2, S - 2, 1);
    ctx.strokeStyle = rarityColor; ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, S - 1, S - 1);
    const pal = {
      fire: ['#ff8a3c', '#ffd166', '#a8321f'], frost: ['#9fe3ff', '#e8fbff', '#4f8fbe'],
      storm: ['#ffe066', '#fff8c8', '#b58a1f'], shadow: ['#a98bff', '#5b3f9e', '#2a1a4a'],
      light: ['#ffe6a0', '#fffbe0', '#c9a24a'], arcane: ['#c9a6ff', '#8f6cff', '#4a2f7a'],
      poison: ['#a8d86a', '#6a9e3c', '#33521f'], physical: ['#f0d9b5', '#c9a06a', '#6a4a2a']
    }[element] || ['#fdf0d5', '#cfcabd', '#6a4a2a'];
    const set = (col) => { ctx.fillStyle = col; };
    const R = (x, y, w, h) => ctx.fillRect(x, y, w, h);

    if (element === 'fire') {
      set(pal[0]); R(10, 5, 3, 2); R(9, 7, 5, 4); R(8, 11, 7, 4); R(9, 15, 5, 3);
      set(pal[1]); R(10, 9, 3, 5); R(11, 12, 2, 4);
      set(pal[2]); R(8, 17, 7, 1);
    } else if (element === 'frost') {
      set(pal[0]); R(10, 4, 2, 14); R(4, 10, 14, 2);
      set(pal[1]); R(7, 7, 2, 2); R(13, 13, 2, 2); R(13, 7, 2, 2); R(7, 13, 2, 2);
      set(pal[2]); R(10, 18, 2, 1);
    } else if (element === 'storm') {
      set(pal[0]); R(11, 4, 5, 3); R(9, 7, 5, 4); R(7, 10, 5, 4); R(8, 14, 4, 3); R(6, 17, 4, 2);
      set(pal[1]); R(12, 5, 2, 4);
    } else if (element === 'shadow') {
      set(pal[0]); R(9, 6, 6, 2); R(7, 8, 10, 7); R(9, 15, 6, 3); R(11, 18, 2, 1);
      set(pal[2]); R(9, 10, 2, 2); R(13, 10, 2, 2); R(11, 13, 2, 2);
    } else if (element === 'light') {
      set(pal[0]); R(10, 6, 4, 10); R(7, 9, 10, 4);
      set(pal[1]); R(10, 9, 4, 4);
      set(pal[2]); R(11, 2, 2, 3); R(11, 18, 2, 2); R(2, 11, 3, 2); R(18, 11, 2, 2);
    } else if (element === 'arcane') {
      set(pal[0]); R(6, 6, 10, 2); R(6, 16, 10, 2); R(6, 6, 2, 12); R(16, 6, 2, 12);
      set(pal[1]); R(10, 10, 4, 4); set(pal[2]); R(11, 7, 2, 2);
    } else if (element === 'poison') {
      set(pal[0]); R(11, 5, 2, 13); R(7, 8, 5, 3); R(11, 11, 5, 3); R(8, 14, 4, 2);
      set(pal[2]); R(11, 17, 2, 2);
    } else {
      set(pal[0]); R(6, 10, 11, 2); R(15, 8, 3, 6); R(5, 11, 2, 3);
      set(pal[1]); R(7, 9, 8, 1);
    }

    /* A tiny shape marker in the corner keeps two spells of one element
       distinguishable at a glance. */
    set(rarityColor);
    if (shape === 'nova' || shape === 'quake') { R(2, 2, 3, 1); R(2, 2, 1, 3); R(17, 2, 3, 1); R(19, 2, 1, 3); }
    else if (shape === 'rain') { R(2, 2, 1, 3); R(5, 2, 1, 3); R(8, 2, 1, 3); }
    else if (shape === 'beam' || shape === 'lance') { R(2, 2, 7, 1); }
    else if (shape === 'chain') { R(2, 2, 2, 2); R(5, 4, 2, 2); }
    else if (shape === 'heal' || shape === 'barrier') { R(3, 2, 3, 1); R(4, 1, 1, 3); }
    else { R(2, 2, 2, 2); }
    return c.toDataURL('image/png');
  }

  function icon(sp) {
    if (!sp) return '';
    if (iconCache[sp.id]) return iconCache[sp.id];
    const rar = ROL.items && ROL.items.rarityColor ? ROL.items.rarityColor(sp.rarity) : '#cfcabd';
    const uri = drawIcon(sp.element, sp.shape, rar);
    iconCache[sp.id] = uri;
    return uri;
  }

  ROL.spellfx = {
    ensure, burst, ring, beam, arc, glyph, trail, visual, icon, tintOf,
    projectileTexture(sk) {
      const key = sk && sk.sprite ? 'fx_' + sk.sprite : (ELEMENT_SPRITE[sk && sk.element] || 'fx_flame');
      return key;
    },
    impactBurst(scene, x, y, color, big, spriteKey) {
      burst(scene, x, y, color, big ? 20 : 10, { sprite: spriteKey || 'fx_spark', dist: big ? 64 : 38, dur: 400 });
      if (big) ring(scene, x, y, 40, color, { dur: 320, alpha: 0.75, flat: true });
    }
  };
})();
