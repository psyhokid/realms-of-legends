/* Game core — Phaser scenes, combat systems, world and dungeon flow. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const ZOOM_MIN = 0.82;
  const ZOOM_MAX = 1.9;
  const POTION_CD = 3;

  const DAMAGE_TYPES = {
    physical: { color: '#fdf0d5', spark: 0xffb27a },
    fire: { color: '#ffb06a', spark: 0xff7a3c },
    frost: { color: '#a8e2ff', spark: 0x8fd8ff },
    shadow: { color: '#c7a6ff', spark: 0x9b86ff },
    poison: { color: '#b9e28f', spark: 0x8fce6a },
    arcane: { color: '#dcc8ff', spark: 0xb28cf5 },
    light: { color: '#fff0b8', spark: 0xffe3a0 }
  };

  ROL.damage = {
    types: DAMAGE_TYPES,
    info(type) { return DAMAGE_TYPES[type] || DAMAGE_TYPES.physical; },
    multiplier(resist, type) {
      const r = resist && typeof resist[type] === 'number' ? resist[type] : 0;
      return Phaser.Math.Clamp(1 - r, 0.2, 1.75);
    }
  };

  class CombatScene extends Phaser.Scene {
    init() {
      this.projectiles = [];
      this.loot = [];
      this.bossRef = null;
      this.hudT = 0;
      this.dead = false;
      this.paused = false;
      this.pulses = [];
      this.pulseT = 0;
      /* Effect budget: phones draw far fewer sparks and damage numbers. */
      this.fx = ROL.isMobile ? 0.5 : 1;
      this._dmgTexts = [];
      this._enemyFrame = -1;
      this._enemyCache = null;
    }

    /* Phaser 3.80 crawls with infinite yoyo tweens, so ambient glow pulses are
       driven by hand from a single sine clock instead. */
    addPulse(obj, opts) {
      this.pulses.push({
        obj,
        alpha: opts.alpha || null,
        scale: opts.scale || null,
        y: opts.y || null,
        dur: opts.duration || 1800,
        phase: opts.phase != null ? opts.phase : Math.random() * Math.PI * 2,
        baseY: obj.y
      });
      return obj;
    }

    updatePulses(dt) {
      this.pulseT += dt / 1000;
      const list = this.pulses;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        if (!p.obj || !p.obj.active) { list.splice(i, 1); continue; }
        const k = (1 - Math.cos(p.phase + (this.pulseT / p.dur) * Math.PI * 2)) / 2;
        if (p.alpha) p.obj.setAlpha(Phaser.Math.Linear(p.alpha[0], p.alpha[1], k));
        if (p.scale) p.obj.setScale(Phaser.Math.Linear(p.scale[0], p.scale[1], k));
        if (p.y) p.obj.y = p.baseY + Phaser.Math.Linear(p.y[0], p.y[1], k);
      }
    }

    fitCamera() {
      const w = this.scale.width || window.innerWidth;
      const h = this.scale.height || window.innerHeight;
      const zoom = Phaser.Math.Clamp(Math.sqrt((w * h) / (880 * 600)), ZOOM_MIN, ZOOM_MAX);
      this.cameras.main.setZoom(zoom);
    }

    onResize() {
      this.fitCamera();
    }

    haptic(style) {
      if (ROL.tg && ROL.tg.haptic) ROL.tg.haptic(style);
    }

    makeShadow(x, y) {
      return this.add.image(x, y, 'shadow').setAlpha(0.35).setScale(0.9, 0.5).setDepth(y - 3);
    }

    /* ---------------- combat ---------------- */
    enemiesList() {
      const frame = this.game && this.game.loop ? this.game.loop.frame : -1;
      if (frame >= 0 && this._enemyFrame === frame && this._enemyCache) return this._enemyCache;
      this._enemyFrame = frame;
      this._enemyCache = this.enemies ? this.enemies.getChildren().filter((e) => e && e.active && !e.dead) : [];
      return this._enemyCache;
    }

    playerSlash(x, y, angle, side) {
      const g = this.add.graphics().setDepth(y + 60);
      g.lineStyle(6, 0xffe3ad, 0.9);
      g.beginPath();
      g.arc(x, y, 40, angle - 0.95, angle + 0.95, false);
      g.strokePath();
      g.lineStyle(2, 0xffffff, 0.8);
      g.beginPath();
      g.arc(x, y, 46, angle - 0.7, angle + 0.7, false);
      g.strokePath();
      this.tweens.add({
        targets: g, alpha: 0, scaleX: 1.25, scaleY: 1.25, duration: 200, ease: 'Quad.easeOut',
        onComplete: () => g.destroy()
      });
      this.emitBurstAt(x + Math.cos(angle) * 34, y + Math.sin(angle) * 34, 0xffd9a0, 4);
    }

    enemyStrikeFx(enemy) {
      const g = this.add.graphics().setDepth(enemy.y + 50);
      g.fillStyle(0xd15048, 0.35);
      g.slice(enemy.x, enemy.y + 10, 34, 0.4, Math.PI - 0.4, false);
      g.fillPath();
      this.tweens.add({ targets: g, alpha: 0, duration: 230, onComplete: () => g.destroy() });
    }

    hitEnemiesInCircle(x, y, radius, dmg, opts) {
      opts = opts || {};
      const info = ROL.damage.info(opts.type);
      let hits = 0;
      let total = 0;
      this.enemiesList().forEach((e) => {
        const d = Phaser.Math.Distance.Between(x, y, e.x, e.y);
        if (d <= radius + 14) {
          const applied = e.takeDamage(dmg, {
            crit: opts.crit, type: opts.type, fromX: opts.fromX || x, fromY: opts.fromY || y,
            pierce: opts.pierce, skill: opts.skill, ultimate: opts.ultimate
          });
          if (applied > 0) {
            hits++;
            total += applied;
            this.spawnDamageText(e.x, e.y - 40, applied, {
              crit: opts.crit, color: opts.crit ? '#ffd166' : (opts.color || info.color)
            });
            if (opts.crit) {
              this.audio.sfx('crit');
              this.cameras.main.shake(90, 0.004);
            } else {
              this.audio.sfx('hit');
            }
            this.emitBurstAt(e.x, e.y, opts.crit ? 0xffd166 : info.spark, opts.crit ? 10 : 6);
            if (ROL.charfx) ROL.charfx.onHit(this, e.x, e.y - 6, opts.type || 'physical', opts.crit);
            this.haptic('soft');
          }
        }
      });
      this._lastHitTotal = total;
      return hits;
    }

    /* Line and cone hit tests used by the spell shapes. They reuse the same
       damage, text and spark path as the circle test so feedback is uniform. */
    hitEnemiesInLine(x1, y1, x2, y2, width, dmg, opts) {
      opts = opts || {};
      const info = ROL.damage.info(opts.type);
      const half = Math.max(12, (width || 40) / 2);
      let total = 0;
      this.enemiesList().forEach((e) => {
        const dx = x2 - x1, dy = y2 - y1;
        const len2 = dx * dx + dy * dy || 1;
        let t = ((e.x - x1) * dx + (e.y - y1) * dy) / len2;
        t = Phaser.Math.Clamp(t, 0, 1);
        const px = x1 + dx * t, py = y1 + dy * t;
        if (Phaser.Math.Distance.Between(px, py, e.x, e.y) > half + 14) return;
        const applied = e.takeDamage(dmg, {
          crit: opts.crit, type: opts.type, fromX: x1, fromY: y1,
          pierce: opts.pierce, skill: opts.skill, ultimate: opts.ultimate
        });
        if (applied <= 0) return;
        total += applied;
        this.spawnDamageText(e.x, e.y - 40, applied, { crit: opts.crit, color: opts.crit ? '#ffd166' : (opts.color || info.color) });
        this.emitBurstAt(e.x, e.y, opts.crit ? 0xffd166 : info.spark, opts.crit ? 10 : 6);
        if (ROL.charfx) ROL.charfx.onHit(this, e.x, e.y - 6, opts.type || 'physical', opts.crit);
        this.audio.sfx(opts.crit ? 'crit' : 'hit');
      });
      this._lastHitTotal = total;
      return total;
    }

    hitEnemiesInCone(x, y, angle, range, spread, dmg, opts) {
      opts = opts || {};
      const info = ROL.damage.info(opts.type);
      let total = 0;
      this.enemiesList().forEach((e) => {
        const d = Phaser.Math.Distance.Between(x, y, e.x, e.y);
        if (d > range + 16) return;
        const a = Phaser.Math.Angle.Between(x, y, e.x, e.y);
        if (Math.abs(Phaser.Math.Angle.Wrap(a - angle)) > spread / 2) return;
        const applied = e.takeDamage(dmg, {
          crit: opts.crit, type: opts.type, fromX: x, fromY: y,
          pierce: opts.pierce, skill: opts.skill, ultimate: opts.ultimate
        });
        if (applied <= 0) return;
        total += applied;
        this.spawnDamageText(e.x, e.y - 40, applied, { crit: opts.crit, color: opts.crit ? '#ffd166' : (opts.color || info.color) });
        this.emitBurstAt(e.x, e.y, opts.crit ? 0xffd166 : info.spark, opts.crit ? 10 : 6);
        if (ROL.charfx) ROL.charfx.onHit(this, e.x, e.y - 6, opts.type || 'physical', opts.crit);
      });
      this._lastHitTotal = total;
      return total;
    }

    spawnDamageText(x, y, amount, opts) {
      opts = opts || {};
      /* Text objects are baked canvases, so the count on screen is capped —
         tightest on phones, where they are the main source of churn. */
      const cap = this.fx < 1 ? 10 : 40;
      const live = this._dmgTexts || (this._dmgTexts = []);
      while (live.length >= cap) {
        const old = live.shift();
        if (old && old.active) old.destroy();
      }
      const crit = opts.crit;
      const txt = this.add.text(x + Phaser.Math.Between(-6, 6), y, (opts.label ? opts.label : String(Math.round(amount))), {
        fontFamily: 'Inter, sans-serif',
        fontSize: crit ? '24px' : '17px',
        fontStyle: '700',
        color: opts.color || (crit ? '#ffd166' : '#fdf0d5')
      }).setOrigin(0.5).setDepth(9600);
      txt.setStroke('#1a0f08', 4);
      if (crit) txt.setScale(1.15);
      live.push(txt);
      this.tweens.add({
        targets: txt, y: y - (crit ? 46 : 34), alpha: 0, duration: crit ? 780 : 620, ease: 'Quad.easeOut',
        onComplete: () => {
          const i = live.indexOf(txt);
          if (i >= 0) live.splice(i, 1);
          txt.destroy();
        }
      });
    }

    damagePlayer(amount, source, type) {
      if (this.player.dead) return;
      const hitType = type || (source && source.def && source.def.dmgType) || 'physical';
      const info = ROL.damage.info(hitType);
      const dealt = this.player.takeDamage(amount);
      if (dealt > 0) {
        const color = hitType === 'physical' ? '#ff8a7a' : info.color;
        const spark = hitType === 'physical' ? 0xd15048 : info.spark;
        this.spawnDamageText(this.player.x, this.player.y - 46, dealt, { color });
        this.emitBurstAt(this.player.x, this.player.y, spark, 8);
        this.haptic('heavy');
        this.updateHud(true);
        this.tryClassCounter(source);
      }
    }

    tryClassCounter(source) {
      const p = this.player;
      if (!p || p.dead || !source || source.dead || !source.active) return;
      const chance = p.stats.counterChance || 0;
      if (!chance || Math.random() >= chance) return;
      const dmg = p.stats.physicalPower * 0.6 * (1 + (p.stats.physicalBonus || 0));
      const applied = source.takeDamage(dmg, { type: 'physical', fromX: p.x, fromY: p.y });
      if (applied > 0) {
        this.spawnDamageText(source.x, source.y - 44, applied, { color: '#ffe3ad', label: 'Counter ' + applied });
        this.emitBurstAt(source.x, source.y, 0xffe3ad, 8);
        this.audio.sfx('hit');
      }
    }

    onPlayerHurt() {
      ROL.ui.flashDamage();
      this.audio.sfx('hurt');
    }

    spawnEnemyProjectile(x, y, angle, dmg, src, opts) {
      opts = opts || {};
      const speed = opts.speed || 290;
      const type = opts.type || (src && src.def && src.def.dmgType) || 'physical';
      const tint = opts.tint || ROL.damage.info(type).spark;
      const sp = this.add.image(x, y, 'orb')
        .setTint(tint)
        .setScale(opts.size || 1)
        .setDepth(y + 60);
      const glow = this.add.image(x, y, 'glow')
        .setTint(tint).setAlpha(0.4).setScale(0.8).setDepth(y + 59);
      this.projectiles.push({
        sprite: sp, glow, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        dmg, from: 'enemy', life: 3.2, radius: 10, tint, type
      });
    }

    spawnPlayerProjectile(x, y, angle, dmg, opts) {
      opts = opts || {};
      const speed = opts.speed || 640;
      const type = opts.type || 'physical';
      const info = ROL.damage.info(type);
      const tint = opts.tint || info.spark;
      const texture = opts.texture && this.textures.exists(opts.texture) ? opts.texture : 'orb';
      const sp = this.add.image(x, y, texture).setTint(tint).setScale(opts.scale || 1.15).setDepth(y + 60);
      if (opts.rotate === false && opts.texture) sp.setRotation(angle);
      const glow = this.add.image(x, y, 'glow').setTint(tint).setAlpha(0.55).setScale((opts.scale || 1.15) * 0.9).setDepth(y + 59);
      this.projectiles.push({
        sprite: sp, glow, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        dmg, from: 'player', life: opts.life || 1.6, radius: opts.radius || 12, tint, type,
        crit: !!opts.crit, aoe: opts.aoe || 46, pierce: opts.pierce || 0,
        skill: opts.skill || null, ultimate: !!opts.ultimate,
        fxKey: opts.texture || null, spin: opts.rotate !== false, trailKey: opts.trailKey || null,
        homing: opts.homing || 0, target: opts.target || null
      });
    }

    updateProjectiles(dt) {
      /* A long frame must not make a fast bolt jump straight through its
         target. Split laggy frames into short movement slices so collision
         is checked along the whole path, not only at the end point. */
      if (dt > 0.022) {
        const steps = Math.min(24, Math.ceil(dt / 0.022));
        const sub = dt / steps;
        for (let n = 0; n < steps; n++) this.updateProjectiles(sub);
        return;
      }
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        p.life -= dt;
        if (p.homing && p.target && p.target.active && !p.target.dead) {
          const desired = Phaser.Math.Angle.Between(p.sprite.x, p.sprite.y, p.target.x, p.target.y);
          const current = Math.atan2(p.vy, p.vx);
          const turn = Phaser.Math.Clamp(Phaser.Math.Angle.Wrap(desired - current), -p.homing * dt, p.homing * dt);
          const sp = Math.hypot(p.vx, p.vy);
          p.vx = Math.cos(current + turn) * sp;
          p.vy = Math.sin(current + turn) * sp;
        }
        p.sprite.x += p.vx * dt;
        p.sprite.y += p.vy * dt;
        p.glow.setPosition(p.sprite.x, p.sprite.y);
        if (p.spin !== false) p.sprite.rotation += dt * 8;
        if (Math.random() < (this.fx < 1 ? 0.12 : 0.5)) {
          const s = this.add.image(p.sprite.x, p.sprite.y, p.trailKey || 'spark').setTint(p.tint).setAlpha(0.5).setScale(0.8).setDepth(p.sprite.y + 30);
          this.tweens.add({ targets: s, alpha: 0, scale: 0.1, duration: 320, onComplete: () => s.destroy() });
        }
        let dead = p.life <= 0;
        if (!dead && p.from === 'player') {
          for (const e of this.enemiesList()) {
            if (e.dead || !e.active) continue;
            if (Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, e.x, e.y) < 26 + p.radius) {
              const info = ROL.damage.info(p.type);
              const dmg = e.takeDamage(p.dmg, {
                crit: p.crit, type: p.type, fromX: p.sprite.x, fromY: p.sprite.y,
                pierce: p.pierce, skill: p.skill, ultimate: p.ultimate
              });
              this.spawnDamageText(e.x, e.y - 40, dmg, {
                crit: p.crit, color: p.crit ? '#ffd166' : info.color
              });
              this.audio.sfx(p.crit ? 'crit' : 'fire');
              if (p.crit) this.cameras.main.shake(90, 0.004);
              if (ROL.spellfx) ROL.spellfx.impactBurst(this, p.sprite.x, p.sprite.y, p.crit ? 0xffd166 : info.spark, !!p.crit, p.fxKey);
              else this.emitBurstAt(p.sprite.x, p.sprite.y, p.crit ? 0xffd166 : info.spark, p.crit ? 14 : 12);
              if (p.aoe) {
                this.enemiesList().forEach((o) => {
                  if (o === e) return;
                  if (Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, o.x, o.y) < p.aoe) {
                    const od = o.takeDamage(p.dmg * 0.5, {
                      type: p.type, fromX: p.sprite.x, fromY: p.sprite.y,
                      pierce: p.pierce, skill: p.skill, ultimate: p.ultimate
                    });
                    if (od > 0) this.spawnDamageText(o.x, o.y - 34, od, { color: info.color });
                  }
                });
              }
              dead = true;
              break;
            }
          }
        } else if (!dead && p.from === 'enemy') {
          if (this.player && !this.player.dead && Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, this.player.x, this.player.y) < 26 + p.radius) {
            this.damagePlayer(p.dmg, null, p.type);
            this.emitBurstAt(p.sprite.x, p.sprite.y, ROL.damage.info(p.type).spark, 10);
            dead = true;
          }
        }
        if (p.sprite.x < 0 || p.sprite.y < 0 || p.sprite.x > (this.arenaW || ROL.world.WIDTH) || p.sprite.y > (this.arenaH || ROL.world.HEIGHT)) dead = true;
        if (dead) {
          const s = p.sprite, g = p.glow;
          this.tweens.add({ targets: [s, g], alpha: 0, scale: 0.2, duration: 160, onComplete: () => { s.destroy(); g.destroy(); } });
          this.projectiles.splice(i, 1);
        }
      }
    }

    bossAoe(x, y, radius, delayMs, dmg, color) {
      const ring = this.add.circle(x, y, radius, color, 0.1).setDepth(4000);
      ring.setStrokeStyle(2, color, 0.75);
      const core = this.add.circle(x, y, radius * 0.55, color, 0.14).setDepth(4000);
      this.tweens.add({ targets: core, scale: 1.5, alpha: 0.3, duration: delayMs, ease: 'Quad.easeIn' });
      this.time.delayedCall(delayMs, () => {
        if (!this.scene.isActive()) return;
        this.emitBurstAt(x, y, color, 26);
        this.cameras.main.shake(170, 0.006);
        if (this.player && !this.player.dead && Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) < radius) {
          const type = this.bossRef && this.bossRef.def ? this.bossRef.def.dmgType : 'physical';
          this.damagePlayer(dmg, null, type);
        }
        ring.destroy();
        core.destroy();
      });
    }

    emitBurstAt(x, y, color, count) {
      count = Math.min(count || 8, 26);
      if (this.fx < 1) count = Math.max(2, Math.round(count * this.fx));
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 30 + Math.random() * 90;
        const s = this.add.image(x, y, 'spark').setTint(color).setDepth(y + 80).setScale(0.6 + Math.random() * 0.9);
        this.tweens.add({
          targets: s,
          x: x + Math.cos(a) * sp,
          y: y + Math.sin(a) * sp - 14,
          alpha: 0, scale: 0.1, duration: 320 + Math.random() * 260, ease: 'Quad.easeOut',
          onComplete: () => s.destroy()
        });
      }
    }

    spawnBurst(x, y, color, count) { this.emitBurstAt(x, y, color, count); }

    emitTrail(x, y, color) {
      if (this.fx < 1 && Math.random() < 0.55) return;
      const s = this.add.image(x + Phaser.Math.Between(-8, 8), y + Phaser.Math.Between(-4, 10), 'glow')
        .setTint(color).setAlpha(0.35).setScale(0.35).setDepth(y + 20);
      this.tweens.add({ targets: s, alpha: 0, scale: 0.05, duration: 340, onComplete: () => s.destroy() });
    }

    /* ---------------- loot & progression ---------------- */
    spawnCoin(x, y, amount) {
      const sp = this.add.image(x, y, 'coin').setDepth(y + 70).setScale(0.9);
      const tx = x + Phaser.Math.Between(-40, 40);
      const ty = y + Phaser.Math.Between(-26, 26);
      this.tweens.add({ targets: sp, x: tx, y: ty, duration: 420, ease: 'Cubic.easeOut' });
      this.loot.push({ sprite: sp, type: 'gold', amount, t: 0, taken: false });
    }

    spawnItemDrop(x, y, id) {
      const item = ROL.items.get(id);
      if (!item) return;
      const sp = this.add.image(x, y, 'loot').setDepth(y + 71).setScale(0.9);
      const colors = {
        common: 0xd8d2c4, uncommon: 0x8ec08a, rare: 0x7cb0ea,
        epic: 0xb48be0, legendary: 0xe8b45a, mythic: 0xff8a5c
      };
      const ink = colors[item.rarity] || 0xffffff;
      sp.setTint(ink);
      const glow = this.add.image(x, y, 'glow').setTint(ink).setAlpha(0.35).setScale(0.6).setDepth(y + 69);
      const tx = x + Phaser.Math.Between(-30, 30);
      const ty = y + Phaser.Math.Between(-24, 24);
      this.tweens.add({ targets: [sp, glow], x: tx, y: ty, duration: 460, ease: 'Cubic.easeOut' });
      this.addPulse(glow, { alpha: [0.35, 0.12], duration: 900 });
      /* Rare and better announce themselves with a beam and a ring of sparks,
         so a good drop is legible from across the arena. */
      const tier = (ROL.items.RARITY_ORDER || []).indexOf(item.rarity);
      if (tier >= 2) {
        const beam = this.add.image(tx, ty, 'glow').setTint(ink).setAlpha(0.28).setScale(0.5, 3.2).setDepth(y + 40);
        this.addPulse(beam, { alpha: [0.3, 0.08], scale: [0.5, 0.66], duration: 1100 });
        if (ROL.spellfx) {
          ROL.spellfx.ring(this, tx, ty, 34 + tier * 8, ink, { dur: 620, alpha: 0.8, flat: true, grow: 1.5 });
          ROL.spellfx.burst(this, tx, ty, ink, 6 + tier * 3, { sprite: 'fx_spark', dist: 34, dur: 520 });
        }
        if (tier >= 4) this.cameras.main.shake(90, 0.002);
      }
      this.loot.push({ sprite: sp, glow, type: 'item', id, t: 0, taken: false });
    }

    updateLoot(dt) {
      for (let i = this.loot.length - 1; i >= 0; i--) {
        const l = this.loot[i];
        l.t += dt;
        if (l.taken) continue;
        if (!l.sprite.active) { this.loot.splice(i, 1); continue; }
        if (this.player.dead) continue;
        const d = Phaser.Math.Distance.Between(l.sprite.x, l.sprite.y, this.player.x, this.player.y + 10);
        if (d < 120 && l.t > 0.35) {
          const a = Phaser.Math.Angle.Between(l.sprite.x, l.sprite.y, this.player.x, this.player.y + 10);
          l.sprite.x += Math.cos(a) * 260 * dt;
          l.sprite.y += Math.sin(a) * 260 * dt;
          if (l.glow) l.glow.setPosition(l.sprite.x, l.sprite.y);
        } else if (l.glow) {
          l.glow.setPosition(l.sprite.x, l.sprite.y);
        }
        if (d < 30) this.collectLoot(l, i);
      }
    }

    collectLoot(l, index) {
      l.taken = true;
      const st = ROL.state.data;
      if (l.type === 'gold') {
        st.player.gold += l.amount;
        if (this.noteRunGold) this.noteRunGold(l.amount);
        this.spawnDamageText(this.player.x, this.player.y - 52, l.amount, { color: '#ffd98a', label: '+' + l.amount });
        this.audio.sfx('coin');
      } else {
        const item = ROL.items.get(l.id);
        const ok = ROL.items.add(st.player.inv, l.id, 1);
        if (ok) {
          if (ROL.statbook) ROL.statbook.itemFound(this, l.id, 1);
          if (this.noteRunLoot) this.noteRunLoot(l.id, 1);
          ROL.ui.toast('Found ' + item.name, 'gold', 'gem');
          this.audio.sfx('pickup');
          this.spawnDamageText(this.player.x, this.player.y - 52, 0, { color: '#e8d9ff', label: item.name });
        } else {
          ROL.ui.toast('Pack is full', 'bad', 'bag');
        }
      }
      const s = l.sprite, g = l.glow;
      this.tweens.add({
        targets: g ? [s, g] : s, alpha: 0, scale: 0.2, duration: 160,
        onComplete: () => { s.destroy(); if (g) g.destroy(); }
      });
      this.loot.splice(index, 1);
      this.updateHud(true);
    }

    gainXp(amount, source) {
      if (!amount) return;
      const st = ROL.state.data;
      const levels = ROL.progress.addXp(st, amount);
      if (source) this.spawnDamageText(source.x, source.y - 58, 0, { color: '#d8c6ff', label: '+' + Math.round(amount) + ' xp' });
      if (levels > 0) {
        this.player.refreshStats();
        st.player.hp = this.player.maxHp;
        st.player.mp = this.player.maxMp;
        this.audio.sfx('level');
        this.emitBurstAt(this.player.x, this.player.y, 0xffd166, 24);
        this.showCinematic('Level ' + st.player.level);
        ROL.ui.toast('Level ' + st.player.level + ' — fully restored', 'gold', 'star');
        this.haptic('success');
        ROL.save.write(st);
        this.updateHud(true);
        ROL.ui.syncSkillbar(this.player, st);
      }
      this.updateHud(true);
    }

    restoreManaOnKill(enemy) {
      if (!this.player || this.player.dead) return 0;
      const pct = enemy && enemy.isBoss ? 0.2 : enemy && enemy.isElite ? 0.12 : 0.07;
      const gained = this.player.restoreMana(Math.max(2, Math.round(this.player.maxMp * pct)));
      if (gained > 0) {
        this.spawnDamageText(this.player.x, this.player.y - 64, gained, { label: '+' + gained + ' MP', color: '#a8d8ff' });
        this.emitBurstAt(this.player.x, this.player.y, 0x7fb8ff, 5);
      }
      return gained;
    }

    /* ---------------- skills ---------------- */
    castRune(color) {
      if (!this.player) return;
      const x = this.player.x, y = this.player.y + 20;
      const rune = this.add.image(x, y, 'rune_ring')
        .setTint(color || 0xffd9a0).setAlpha(0.9).setScale(0.35, 0.16)
        .setDepth(y - 4).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: rune, scaleX: 1.25, scaleY: 0.62, alpha: 0, angle: 45,
        duration: 520, ease: 'Cubic.easeOut', onComplete: () => rune.destroy()
      });
      const halo = this.add.image(x, y - 34, 'glow')
        .setTint(color || 0xffd9a0).setAlpha(0.5).setScale(0.5)
        .setDepth(y + 60).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: halo, alpha: 0, scale: 1.5, duration: 420, onComplete: () => halo.destroy() });
    }

    addDungeonAtmosphere(d) {
      const theme = (d && d.theme) || 'barrow';
      const fire = theme === 'crypt' || theme === 'cinder' || theme === 'fire';
      const key = fire ? 'ember' : 'dust';
      const tint = fire ? 0xff9a52
        : theme === 'void' ? 0xb79cff
        : theme === 'ice' ? 0xc8ecff
        : theme === 'sky' ? 0xffe3a0
        : theme === 'forest' ? 0xa8dfa0 : 0xc8d6e4;
      if (this.textures.exists(key)) {
        this.ambient = this.add.particles(0, 0, key, {
          x: { min: 0, max: this.arenaW },
          y: { min: 0, max: this.arenaH },
          lifespan: { min: 2800, max: 5600 },
          speedY: { min: -26, max: -8 },
          speedX: { min: -12, max: 12 },
          scale: { start: 1.1, end: 0.25 },
          alpha: { start: 0.6, end: 0 },
          frequency: 70,
          blendMode: 'ADD',
          tint
        }).setDepth(6500);
      }
      for (let i = 0; i < 8; i++) {
        const fog = this.add.image(
          Phaser.Math.Between(100, this.arenaW - 100),
          Phaser.Math.Between(120, this.arenaH - 80),
          'fog'
        ).setAlpha(0.22).setScale(3 + Math.random() * 1.4).setDepth(6400);
        this.addPulse(fog, { alpha: [0.08, 0.3], duration: 6000 + Math.random() * 4000, phase: Math.random() * 6.28 });
      }
      // drifting light pools give the halls depth and colour
      if (this.textures.exists('glow')) {
        const lightTint = fire ? 0xff9a52
          : theme === 'void' ? 0x9b7bff
          : theme === 'ice' ? 0x8fd8ff
          : theme === 'sky' ? 0xffe3a0
          : theme === 'forest' ? 0x8fce9a : 0x8fb7d8;
        for (let i = 0; i < 8; i++) {
          const lamp = this.add.image(
            Phaser.Math.Between(160, this.arenaW - 160),
            Phaser.Math.Between(160, this.arenaH - 160),
            'glow'
          ).setTint(lightTint).setAlpha(0.3).setScale(3.6 + Math.random() * 1.8)
            .setBlendMode(Phaser.BlendModes.ADD).setDepth(6350);
          this.addPulse(lamp, { alpha: [0.16, 0.4], duration: 3400 + Math.random() * 2600, phase: Math.random() * 6.28 });
        }
      }
    }

    isTouchAim() {
      return !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    }

    /* Nearest living foe, used by the touch auto-aim. */
    bestAimTarget(range) {
      if (!this.player) return null;
      let best = null;
      let bestD = range || 620;
      this.enemiesList().forEach((e) => {
        if (!e || e.dead || !e.active) return;
        const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, e.x, e.y);
        if (d < bestD) { bestD = d; best = e; }
      });
      return best;
    }

    autoAimEnabled() {
      const st = ROL.state && ROL.state.data;
      if (!st || !st.settings) return true;
      return st.settings.autoAim !== false;
    }

    getSkillAim(useFacing) {
      const p = this.player;
      /* Phones have no cursor to aim with, so targeted arts snap to the
         nearest foe when auto-aim is on. */
      if (this.isTouchAim() && this.autoAimEnabled()) {
        const target = this.bestAimTarget();
        if (target) {
          const dx = target.x - p.x;
          const dy = (target.y - 8) - p.y;
          const len = Math.hypot(dx, dy) || 1;
          const dir = new Phaser.Math.Vector2(dx / len, dy / len);
          p.facing.copy(dir);
          p.setFlipX(dir.x < -0.05);
          return { dir, point: new Phaser.Math.Vector2(target.x, target.y - 8), fromAuto: true };
        }
      }
      if (!useFacing && !this.isTouchAim()) {
        const ptr = this.input.activePointer;
        if (ptr && (ptr.x > 0 || ptr.y > 0)) {
          const wp = this.cameras.main.getWorldPoint(ptr.x, ptr.y);
          const dx = wp.x - p.x;
          const dy = wp.y - (p.y + 4);
          const len = Math.hypot(dx, dy);
          if (len > 12) {
            const dir = new Phaser.Math.Vector2(dx / len, dy / len);
            p.facing.copy(dir);
            p.setFlipX(dir.x < -0.05);
            return { dir, point: new Phaser.Math.Vector2(wp.x, wp.y), fromCursor: true };
          }
        }
      }
      const dir = p.facing.clone();
      if (dir.lengthSq() < 0.001) dir.set(0, 1);
      dir.normalize();
      return { dir, point: new Phaser.Math.Vector2(p.x + dir.x * 190, p.y + dir.y * 190), fromCursor: false };
    }

    clampAimPoint(point, max) {
      const p = this.player;
      let dx = point.x - p.x;
      let dy = point.y - (p.y + 4);
      const len = Math.hypot(dx, dy);
      if (len > max) {
        dx = (dx / len) * max;
        dy = (dy / len) * max;
      }
      if (len < 24) {
        const f = p.facing;
        dx = f.x * 24;
        dy = f.y * 24;
      }
      return new Phaser.Math.Vector2(p.x + dx, p.y + 4 + dy);
    }

    castSlot(index) {
      const st = ROL.state && ROL.state.data;
      if (!st) return false;
      const id = ROL.skills.slot(st, index);
      return id ? this.castSkill(id) : false;
    }

    castUltimate(opts) {
      const st = ROL.state && ROL.state.data;
      if (!st || !this.player || this.player.dead || this.dead) return false;
      const ult = ROL.ultimates ? ROL.ultimates.forState(st) : null;
      if (!ult) {
        ROL.ui.toast('An ultimate needs an aura. Equip one first.', 'bad', 'lock');
        this.audio.sfx('dodge');
        return false;
      }
      if (this.player.ultCd > 0) return false;
      const freeCast = this.isSafeHub();
      if (!freeCast && this.player.mp < ult.mana) {
        ROL.ui.toast('Not enough mana', 'bad', 'mana');
        this.audio.sfx('dodge');
        return false;
      }
      if (!freeCast) this.player.mp -= ult.mana;
      const auraId = ult.auraId || ult.id;
      const auraMods = ROL.forge ? ROL.forge.auraMods(st, auraId) : { dmg: 1, cd: 1, radius: 1 };
      this.player.ultCd = ult.cd * auraMods.cd;
      const type = ult.dmgType || 'magic';
      const info = ROL.damage.info(type);
      const color = ROL.spellfx ? ROL.spellfx.tintOf(ult, '#ffd9a0') : info.spark || 0xffd9a0;
      const hex = '#' + color.toString(16).padStart(6, '0');
      const aim = this.getSkillAim(!!(opts && opts.fromUI));
      const crit = Math.random() < this.player.stats.crit;
      const dmg = ROL.spells.power(st, ult) * (ult.dmg || 1) * auraMods.dmg * (crit ? 1.85 : 1);
      /* The aura's forge rank widens the ultimate's footprint as well as its
         damage, without changing what the ability looks like. */
      const ultFx = Object.assign({}, ult, {
        radius: (ult.radius || 0) * auraMods.radius,
        range: (ult.range || 0) * (1 + (auraMods.radius - 1) * 0.5)
      });

      this.audio.sfx('skill');
      this.haptic('heavy');
      this.castRune(color);
      this.cameras.main.shake(260, 0.008);
      this.flashScreen(hex);
      this.spawnDamageText(this.player.x, this.player.y - 68, 0, { color: '#ffe6a8', label: ult.name });
      ROL.ui.toast('<b>' + ult.name + '</b>', 'gold', 'spark');
      this.castEffect(ultFx, {
        dmg, crit, type, aim, color: hex,
        pierce: (this.player.stats.armorPen || 0), ultimate: true
      });
      this.updateHud(true);
      return true;
    }

    /* Elyria is a safe training ground: arts can be tested on the dummies
       without draining the caster's mana. Combat scenes keep the normal cost. */
    isSafeHub() {
      return !!(this.sys && this.sys.settings && this.sys.settings.key === 'Elyria');
    }

    quickPotion() {
      if (this.uiBlocked() || !this.player || this.player.dead) return false;
      if (this.player.potionCd > 0) {
        ROL.ui.toast('The potion is still cooling down', 'bad', 'flask');
        return false;
      }
      if (!this.state || !ROL.items.has(this.state.player.inv, 'potion_hp')) {
        ROL.ui.toast('No health potions left', 'bad', 'flask');
        return false;
      }
      if (!ROL.ui.consumeItem('potion_hp')) return false;
      this.player.potionCd = POTION_CD;
      this.haptic('soft');
      this.updateHud(true);
      return true;
    }

    castSkill(id, opts) {
      const st = ROL.state && ROL.state.data;
      const sk = ROL.skills.get(id);
      if (!sk || !this.player || this.player.dead || this.dead || !st) return false;
      if (!ROL.skills.isOwned(st, id)) {
        ROL.ui.toast('Learn this codex before casting it', 'bad', 'lock');
        return false;
      }
      const cd = this.player.skillsCd[id] || 0;
      if (cd > 0) return false;
      const freeCast = this.isSafeHub();
      if (!freeCast && this.player.mp < sk.mana) {
        ROL.ui.toast('Not enough mana', 'bad', 'mana');
        this.audio.sfx('dodge');
        return false;
      }
      if (!freeCast) this.player.mp -= sk.mana;
      const forgeMods = ROL.forge ? ROL.forge.skillMods(st, id) : { cd: 1 };
      this.player.skillsCd[id] = sk.cd * forgeMods.cd;
      this.audio.sfx('skill');
      this.haptic('soft');

      const aim = this.getSkillAim(!!(opts && opts.fromUI));
      const type = sk.dmgType || 'physical';
      const crit = Math.random() < this.player.stats.crit;
      /* Damage is the spell's own coefficient times spell power from the
         caster's attributes and rank. Weapon rarity never enters this. */
      const dmg = ROL.spells.power(st, sk) * (sk.dmg || 0) * (crit ? 1.85 : 1);
      const color = ROL.spellfx ? ROL.spellfx.tintOf(sk, '#ffd9a0') : 0xffd9a0;
      this.castRune(color);
      this.castEffect(sk, {
        dmg, crit, type, aim, color: sk.color,
        pierce: (this.player.stats.armorPen || 0)
      });
      this.updateHud(true);
      return true;
    }

    /* Legacy name kept so older saves and preview code keep working. */
    castTreeSkill(sk, o) {
      if (!sk || !o) return;
      this.castEffect(sk, o);
    }

    /* Applies one spell's mechanics and hands the drawing to ROL.spellfx.
       Every shape has its own hit pattern; none of them is a placeholder. */
    castEffect(sk, o) {
      const p = this.player;
      if (!p || p.dead || !sk) return;
      const st = ROL.state.data;
      const aim = o.aim || this.getSkillAim(false);
      const dir = aim.dir;
      const angle = Math.atan2(dir.y, dir.x);
      const shape = sk.shape || 'nova';
      const type = o.type || sk.dmgType || 'physical';
      const info = ROL.damage.info(type);
      const spark = o.crit ? 0xffd166 : (ROL.spellfx ? ROL.spellfx.tintOf(sk, '#ffd9a0') : info.spark);
      const colorText = o.crit ? '#ffd166' : info.color;
      const dmg = o.dmg || 0;
      const pierce = o.pierce || 0;
      const skillTag = o.ultimate ? 'ultimate' : (sk.id || 'skill');
      const fxKey = ROL.spellfx ? ROL.spellfx.projectileTexture(sk) : null;
      const later = (ms, fn) => this.time.delayedCall(ms, () => {
        if (this.dead || !this.scene.isActive() || !this.player || this.player.dead) return;
        fn();
      });
      const strike = (e, amount, fx, fy) => {
        if (!e || e.dead || !e.active || amount <= 0) return 0;
        const applied = e.takeDamage(amount, { crit: o.crit, type, fromX: fx == null ? p.x : fx, fromY: fy == null ? p.y : fy, pierce, skill: skillTag, ultimate: !!o.ultimate });
        if (applied > 0) {
          this.spawnDamageText(e.x, e.y - 40, applied, { crit: o.crit, color: colorText });
          this.emitBurstAt(e.x, e.y, spark, o.crit ? 10 : 6);
        }
        return applied;
      };
      const slow = (e) => {
        if (e && e.applySlow && sk.slow) e.applySlow(1 - sk.slow, sk.slowMs || 1800);
      };

      let toX = null, toY = null;
      if (['ground', 'meteor', 'field', 'cloud', 'vortex', 'rain'].includes(shape)) {
        const pt = this.clampAimPoint(aim.point, sk.range || 460);
        toX = pt.x; toY = pt.y;
      }
      if (shape === 'dash') {
        const pt = this.clampAimPoint(aim.point, sk.range || 240);
        toX = pt.x; toY = pt.y;
      }
      if (shape === 'execute') {
        let best = null, bestD = sk.range || 190;
        this.enemiesList().forEach((e) => {
          const d = Phaser.Math.Distance.Between(p.x, p.y, e.x, e.y);
          if (d < bestD) { bestD = d; best = e; }
        });
        toX = best ? best.x : p.x + dir.x * 90;
        toY = best ? best.y : p.y + dir.y * 90;
      }

      if (ROL.spellfx) {
        ROL.spellfx.visual(this, sk, {
          x: p.x, y: p.y, angle, crit: o.crit, color: o.color,
          toX, toY
        });
      }

      switch (shape) {
        case 'bolt': {
          this.spawnPlayerProjectile(
            p.x + dir.x * 24, p.y + 2 + dir.y * 24, angle, dmg,
            { speed: sk.speed || 620, type, crit: o.crit, tint: spark, pierce, skill: skillTag, ultimate: !!o.ultimate,
              texture: fxKey, scale: 1.25, aoe: sk.aoe || 40, trailKey: fxKey }
          );
          break;
        }
        case 'lance': {
          this.spawnPlayerProjectile(
            p.x + dir.x * 26, p.y + 2 + dir.y * 26, angle, dmg,
            { speed: sk.speed || 900, type, crit: o.crit, tint: spark, pierce: 99,
              texture: fxKey, scale: 1.5, aoe: 18, rotate: true, trailKey: fxKey, radius: 16 }
          );
          break;
        }
        case 'multi': {
          const count = sk.count || 3;
          const spread = sk.spread || 0.14;
          for (let i = 0; i < count; i++) {
            const a = angle + (i - (count - 1) / 2) * spread;
            this.spawnPlayerProjectile(
              p.x + Math.cos(a) * 22, p.y + 2 + Math.sin(a) * 22, a, dmg,
              { speed: sk.speed || 700, type, crit: o.crit, tint: spark, pierce, skill: skillTag, ultimate: !!o.ultimate,
                texture: fxKey, scale: 0.9, aoe: sk.aoe || 26, trailKey: fxKey }
            );
          }
          break;
        }
        case 'nova':
        case 'quake':
        case 'guard': {
          const radius = sk.radius || 120;
          if (dmg > 0) {
            this.hitEnemiesInCircle(p.x, p.y + 8, radius, dmg, {
              crit: o.crit, type, color: colorText, fromX: p.x, fromY: p.y, pierce, skill: skillTag, ultimate: !!o.ultimate
            });
            this.enemiesList().forEach((e) => {
              if (Phaser.Math.Distance.Between(p.x, p.y, e.x, e.y) <= radius + 14) slow(e);
            });
          }
          if (sk.heal) this.healPlayer(sk.heal);
          this.cameras.main.shake(shape === 'quake' ? 200 : 110, 0.004);
          break;
        }
        case 'cone': {
          const range = sk.range || 190;
          const spread = sk.spread || 0.9;
          if (dmg > 0) this.hitEnemiesInCone(p.x, p.y + 6, angle, range, spread, dmg, {
            crit: o.crit, type, color: colorText, pierce, skill: skillTag, ultimate: !!o.ultimate
          });
          this.cameras.main.shake(70, 0.002);
          break;
        }
        case 'wave': {
          const steps = 5;
          const seen = new Set();
          for (let i = 0; i < steps; i++) {
            later(i * 70, () => {
              const cx = p.x + Math.cos(angle) * (50 + i * 62);
              const cy = p.y + 8 + Math.sin(angle) * (50 + i * 62);
              this.enemiesList().forEach((e) => {
                if (seen.has(e)) return;
                if (Phaser.Math.Distance.Between(cx, cy, e.x, e.y) > 64) return;
                seen.add(e);
                strike(e, dmg, cx, cy);
                slow(e);
              });
            });
          }
          break;
        }
        case 'rain': {
          const count = sk.count || 8;
          const radius = sk.radius || 190;
          const points = [];
          for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const d = Math.random() * radius;
            points.push({ x: (toX || p.x) + Math.cos(a) * d, y: (toY || p.y) + Math.sin(a) * d });
          }
          for (let i = 0; i < count; i++) {
            later(i * (sk.interval ? sk.interval * 1000 : 80), () => {
              const pt = points[i];
              this.hitEnemiesInCircle(pt.x, pt.y, 62, dmg * 0.95, {
                crit: o.crit, type, color: colorText, fromX: pt.x, fromY: pt.y, pierce, skill: skillTag, ultimate: !!o.ultimate
              });
              this.enemiesList().forEach((e) => {
                if (Phaser.Math.Distance.Between(pt.x, pt.y, e.x, e.y) < 76) slow(e);
              });
            });
          }
          break;
        }
        case 'spikes': {
          const range = sk.range || 320;
          const count = sk.count || 6;
          const counts = new Map();
          for (let i = 0; i < count; i++) {
            const d = 36 + (range / count) * i;
            const ix = p.x + Math.cos(angle) * d;
            const iy = p.y + 6 + Math.sin(angle) * d;
            later(i * 55, () => {
              this.enemiesList().forEach((e) => {
                if (Phaser.Math.Distance.Between(ix, iy, e.x, e.y) > 48) return;
                const n = counts.get(e) || 0;
                counts.set(e, n + 1);
                strike(e, dmg * (n === 0 ? 1 : 0.45), ix, iy);
                slow(e);
              });
              this.emitBurstAt(ix, iy, spark, 6);
            });
          }
          break;
        }
        case 'chain': {
          let fromX = p.x, fromY = p.y;
          let amount = dmg;
          const hitSet = new Set();
          const jumps = sk.jumps || 4;
          const falloff = sk.falloff || 0.85;
          for (let i = 0; i < jumps; i++) {
            let target = null, bestD = i === 0 ? (sk.range || 360) : 280;
            this.enemiesList().forEach((e) => {
              if (hitSet.has(e)) return;
              const d = Phaser.Math.Distance.Between(fromX, fromY, e.x, e.y);
              if (d < bestD) { bestD = d; target = e; }
            });
            if (!target) break;
            hitSet.add(target);
            if (ROL.spellfx) ROL.spellfx.arc(this, fromX, fromY, target.x, target.y, spark);
            strike(target, amount, fromX, fromY);
            this.cameras.main.shake(60, 0.002);
            fromX = target.x; fromY = target.y;
            amount *= falloff;
          }
          break;
        }
        case 'beam': {
          const range = sk.range || 620;
          const ex = p.x + Math.cos(angle) * range;
          const ey = p.y + Math.sin(angle) * range;
          if (dmg > 0) {
            this.hitEnemiesInLine(p.x, p.y, ex, ey, sk.width || 46, dmg, {
              crit: o.crit, type, color: colorText, pierce, skill: skillTag, ultimate: !!o.ultimate
            });
            if (sk.healRatio && this._lastHitTotal) this.healPlayer(this._lastHitTotal * sk.healRatio / this.player.maxHp);
          }
          this.cameras.main.shake(120, 0.003);
          break;
        }
        case 'dash': {
          const fromX = p.x, fromY = p.y;
          p.setPosition(toX, toY);
          if (p.body) p.body.reset(toX, toY);
          p.setDepth(p.y + 36);
          if (p.shadow) p.shadow.setPosition(p.x, p.y + 34);
          if (p.aura) p.aura.setPosition(p.x, p.y + 6);
          p.invuln = Math.max(p.invuln, 0.28);
          this.hitEnemiesInCircle(toX, toY + 6, sk.radius || 88, dmg, {
            crit: o.crit, type, color: colorText, fromX, fromY, pierce, skill: skillTag, ultimate: !!o.ultimate
          });
          this.enemiesList().forEach((e) => {
            if (Phaser.Math.Distance.Between(toX, toY, e.x, e.y) <= (sk.radius || 88) + 14) slow(e);
          });
          this.cameras.main.shake(100, 0.004);
          break;
        }
        case 'barrier': {
          if (sk.heal) this.healPlayer(sk.heal);
          const shield = Math.round(this.player.maxHp * (sk.shield || 0.3));
          this.player.shield = Math.max(this.player.shield || 0, shield);
          this.player.shieldUntil = this.time.now + (sk.duration || 6) * 1000;
          this.spawnDamageText(p.x, p.y - 58, 0, { color: '#bdefff', label: '+' + shield + ' shield' });
          this.spawnDamageText(p.x, p.y - 78, 0, { color: '#dff6ff', label: (sk.duration || 6) + 's' });
          this.audio.sfx('heal');
          break;
        }
        case 'heal': {
          this.healPlayer(sk.heal || 0.2);
          this.audio.sfx('heal');
          break;
        }
        case 'vortex': {
          const radius = sk.radius || 180;
          const duration = sk.duration || 2.6;
          const interval = sk.interval || 0.35;
          const ticks = Math.max(1, Math.floor(duration / interval));
          for (let i = 0; i < ticks; i++) {
            later(i * interval * 1000 + 120, () => {
              this.hitEnemiesInCircle(toX, toY, radius, dmg, {
                crit: o.crit, type, color: colorText, fromX: toX, fromY: toY, pierce, skill: skillTag, ultimate: !!o.ultimate
              });
              this.enemiesList().forEach((e) => {
                const d = Phaser.Math.Distance.Between(toX, toY, e.x, e.y);
                if (d > radius || d < 4) return;
                const pull = Math.min(sk.pull || 120, d * 0.22);
                e.x += ((toX - e.x) / d) * pull * 0.35;
                e.y += ((toY - e.y) / d) * pull * 0.35;
                slow(e);
              });
            });
          }
          break;
        }
        case 'orbit': {
          const duration = sk.duration || 4;
          const interval = 0.42;
          const ticks = Math.max(1, Math.floor(duration / interval));
          for (let i = 0; i < ticks; i++) {
            later(i * interval * 1000 + 140, () => {
              this.hitEnemiesInCircle(p.x, p.y + 6, (sk.radius || 64) + 44, dmg * 0.55, {
                crit: o.crit, type, color: colorText, fromX: p.x, fromY: p.y, pierce, skill: skillTag, ultimate: !!o.ultimate
              });
              this.enemiesList().forEach((e) => {
                if (Phaser.Math.Distance.Between(p.x, p.y, e.x, e.y) <= (sk.radius || 64) + 50) slow(e);
              });
            });
          }
          break;
        }
        case 'meteor': {
          later(sk.delay || 520, () => {
            this.hitEnemiesInCircle(toX, toY, sk.radius || 120, dmg, {
              crit: o.crit, type, color: colorText, fromX: toX, fromY: toY, pierce, skill: skillTag, ultimate: !!o.ultimate
            });
            this.emitBurstAt(toX, toY, spark, 28);
            this.cameras.main.shake(230, 0.008);
            this.flashScreen('#' + (spark >>> 0).toString(16).padStart(6, '0').slice(-6));
          });
          break;
        }
        case 'execute': {
          let target = null, bestD = 80;
          this.enemiesList().forEach((e) => {
            const d = Phaser.Math.Distance.Between(toX, toY, e.x, e.y);
            if (d < bestD) { bestD = d; target = e; }
          });
          const isLow = target && target.hp / target.maxHp < 0.3;
          this.hitEnemiesInCircle(toX, toY, sk.radius || 70, dmg * (isLow ? 2 : 1), {
            crit: o.crit, type, color: colorText, fromX: p.x, fromY: p.y, pierce, skill: skillTag, ultimate: !!o.ultimate
          });
          this.cameras.main.shake(150, 0.006);
          break;
        }
        case 'field':
        case 'cloud': {
          const radius = sk.radius || 120;
          const duration = sk.duration || 3.2;
          const interval = sk.interval || 0.5;
          const ticks = Math.max(1, Math.floor(duration / interval));
          for (let i = 0; i < ticks; i++) {
            later(i * interval * 1000 + 100, () => {
              this.hitEnemiesInCircle(toX, toY, radius, dmg, {
                crit: o.crit, type, color: colorText, fromX: toX, fromY: toY, pierce, skill: skillTag, ultimate: !!o.ultimate
              });
              this.enemiesList().forEach((e) => {
                if (Phaser.Math.Distance.Between(toX, toY, e.x, e.y) <= radius + 10) slow(e);
              });
            });
          }
          break;
        }
        case 'ground': {
          later(sk.delay || 450, () => {
            this.hitEnemiesInCircle(toX, toY, sk.radius || 110, dmg, {
              crit: o.crit, type, color: colorText, fromX: toX, fromY: toY, pierce, skill: skillTag, ultimate: !!o.ultimate
            });
            this.cameras.main.shake(160, 0.006);
          });
          break;
        }
        default: {
          this.hitEnemiesInCircle(p.x, p.y + 8, sk.radius || 110, dmg, {
            crit: o.crit, type, color: colorText, fromX: p.x, fromY: p.y, pierce, skill: skillTag, ultimate: !!o.ultimate
          });
        }
      }
    }

    healPlayer(fraction) {
      if (!fraction) return 0;
      const healed = this.player.heal(this.player.maxHp * fraction);
      if (healed > 0) {
        this.spawnDamageText(this.player.x, this.player.y - 54, healed, { color: '#8ef0b4', label: '+' + Math.round(healed) });
        this.emitBurstAt(this.player.x, this.player.y, 0x8ef0b4, 10);
      }
      return healed;
    }

    /* Basic attacks animate before they connect: melee winds up, bows draw,
       staves charge, then the hit lands on the contact frame. */
    /* Pick the enemy the shot should follow. At release time the target has
       already moved during the wind-up, so re-aim from the player's current
       position instead of firing along the angle captured on key press. */
    shotTarget(p, range, angle) {
      let best = null, bestScore = Infinity;
      this.enemiesList().forEach((e) => {
        if (!e || e.dead || !e.active) return;
        const d = Phaser.Math.Distance.Between(p.x, p.y, e.x, e.y);
        if (d > range || d < 1) return;
        const a = Phaser.Math.Angle.Between(p.x, p.y, e.x, e.y);
        const off = Math.abs(Phaser.Math.Angle.Wrap(a - angle));
        const score = d + off * 140;
        if (score < bestScore) { bestScore = score; best = e; }
      });
      return best;
    }

    leadAngle(p, target, speed) {
      if (!target) return 0;
      const d = Phaser.Math.Distance.Between(p.x, p.y, target.x, target.y);
      const travel = Math.min(1.1, d / Math.max(1, speed));
      const body = target.body;
      const vx = (body && body.velocity && body.velocity.x) || 0;
      const vy = (body && body.velocity && body.velocity.y) || 0;
      return Phaser.Math.Angle.Between(p.x, p.y, target.x + vx * travel * 0.9, target.y + vy * travel * 0.9);
    }

    weaponAttack(p, style, dir, angle, dmg, crit, animInfo) {
      if (ROL.spellfx) ROL.spellfx.ensure(this);
      const info = ROL.damage.info(style.dmgType || (style.scale === 'magic' ? 'arcane' : 'physical'));
      const spark = style.tint || info.spark;
      const type = style.dmgType || 'physical';
      const pierce = p.stats.armorPen || 0;
      const contact = (animInfo && animInfo.contactMs) || 100;
      const px = p.x + dir.x * 20;
      const py = p.y + 4 + dir.y * 20;
      if (style.ranged && style.scale === 'magic') {
        /* staff: the hero raises and charges the staff, the orb gathers
           energy, then the bolt leaves the staff tip on the release frame */
        const charge = this.add.image(px, py - 22, 'fx_rune').setTint(spark).setScale(0.45).setDepth(p.y + 70).setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({ targets: charge, scale: 1.25, alpha: 0, angle: 120, duration: Math.max(220, contact + 120), ease: 'Quad.easeIn', onComplete: () => charge.destroy() });
        if (ROL.spellfx) ROL.spellfx.burst(this, px, py - 18, spark, 4, { sprite: 'fx_rune', dist: 14, dur: 300 });
        this.audio.sfx('swing');
        this.time.delayedCall(contact, () => {
          if (this.dead || p.dead || !this.scene.isActive()) return;
          const speed = style.speed || 720;
          const target = this.shotTarget(p, (style.range || 520) * 1.15, angle);
          const shotAngle = target ? this.leadAngle(p, target, speed) : angle;
          this.spawnPlayerProjectile(
            p.x + Math.cos(shotAngle) * 22, p.y + 2 + Math.sin(shotAngle) * 22, shotAngle, dmg * (crit ? 1.85 : 1),
            { speed, type, crit, tint: spark, pierce, texture: 'fx_rune', scale: 1.1, aoe: 34, trailKey: 'fx_rune',
              homing: 4.8, target }
          );
          this.cameras.main.shake(40, 0.001);
        });
        return;
      }

      if (style.ranged) {
        /* bow: raise, nock, draw the string, release the arrow */
        const draw = this.add.image(p.x, p.y + 2, 'fx_arrow').setTint(spark).setScale(0.7).setDepth(p.y + 70);
        draw.setRotation(angle);
        draw.setAlpha(0.25);
        this.tweens.add({ targets: draw, x: p.x - dir.x * 4, alpha: 0.95, duration: Math.max(120, contact - 60), ease: 'Quad.easeOut' });
        this.audio.sfx('swing');
        this.time.delayedCall(contact, () => {
          if (draw && draw.active) draw.destroy();
          if (this.dead || p.dead || !this.scene.isActive()) return;
          const speed = style.speed || 820;
          const target = this.shotTarget(p, (style.range || 560) * 1.15, angle);
          const shotAngle = target ? this.leadAngle(p, target, speed) : angle;
          this.spawnPlayerProjectile(
            p.x + Math.cos(shotAngle) * 24, p.y + 2 + Math.sin(shotAngle) * 24, shotAngle, dmg * (crit ? 1.85 : 1),
            { speed, type, crit, tint: spark, pierce, texture: 'fx_arrow', scale: 1, aoe: 26, rotate: false, trailKey: 'fx_dot', radius: 10 }
          );
        });
        return;
      }

      /* melee: windup, swing, hit, return — no teleporting, the frames carry it */
      this.time.delayedCall(contact, () => {
        if (this.dead || p.dead || !this.scene.isActive()) return;
        this.playerSlash(p.x, p.y + 8, angle, p.swingSide);
        const hitX = p.x + dir.x * (style.reach || 34);
        const hitY = p.y + 8 + dir.y * ((style.reach || 34) - 4);
        const slash = this.add.image(hitX, hitY, 'fx_slash').setTint(spark).setDepth(p.y + 80).setBlendMode(Phaser.BlendModes.ADD);
        slash.setRotation(angle).setScale(1.1, 1);
        this.tweens.add({ targets: slash, scaleX: 1.6, scaleY: 1.35, alpha: 0, duration: 200, ease: 'Quad.easeOut', onComplete: () => slash.destroy() });
        this.hitEnemiesInCircle(hitX, hitY, style.arc || 46, dmg * (crit ? 1.85 : 1), {
          crit, type: 'physical', fromX: p.x, fromY: p.y, pierce
        });
        this.audio.sfx('hit');
      });
    }

    /* ---------------- presentation ---------------- */
    showCinematic(text) {
      ROL.ui.cinematic(text);
    }

    flashScreen(color) {
      ROL.ui.flash(color);
    }

    updateHud(force) {
      if (this.hudT > 0 && !force) return;
      this.hudT = 0.12;
      ROL.ui.updateHUD();
      ROL.ui.updateCooldowns(this.player);
    }

    setBoss(enemy) {
      this.bossRef = enemy;
      if (enemy) ROL.ui.setBoss(enemy.def.name, enemy.hp / enemy.maxHp);
    }

    poke() {}
  }

  /* ============================ BOOT ============================ */
  class BootScene extends Phaser.Scene {
    constructor() { super('Boot'); }
    create() {
      if (!this.textures.exists('ground')) ROL.textures.build(this);
      this.scene.start(ROL.ElyriaScene ? 'Elyria' : 'World');
    }
  }

  /* ============================ WORLD ============================ */
  class WorldScene extends CombatScene {
    constructor() { super('World'); }

    create() {
      this.rol = ROL;
      this.audio = ROL.audio;
      this.dead = false;
      this.state = ROL.state.data;
      const w = ROL.world;
      this.arenaW = w.WIDTH;
      this.arenaH = w.HEIGHT;
      this.hudT = 0;
      this.saveT = 0;
      this.regionT = 0;
      this.lastRegion = null;
      this.shrineCd = {};
      this.interactTarget = null;
      this.interactT = 0;
      this.spawnPoints = [];

      this.physics.world.setBounds(0, 0, w.WIDTH, w.HEIGHT);
      this.cameras.main.setBounds(0, 0, w.WIDTH, w.HEIGHT);
      this.cameras.main.setBackgroundColor('#111a15');

      this.add.image(0, 0, 'ground').setOrigin(0, 0).setDepth(-1000);

      // world props
      this.blockers = this.physics.add.staticGroup();
      this.foliage = [];
      w.props.forEach((p) => this.addProp(p));

      // portals
      this.portalObjs = [];
      w.portals.forEach((p) => this.addPortal(p));

      // shrines
      this.shrineObjs = [];
      w.shrines.forEach((s) => {
        const img = this.add.image(s.x, s.y, 'shrine').setOrigin(0.5, 0.9).setDepth(s.y);
        const glow = this.add.image(s.x, s.y - 34, 'glow').setTint(0xffc978).setAlpha(0.25).setScale(0.7).setDepth(s.y - 1);
        this.addPulse(glow, { alpha: [0.25, 0.45], scale: [0.7, 0.9], duration: 2200 });
        this.shrineObjs.push({ data: s, img, glow });
      });

      // npcs
      this.npcObjs = [];
      w.npcs.forEach((n) => {
        const img = this.add.image(n.x, n.y, n.tex).setOrigin(0.5, 0.9).setDepth(n.y);
        const marker = this.add.text(n.x, n.y - 96, '◆', { fontFamily: 'serif', fontSize: '14px', color: '#e3b667' })
          .setOrigin(0.5).setAlpha(0.75).setDepth(n.y + 1);
        this.addPulse(marker, { alpha: [0.75, 0.35], y: [0, -6], duration: 1700 });
        const nameTag = this.add.text(n.x, n.y - 78, ROL.lang ? ROL.lang.t(n.name) : n.name, {
          fontFamily: 'Cormorant Garamond, serif', fontSize: '13px', color: '#e8dfcb'
        }).setOrigin(0.5).setAlpha(0.55).setDepth(n.y + 1);
        this.npcObjs.push({ data: n, img, marker, nameTag });
      });

      // player
      const px = this.state.player.pos && this.state.player.pos.x ? this.state.player.pos.x : w.playerStart.x;
      const py = this.state.player.pos && this.state.player.pos.y ? this.state.player.pos.y : w.playerStart.y;
      this.player = new ROL.Player(this, px, py, this.state);
      this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
      this.fitCamera();
      this.scale.on('resize', this.onResize, this);
      this.events.once('shutdown', () => this.scale.off('resize', this.onResize, this));

      // enemies
      this.enemies = this.add.group();
      this.spawnPoints = w.spawns.map((s) => ({ ...s, alive: false, timer: 0, enemy: null }));
      this.spawnPoints.forEach((s) => this.spawnFromPoint(s));

      this.physics.add.collider(this.player, this.blockers);
      this.physics.add.collider(this.enemies, this.blockers);
      this.physics.add.collider(this.enemies, this.enemies);

      // input
      this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,J,K,R,Q,H,SHIFT,E,SPACE,ONE,TWO,THREE,FOUR');
      this.input.on('pointerdown', (p, over) => {
        if (this.dead) return;
        if (p.rightButtonDown()) return;
        this.doAttack();
      });

      ROL.ui.bindScene(this);
      ROL.ui.syncSkillbar(this.player, this.state);
      ROL.ui.updateHUD();
      ROL.ui.setLocation(w.regionAt(px, py).name);
      ROL.ui.clearBoss();
      this.cameras.main.fadeIn(500, 4, 6, 10);

      this.bindActionBus();
      this.setupCommon();
      this.lastRegion = w.regionAt(px, py).id;
      this.updateInteract();

      if (!this.state.flags.seenIntro) {
        this.state.flags.seenIntro = true;
        this.time.delayedCall(700, () => this.showCinematic('Emberfall'));
      }
      ROL.save.write(this.state);
    }

    setupCommon() {
      this.time.addEvent({ delay: 25000, loop: true, callback: () => this.autosave() });
      this.events.once('shutdown', () => { ROL.ui.setInteract(null); ROL.ui.clearBoss(); });
    }

    autosave() {
      if (!this.state) return;
      if (this.player) this.state.player.pos = { x: Math.round(this.player.x), y: Math.round(this.player.y) };
      ROL.save.write(this.state);
    }

    bindActionBus() {
      if (this._busHandler) ROL.bus.off('action', this._busHandler);
      this._busHandler = (action) => {
        if (!this.scene.isActive()) return;
        if (action === 'attack') this.doAttack();
        else if (action === 'dash') this.doDash();
        else if (action === 'potion') this.quickPotion();
        else if (action === 'ultimate') this.castUltimate({ fromUI: true });
        else if (action === 'interact') this.doInteract();
        else if (action.startsWith('skill-ui:')) this.castSkill(action.split(':')[1], { fromUI: true });
        else if (action.startsWith('skill:')) this.castSkill(action.split(':')[1]);
      };
      ROL.bus.on('action', this._busHandler);
      this.events.once('shutdown', () => { ROL.bus.off('action', this._busHandler); });
    }

    addProp(p) {
      const img = this.add.image(p.x, p.y, p.type).setOrigin(0.5, 0.9).setDepth(p.y);
      if (p.scale) img.setScale(p.scale);
      if (p.flip) img.setFlipX(true);
      if (p.type === 'tree_a' || p.type === 'tree_b') {
        this.foliage.push({ img, x: p.x, y: p.y, scale: p.scale || 1 });
      }
      // Foliage stays still: hundreds of looping tweens are far too costly on
      // low-end phones, and a static canopy reads just as well.
      if (p.glow) {
        const g = this.add.image(p.x, p.y - 8, 'glow').setTint(p.light || 0xff8a4c).setAlpha(0.28).setScale(1.1).setDepth(p.y - 1);
        this.addPulse(g, { alpha: [0.28, 0.42], scale: [1.1, 1.25], duration: 1300 });
      }
      if (p.solid) {
        const z = this.add.zone(p.x, p.y - (p.solid.oy || 8) - p.solid.h / 2 + 4, p.solid.w, p.solid.h);
        this.physics.add.existing(z, true);
        this.blockers.add(z);
      }
    }

    addPortal(p) {
      const glow = this.add.image(p.x, p.y - 40, 'glow').setTint(p.color).setAlpha(0.32).setScale(1.6).setDepth(p.y - 2);
      const img = this.add.image(p.x, p.y, 'portal').setOrigin(0.5, 0.92).setTint(p.color).setDepth(p.y);
      img.setAlpha(0.95);
      this.addPulse(img, { scale: [1, 1.04], alpha: [0.95, 0.8], duration: 1800 });
      this.addPulse(glow, { alpha: [0.32, 0.5], scale: [1.6, 1.85], duration: 2400 });
      const label = this.add.text(p.x, p.y + 14, ROL.lang ? ROL.lang.t(p.name) : p.name, {
        fontFamily: 'Cormorant Garamond, serif', fontSize: '15px', color: '#e9e0cd'
      }).setOrigin(0.5).setAlpha(0.75).setDepth(p.y + 1);
      this.portalObjs.push({ data: p, img, glow, label });
    }

    spawnFromPoint(s) {
      const e = new ROL.Enemy(this, s.x + Phaser.Math.Between(-20, 20), s.y + Phaser.Math.Between(-16, 16), s.type, s.level);
      e.spawnPoint = s;
      this.enemies.add(e);
      s.alive = true;
      s.enemy = e;
      s.timer = 0;
      return e;
    }

    doAttack() {
      if (this.uiBlocked() || this.player.dead) return;
      this.player.attack(this.enemiesList());
    }

    doDash() {
      if (this.uiBlocked() || this.player.dead) return;
      this.player.dash();
    }

    quickPotion() {
      return super.quickPotion();
    }

    doInteract() {
      if (!this.interactTarget) return;
      const t = this.interactTarget;
      if (t.kind === 'npc') ROL.ui.showDialog(t.data);
      else if (t.kind === 'portal') ROL.ui.showPortal(t.data);
      else if (t.kind === 'shrine') this.useShrine(t);
    }

    useShrine(t) {
      const now = this.time.now;
      if ((this.shrineCd[t.data.id] || 0) > now) {
        ROL.ui.toast('The shrine is still quiet', 'bad', 'spark');
        return;
      }
      this.shrineCd[t.data.id] = now + 45000;
      const hp = this.player.heal(this.player.maxHp * 0.55);
      const mp = this.player.restoreMana(this.player.maxMp * 0.55);
      this.audio.sfx('heal');
      this.emitBurstAt(t.data.x, t.data.y - 30, 0xffd166, 20);
      ROL.ui.toast(`Shrine restored ${Math.round(hp)} health, ${Math.round(mp)} mana`, 'good', 'spark');
      this.updateHud(true);
    }

    uiBlocked() {
      return ROL.ui.isOpen() || this.dead;
    }

    fadeFoliage(dt) {
      if (!this.foliage) return;
      const px = this.player.x, py = this.player.y;
      for (let i = 0; i < this.foliage.length; i++) {
        const f = this.foliage[i];
        const dz = f.img.depth;
        // Only canopies that render above the hero can hide him.
        if (dz < py + 10) {
          if (f.img.alpha !== 1) f.img.alpha += (1 - f.img.alpha) * Math.min(1, dt * 10);
          continue;
        }
        const cy = f.y - 48 * f.scale;
        const dx = px - f.x, dy = py - cy;
        const r = 70 * f.scale;
        const near = dx * dx + dy * dy < r * r;
        const target = near ? 0.45 : 1;
        if (Math.abs(f.img.alpha - target) > 0.01) {
          f.img.alpha += (target - f.img.alpha) * Math.min(1, dt * 10);
        }
      }
    }

    updateInteract() {
      if (!this.player) return;
      const px = this.player.x, py = this.player.y;
      let best = null, bestD = 92;
      this.npcObjs.forEach((n) => {
        const d = Phaser.Math.Distance.Between(px, py, n.data.x, n.data.y);
        if (d < bestD) { bestD = d; best = { kind: 'npc', data: n.data, label: 'Speak with ' + n.data.name }; }
      });
      this.portalObjs.forEach((p) => {
        const d = Phaser.Math.Distance.Between(px, py, p.data.x, p.data.y - 30);
        if (d < bestD) { bestD = d; best = { kind: 'portal', data: p.data, label: 'Enter ' + p.data.name }; }
      });
      this.shrineObjs.forEach((s) => {
        const d = Phaser.Math.Distance.Between(px, py, s.data.x, s.data.y - 20);
        if (d < bestD) { bestD = d; best = { kind: 'shrine', data: s.data, label: s.data.name }; }
      });
      this.interactTarget = best;
      const label = best ? best.label : null;
      if (label !== this._interactLabel) {
        this._interactLabel = label;
        ROL.ui.setInteract(label);
      }
    }

    onEnemyDeath(enemy) {
      this.restoreManaOnKill(enemy);
      const def = enemy.def;
      const st = this.state;
      this.gainXp(enemy.xpReward, enemy);
      const gm = Phaser.Math.Between(enemy.goldRange[0], enemy.goldRange[1]);
      const coins = Phaser.Math.Between(2, 4);
      for (let i = 0; i < coins; i++) this.spawnCoin(enemy.x, enemy.y, Math.max(1, Math.round(gm / coins)));
      (def.loot || []).forEach((l) => {
        if (Math.random() < l.chance) this.spawnItemDrop(enemy.x, enemy.y, l.id);
      });
      if (ROL.loot && !def.boss) {
        ROL.loot.roll('normal', { level: enemy.level || st.player.level || 1, tag: def.tag }).forEach((id) => {
          this.spawnItemDrop(enemy.x + Phaser.Math.Between(-18, 18), enemy.y + Phaser.Math.Between(-10, 10), id);
        });
      }
      if (def.boss) {
        st.flags.bosses[def.id] = true;
        if (ROL.statbook) ROL.statbook.kill(this, 'boss');
        ROL.ui.clearBoss();
        this.bossRef = null;
        this.autosave();
      } else if (ROL.statbook) {
        ROL.statbook.kill(this, enemy.isElite ? 'elite' : 'normal');
      }
      if (enemy.spawnPoint) {
        enemy.spawnPoint.alive = false;
        enemy.spawnPoint.enemy = null;
        enemy.spawnPoint.timer = 32;
      }
      this.updateHud(true);
    }

    update(time, delta) {
      if (!this.player || this.dead) return;
      const dt = Math.min(delta, 50) / 1000;
      this.hudT -= dt;
      this.saveT += dt;
      this.updatePulses(delta);
      this.updateInteract();

      if (ROL.ui.isOpen()) {
        this.player.setVelocity(0, 0);
        return;
      }

      const ctl = ROL.controls;
      let mx = 0, my = 0;
      if (ctl && ctl.isDown('moveLeft')) mx -= 1;
      if (ctl && ctl.isDown('moveRight')) mx += 1;
      if (ctl && ctl.isDown('moveUp')) my -= 1;
      if (ctl && ctl.isDown('moveDown')) my += 1;
      const joy = ROL.input ? ROL.input.joy : null;
      if (joy && (Math.abs(joy.x) > 0.12 || Math.abs(joy.y) > 0.12)) { mx = joy.x; my = joy.y; }

      this.player.update(dt, { x: mx, y: my });

      this.enemiesList().forEach((e) => e.update(time, delta, this.player));
      this.fadeFoliage(dt);
      this.updateProjectiles(dt);
      this.updateLoot(dt);
      this.respawnTick(dt);
      this.regionTick(dt);

      this.state.stats.playtime = (this.state.stats.playtime || 0) + dt;
      this.updateHud(false);
      if (this.saveT > 30) { this.saveT = 0; this.autosave(); }
      if (ROL.ui.isOpen()) this.player.setVelocity(0, 0);
    }

    respawnTick(dt) {
      this.spawnPoints.forEach((s) => {
        if (s.alive) return;
        if (!s.timer) return;
        s.timer -= dt;
        if (s.timer <= 0) {
          const far = Phaser.Math.Distance.Between(this.player.x, this.player.y, s.x, s.y) > 360;
          if (far) this.spawnFromPoint(s);
          else s.timer = 6;
        }
      });
    }

    regionTick(dt) {
      this.regionT -= dt;
      if (this.regionT > 0) return;
      this.regionT = 0.6;
      const reg = ROL.world.regionAt(this.player.x, this.player.y);
      ROL.ui.setLocation(reg.name);
      if (reg.id !== this.lastRegion) {
        this.lastRegion = reg.id;
        if (!this.state.flags.regions) this.state.flags.regions = {};
        if (!this.state.flags.regions[reg.id]) {
          this.state.flags.regions[reg.id] = true;
          this.showCinematic(reg.name);
        }
      }
    }

    onPlayerDeath() {
      this.dead = true;
      this.audio.sfx('death');
      this.state.stats.deaths = (this.state.stats.deaths || 0) + 1;
      this.cameras.main.fade(900, 20, 4, 4);
      ROL.save.write(this.state);
      this.time.delayedCall(900, () => ROL.ui.showDeath('world'));
    }

    updateHud(force) {
      if (this.hudT > 0 && !force) return;
      this.hudT = 0.1;
      ROL.ui.updateHUD();
      ROL.ui.updateCooldowns(this.player);
    }
  }

  /* ============================ DUNGEON ============================ */
  class DungeonScene extends CombatScene {
    constructor() { super('Dungeon'); }

    init(data) {
      super.init();
      this.dungeonId = data && data.id ? data.id : 'hollow_barrow';
      this.difficulty = data && data.difficulty ? data.difficulty : 'wanderer';
      this.bossSpawned = false;
      this.cleared = false;
      this.enterX = null;
    }

    create() {
      this.rol = ROL;
      this.audio = ROL.audio;
      this.dead = false;
      this.state = ROL.state.data;
      const d = ROL.dungeons.get(this.dungeonId);
      this.dungeon = d;
      this.diffDef = ROL.dungeons.difficulty(this.difficulty);
      this.runReward = null;
      this.hudT = 0;
      this.boss = null;
      this.chests = [];
      this.nearChest = null;
      this.arenaW = 3800;
      this.arenaH = 3200;
      this.tint = parseInt((d.color || '#8f7bd8').replace('#', ''), 16);
      this.dungeonMult = (this.diffDef && this.diffDef.reward) || 1;
      this.runSummary = {
        gold: 0, xp: 0, kills: 0, deaths: 0, elites: 0, chests: 0,
        items: {}, materials: {}, startKills: (this.state.stats.kills || 0),
        startDeaths: (this.state.stats.deaths || 0),
        damageDealt: 0, damageTaken: 0, normalKills: 0, eliteKills: 0, bossKills: 0,
        itemsFound: 0, legendaryFound: 0, mythicFound: 0,
        startTime: Date.now(),
        firstClear: !(this.state.flags.dungeons && this.state.flags.dungeons[d.id])
      };
      const floorByTheme = {
        forest: 'floor_forest', crypt: 'floor_crypt', ice: 'floor_ice',
        fire: 'floor_fire', void: 'floor_void', sky: 'floor_sky', barrow: 'floor_barrow'
      };
      this.floorKey = floorByTheme[d.theme] || 'floor_barrow';
      const layout = this.makeDungeonLayout(d);
      this.rooms = layout.rooms;
      this.edges = layout.edges;
      this.arenaW = layout.width;
      this.arenaH = layout.height;

      this.physics.world.setBounds(60, 60, this.arenaW - 120, this.arenaH - 120);
      this.cameras.main.setBounds(0, 0, this.arenaW, this.arenaH);
      this.cameras.main.setBackgroundColor('#14121c');

      this.add.tileSprite(0, 0, this.arenaW, this.arenaH, this.floorKey).setOrigin(0, 0).setDepth(-1000).setTileScale(0.5);
      this.add.rectangle(0, 0, this.arenaW, this.arenaH, 0x05050a, 0.12).setOrigin(0, 0).setDepth(-990);

      this.blockers = this.physics.add.staticGroup();
      this.buildDungeon(d);

      const startRoom = this.rooms.find((r) => r.start) || this.rooms[0];
      this.player = new ROL.Player(this, startRoom.x, startRoom.y + Math.min(120, startRoom.halfH * 0.45), this.state);
      this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
      this.fitCamera();
      this.scale.on('resize', this.onResize, this);
      this.events.once('shutdown', () => this.scale.off('resize', this.onResize, this));

      this.enemies = this.add.group();
      this.physics.add.collider(this.player, this.blockers);
      this.physics.add.collider(this.enemies, this.blockers);
      this.physics.add.collider(this.enemies, this.enemies);
      (this.gates || []).forEach((g) => {
        this.physics.add.collider(this.player, g.body);
        this.physics.add.collider(this.enemies, g.body);
      });

      this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,J,K,R,Q,H,SHIFT,E,SPACE,ONE,TWO,THREE,FOUR');
      this.input.on('pointerdown', () => { if (!this.uiBlocked()) this.doAttack(); });

      ROL.ui.bindScene(this);
      ROL.ui.syncSkillbar(this.player, this.state);
      ROL.ui.updateHUD();
      ROL.ui.clearBoss();
      ROL.ui.setInteract(null);
      ROL.ui.setLocation(d.name);
      this.cameras.main.fadeIn(600, 4, 4, 8);

      this.bindActionBus();
      this.events.once('shutdown', () => { ROL.ui.clearBoss(); ROL.ui.setInteract(null); });
      this.time.addEvent({ delay: 20000, loop: true, callback: () => this.autosave() });

      this.audio.sfx('portal');
      this.showCinematic(d.name);
    }

    /* --------------------------- MAP STRUCTURE --------------------------- */

    /* Dungeons are laid out as a connected map instead of one straight hall.
       The main route snakes between two columns, so every crossing turns the
       player left or right. Deeper dungeons add more chambers; the longest
       ones grow optional side vaults as well. */
    makeDungeonLayout(d) {
      const order = Math.max(0, ROL.dungeons.list().findIndex((x) => x.id === d.id));
      const depth = this.difficulty === 'legend' ? 2 : this.difficulty === 'veteran' ? 1 : 0;
      const mainCount = Math.min(12, 6 + Math.floor(order / 2) + depth);
      const rowStep = 800;
      const width = 3800;
      const colX = [1200, 2500];
      const sizes = {
        small: { w: 600, h: 360 },
        medium: { w: 760, h: 460 },
        large: { w: 1280, h: 620 },
        vault: { w: 500, h: 340 }
      };
      const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
      const cells = [];
      const rows = Math.ceil(mainCount / 2);
      for (let row = 0; row < rows; row++) {
        const orderCols = row % 2 === 0 ? [0, 1] : [1, 0];
        for (const col of orderCols) {
          if (cells.length < mainCount) cells.push({ row, col });
        }
      }
      const height = 1000 + (rows - 1) * rowStep;
      const bottomY = height - 500;
      const rooms = [];
      const edges = [];

      const addRoom = (spec) => {
        const size = sizes[spec.size] || sizes.small;
        const room = Object.assign({
          x: spec.x, y: spec.y, center: spec.y,
          w: size.w, h: size.h, halfW: size.w / 2, halfH: size.h / 2,
          state: 'idle'
        }, spec);
        room.left = room.x - room.halfW;
        room.right = room.x + room.halfW;
        room.top = room.y - room.halfH;
        room.bottom = room.y + room.halfH;
        rooms.push(room);
        return room;
      };

      for (let i = 0; i < mainCount; i++) {
        const cell = cells[i];
        const isStart = i === 0;
        const isBoss = i === mainCount - 1;
        const isElite = i === mainCount - 2 && !isBoss;
        const type = isStart ? 'start' : isBoss ? 'boss' : isElite ? 'elite' : 'hall';
        const room = addRoom({
          id: isStart ? 'start' : isBoss ? 'boss' : isElite ? 'elite' : 'hall' + i,
          name: isStart ? 'Entrance' : isBoss ? 'Boss Arena' : isElite ? 'Elite Guardian' : 'Hall ' + roman[i - 1],
          type, size: isStart || isElite ? 'medium' : isBoss ? 'large' : 'small',
          x: colX[cell.col], y: bottomY - cell.row * rowStep,
          row: cell.row, col: cell.col, mainIndex: i,
          state: isStart ? 'cleared' : 'idle',
          start: isStart, boss: isBoss, elite: isElite,
          waveIndex: Math.max(0, (i - 1) % Math.max(1, d.waves.length))
        });
        if (i > 0) {
          const prev = rooms[i - 1];
          edges.push({ id: 'e' + (edges.length + 1), a: prev.id, b: room.id, main: true });
        }
      }

      const branchCount = mainCount >= 10 ? 2 : mainCount >= 8 ? 1 : 0;
      const candidates = rooms.filter((r) => r.mainIndex > 0 && r.type === 'hall' && r.size === 'small');
      for (let b = 0; b < branchCount && candidates.length; b++) {
        const pick = Math.min(candidates.length - 1, Math.floor(((b + 1) * candidates.length) / (branchCount + 1)));
        const host = candidates[pick];
        candidates.splice(pick, 1);
        const side = host.col === 0 ? 320 : 3480;
        const vault = addRoom({
          id: 'vault' + (b + 1),
          name: 'Hidden Vault ' + roman[b],
          type: 'vault', size: 'vault', x: side, y: host.y,
          row: host.row, col: host.col === 0 ? -1 : 2, mainIndex: null,
          state: 'idle', branch: true, vault: true,
          waveIndex: (host.waveIndex + 1) % Math.max(1, d.waves.length)
        });
        edges.push({ id: 'e' + (edges.length + 1), a: host.id, b: vault.id, main: false });
      }

      return { rooms, edges, width, height };
    }

    buildDungeon(d) {
      const W = this.arenaW;
      const H = this.arenaH;
      const tint = this.tint;
      const openEnergy = 0.05;
      const corridorW = 230;
      const floorDepth = -980;

      const wallBlock = (x, y, w, h) => {
        const z = this.add.zone(x, y, w, h);
        this.physics.add.existing(z, true);
        this.blockers.add(z);
      };
      const wallStrip = (x, y, w, h) => {
        const strip = this.add.tileSprite(x, y, w, h, 'dungeon_wall')
          .setTileScale(0.5).setTint(0xaaa3c4).setAlpha(0.96);
        strip.setDepth(-962);
        return strip;
      };

      this.add.rectangle(0, 0, W, H, 0x05050a, 0.9).setOrigin(0, 0).setDepth(-990);

      const byId = {};
      this.rooms.forEach((room) => { byId[room.id] = room; });
      const doors = {};
      this.rooms.forEach((room) => {
        doors[room.id] = { top: false, bottom: false, left: false, right: false };
      });
      (this.edges || []).forEach((edge) => {
        const a = byId[edge.a];
        const b = byId[edge.b];
        if (!a || !b) return;
        let sideA, sideB;
        if (Math.abs(a.y - b.y) < 2) {
          sideA = b.x > a.x ? 'right' : 'left';
          sideB = sideA === 'right' ? 'left' : 'right';
        } else {
          sideA = b.y > a.y ? 'bottom' : 'top';
          sideB = sideA === 'bottom' ? 'top' : 'bottom';
        }
        doors[a.id][sideA] = true;
        doors[b.id][sideB] = true;
      });

      /* Each chamber is a separate paved footprint with a doorway only where
         the route actually leaves it. This is what lets the map turn instead
         of reading as one endless vertical corridor. */
      this.rooms.forEach((room) => {
        const rw = room.right - room.left;
        const rh = room.bottom - room.top;
        const opened = doors[room.id];

        this.add.tileSprite(room.left, room.top, rw, rh, this.floorKey)
          .setOrigin(0, 0).setDepth(floorDepth).setTileScale(0.5);

        const edge = this.add.graphics().setDepth(floorDepth + 1);
        edge.lineStyle(4, 0x0b0910, 0.9);
        edge.strokeRect(room.left + 2, room.top + 2, rw - 4, rh - 4);
        edge.lineStyle(1.5, tint, 0.22);
        edge.strokeRect(room.left + 7, room.top + 7, rw - 14, rh - 14);

        const addVerticalWall = (x, hasDoor) => {
          if (!hasDoor) {
            wallStrip(x, room.y, 30, rh);
            wallBlock(x, room.y, 30, rh);
            return;
          }
          const upperH = room.y - corridorW / 2 - room.top;
          const lowerH = room.bottom - (room.y + corridorW / 2);
          if (upperH > 18) {
            wallStrip(x, room.top + upperH / 2, 30, upperH);
            wallBlock(x, room.top + upperH / 2, 30, upperH);
          }
          if (lowerH > 18) {
            wallStrip(x, room.y + corridorW / 2 + lowerH / 2, 30, lowerH);
            wallBlock(x, room.y + corridorW / 2 + lowerH / 2, 30, lowerH);
          }
        };
        const addHorizontalWall = (y, hasDoor) => {
          if (!hasDoor) {
            wallStrip(room.x, y, rw, 30);
            wallBlock(room.x, y, rw, 30);
            return;
          }
          const leftW = room.x - corridorW / 2 - room.left;
          const rightW = room.right - (room.x + corridorW / 2);
          if (leftW > 18) {
            wallStrip(room.left + leftW / 2, y, leftW, 30);
            wallBlock(room.left + leftW / 2, y, leftW, 30);
          }
          if (rightW > 18) {
            wallStrip(room.x + corridorW / 2 + rightW / 2, y, rightW, 30);
            wallBlock(room.x + corridorW / 2 + rightW / 2, y, rightW, 30);
          }
        };

        addVerticalWall(room.left - 15, opened.left);
        addVerticalWall(room.right + 15, opened.right);
        addHorizontalWall(room.top, opened.top);
        addHorizontalWall(room.bottom, opened.bottom);

        for (let y = room.top + 64; y < room.bottom - 40; y += 156) {
          const closeToDoor = (opened.left && Math.abs(y - room.y) < corridorW / 2 + 24)
            || (opened.right && Math.abs(y - room.y) < corridorW / 2 + 24);
          if (closeToDoor) continue;
          this.add.image(room.left + 4, y, 'pillar').setOrigin(0.5, 0.9)
            .setScale(0.58).setTint(0x9d95b8).setAlpha(0.9).setDepth(floorDepth + 2);
          this.add.image(room.right - 4, y, 'pillar').setOrigin(0.5, 0.9)
            .setScale(0.58).setTint(0x9d95b8).setAlpha(0.9).setDepth(floorDepth + 2);
        }

        const radius = room.size === 'large' ? 286 : room.size === 'medium' ? 196 : room.size === 'vault' ? 104 : 132;
        const g = this.add.graphics().setDepth(floorDepth + 3);
        g.lineStyle(2.4, tint, 0.24);
        g.strokeCircle(room.x, room.y, radius);
        g.lineStyle(1.3, tint, 0.16);
        g.strokeCircle(room.x, room.y, radius + 24);
        const ticks = room.size === 'large' ? 24 : 14;
        for (let a = 0; a < ticks; a++) {
          const ang = (a / ticks) * Math.PI * 2;
          g.lineBetween(
            room.x + Math.cos(ang) * radius, room.y + Math.sin(ang) * radius,
            room.x + Math.cos(ang) * (radius + 18), room.y + Math.sin(ang) * (radius + 18)
          );
        }

        const brazierTint = d.theme === 'crypt' || d.theme === 'fire' ? 0xff8a4c
          : d.theme === 'ice' ? 0x8fd8ff : d.theme === 'sky' ? 0xffe3a0
          : d.theme === 'forest' ? 0x8fce9a : 0x9b86ff;
        [room.left + 52, room.right - 52].forEach((bx) => {
          if (room.w < 300) return;
          const by = room.top + 52;
          const gl = this.add.image(bx, by, 'glow').setTint(brazierTint)
            .setAlpha(0.3).setScale(1.5).setDepth(floorDepth + 5)
            .setBlendMode(Phaser.BlendModes.ADD);
          this.addPulse(gl, { alpha: [0.22, 0.44], scale: [1.35, 1.65], duration: 1400 + Phaser.Math.Between(0, 400) });
        });
      });

      /* Corridors follow the route between adjacent chambers. They are wide
         enough to fight in, but narrow enough that each room still opens up. */
      const gateList = [];
      const gatesByRoom = {};
      const addGate = (edge, verticalCorridor, x, y) => {
        const open = true;
        const sprite = verticalCorridor
          ? this.add.tileSprite(x, y, corridorW, 40, 'gate_seal')
          : this.add.tileSprite(x, y, 40, corridorW, 'gate_seal');
        sprite.setDepth(y + 6).setBlendMode(Phaser.BlendModes.ADD).setAlpha(openEnergy).setTint(tint);
        const glow = this.add.image(x, y, 'glow').setTint(tint)
          .setScale(verticalCorridor ? 3.4 : 0.24, verticalCorridor ? 0.24 : 3.4)
          .setDepth(y + 4).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
        if (verticalCorridor) {
          [x - corridorW / 2, x + corridorW / 2].forEach((px) => {
            this.add.image(px, y, 'pillar').setOrigin(0.5, 0.9).setDepth(y + 7).setScale(0.72).setTint(0x9c94bd);
          });
        } else {
          [y - corridorW / 2, y + corridorW / 2].forEach((py) => {
            this.add.image(x, py, 'pillar').setOrigin(0.5, 0.9).setDepth(py + 7).setScale(0.72).setTint(0x9c94bd);
          });
        }
        const body = this.add.rectangle(x, y, verticalCorridor ? corridorW - 22 : 30, verticalCorridor ? 30 : corridorW - 22, 0x000000, 0).setDepth(y);
        this.physics.add.existing(body, true);
        body.body.enable = !open;
        const gate = { id: edge.id, sprite, glow, body, open, a: edge.a, b: edge.b, x, y, vertical: verticalCorridor };
        gateList.push(gate);
        [gate.a, gate.b].forEach((roomId) => {
          (gatesByRoom[roomId] = gatesByRoom[roomId] || []).push(gate);
        });
        return gate;
      };

      (this.edges || []).forEach((edge) => {
        const a = byId[edge.a];
        const b = byId[edge.b];
        if (!a || !b) return;
        const horizontal = Math.abs(a.y - b.y) < Math.abs(a.x - b.x);
        if (horizontal) {
          const left = a.x < b.x ? a : b;
          const right = a.x < b.x ? b : a;
          const x1 = left.right;
          const x2 = right.left;
          const gap = Math.max(24, x2 - x1);
          const midY = (a.y + b.y) / 2;
          this.add.tileSprite(x1, midY - corridorW / 2, gap, corridorW, this.floorKey)
            .setOrigin(0, 0).setDepth(floorDepth - 1).setTileScale(0.5);
          [midY - corridorW / 2 - 15, midY + corridorW / 2 + 15].forEach((wy) => {
            wallStrip(x1 + gap / 2, wy, gap, 30);
            wallBlock(x1 + gap / 2, wy, gap, 30);
          });
          addGate(edge, false, x1 + gap / 2, midY);
        } else {
          const upper = a.y < b.y ? a : b;
          const lower = a.y < b.y ? b : a;
          const y1 = upper.bottom;
          const y2 = lower.top;
          const gap = Math.max(24, y2 - y1);
          const midX = (a.x + b.x) / 2;
          this.add.tileSprite(midX - corridorW / 2, y1, corridorW, gap, this.floorKey)
            .setOrigin(0, 0).setDepth(floorDepth - 1).setTileScale(0.5);
          [midX - corridorW / 2 - 15, midX + corridorW / 2 + 15].forEach((wx) => {
            wallStrip(wx, y1 + gap / 2, 30, gap);
            wallBlock(wx, y1 + gap / 2, 30, gap);
          });
          addGate(edge, true, midX, y1 + gap / 2);
        }
      });

      this.gates = gateList;
      this.gatesByRoom = gatesByRoom;

      const start = this.rooms.find((room) => room.start) || this.rooms[0];
      this.spawnChest(
        start.x + Math.min(220, start.halfW * 0.55),
        start.y + Math.min(120, start.halfH * 0.4),
        start
      );

      this.addDungeonAtmosphere(d);
    }

    setGate(gate, open) {
      if (!gate || gate.open === open) return;
      gate.open = open;
      gate.body.body.enable = !open;
      this.tweens.add({ targets: gate.sprite, alpha: open ? 0.05 : 0.82, duration: 500 });
      this.tweens.add({ targets: gate.glow, alpha: open ? 0 : 0.2, duration: 500 });
      if (open) {
        this.emitBurstAt(gate.x, gate.y, this.tint, 16);
        this.audio.sfx('portal');
      }
    }

    setRoomGates(room, open) {
      ((this.gatesByRoom && this.gatesByRoom[room.id]) || []).forEach((gate) => this.setGate(gate, open));
    }

    roomSpawnPos(room) {
      // Keep spawns inside the chamber footprint and away from its walls.
      const padX = Math.min(130, room.halfW * 0.52);
      const padY = Math.min(110, room.halfH * 0.5);
      for (let tries = 0; tries < 24; tries++) {
        const x = Phaser.Math.Between(room.x - room.halfW + padX, room.x + room.halfW - padX);
        const y = Phaser.Math.Between(room.y - room.halfH + padY, room.y + room.halfH - padY);
        if (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) > 300) return { x, y };
      }
      return { x: room.x, y: room.y - Math.min(120, room.halfH * 0.45) };
    }

    startRoom(room) {
      if (this.cleared || this.dead || room.state !== 'idle') return;
      room.state = 'active';
      this.setRoomGates(room, false);
      this.showCinematic(room.name);
      this.audio.sfx('boss');
      if (room.boss) { this.spawnBoss(); return; }
      const d = this.dungeon;
      if (room.elite) {
        const type = d.elite || 'stone_sentinel';
        const e = new ROL.Enemy(this, room.x, room.y, type, d.level + 1 + (this.diffDef.levelBonus || 0));
        this.prepareEnemy(e, room);
        this.makeElite(e);
        this.enemies.add(e);
        this.tweens.add({ targets: e, alpha: { from: 0, to: 1 }, duration: 500 });
        this.emitBurstAt(room.x, room.y, this.tint, 22);
        const addType = (d.waves[1] && d.waves[1][0] && d.waves[1][0].type) || (d.waves[0][0].type);
        [-150, 150].forEach((dx) => {
          const add = new ROL.Enemy(this, room.x + dx, room.y + 120, addType, d.level + (this.diffDef.levelBonus || 0));
          this.prepareEnemy(add, room);
          this.enemies.add(add);
          this.tweens.add({ targets: add, alpha: { from: 0, to: 1 }, duration: 500 });
        });
        return;
      }
      const wave = d.waves[Math.min(room.waveIndex || 0, d.waves.length - 1)] || d.waves[0];
      wave.forEach((group) => {
        for (let i = 0; i < group.count; i++) {
          const pos = this.roomSpawnPos(room);
          const e = new ROL.Enemy(this, pos.x, pos.y, group.type, group.level || d.level);
          this.prepareEnemy(e, room);
          this.enemies.add(e);
          this.tweens.add({ targets: e, alpha: { from: 0, to: 1 }, duration: 400 });
        }
      });
      this.emitBurstAt(room.x, room.y, this.tint, 14);
    }

    prepareEnemy(e, room) {
      this.applyDifficulty(e);
      e.roomId = room.id;
      e.roomName = room.name;
      return e;
    }

    makeElite(e) {
      e.maxHp = Math.round(e.maxHp * 2.6);
      e.hp = e.maxHp;
      e.atk *= 1.28;
      e.xpReward = Math.round(e.xpReward * 2.4);
      e.goldRange = e.goldRange.map((g) => Math.round(g * 2.2));
      e.isElite = true;
      e.setScale((e.scaleX || 1) * 1.32);
      const aura = this.add.image(e.x, e.y + 4, 'glow').setTint(this.tint).setAlpha(0.24).setScale(1.5).setDepth(e.y - 2);
      const tag = this.add.text(e.x, e.y - 76, 'Elite Guardian', {
        fontFamily: 'Georgia, serif', fontSize: '15px', color: '#ffd98a', stroke: '#201a2c', strokeThickness: 4
      }).setOrigin(0.5).setDepth(5000);
      e.eliteAura = aura;
      e.eliteTag = tag;
    }

    roomCleared(room) {
      if (room.state !== 'active' || room.boss) return;
      room.state = 'cleared';
      this.setRoomGates(room, true);
      if (room.elite) {
        this.showCinematic('Elite guardian fallen');
      } else if (room.vault) {
        this.showCinematic('Hidden vault cleared');
      } else {
        this.showCinematic('Hall cleared');
      }
      if (!room.chestSpawned) {
        room.chestSpawned = true;
        const offset = ((room.mainIndex || 0) % 2 ? -1 : 1) * Math.min(220, room.halfW * 0.58);
        this.spawnChest(room.x + offset, room.y + Math.min(120, room.halfH * 0.38), room);
      }
    }

    /* ------------------------------ CHESTS ------------------------------ */

    spawnChest(x, y, room) {
      if (!this.chests) this.chests = [];
      const sprite = this.add.image(x, y, 'chest').setDepth(y + 2).setScale(0.95);
      const glow = this.add.image(x, y + 4, 'glow').setTint(0xffd166).setAlpha(0.18).setScale(0.9).setDepth(y - 1);
      this.addPulse(glow, { alpha: [0.14, 0.3], scale: [0.85, 1.05], duration: 1600 });
      const chest = { sprite, glow, x, y, opened: false, roomId: room ? room.id : null };
      this.chests.push(chest);
      return chest;
    }

    updateChests() {
      let near = null;
      let best = 96;
      (this.chests || []).forEach((c) => {
        if (c.opened) return;
        const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, c.x, c.y);
        if (dist < best) { best = dist; near = c; }
      });
      if (near !== this.nearChest) {
        this.nearChest = near;
        ROL.ui.setInteract(near ? 'Open chest' : null);
      }
      /* The interact action arrives through the rebindable action bus. */
    }

    doInteract() {
      const c = this.nearChest;
      if (c && !c.opened && this.player && !this.uiBlocked()) this.openChest(c);
    }

    openChest(c) {
      const d = this.dungeon;
      const st = this.state;
      c.opened = true;
      this.nearChest = null;
      ROL.ui.setInteract(null);
      c.sprite.setTexture('chest_open');
      this.tweens.add({ targets: c.glow, alpha: 0, duration: 500 });
      this.audio.sfx('pickup');
      this.haptic('light');
      this.emitBurstAt(c.x, c.y - 10, 0xffd166, 18);
      this.runSummary.chests += 1;
      ROL.ui.toast('Chest opened', 'gold', 'chest');

      const gm = Math.round((34 + d.level * 6) * this.dungeonMult * Phaser.Math.FloatBetween(0.8, 1.2));
      st.player.gold += gm;
      this.noteRunGold(gm);
      this.spawnDamageText(c.x, c.y - 46, gm, { color: '#ffd98a', label: '+' + gm });

      this.grantRunItem(d.material, Math.random() < 0.35 ? 2 : 1);
      if (Math.random() < 0.6) {
        const pool = d.treasure || [];
        const id = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
        if (id) this.grantRunItem(id, 1);
      }
      this.updateHud(true);
    }

    /* ------------------------------ REWARDS ------------------------------ */

    noteRunGold(amount) {
      if (this.runSummary && amount) this.runSummary.gold += Math.round(amount);
    }

    noteRunLoot(id, qty) {
      if (!this.runSummary) return;
      const item = ROL.items && ROL.items.get ? ROL.items.get(id) : null;
      if (!item) return;
      const map = item.kind === 'material' ? this.runSummary.materials : this.runSummary.items;
      map[id] = (map[id] || 0) + (qty || 1);
    }

    grantRunItem(id, qty) {
      const st = this.state;
      const item = ROL.items.get(id);
      if (!item) return false;
      const n = qty || 1;
      if (!ROL.items.add(st.player.inv, id, n)) {
        ROL.ui.toast('Pack is full', 'bad', 'bag');
        return false;
      }
      if (ROL.statbook) ROL.statbook.itemFound(this, id, n);
      this.noteRunLoot(id, n);
      ROL.ui.toast('Found ' + item.name + (n > 1 ? ' ×' + n : ''), 'gold', 'gem');
      return true;
    }

    gainXp(amount, source) {
      if (this.runSummary && amount) this.runSummary.xp += Math.round(amount);
      return super.gainXp(amount, source);
    }

    /* ------------------------------ ENEMIES ------------------------------ */

    applyDifficulty(e) {
      const f = this.diffDef;
      if (!f || f.id === 'wanderer') return e;
      e.maxHp = Math.round(e.maxHp * f.hp);
      e.hp = e.maxHp;
      e.atk *= f.atk;
      e.xpReward = Math.round(e.xpReward * f.reward);
      e.goldRange = e.goldRange.map((g) => Math.round(g * f.reward));
      return e;
    }

    spawnBoss() {
      if (this.bossSpawned || this.cleared) return;
      this.bossSpawned = true;
      const d = this.dungeon;
      this.showCinematic(ROL.enemyDefs[d.boss].name);
      this.audio.sfx('boss');
      this.cameras.main.shake(500, 0.01);
      const bossRoom = this.rooms.find((r) => r.boss);
      const bossX = bossRoom ? bossRoom.x : this.arenaW / 2;
      const bossY = bossRoom ? bossRoom.y - 30 : 470;
      const b = new ROL.Boss(this, bossX, bossY, d.boss, d.bossLevel + (this.diffDef.levelBonus || 0));
      this.applyDifficulty(b);
      this.enemies.add(b);
      this.setBoss(b);
      this.boss = b;
      this.tweens.add({ targets: b, alpha: { from: 0, to: 1 }, duration: 700 });
    }

    spawnMinion(x, y, type, level) {
      const e = new ROL.Enemy(this, x, y, type, level);
      this.applyDifficulty(e);
      e.roomId = 'boss';
      this.enemies.add(e);
      this.emitBurstAt(x, y, 0xb28cf5, 10);
      return e;
    }

    onEnemyDeath(enemy) {
      this.restoreManaOnKill(enemy);
      if (enemy.def.boss) {
        this.onBossDeath(enemy);
        return;
      }
      if (enemy.eliteTag) { enemy.eliteTag.destroy(); enemy.eliteTag = null; }
      if (enemy.eliteAura) { enemy.eliteAura.destroy(); enemy.eliteAura = null; }
      this.gainXp(enemy.xpReward, enemy);
      const gm = Phaser.Math.Between(enemy.goldRange[0], enemy.goldRange[1]);
      this.spawnCoin(enemy.x, enemy.y, gm);
      (enemy.def.loot || []).forEach((l) => {
        if (Math.random() < l.chance) this.spawnItemDrop(enemy.x, enemy.y, l.id);
      });
      if (ROL.loot) {
        const source = enemy.isElite ? 'elite' : 'normal';
        ROL.loot.roll(source, { level: enemy.level || this.dungeon.level || 1, tag: enemy.def.tag || this.dungeon.theme }).forEach((id) => {
          this.spawnItemDrop(enemy.x + Phaser.Math.Between(-16, 16), enemy.y + Phaser.Math.Between(-10, 10), id);
        });
      }
      if (ROL.statbook) ROL.statbook.kill(this, enemy.isElite ? 'elite' : 'normal');
      if (enemy.isElite) this.onEliteDeath(enemy);
      this.updateHud(true);
    }

    onEliteDeath(enemy) {
      const d = this.dungeon;
      this.runSummary.elites += 1;
      this.audio.sfx('victory');
      this.flashScreen('#e9c98a');
      const bonus = Math.round((45 + d.level * 9) * this.dungeonMult);
      this.state.player.gold += bonus;
      this.noteRunGold(bonus);
      this.spawnDamageText(enemy.x, enemy.y - 60, bonus, { color: '#ffd98a', label: '+' + bonus });
      this.grantRunItem(d.material, 2);
      if (Math.random() < 0.6) {
        const pool = d.treasure || [];
        if (pool.length) this.grantRunItem(pool[Math.floor(Math.random() * pool.length)], 1);
      }
    }

    onBossDeath(boss) {
      if (this.cleared) return;
      this.cleared = true;
      const st = this.state;
      const d = this.dungeon;
      if (ROL.statbook) ROL.statbook.kill(this, 'boss');
      this.gainXp(boss.xpReward, boss);
      st.flags.bosses = st.flags.bosses || {};
      const firstBossKill = !st.flags.bosses[boss.def.id];
      st.flags.bosses[boss.def.id] = true;
      /* Auras and their ultimates come from the great enemies themselves. The
         first kill of a boss always yields its signature aura. */
      if (ROL.loot) {
        ROL.loot.roll('boss', {
          first: firstBossKill, bossId: boss.def.id,
          level: boss.level || d.bossLevel || 1, tag: boss.def.tag || d.theme
        }).forEach((id) => {
          const it = ROL.items.get(id);
          this.spawnItemDrop(boss.x + Phaser.Math.Between(-60, 60), boss.y + Phaser.Math.Between(-24, 24), id);
          if (it && it.kind === 'aura') {
            ROL.ui.toast('<b>Aura found</b> — ' + it.name, 'gold', 'spark');
          }
        });
      }
      st.flags.dungeons = st.flags.dungeons || {};
      st.flags.dungeons[d.id] = true;
      /* Which difficulty was beaten is tracked per dungeon, so a veteran or
         legend clear is remembered separately from the first completion. */
      st.flags.difficulties = st.flags.difficulties || {};
      const diffRecord = st.flags.difficulties[d.id] = st.flags.difficulties[d.id] || {};
      diffRecord[this.difficulty || 'wanderer'] = true;
      ROL.ui.clearBoss();
      this.bossRef = null;
      ROL.ui.setInteract(null);
      this.audio.sfx('victory');
      this.flashScreen('#f6d59a');
      this.showCinematic('Victory');
      this.cameras.main.shake(600, 0.008);
      this.emitBurstAt(boss.x, boss.y, 0xffe6a8, 32);

      const gm = Phaser.Math.Between(boss.goldRange[0], boss.goldRange[1]);
      st.player.gold += gm;
      this.noteRunGold(gm);
      for (let i = 0; i < 8; i++) {
        this.spawnCoin(boss.x + Phaser.Math.Between(-70, 70), boss.y + Phaser.Math.Between(-30, 30), Math.round(gm / 8));
      }
      (boss.def.loot || []).forEach((l) => {
        if (Math.random() < l.chance) this.grantRunItem(l.id, 1);
      });

      st.flags.clearedCount = (st.flags.clearedCount || 0) + 1;
      const mult = (this.diffDef && this.diffDef.reward) || 1;
      const clearGold = Math.round((d.reward.gold || 0) * mult);
      const clearXp = Math.round((d.reward.xp || 0) * mult);
      if (clearGold) { st.player.gold += clearGold; this.noteRunGold(clearGold); }
      if (clearXp) this.gainXp(clearXp, null);

      ROL.save.write(st);
      this.runReward = this.buildRunReward(boss);
      ROL.save.write(st);
      this.time.delayedCall(2600, () => ROL.ui.showDungeonClear(d, this.runReward));
    }

    buildRunReward(boss) {
      const s = this.runSummary;
      const st = this.state;
      const d = this.dungeon;
      const items = Object.keys(s.items).map((id) => ({ id, qty: s.items[id] }));
      const materials = Object.keys(s.materials).map((id) => ({ id, qty: s.materials[id] }));
      const achievements = [];
      if (s.deaths === 0) achievements.push('No falls');
      if (s.chests > 0 && s.chests >= (this.chests || []).length) achievements.push('Every chest opened');
      if (s.elites > 0) achievements.push('Elite guardian slain');
      if (this.difficulty === 'legend') achievements.push('Legend of the realm');
      if (s.firstClear) achievements.push('First clear');
      if (boss.def.id === 'fallen_god') achievements.push('Chronicle complete');
      /* Rewards already handed out are part of the chronicle: the run's
         achievements and the per-difficulty clear record are kept, not just
         shown once on the victory screen. */
      st.flags.achievements = Array.isArray(st.flags.achievements) ? st.flags.achievements : [];
      achievements.forEach((a) => { if (st.flags.achievements.indexOf(a) < 0) st.flags.achievements.push(a); });
      st.flags.rewards = Array.isArray(st.flags.rewards) ? st.flags.rewards : [];
      const rewardKey = 'clear:' + d.id + ':' + (this.difficulty || 'wanderer');
      if (st.flags.rewards.indexOf(rewardKey) < 0) st.flags.rewards.push(rewardKey);

      const delta = (st.stats.kills || 0) - s.startKills;
      return {
        gold: s.gold,
        xp: s.xp,
        difficulty: this.diffDef ? this.diffDef.name : 'Wanderer',
        boss: boss.def.name,
        bossId: boss.def.id,
        items,
        materials,
        achievements,
        kills: delta + 1,
        chests: s.chests,
        chestTotal: (this.chests || []).length,
        elites: s.elites,
        final: boss.def.id === 'fallen_god'
      };
    }

    /* ------------------------------ LOOP ------------------------------ */

    bindActionBus() {
      if (this._busHandler) ROL.bus.off('action', this._busHandler);
      this._busHandler = (action) => {
        if (!this.scene.isActive()) return;
        if (action === 'attack') this.doAttack();
        else if (action === 'dash') this.doDash();
        else if (action === 'potion') this.quickPotion();
        else if (action === 'ultimate') this.castUltimate({ fromUI: true });
        else if (action === 'interact') this.doInteract();
        else if (action.startsWith('skill-ui:')) this.castSkill(action.split(':')[1], { fromUI: true });
        else if (action.startsWith('skill:')) this.castSkill(action.split(':')[1]);
      };
      ROL.bus.on('action', this._busHandler);
      this.events.once('shutdown', () => ROL.bus.off('action', this._busHandler));
    }

    doAttack() { if (!this.uiBlocked() && this.player) this.player.attack(this.enemiesList()); }
    doDash() { if (!this.uiBlocked() && this.player) this.player.dash(); }
    uiBlocked() { return this.dead || ROL.ui.isOpen(); }

    autosave() {
      if (!this.state) return;
      ROL.save.write(this.state);
    }

    onPlayerDeath() {
      this.dead = true;
      this.audio.sfx('death');
      this.state.stats.deaths = (this.state.stats.deaths || 0) + 1;
      this.runSummary.deaths = (this.runSummary.deaths || 0) + 1;
      this.cameras.main.fade(900, 20, 4, 4);
      ROL.save.write(this.state);
      this.time.delayedCall(900, () => ROL.ui.showDeath('dungeon'));
    }

    update(time, delta) {
      if (!this.player || this.dead) return;
      const dt = Math.min(delta, 50) / 1000;
      this.hudT -= dt;
      this.updatePulses(delta);
      if (ROL.ui.isOpen()) { this.player.setVelocity(0, 0); return; }

      const ctl = ROL.controls;
      let mx = 0, my = 0;
      if (ctl && ctl.isDown('moveLeft')) mx -= 1;
      if (ctl && ctl.isDown('moveRight')) mx += 1;
      if (ctl && ctl.isDown('moveUp')) my -= 1;
      if (ctl && ctl.isDown('moveDown')) my += 1;
      const joy = ROL.input ? ROL.input.joy : null;
      if (joy && (Math.abs(joy.x) > 0.12 || Math.abs(joy.y) > 0.12)) { mx = joy.x; my = joy.y; }
      this.player.update(dt, { x: mx, y: my });

      this.updateRooms();
      this.updateChests();

      this.enemiesList().forEach((e) => {
        e.update(time, delta, this.player);
        if (e.eliteTag && e.active) {
          e.eliteTag.setPosition(e.x, e.y - 76);
          if (e.eliteAura) e.eliteAura.setPosition(e.x, e.y + 4);
        }
      });
      this.updateProjectiles(dt);
      this.updateLoot(dt);

      if (this.boss && this.boss.active && !this.boss.dead) {
        ROL.ui.setBoss(this.boss.def.name, Math.max(0, this.boss.hp / this.boss.maxHp));
      }
      this.state.stats.playtime = (this.state.stats.playtime || 0) + dt;
      this.updateHud(false);
    }

    updateRooms() {
      if (this.cleared) return;
      for (const room of this.rooms) {
        const inside = this.player.x > room.left + 18 && this.player.x < room.right - 18
          && this.player.y > room.top + 18 && this.player.y < room.bottom - 18;
        if (room.state === 'idle' && inside) {
          this.startRoom(room);
          break;
        }
      }
      for (const room of this.rooms) {
        if (room.state !== 'active' || room.boss) continue;
        const alive = this.enemiesList().some((e) => e.roomId === room.id);
        if (!alive) this.roomCleared(room);
      }
    }
  }

  /* ============================ CONTROLLER ============================ */
  const game = {
    phaser: null,
    config: null,
    current: 'World',

    ensureConfig() {
      if (this.config) return this.config;
      this.config = {
        type: Phaser.AUTO,
        parent: 'game-canvas',
        backgroundColor: '#080a10',
        transparent: false,
        /* High-refresh phones would otherwise render twice the frames for no
           visual gain, so the loop is capped at 60 Hz. */
        fps: { target: 60, limit: 60 },
        scale: {
          mode: Phaser.Scale.RESIZE,
          width: window.innerWidth,
          height: window.innerHeight
        },
        render: {
          pixelArt: true,
          antialias: false,
          roundPixels: true,
          powerPreference: 'high-performance'
        },
        physics: {
          default: 'arcade',
          arcade: { gravity: { y: 0 }, debug: false }
        },
        scene: ROL.ElyriaScene ? [BootScene, WorldScene, DungeonScene, ROL.ElyriaScene] : [BootScene, WorldScene, DungeonScene]
      };
      return this.config;
    },

    start(state) {
      ROL.state = ROL.state || {};
      ROL.state.data = state;
      if (ROL.statbook) ROL.statbook.normalize(state);
      if (ROL.controls) ROL.controls.setState(state);
      if (ROL.lang) ROL.lang.set(state.settings && state.settings.lang === 'en' ? 'en' : 'ru');
      if (ROL.ui.applyControlPrefs) ROL.ui.applyControlPrefs();
      ROL.ui.showGame();
      ROL.audio.unlock();
      if (!this.phaser) {
        this.phaser = new Phaser.Game(this.ensureConfig());
      } else {
        this.phaser.scene.stop('Dungeon');
        this.phaser.scene.stop('World');
        this.phaser.scene.stop('Elyria');
        this.phaser.scene.start(ROL.ElyriaScene ? 'Elyria' : 'World');
      }
    },

    enterDungeon(id, difficulty) {
      ROL.ui.closePanel();
      const d = ROL.dungeons.get(id);
      if (!d) return;
      if (!ROL.dungeons.isUnlocked(ROL.state.data, id)) {
        ROL.ui.toast(ROL.dungeons.lockReason(ROL.state.data, id), 'bad', 'lock');
        return;
      }
      ROL.state.data.player.pos = { x: d.portal.x, y: d.portal.y + 60 };
      ROL.save.write(ROL.state.data);
      this.current = id;
      this.phaser.scene.stop('World');
      this.phaser.scene.stop('Elyria');
      this.phaser.scene.start('Dungeon', { id, difficulty: difficulty || 'wanderer' });
    },

    leaveDungeon() {
      ROL.ui.closePanel();
      this.phaser.scene.stop('Dungeon');
      const target = ROL.ElyriaScene ? 'Elyria' : 'World';
      this.phaser.scene.start(target);
      this.current = target;
    },

    returnToCity() {
      ROL.ui.closePanel(true);
      if (!this.phaser) return;
      this.phaser.scene.stop('World');
      this.phaser.scene.start('Elyria');
      this.current = 'Elyria';
    },

    travelWorld() {
      ROL.ui.closePanel(true);
      if (!this.phaser) return;
      this.phaser.scene.stop('Elyria');
      this.phaser.scene.start('World');
      this.current = 'World';
    },

    restartAtVillage() {
      const st = ROL.state.data;
      ROL.ui.closePanel();
      // Stop first: scene shutdown autosaves the old position, so the village
      // placement has to be written afterwards.
      this.phaser.scene.stop('Dungeon');
      this.phaser.scene.stop('World');
      if (ROL.ElyriaScene) this.phaser.scene.stop('Elyria');
      st.player.pos = { x: ROL.world.playerStart.x, y: ROL.world.playerStart.y };
      st.player.hp = Math.round(ROL.progress.stats(st).maxHp * 0.6);
      st.player.mp = Math.round(ROL.progress.stats(st).maxMp * 0.5);
      ROL.save.write(st);
      if (ROL.ElyriaScene) { this.phaser.scene.start('Elyria'); this.current = 'Elyria'; }
      else { this.phaser.scene.start('World'); this.current = 'World'; }
    },

    activeScene() {
      if (!this.phaser) return null;
      const e = this.phaser.scene.getScene('Elyria');
      if (e && e.scene.isActive()) return e;
      const w = this.phaser.scene.getScene('World');
      if (w && w.scene.isActive()) return w;
      const d = this.phaser.scene.getScene('Dungeon');
      if (d && d.scene.isActive()) return d;
      return null;
    },

    pauseWorld(paused) {
      const s = this.activeScene();
      if (!s) return;
      if (paused) {
        if (s.player) s.player.setVelocity(0, 0);
        s.physics.pause();
        s.paused = true;
      } else {
        s.physics.resume();
        s.paused = false;
      }
    },

    snapshot() {
      const st = ROL.state.data;
      if (!st) return JSON.stringify({ mode: 'title' });
      const s = this.activeScene();
      const enemies = s && s.enemies ? s.enemiesList().map((e) => ({
        type: e.def.id, x: Math.round(e.x), y: Math.round(e.y), hp: Math.round(e.hp), boss: !!e.isBoss
      })) : [];
      const p = s && s.player;
      const out = {
        mode: this.current === 'World' ? 'world' : 'dungeon',
        scene: this.current,
        player: p ? {
          x: Math.round(p.x), y: Math.round(p.y),
          hp: p.hp, maxHp: p.maxHp, mp: p.mp, maxMp: p.maxMp,
          level: st.player.level, dead: !!p.dead,
          facing: { x: Math.round(p.facing.x * 10) / 10, y: Math.round(p.facing.y * 10) / 10 }
        } : null,
        gold: st.player.gold,
        xp: st.player.xp,
        inventory: st.player.inv.map((i) => i.id + 'x' + i.q),
        equipment: st.player.equip,
        enemies,
        boss: s && s.boss && s.boss.active && !s.boss.dead ? { name: s.boss.def.name, hp: Math.round(s.boss.hp), maxHp: s.boss.maxHp } : null,
        dungeon: this.current !== 'World' ? { id: this.current, wave: s ? s.waveIndex : 0 } : null,
        uiOpen: ROL.ui ? ROL.ui.isOpen() : false,
        note: 'origin top-left, x grows right, y grows down'
      };
      return JSON.stringify(out);
    }
  };

  ROL.CombatScene = CombatScene;
  ROL.WorldScene = WorldScene;
  ROL.DungeonScene = DungeonScene;
  ROL.BootScene = BootScene;
  ROL.game = game;

  window.render_game_to_text = () => game.snapshot();
  window.advanceTime = (ms) => {
    // Phaser owns the loop; this hook nudges the active scene for deterministic reads.
    const s = game.activeScene();
    if (s && s.game && s.game.loop) {
      const frames = Math.max(1, Math.round(ms / (1000 / 60)));
      for (let i = 0; i < frames; i++) {
        s.game.loop.step(s.game.loop.now + 1000 / 60);
      }
      return true;
    }
    return false;
  };
})();
