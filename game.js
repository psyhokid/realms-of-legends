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
      this.enemiesList().forEach((e) => {
        const d = Phaser.Math.Distance.Between(x, y, e.x, e.y);
        if (d <= radius + 14) {
          const applied = e.takeDamage(dmg, {
            crit: opts.crit, type: opts.type, fromX: opts.fromX || x, fromY: opts.fromY || y, pierce: opts.pierce
          });
          if (applied > 0) {
            hits++;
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
            this.haptic('soft');
          }
        }
      });
      return hits;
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
      const sp = this.add.image(x, y, 'orb').setTint(tint).setScale(1.15).setDepth(y + 60);
      const glow = this.add.image(x, y, 'glow').setTint(tint).setAlpha(0.55).setScale(1).setDepth(y + 59);
      this.projectiles.push({
        sprite: sp, glow, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        dmg, from: 'player', life: 1.6, radius: 12, tint, type, crit: !!opts.crit, aoe: opts.aoe || 46, pierce: opts.pierce || 0
      });
    }

    updateProjectiles(dt) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        p.life -= dt;
        p.sprite.x += p.vx * dt;
        p.sprite.y += p.vy * dt;
        p.glow.setPosition(p.sprite.x, p.sprite.y);
        p.sprite.rotation += dt * 8;
        if (Math.random() < (this.fx < 1 ? 0.12 : 0.5)) {
          const s = this.add.image(p.sprite.x, p.sprite.y, 'spark').setTint(p.tint).setAlpha(0.5).setScale(0.8).setDepth(p.sprite.y + 30);
          this.tweens.add({ targets: s, alpha: 0, scale: 0.1, duration: 320, onComplete: () => s.destroy() });
        }
        let dead = p.life <= 0;
        if (!dead && p.from === 'player') {
          for (const e of this.enemiesList()) {
            if (e.dead || !e.active) continue;
            if (Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, e.x, e.y) < 26 + p.radius) {
              const info = ROL.damage.info(p.type);
              const dmg = e.takeDamage(p.dmg, { crit: p.crit, type: p.type, fromX: p.sprite.x, fromY: p.sprite.y, pierce: p.pierce });
              this.spawnDamageText(e.x, e.y - 40, dmg, {
                crit: p.crit, color: p.crit ? '#ffd166' : info.color
              });
              this.audio.sfx(p.crit ? 'crit' : 'fire');
              if (p.crit) this.cameras.main.shake(90, 0.004);
              this.emitBurstAt(p.sprite.x, p.sprite.y, p.crit ? 0xffd166 : info.spark, p.crit ? 14 : 12);
              if (p.aoe) {
                this.enemiesList().forEach((o) => {
                  if (o === e) return;
                  if (Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, o.x, o.y) < p.aoe) {
                    const od = o.takeDamage(p.dmg * 0.5, { type: p.type, fromX: p.sprite.x, fromY: p.sprite.y, pierce: p.pierce });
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
      const colors = { common: 0xd8d2c4, fine: 0x6fc08f, rare: 0x6fa8e0, epic: 0xb28cf5, legend: 0xe8b34a };
      sp.setTint(colors[item.rarity] || 0xffffff);
      const glow = this.add.image(x, y, 'glow').setTint(colors[item.rarity] || 0xffffff).setAlpha(0.35).setScale(0.6).setDepth(y + 69);
      const tx = x + Phaser.Math.Between(-30, 30);
      const ty = y + Phaser.Math.Between(-24, 24);
      this.tweens.add({ targets: [sp, glow], x: tx, y: ty, duration: 460, ease: 'Cubic.easeOut' });
      this.addPulse(glow, { alpha: [0.35, 0.12], duration: 900 });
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
      if (!ult) return false;
      if (this.player.ultCd > 0) return false;
      if (this.player.mp < ult.mana) {
        ROL.ui.toast('Not enough mana', 'bad', 'mana');
        this.audio.sfx('dodge');
        return false;
      }
      this.player.mp -= ult.mana;
      this.player.ultCd = ult.cd;
      const type = ult.dmgType || 'physical';
      const info = ROL.damage.info(type);
      const color = ult.color || info.spark || 0xffd9a0;
      const hex = '#' + color.toString(16).padStart(6, '0');
      const aim = this.getSkillAim(!!(opts && opts.fromUI));
      const scale = ult.scale || (type === 'physical' ? 'physical' : 'magic');
      const classBonus = scale === 'physical'
        ? (this.player.stats.physicalBonus || 0)
        : (this.player.stats.magicBonus || 0);
      const power = scale === 'physical' ? this.player.stats.physicalPower : this.player.stats.magicPower;
      const atk = power * (1 + classBonus);
      const pierce = scale === 'physical' ? (this.player.stats.armorPen || 0) : 0;
      const crit = Math.random() < this.player.stats.crit;

      this.audio.sfx('skill');
      this.haptic('heavy');
      this.castRune(color);
      this.emitBurstAt(this.player.x, this.player.y, color, 26);
      this.cameras.main.shake(240, 0.008);
      this.flashScreen(hex);
      this.castTreeSkill(ult, { atk, crit, type, info, pierce, aim });
      this.updateHud(true);
      return true;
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
      const st = ROL.state.data;
      const sk = ROL.skills.get(id);
      if (!sk || !this.player || this.player.dead || this.dead) return false;
      if (!ROL.skills.isUnlocked(st, id)) {
        ROL.ui.toast(ROL.skills.isTree(id) ? 'Learn this art from Veya in Elyria' : 'Locked until level ' + sk.level, 'bad', 'lock');
        return false;
      }
      const cd = this.player.skillsCd[id] || 0;
      if (cd > 0) return false;
      if (this.player.mp < sk.mana) {
        ROL.ui.toast('Not enough mana', 'bad', 'mana');
        this.audio.sfx('dodge');
        return false;
      }
      this.player.mp -= sk.mana;
      this.player.skillsCd[id] = sk.cd;
      this.audio.sfx('skill');
      this.haptic('soft');
      const RUNE_COLORS = { cleave: 0xffd9a0, emberbolt: 0xff9a52, mend: 0x8ef0b4, whirlwind: 0xc7d8ff, starfall: 0xb28cf5 };
      const type = sk.dmgType || 'physical';
      const info = ROL.damage.info(type);
      this.castRune(RUNE_COLORS[id] || info.spark || 0xffd9a0);
      const aim = this.getSkillAim(!!(opts && opts.fromUI));
      const dir = aim.dir;
      const angle = Math.atan2(dir.y, dir.x);
      const mastery = 1 + 0.12 * (ROL.skills.mastery ? ROL.skills.mastery(st, id) : 0);
      const scale = sk.scale || (type === 'physical' ? 'physical' : 'magic');
      const classBonus = scale === 'physical'
        ? (this.player.stats.physicalBonus || 0)
        : (this.player.stats.magicBonus || 0);
      const power = scale === 'physical' ? this.player.stats.physicalPower : this.player.stats.magicPower;
      const atk = power * mastery * (1 + classBonus);
      const pierce = scale === 'physical' ? (this.player.stats.armorPen || 0) : 0;
      const crit = Math.random() < this.player.stats.crit;
      const critMult = crit ? 1.85 : 1;

      if (id === 'cleave') {
        this.emitBurstAt(this.player.x, this.player.y, 0xffd9a0, 14);
        const g = this.add.graphics().setDepth(this.player.y + 70).setPosition(this.player.x, this.player.y + 8);
        g.lineStyle(10, 0xffe3ad, 0.55);
        g.beginPath(); g.arc(0, 0, 92, 0, Math.PI * 2); g.strokePath();
        this.tweens.add({ targets: g, alpha: 0, scale: 1.25, duration: 320, onComplete: () => g.destroy() });
        this.hitEnemiesInCircle(this.player.x, this.player.y + 8, sk.radius, atk * sk.dmg * critMult, {
          crit, type, color: crit ? '#ffd166' : info.color, fromX: this.player.x, fromY: this.player.y, pierce
        });
      } else if (id === 'emberbolt') {
        this.spawnPlayerProjectile(
          this.player.x + dir.x * 22, this.player.y + 2 + dir.y * 22, angle, atk * sk.dmg * critMult,
          { speed: sk.speed, type, crit, tint: info.spark, pierce }
        );
      } else if (id === 'mend') {
        const healed = this.player.heal(this.player.maxHp * sk.heal * mastery);
        this.spawnDamageText(this.player.x, this.player.y - 52, healed, { color: '#8ef0b4', label: '+' + Math.round(healed) });
        this.emitBurstAt(this.player.x, this.player.y, 0x8ef0b4, 18);
        this.audio.sfx('heal');
      } else if (id === 'whirlwind') {
        for (let i = 0; i < 2; i++) {
          this.time.delayedCall(i * 320, () => {
            if (this.dead || this.player.dead) return;
            const g = this.add.graphics().setDepth(this.player.y + 70);
            g.lineStyle(9, 0xc7d8ff, 0.5);
            g.beginPath(); g.arc(this.player.x, this.player.y + 8, 108, 0, Math.PI * 2); g.strokePath();
            this.tweens.add({ targets: g, alpha: 0, scale: 1.2, duration: 300, onComplete: () => g.destroy() });
            this.emitBurstAt(this.player.x, this.player.y, 0xc7d8ff, 10);
            const spinCrit = Math.random() < this.player.stats.crit;
            this.hitEnemiesInCircle(this.player.x, this.player.y + 8, sk.radius, atk * sk.dmg * (spinCrit ? 1.85 : 1), {
              crit: spinCrit, type, color: spinCrit ? '#ffd166' : info.color, fromX: this.player.x, fromY: this.player.y, pierce
            });
          });
        }
      } else if (id === 'starfall') {
        const point = this.clampAimPoint(aim.point, 430);
        const tx = point.x;
        const ty = point.y;
        const ring = this.add.circle(tx, ty, sk.radius, 0xb28cf5, 0.08).setDepth(4000).setStrokeStyle(2, 0xb28cf5, 0.6);
        const star = this.add.image(tx, ty - 320, 'glow').setTint(0xd8c6ff).setScale(1.6).setDepth(4100);
        this.tweens.add({ targets: star, y: ty, duration: 520, ease: 'Quad.easeIn' });
        this.time.delayedCall(540, () => {
          if (this.dead) return;
          this.emitBurstAt(tx, ty, 0xb28cf5, 30);
          this.cameras.main.shake(220, 0.008);
          this.flashScreen('#b28cf5');
          this.hitEnemiesInCircle(tx, ty, sk.radius, atk * sk.dmg * critMult, {
            crit, type, color: crit ? '#ffd166' : info.color, fromX: tx, fromY: ty, pierce
          });
          star.destroy();
          ring.destroy();
        });
      } else if (sk.shape) {
        this.castTreeSkill(sk, { atk, crit, type, info, pierce, aim });
      }
      this.updateHud(true);
      return true;
    }

    castTreeSkill(sk, o) {
      const p = this.player;
      if (!p || p.dead) return;
      const aim = o.aim;
      const dir = aim.dir;
      const angle = Math.atan2(dir.y, dir.x);
      const critColor = o.crit ? '#ffd166' : o.info.color;
      const spark = o.crit ? 0xffd166 : o.info.spark;
      const hit = (x, y, dmg, radius) => {
        return this.hitEnemiesInCircle(x, y, radius, dmg, {
          crit: o.crit, type: o.type, color: critColor,
          fromX: x, fromY: y, pierce: o.pierce
        });
      };
      const ring = (x, y, radius, color, width) => {
        const g = this.add.graphics().setDepth(y + 70);
        g.lineStyle(width || 8, color || 0xffffff, 0.5);
        g.beginPath(); g.arc(x, y, radius, 0, Math.PI * 2); g.strokePath();
        this.tweens.add({ targets: g, alpha: 0, scale: 1.18, duration: 360, onComplete: () => g.destroy() });
      };

      if (sk.shape === 'guard') {
        const healed = p.heal(p.maxHp * (sk.heal || 0));
        p.invuln = Math.max(p.invuln || 0, sk.invuln || 0);
        this.spawnDamageText(p.x, p.y - 52, healed, { color: '#8ef0b4', label: '+' + Math.round(healed) });
        this.emitBurstAt(p.x, p.y, 0xffe3a0, 24);
        ring(p.x, p.y + 8, 42, 0xffe3a0, 5);
        this.audio.sfx('heal');
        return;
      }

      if (sk.shape === 'melee' || sk.shape === 'nova') {
        const radius = sk.radius || 110;
        ring(p.x, p.y + 8, radius, spark, 9);
        this.emitBurstAt(p.x, p.y, spark, sk.shape === 'nova' ? 20 : 13);
        if (sk.heal) {
          const healed = p.heal(p.maxHp * sk.heal);
          this.spawnDamageText(p.x, p.y - 54, healed, { color: '#8ef0b4', label: '+' + Math.round(healed) });
        }
        hit(p.x, p.y + 8, o.atk * sk.dmg * (o.crit ? 1.85 : 1), radius);
        this.cameras.main.shake(80, 0.003);
        return;
      }

      if (sk.shape === 'ground') {
        const point = this.clampAimPoint(aim.point, 430);
        const tx = point.x, ty = point.y;
        const radius = sk.radius || 120;
        const aura = this.add.circle(tx, ty, radius, spark, 0.08).setDepth(4000).setStrokeStyle(2, spark, 0.6);
        const mark = this.add.image(tx, ty - 70, 'glow').setTint(spark).setAlpha(0.55).setScale(1.2).setDepth(4100);
        this.tweens.add({ targets: mark, y: ty, alpha: 0.25, duration: sk.delay || 450, ease: 'Quad.easeIn' });
        this.time.delayedCall(sk.delay || 450, () => {
          if (this.dead) { aura.destroy(); mark.destroy(); return; }
          this.emitBurstAt(tx, ty, spark, 26);
          this.cameras.main.shake(150, 0.006);
          this.flashScreen('#' + spark.toString(16).padStart(6, '0'));
          hit(tx, ty, o.atk * sk.dmg * (o.crit ? 1.85 : 1), radius);
          mark.destroy();
          aura.destroy();
        });
        return;
      }

      if (sk.shape === 'volley') {
        const count = sk.count || 3;
        const spread = sk.spread || 0.15;
        for (let i = 0; i < count; i++) {
          const a = angle + (i - (count - 1) / 2) * spread;
          this.spawnPlayerProjectile(
            p.x + Math.cos(a) * 22, p.y + 2 + Math.sin(a) * 22, a,
            o.atk * sk.dmg * (o.crit ? 1.85 : 1),
            { speed: sk.speed || 720, type: o.type, crit: o.crit, tint: o.info.spark, pierce: o.pierce, aoe: 28 }
          );
        }
        return;
      }

      if (sk.shape === 'blink') {
        const point = this.clampAimPoint(aim.point, sk.range || 200);
        const fromX = p.x, fromY = p.y;
        this.emitBurstAt(fromX, fromY, o.info.spark, 18);
        p.setPosition(point.x, point.y);
        if (p.body) p.body.reset(point.x, point.y);
        p.setDepth(p.y + 36);
        if (p.shadow) p.shadow.setPosition(p.x, p.y + 34);
        if (p.aura) p.aura.setPosition(p.x, p.y + 6);
        this.emitBurstAt(point.x, point.y, o.info.spark, 24);
        ring(point.x, point.y + 8, sk.radius || 85, o.info.spark, 7);
        this.cameras.main.shake(100, 0.004);
        hit(point.x, point.y + 8, o.atk * sk.dmg * (o.crit ? 1.85 : 1), sk.radius || 85);
        return;
      }

      if (sk.shape === 'projectile') {
        this.spawnPlayerProjectile(
          p.x + dir.x * 22, p.y + 2 + dir.y * 22, angle,
          o.atk * sk.dmg * (o.crit ? 1.85 : 1),
          { speed: sk.speed || 760, type: o.type, crit: o.crit, tint: o.info.spark, pierce: o.pierce, aoe: 38 }
        );
      }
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
      if (def.boss) {
        st.flags.bosses[def.id] = true;
        ROL.ui.clearBoss();
        this.bossRef = null;
        this.autosave();
      } else {
        st.stats.kills = (st.stats.kills || 0) + 1;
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

      const k = this.keys;
      let mx = 0, my = 0;
      if (k.A.isDown || k.LEFT.isDown) mx -= 1;
      if (k.D.isDown || k.RIGHT.isDown) mx += 1;
      if (k.W.isDown || k.UP.isDown) my -= 1;
      if (k.S.isDown || k.DOWN.isDown) my += 1;
      const joy = ROL.input ? ROL.input.joy : null;
      if (joy && (Math.abs(joy.x) > 0.12 || Math.abs(joy.y) > 0.12)) { mx = joy.x; my = joy.y; }

      this.player.update(dt, { x: mx, y: my });

      if (Phaser.Input.Keyboard.JustDown(k.J) || Phaser.Input.Keyboard.JustDown(k.SPACE)) this.doAttack();
      if (Phaser.Input.Keyboard.JustDown(k.K) || Phaser.Input.Keyboard.JustDown(k.R) || Phaser.Input.Keyboard.JustDown(k.SHIFT)) this.doDash();
      if (Phaser.Input.Keyboard.JustDown(k.Q)) this.castUltimate();
      if (Phaser.Input.Keyboard.JustDown(k.H)) this.quickPotion();
      if (Phaser.Input.Keyboard.JustDown(k.E)) this.doInteract();
      if (Phaser.Input.Keyboard.JustDown(k.ONE)) this.castSlot(0);
      if (Phaser.Input.Keyboard.JustDown(k.TWO)) this.castSlot(1);
      if (Phaser.Input.Keyboard.JustDown(k.THREE)) this.castSlot(2);
      if (Phaser.Input.Keyboard.JustDown(k.FOUR)) this.castSlot(3);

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
      this.arenaW = 1500;
      this.arenaH = 3300;
      this.tint = parseInt((d.color || '#8f7bd8').replace('#', ''), 16);
      this.dungeonMult = (this.diffDef && this.diffDef.reward) || 1;
      this.runSummary = {
        gold: 0, xp: 0, kills: 0, deaths: 0, elites: 0, chests: 0,
        items: {}, materials: {}, startKills: (this.state.stats.kills || 0),
        startDeaths: (this.state.stats.deaths || 0), firstClear: !(this.state.flags.dungeons && this.state.flags.dungeons[d.id])
      };
      const floorByTheme = {
        forest: 'floor_forest', crypt: 'floor_crypt', ice: 'floor_ice',
        fire: 'floor_fire', void: 'floor_void', sky: 'floor_sky', barrow: 'floor_barrow'
      };
      this.floorKey = floorByTheme[d.theme] || 'floor_barrow';

      this.physics.world.setBounds(60, 60, this.arenaW - 120, this.arenaH - 120);
      this.cameras.main.setBounds(0, 0, this.arenaW, this.arenaH);
      this.cameras.main.setBackgroundColor('#14121c');

      this.add.tileSprite(0, 0, this.arenaW, this.arenaH, this.floorKey).setOrigin(0, 0).setDepth(-1000).setTileScale(0.5);
      this.add.rectangle(0, 0, this.arenaW, this.arenaH, 0x05050a, 0.12).setOrigin(0, 0).setDepth(-990);

      this.rooms = [
        { id: 'start', name: 'Entrance', center: 3060, trigger: 3400, state: 'cleared' },
        { id: 'hall1', name: 'First Hall', center: 2530, trigger: 2700, state: 'idle' },
        { id: 'hall2', name: 'Second Hall', center: 2030, trigger: 2200, state: 'idle' },
        { id: 'hall3', name: 'Third Hall', center: 1530, trigger: 1700, state: 'idle' },
        { id: 'elite', name: 'Elite Guardian', center: 1030, trigger: 1200, state: 'idle', elite: true },
        { id: 'boss', name: 'Boss Arena', center: 470, trigger: 760, state: 'idle', boss: true }
      ];
      this.buildDungeon(d);

      this.player = new ROL.Player(this, this.arenaW / 2, 3140, this.state);
      this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
      this.fitCamera();
      this.scale.on('resize', this.onResize, this);
      this.events.once('shutdown', () => this.scale.off('resize', this.onResize, this));

      this.enemies = this.add.group();
      this.blockers = this.physics.add.staticGroup();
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

    buildDungeon(d) {
      const W = this.arenaW;
      const tint = this.tint;
      const openEnergy = 0.05;

      // side colonnade
      for (let y = 120; y < this.arenaH - 80; y += 250) {
        [96, W - 96].forEach((x) => {
          this.add.image(x, y, 'pillar').setOrigin(0.5, 0.9).setDepth(y).setScale(0.85).setTint(0xa9a2c9).setAlpha(0.85);
        });
      }

      // runic floor sigils mark each room
      this.rooms.forEach((room, i) => {
        const g = this.add.graphics().setDepth(-950);
        g.lineStyle(2, tint, 0.16);
        g.strokeCircle(W / 2, room.center, 176);
        g.lineStyle(1.4, tint, 0.1);
        g.strokeCircle(W / 2, room.center, 208);
        for (let a = 0; a < 12; a++) {
          const ang = (a / 12) * Math.PI * 2;
          const x1 = W / 2 + Math.cos(ang) * 176;
          const y1 = room.center + Math.sin(ang) * 176;
          const x2 = W / 2 + Math.cos(ang) * 198;
          const y2 = room.center + Math.sin(ang) * 198;
          g.lineBetween(x1, y1, x2, y2);
        }
        const numeral = ['', 'I', 'II', 'III', '', ''][i];
        if (numeral) {
          this.add.text(W / 2, room.center - 150, numeral, {
            fontFamily: 'Georgia, serif', fontSize: '22px', color: '#e6dcff'
          }).setOrigin(0.5).setAlpha(0.2).setDepth(-940);
        }
      });

      // braziers along the route
      this.rooms.forEach((room) => {
        [[170, room.center - 150], [W - 170, room.center - 150]].forEach((b) => {
          const brazierTint = d.theme === 'crypt' || d.theme === 'fire' ? 0xff8a4c
            : d.theme === 'ice' ? 0x8fd8ff : d.theme === 'sky' ? 0xffe3a0
            : d.theme === 'forest' ? 0x8fce9a : 0x9b86ff;
          const gl = this.add.image(b[0], b[1], 'glow').setTint(brazierTint).setAlpha(0.26).setScale(1.5).setDepth(b[1] - 1);
          this.addPulse(gl, { alpha: [0.26, 0.44], scale: [1.5, 1.72], duration: 1400 + Phaser.Math.Between(0, 400) });
        });
      });

      // gates between rooms: gate i sits between room i and room i+1
      const gateYs = [2780, 2280, 1780, 1280, 820];
      this.gates = gateYs.map((y, i) => {
        const open = i === 0;
        const sprite = this.add.tileSprite(W / 2, y, W - 230, 40, 'gate_seal')
          .setDepth(y + 6).setBlendMode(Phaser.BlendModes.ADD).setAlpha(open ? openEnergy : 0.82).setTint(tint);
        const glow = this.add.image(W / 2, y, 'glow').setTint(tint).setScale(9, 0.32).setDepth(y + 4)
          .setAlpha(open ? 0 : 0.2).setBlendMode(Phaser.BlendModes.ADD);
        [W / 2 - (W - 230) / 2, W / 2 + (W - 230) / 2].forEach((x) => {
          this.add.image(x, y, 'pillar').setOrigin(0.5, 0.9).setDepth(y + 7).setScale(0.8).setTint(0x9c94bd);
        });
        const body = this.add.rectangle(W / 2, y, W - 240, 30, 0x000000, 0).setDepth(y);
        this.physics.add.existing(body, true);
        body.body.enable = !open;
        return { sprite, glow, body, open };
      });

      // entrance chest: teaches interaction before the first fight
      this.spawnChest(W / 2 + 250, 3000, this.rooms[0]);

      this.addDungeonAtmosphere(d);
    }

    setGate(index, open) {
      const g = this.gates && this.gates[index];
      if (!g || g.open === open) return;
      g.open = open;
      g.body.body.enable = !open;
      this.tweens.add({ targets: g.sprite, alpha: open ? 0.05 : 0.82, duration: 500 });
      this.tweens.add({ targets: g.glow, alpha: open ? 0 : 0.2, duration: 500 });
      if (open) {
        this.emitBurstAt(this.arenaW / 2, g.sprite.y, this.tint, 16);
        this.audio.sfx('portal');
      }
    }

    roomSpawnPos(room) {
      for (let tries = 0; tries < 24; tries++) {
        const x = Phaser.Math.Between(260, this.arenaW - 260);
        const y = room.center + Phaser.Math.Between(-160, 160);
        if (Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) > 300) return { x, y };
      }
      return { x: this.arenaW / 2, y: room.center + 150 };
    }

    startRoom(room) {
      if (this.cleared || this.dead || room.state !== 'idle') return;
      room.state = 'active';
      const idx = this.rooms.indexOf(room);
      if (idx > 0) this.setGate(idx - 1, false);
      this.showCinematic(room.name);
      this.audio.sfx('boss');
      if (room.boss) { this.spawnBoss(); return; }
      const d = this.dungeon;
      if (room.elite) {
        const type = d.elite || 'stone_sentinel';
        const e = new ROL.Enemy(this, this.arenaW / 2, room.center, type, d.level + 1 + (this.diffDef.levelBonus || 0));
        this.prepareEnemy(e, room);
        this.makeElite(e);
        this.enemies.add(e);
        this.tweens.add({ targets: e, alpha: { from: 0, to: 1 }, duration: 500 });
        this.emitBurstAt(this.arenaW / 2, room.center, this.tint, 22);
        const addType = (d.waves[1] && d.waves[1][0] && d.waves[1][0].type) || (d.waves[0][0].type);
        [-150, 150].forEach((dx) => {
          const add = new ROL.Enemy(this, this.arenaW / 2 + dx, room.center + 120, addType, d.level + (this.diffDef.levelBonus || 0));
          this.prepareEnemy(add, room);
          this.enemies.add(add);
          this.tweens.add({ targets: add, alpha: { from: 0, to: 1 }, duration: 500 });
        });
        return;
      }
      const wave = d.waves[Math.min(idx - 1, d.waves.length - 1)] || d.waves[0];
      wave.forEach((group) => {
        for (let i = 0; i < group.count; i++) {
          const pos = this.roomSpawnPos(room);
          const e = new ROL.Enemy(this, pos.x, pos.y, group.type, group.level || d.level);
          this.prepareEnemy(e, room);
          this.enemies.add(e);
          this.tweens.add({ targets: e, alpha: { from: 0, to: 1 }, duration: 400 });
        }
      });
      this.emitBurstAt(this.arenaW / 2, room.center, this.tint, 14);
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
      const idx = this.rooms.indexOf(room);
      if (idx < this.gates.length) this.setGate(idx, true);
      if (room.elite) {
        this.showCinematic('Elite guardian fallen');
      } else {
        this.showCinematic('Hall cleared');
      }
      if (!room.chestSpawned) {
        room.chestSpawned = true;
        this.spawnChest(this.arenaW / 2 + (idx % 2 ? -220 : 220), room.center + 120, room);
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
      if (near && Phaser.Input.Keyboard.JustDown(this.keys.E)) this.doInteract();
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
      const b = new ROL.Boss(this, this.arenaW / 2, 470, d.boss, d.bossLevel + (this.diffDef.levelBonus || 0));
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
      this.state.stats.kills = (this.state.stats.kills || 0) + 1;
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
      this.gainXp(boss.xpReward, boss);
      st.flags.bosses = st.flags.bosses || {};
      const firstBossKill = !st.flags.bosses[boss.def.id];
      st.flags.bosses[boss.def.id] = true;
      /* Every great enemy teaches one signature art the first time it falls.
         Ultimates live in a single slot, so you choose one path to master. */
      if (firstBossKill && ROL.ultimates) {
        const drop = ROL.ultimates.grantForBoss(st, boss.def.id);
        if (drop && drop.fresh) {
          ROL.ui.toast('<b>Ultimate learned</b> — ' + drop.ult.name, 'good', 'spark');
          ROL.ui.syncSkillbar(this.player, st);
        }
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

      const k = this.keys;
      let mx = 0, my = 0;
      if (k.A.isDown || k.LEFT.isDown) mx -= 1;
      if (k.D.isDown || k.RIGHT.isDown) mx += 1;
      if (k.W.isDown || k.UP.isDown) my -= 1;
      if (k.S.isDown || k.DOWN.isDown) my += 1;
      const joy = ROL.input ? ROL.input.joy : null;
      if (joy && (Math.abs(joy.x) > 0.12 || Math.abs(joy.y) > 0.12)) { mx = joy.x; my = joy.y; }
      this.player.update(dt, { x: mx, y: my });

      if (Phaser.Input.Keyboard.JustDown(k.J) || Phaser.Input.Keyboard.JustDown(k.SPACE)) this.doAttack();
      if (Phaser.Input.Keyboard.JustDown(k.K) || Phaser.Input.Keyboard.JustDown(k.R) || Phaser.Input.Keyboard.JustDown(k.SHIFT)) this.doDash();
      if (Phaser.Input.Keyboard.JustDown(k.Q)) this.castUltimate();
      if (Phaser.Input.Keyboard.JustDown(k.H)) this.quickPotion();
      if (Phaser.Input.Keyboard.JustDown(k.ONE)) this.castSlot(0);
      if (Phaser.Input.Keyboard.JustDown(k.TWO)) this.castSlot(1);
      if (Phaser.Input.Keyboard.JustDown(k.THREE)) this.castSlot(2);
      if (Phaser.Input.Keyboard.JustDown(k.FOUR)) this.castSlot(3);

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
        if (room.state === 'idle' && this.player.y < room.trigger) {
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
