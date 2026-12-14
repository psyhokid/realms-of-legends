/* Persistent character FX — animated aura circles, rarity ambience and the
   small motes that make worn gear feel alive. Everything is pre-rendered pixel
   art; the only per-frame work is following the player and spawning a mote. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const AURA_STYLE = {
    fire:    { sprite: 'fx_flame', rune: 'flame',  spin: 1,  accent: '#ffd08a' },
    frost:   { sprite: 'fx_shard', rune: 'shard',  spin: -1, accent: '#e6fbff' },
    storm:   { sprite: 'fx_bolt',  rune: 'bolt',   spin: 1,  accent: '#fff3ae' },
    shadow:  { sprite: 'fx_void',  rune: 'void',   spin: -1, accent: '#d9c2ff' },
    light:   { sprite: 'fx_sun',   rune: 'sun',    spin: 1,  accent: '#fff6cf' },
    poison:  { sprite: 'fx_leaf',  rune: 'leaf',   spin: -1, accent: '#d8f0a2' },
    arcane:  { sprite: 'fx_rune',  rune: 'rune',   spin: 1,  accent: '#ead9ff' },
    physical:{ sprite: 'fx_spark', rune: 'rune',   spin: 1,  accent: '#ffe8c2' }
  };

  const WEAPON_SPRITE = {
    ember: 'fx_flame', demon: 'fx_flame', boss: 'fx_flame',
    frost: 'fx_shard', storm: 'fx_bolt', shadow: 'fx_void', void: 'fx_void',
    arcane: 'fx_rune', ancient: 'fx_rune', celestial: 'fx_sun', light: 'fx_sun',
    dragon: 'fx_leaf', steel: 'fx_spark', mythic: 'fx_rune'
  };

  function hexRgb(hex) {
    let h = String(hex || '#ffffff').replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgba(hex, a) {
    const c = hexRgb(hex);
    return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + a + ')';
  }

  function tint(hex) {
    if (typeof hex === 'number') return hex;
    return Phaser.Display.Color.HexStringToColor(hex || '#ffffff').color;
  }

  function px(ctx, x, y, s, color, alpha) {
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), s, s);
  }

  function ringPoint(cx, cy, rx, ry, a) {
    return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry };
  }

  function rune(ctx, kind, x, y, angle, color, alpha) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(angle);
    ctx.globalAlpha = alpha == null ? 0.95 : alpha;
    ctx.fillStyle = color;
    if (kind === 'flame') {
      ctx.fillRect(-1, -5, 2, 3); ctx.fillRect(-3, -2, 6, 4); ctx.fillRect(-2, 2, 4, 3); ctx.fillRect(-1, 5, 2, 2);
    } else if (kind === 'shard') {
      ctx.fillRect(-1, -6, 2, 4); ctx.fillRect(-3, -2, 6, 3); ctx.fillRect(-2, 1, 4, 3);
      ctx.fillRect(-1, 4, 2, 3); ctx.fillRect(-5, -1, 2, 2); ctx.fillRect(3, -1, 2, 2);
    } else if (kind === 'bolt') {
      ctx.fillRect(0, -6, 3, 2); ctx.fillRect(-1, -4, 3, 3); ctx.fillRect(-3, -1, 3, 2);
      ctx.fillRect(-2, 1, 2, 3); ctx.fillRect(-3, 4, 2, 2); ctx.fillRect(2, -2, 2, 2);
    } else if (kind === 'void') {
      ctx.fillRect(-4, -4, 3, 2); ctx.fillRect(-5, -2, 2, 4); ctx.fillRect(-3, 2, 3, 2);
      ctx.fillRect(2, -4, 2, 2); ctx.fillRect(3, -2, 2, 4); ctx.fillRect(1, 2, 2, 2);
      ctx.fillRect(-1, -1, 2, 2);
    } else if (kind === 'sun') {
      ctx.fillRect(-1, -6, 2, 12); ctx.fillRect(-6, -1, 12, 2);
      ctx.fillRect(-4, -4, 3, 3); ctx.fillRect(2, -4, 3, 3); ctx.fillRect(-4, 2, 3, 3); ctx.fillRect(2, 2, 3, 3);
    } else if (kind === 'leaf') {
      ctx.fillRect(-2, -5, 2, 10); ctx.fillRect(0, -4, 2, 5); ctx.fillRect(2, -2, 2, 3);
      ctx.fillRect(-4, -3, 2, 3); ctx.fillRect(-4, 0, 2, 2);
    } else {
      ctx.fillRect(-1, -5, 2, 10); ctx.fillRect(-4, -1, 8, 2);
      ctx.fillRect(-3, -3, 2, 2); ctx.fillRect(2, -3, 2, 2); ctx.fillRect(-3, 2, 2, 2); ctx.fillRect(2, 2, 2, 2);
    }
    ctx.restore();
  }

  function ringTexture(scene, aura) {
    const style = AURA_STYLE[aura.element] || AURA_STYLE.arcane;
    for (let f = 0; f < 4; f++) {
      const key = 'aura_ring_' + aura.id + '_' + f;
      if (scene.textures.exists(key)) continue;
      const tex = scene.textures.createCanvas(key, 144, 112);
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, 144, 112);
      const cx = 72, cy = 56, rx = 62, ry = 42;
      const col = aura.color;
      const accent = style.accent;
      const phase = f * (Math.PI / 8);
      /* soft outer halo, drawn as chunky low-alpha blocks */
      for (let a = 0; a < Math.PI * 2; a += 0.012) {
        const p = ringPoint(cx, cy, rx + 3, ry + 3, a);
        px(ctx, p.x - 1, p.y - 1, 3, col, 0.08);
      }
      /* double pixel ring with deliberate gaps */
      for (let a = 0; a < Math.PI * 2; a += 0.006) {
        const gap = (Math.floor((a + phase) / (Math.PI / 8)) % 4) === 0;
        if (gap) continue;
        const p1 = ringPoint(cx, cy, rx, ry, a);
        px(ctx, p1.x, p1.y, 2, col, 0.9);
        const p2 = ringPoint(cx, cy, rx - 5, ry - 4, a + 0.01);
        px(ctx, p2.x, p2.y, 1, accent, 0.55);
      }
      /* four corner glyph plates, so each element reads at a glance */
      for (let i = 0; i < 4; i++) {
        const a = phase * style.spin + i * (Math.PI / 2);
        const p = ringPoint(cx, cy, rx - 2, ry - 2, a);
        rune(ctx, style.rune, p.x, p.y, a + Math.PI / 2, accent, 0.95);
        const q = ringPoint(cx, cy, rx - 12, ry - 8, a + Math.PI / 4);
        rune(ctx, style.rune, q.x, q.y, a - Math.PI / 2, col, 0.55);
      }
      /* inner geometry differs by element */
      if (aura.element === 'fire') {
        for (let i = 0; i < 3; i++) {
          const a = -phase + i * (Math.PI * 2 / 3);
          const p1 = ringPoint(cx, cy, rx - 19, ry - 13, a);
          const p2 = ringPoint(cx, cy, rx - 19, ry - 13, a + Math.PI * 2 / 3);
          for (let t = 0; t <= 1; t += 0.035) px(ctx, p1.x + (p2.x - p1.x) * t, p1.y + (p2.y - p1.y) * t, 1, accent, 0.5);
        }
        for (let i = 0; i < 5; i++) {
          const a = phase + i * 1.256;
          const p = ringPoint(cx, cy, 20 + i, 13 + i * 0.7, a);
          px(ctx, p.x, p.y, 2, col, 0.7);
        }
      } else if (aura.element === 'frost') {
        for (let i = 0; i < 6; i++) {
          const a = -phase + i * (Math.PI / 3);
          for (let r = 8; r < rx - 16; r += 2) {
            const p = ringPoint(cx, cy, r, r * (ry / rx), a);
            px(ctx, p.x, p.y, 1, i % 2 ? accent : col, 0.55);
          }
        }
        for (let i = 0; i < 3; i++) {
          const a = phase + i * (Math.PI * 2 / 3);
          const p = ringPoint(cx, cy, 15, 10, a);
          rune(ctx, 'shard', p.x, p.y, a, accent, 0.9);
        }
      } else if (aura.element === 'storm') {
        for (let i = 0; i < 4; i++) {
          const a = phase + i * (Math.PI / 2);
          const p1 = ringPoint(cx, cy, 10, 7, a);
          const p2 = ringPoint(cx, cy, 24, 16, a + 0.12);
          ctx.globalAlpha = 0.8; ctx.strokeStyle = accent; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(Math.round(p1.x), Math.round(p1.y));
          ctx.lineTo(Math.round(p2.x) - 2, Math.round(p2.y)); ctx.lineTo(Math.round(p2.x) + 2, Math.round(p2.y) - 3);
          ctx.lineTo(Math.round(p2.x) + 1, Math.round(p2.y) - 6); ctx.stroke();
        }
      } else if (aura.element === 'shadow') {
        for (let i = 0; i < 3; i++) {
          const a = -phase + i * (Math.PI * 2 / 3);
          const p = ringPoint(cx, cy, 18, 12, a);
          rune(ctx, 'void', p.x, p.y, a, accent, 0.7);
        }
        for (let i = 0; i < 36; i++) {
          const a = phase * 0.7 + i * 0.45;
          const p = ringPoint(cx, cy, 27 + (i % 3) * 3, 18 + (i % 3) * 2, a);
          px(ctx, p.x, p.y, 1, col, 0.2);
        }
      } else if (aura.element === 'light') {
        for (let i = 0; i < 8; i++) {
          const a = phase + i * (Math.PI / 4);
          const p1 = ringPoint(cx, cy, 12, 8, a);
          const p2 = ringPoint(cx, cy, 31, 21, a);
          for (let t = 0; t < 1; t += 0.08) {
            px(ctx, p1.x + (p2.x - p1.x) * t, p1.y + (p2.y - p1.y) * t, 1, accent, 0.42);
          }
        }
        for (let i = 0; i < 2; i++) {
          const rr = 18 + i * 7;
          for (let a = 0; a < Math.PI * 2; a += 0.045) {
            const p = ringPoint(cx, cy, rr, rr * 0.66, a + phase);
            px(ctx, p.x, p.y, 1, accent, 0.45);
          }
        }
      } else if (aura.element === 'poison') {
        for (let i = 0; i < 5; i++) {
          const a = phase + i * 1.256;
          const p = ringPoint(cx, cy, 23, 16, a);
          rune(ctx, 'leaf', p.x, p.y, a + 0.6, accent, 0.8);
        }
      } else {
        for (let i = 0; i < 2; i++) {
          const rr = 15 + i * 9;
          for (let a = 0; a < Math.PI * 2; a += 0.035) {
            const p = ringPoint(cx, cy, rr, rr * 0.66, a + phase * (i ? -1 : 1));
            px(ctx, p.x, p.y, 1, i ? accent : col, 0.6);
          }
        }
        for (let i = 0; i < 4; i++) {
          const a = -phase + i * (Math.PI / 2);
          const p = ringPoint(cx, cy, 25, 17, a);
          rune(ctx, style.rune, p.x, p.y, a, accent, 0.75);
        }
      }
      tex.refresh();
      /* The ring is authored at a fine resolution for its rune shapes, then
         quantised onto the same chunky pixel grid as the hero and the world.
         Without this pass the one-pixel strokes scale below a screen pixel and
         the aura reads as a smooth blur instead of pixel art. */
      if (ROL.textures && ROL.textures.pixelate) ROL.textures.pixelate(scene, key, 4);
    }
  }

  function ensureParticleTextures(scene) {
    if (ROL.spellfx && ROL.spellfx.ensure) ROL.spellfx.ensure(scene);
  }

  function mote(scene, x, y, key, color, opts) {
    opts = opts || {};
    ensureParticleTextures(scene);
    if (!scene.textures.exists(key)) key = 'fx_spark';
    const s = scene.add.image(x, y, key).setTint(tint(color)).setDepth(opts.depth == null ? y + 40 : opts.depth);
    s.setAlpha(opts.alpha == null ? 0.9 : opts.alpha);
    s.setScale((opts.scale || 0.55) * (0.75 + Math.random() * 0.5));
    if (opts.add !== false) s.setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({
      targets: s,
      x: x + (opts.dx || 0) + (Math.random() - 0.5) * 12,
      y: y + (opts.dy == null ? -18 : opts.dy),
      alpha: 0,
      scale: s.scaleX * 0.2,
      angle: s.angle + (Math.random() - 0.5) * 90,
      duration: opts.dur || 620,
      ease: 'Quad.easeOut',
      onComplete: () => s.destroy()
    });
    return s;
  }

  function attachPlayer(player, state) {
    if (!player || !player.scene) return;
    const scene = player.scene;
    const aura = ROL.auras && ROL.auras.equipped ? ROL.auras.equipped(state) : null;
    const look = player.lookLook || {};
    const gearR = look.gearRarity || 0;
    const weaponR = look.weaponRarity || 0;
    const key = (aura ? aura.id : '-') + '|' + gearR + '|' + weaponR + '|' + (look.weaponArt ? look.weaponArt.key : '-');
    if (player._charfxKey === key) return;
    const first = player._charfxKey != null;
    player._charfxKey = key;
    if (player.auraRing) { player.auraRing.destroy(); player.auraRing = null; }
    if (aura) {
      ringTexture(scene, aura);
      const anim = 'aura_fx_' + aura.id;
      if (!scene.anims.exists(anim)) {
        scene.anims.create({
          key: anim,
          frames: [0, 1, 2, 3].map((i) => ({ key: 'aura_ring_' + aura.id + '_' + i })),
          frameRate: 5, repeat: -1
        });
      }
      const ring = scene.add.sprite(player.x, player.y + 28, 'aura_ring_' + aura.id + '_0');
      ring.setDepth(player.y - 3).setBlendMode(Phaser.BlendModes.ADD);
      /* After quantisation four texture pixels become one visual pixel. A
         slightly larger display keeps the aura at roughly the hero's foot
         span while preserving the same visible pixel size as the body. */
      const baseScale = aura.rarity === 'mythic' ? 0.86 : aura.rarity === 'legendary' ? 0.81 : 0.76;
      ring.setScale(baseScale, baseScale * 0.92);
      ring.play(anim);
      player.auraRing = ring;
      player.auraFx = {
        aura: aura,
        style: AURA_STYLE[aura.element] || AURA_STYLE.arcane,
        baseScale: baseScale,
        auraAcc: 0,
        gearAcc: 0,
        weaponAcc: 0
      };
      if (player.aura) player.aura.setVisible(false);
    } else {
      player.auraFx = null;
      if (player.aura) player.aura.setVisible(true);
    }
    if (first && (gearR >= 5 || weaponR >= 5 || (aura && aura.rarity === 'mythic'))) {
      ensureParticleTextures(scene);
      const color = (look.armorArt && look.armorArt.accent) || (look.weaponArt && look.weaponArt.glow) || (aura && aura.color) || '#ffe6a0';
      const ring = scene.add.image(player.x, player.y + 30, 'fx_ring').setTint(tint(color)).setDepth(player.y + 90).setBlendMode(Phaser.BlendModes.ADD);
      ring.setScale(0.25, 0.18).setAlpha(0.9);
      scene.tweens.add({ targets: ring, scaleX: 1.1, scaleY: 0.8, alpha: 0, duration: 620, ease: 'Cubic.easeOut', onComplete: () => ring.destroy() });
      for (let i = 0; i < 14; i++) {
        const a = Math.random() * Math.PI * 2;
        mote(scene, player.x + Math.cos(a) * 18, player.y + 24 + Math.sin(a) * 10, 'fx_spark', color, { dy: -35 - Math.random() * 30, dur: 800, scale: 0.8, depth: player.y + 92 });
      }
    }
  }

  function updatePlayer(player, dt) {
    if (!player || player.dead) return;
    const fx = player.auraFx;
    if (player.auraRing) {
      const s = (fx && fx.baseScale) || 0.55;
      const pulse = 1 + Math.sin(player.scene.time.now * 0.0032) * 0.018;
      player.auraRing.setPosition(player.x, player.y + 28);
      player.auraRing.setDepth(player.y - 3);
      player.auraRing.setScale(s * pulse, s * 0.92 * pulse);
      if (player.auraRing.anims && !player.auraRing.anims.isPlaying) player.auraRing.play();
    }
    if (!fx) return;
    const scene = player.scene;
    const mob = scene.fx || 1;
    const st = fx.style;
    fx.auraAcc += dt;
    const auraInterval = 0.36 / mob;
    if (fx.auraAcc >= auraInterval) {
      fx.auraAcc = 0;
      const a = Math.random() * Math.PI * 2;
      const x = player.x + Math.cos(a) * (26 + Math.random() * 10);
      const y = player.y + 28 + Math.sin(a) * (15 + Math.random() * 6);
      mote(scene, x, y, st.sprite, fx.aura.color, {
        dy: -18 - Math.random() * 22, dur: 600 + Math.random() * 320,
        scale: 0.45 + Math.random() * 0.3, depth: player.y + 34
      });
      if (fx.aura.rarity === 'mythic' && Math.random() < 0.4) {
        mote(scene, player.x + (Math.random() - 0.5) * 34, player.y + 10, st.sprite, st.accent, {
          dy: -36, dur: 820, scale: 0.6, depth: player.y + 50
        });
      }
    }
    const look = player.lookLook || {};
    const gearR = look.gearRarity || 0;
    if (gearR >= 2 && look.armorArt) {
      fx.gearAcc += dt;
      const interval = Math.max(0.34, (1.15 - gearR * 0.13)) / mob;
      if (fx.gearAcc >= interval) {
        fx.gearAcc = 0;
        const left = Math.random() < 0.5;
        mote(scene, player.x + (left ? -11 : 11), player.y - 6, gearR >= 4 ? 'fx_spark' : 'fx_dot', look.armorArt.accent || look.armorArt.glow, {
          dx: (Math.random() - 0.5) * 10, dy: -16 - Math.random() * 18,
          dur: 520 + Math.random() * 280, scale: gearR >= 5 ? 0.7 : 0.42, depth: player.y + 46
        });
      }
    }
    const weaponR = look.weaponRarity || 0;
    if (weaponR >= 2 && look.weaponArt) {
      fx.weaponAcc += dt;
      const interval = Math.max(0.4, (1.1 - weaponR * 0.11)) / mob;
      if (fx.weaponAcc >= interval) {
        fx.weaponAcc = 0;
        const hold = player.attacking ? -1 : 1;
        const wx = player.x + (player.flipX ? -16 : 16) * hold;
        const wy = player.y - 14;
        mote(scene, wx, wy, WEAPON_SPRITE[look.weaponArt.key] || 'fx_spark', look.weaponArt.glow || look.weaponArt.edge, {
          dx: player.flipX ? -4 : 4, dy: -12 - Math.random() * 14,
          dur: 460 + Math.random() * 240, scale: weaponR >= 5 ? 0.75 : 0.48, depth: player.y + 52
        });
      }
    }
  }

  function onHit(scene, x, y, type, crit) {
    if (!scene || !scene.add) return;
    const info = ROL.damage && ROL.damage.info ? ROL.damage.info(type) : { spark: 0xffd9a0 };
    const color = crit ? 0xffd166 : info.spark;
    ensureParticleTextures(scene);
    const n = (crit ? 8 : 4) * Math.max(0.45, scene.fx || 1);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      mote(scene, x, y, info.sprite || 'fx_spark', color, {
        dx: Math.cos(a) * 24, dy: Math.sin(a) * 20 - 6,
        dur: 300 + Math.random() * 180, scale: crit ? 0.85 : 0.55, depth: y + 85
      });
    }
  }

  ROL.charfx = {
    attachPlayer,
    updatePlayer,
    onHit,
    ringTexture
  };
})();
