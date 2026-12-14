/* Enemy archetypes and their behaviour. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const DEFS = {
    gloom_wolf: {
      id: 'gloom_wolf', name: 'Gloom Wolf', tag: 'forest', dmgType: 'physical',
      resist: { shadow: 0.25, fire: -0.15 },
      hp: 46, atk: 9, speed: 104, aggro: 340, range: 48, windup: 0.42, armor: 0,
      xp: 26, gold: [3, 8], tex: 'e_wolf', body: [30, 18], bodyOff: [13, 24],
      barY: 44, scale: 1, loot: [{ id: 'rune_shard', chance: 0.16 }, { id: 'hunting_bow', chance: 0.03 }]
    },
    thornback: {
      id: 'thornback', name: 'Thornback Brute', tag: 'forest', dmgType: 'physical',
      resist: { physical: 0.2, fire: -0.2 },
      hp: 132, atk: 16, speed: 62, aggro: 300, range: 56, windup: 0.7, armor: 2,
      xp: 58, gold: [8, 16], tex: 'e_brute', body: [34, 22], bodyOff: [15, 30],
      barY: 62, scale: 1, loot: [{ id: 'potion_hp', chance: 0.18 }, { id: 'rune_shard', chance: 0.2 }, { id: 'twin_daggers', chance: 0.03 }]
    },
    ash_imp: {
      id: 'ash_imp', name: 'Ash Imp', tag: 'cinder', ranged: true, dmgType: 'fire',
      resist: { fire: 0.5, frost: -0.3 },
      hp: 62, atk: 12, speed: 92, aggro: 380, range: 260, keepFar: 210, keepNear: 140,
      shootCd: 2.4, windup: 0.55, armor: 0,
      xp: 40, gold: [5, 12], tex: 'e_imp', body: [22, 22], bodyOff: [11, 26],
      barY: 50, scale: 1, loot: [{ id: 'rune_shard', chance: 0.22 }, { id: 'potion_mp', chance: 0.12 }, { id: 'ash_staff', chance: 0.03 }]
    },
    stone_sentinel: {
      id: 'stone_sentinel', name: 'Stone Sentinel', tag: 'cinder', dmgType: 'physical',
      resist: { physical: 0.35, arcane: -0.25 },
      hp: 205, atk: 22, speed: 46, aggro: 310, range: 74, windup: 0.9, armor: 5,
      xp: 92, gold: [14, 26], tex: 'e_golem', body: [38, 26], bodyOff: [14, 34],
      barY: 70, scale: 1, loot: [{ id: 'ash_relic', chance: 0.2 }, { id: 'potion_hp', chance: 0.2 }]
    },
    // dungeon variants
    barrow_wisp: {
      id: 'barrow_wisp', name: 'Barrow Wisp', tag: 'barrow', ranged: true, dmgType: 'shadow',
      resist: { shadow: 0.4, fire: -0.2 },
      hp: 70, atk: 13, speed: 86, aggro: 420, range: 300, keepFar: 240, keepNear: 170,
      shootCd: 2.1, windup: 0.5, armor: 0,
      xp: 48, gold: [6, 14], tex: 'e_wisp', body: [22, 22], bodyOff: [12, 28],
      barY: 56, scale: 1, loot: [{ id: 'potion_mp', chance: 0.2 }]
    },
    crypt_horror: {
      id: 'crypt_horror', name: 'Crypt Horror', tag: 'crypt', dmgType: 'shadow',
      resist: { shadow: 0.3, fire: -0.15 },
      hp: 240, atk: 25, speed: 58, aggro: 340, range: 70, windup: 0.8, armor: 4,
      xp: 110, gold: [18, 30], tex: 'e_horror', body: [38, 26], bodyOff: [13, 36],
      barY: 74, scale: 1, loot: [{ id: 'ash_relic', chance: 0.25 }, { id: 'potion_hp', chance: 0.25 }]
    }
  };

  function scaled(def, level) {
    const l = Math.max(1, level || 1);
    return {
      hp: Math.round(def.hp * (1 + (l - 1) * 0.24)),
      atk: def.atk * (1 + (l - 1) * 0.17),
      xp: Math.round(def.xp * (1 + (l - 1) * 0.35)),
      gold: [Math.round(def.gold[0] * (1 + (l - 1) * 0.2)), Math.round(def.gold[1] * (1 + (l - 1) * 0.2))]
    };
  }

  class Enemy extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, defId, level, opts) {
      const def = DEFS[defId];
      if (!def) throw new Error('Unknown enemy ' + defId);
      super(scene, x, y, def.tex);
      this.def = def;
      this.level = level || 1;
      const s = scaled(def, this.level);
      this.maxHp = s.hp;
      this.hp = s.hp;
      this.atk = s.atk;
      this.xpReward = s.xp;
      this.goldRange = s.gold;
      this.isBoss = false;
      this.dead = false;
      this.state = 'idle';
      this.windup = 0;
      this.stagger = 0;
      this.nextShot = 0;
      this.wanderT = 0;
      this.homeX = x;
      this.homeY = y;
      this.targetX = x;
      this.targetY = y;
      this.useFlip = false;

      scene.add.existing(this);
      scene.physics.add.existing(this);
      this.setDepth(y);
      this.setScale(def.scale || 1);
      const bw = def.body[0], bh = def.body[1];
      this.body.setSize(bw, bh);
      this.body.setOffset(def.bodyOff[0], def.bodyOff[1]);
      this.body.setCollideWorldBounds(true);
      this.body.setMaxVelocity(600, 600);

      this.shadow = scene.add.image(x, y + 14, 'shadow').setDepth(y - 1).setAlpha(0.4).setScale(0.9, 0.5);
      this.hpBar = scene.add.graphics().setDepth(9000);
      this.hpBarAlpha = 0;
      this.lastX = x;
      this.facing = 1;
      this.slowUntil = 0;
      this.slowFactor = 1;

      if (opts && opts.elite) {
        this.maxHp = Math.round(this.maxHp * 1.6);
        this.hp = this.maxHp;
        this.atk *= 1.25;
        this.xpReward = Math.round(this.xpReward * 2);
        this.setScale((def.scale || 1) * 1.12);
        this.elite = true;
      }
    }

    faceTowards(px) {
      if (px < this.x - 4) this.setFlipX(true);
      else if (px > this.x + 4) this.setFlipX(false);
    }

    update(time, delta, player) {
      if (this.dead || !this.active) return;
      const dt = Math.min(delta, 60) / 1000;
      // pixel-idle / walk cycle: breathing sway plus a bounce while moving
      const vel = this.body ? this.body.velocity : { x: 0, y: 0 };
      const moving = Math.hypot(vel.x, vel.y) > 8;
      if (this.baseScale == null) this.baseScale = this.scaleX;
      this.animT = (this.animT || 0) + dt * (moving ? 10.5 : 3.1);
      const amp = moving ? 0.055 : 0.022;
      this.setScale(this.baseScale, this.baseScale * (1 + Math.sin(this.animT) * amp));
      this.setRotation(Math.sin(this.animT * 0.5) * (moving ? 0.03 : 0.01));
      if (this.shadow) this.shadow.setPosition(this.x, this.y + 16);
      if (this.hp < this.maxHp) this.hpBarAlpha = Math.min(1, this.hpBarAlpha + dt * 3);
      else this.hpBarAlpha = Math.max(0, this.hpBarAlpha - dt * 2);
      this.drawBar();

      if (this.stagger > 0) {
        this.stagger -= dt;
        return;
      }
      if (!player || player.dead) {
        this.setVelocity(0, 0);
        return;
      }

      if (this.state === 'windup') {
        this.windup -= dt;
        this.setVelocity(0, 0);
        if (this.windup <= 0) {
          this.state = 'chase';
          this.clearTint();
          if (this._onWindup) this._onWindup();
          this._onWindup = null;
        }
        return;
      }

      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const dist = Math.hypot(dx, dy) || 1;
      this.faceTowards(player.x);

      if (this.state === 'idle') {
        this.wander(dt);
        if (dist < this.def.aggro) this.state = 'chase';
        return;
      }

      // chase
      this.setDepth(this.y);
      const slowed = this.slowUntil && this.scene.time.now < this.slowUntil;
      const slowMul = slowed ? this.slowFactor : 1;
      if (this.def.ranged) {
        const d = this.def;
        let vx = 0, vy = 0;
        if (dist > d.keepFar) { vx = (dx / dist) * d.speed * slowMul; vy = (dy / dist) * d.speed * slowMul; }
        else if (dist < d.keepNear) { vx = -(dx / dist) * d.speed * slowMul; vy = -(dy / dist) * d.speed * slowMul; }
        this.setVelocity(vx, vy);
        if (dist < d.range && time > this.nextShot) {
          this.nextShot = time + d.shootCd * 1000;
          this.begWindup(0.35, () => this.shoot(player));
        }
      } else {
        const d = this.def;
        if (dist > d.range * 0.92) {
          const sp = d.speed * slowMul;
          this.setVelocity((dx / dist) * sp, (dy / dist) * sp);
        } else {
          this.setVelocity(0, 0);
          this.begWindup(d.windup, () => this.strike(player));
        }
      }
    }

    wander(dt) {
      this.wanderT -= dt;
      if (this.wanderT <= 0) {
        this.wanderT = 1.6 + Math.random() * 2.4;
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * 80;
        this.targetX = this.homeX + Math.cos(a) * r;
        this.targetY = this.homeY + Math.sin(a) * r;
      }
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const d = Math.hypot(dx, dy);
      if (d > 8) this.setVelocity((dx / d) * 34, (dy / d) * 34);
      else this.setVelocity(0, 0);
    }

    begWindup(seconds, onDone) {
      if (this.state === 'windup') return;
      this.state = 'windup';
      this.windup = seconds;
      this._onWindup = onDone;
      this.setTint(0xffbba8);
      // telegraph ring
      const ring = this.scene.add.circle(this.x, this.y + 8, this.def.range || 60, 0xd15048, 0.12)
        .setDepth(this.y - 1).setStrokeStyle(1, 0xd15048, 0.5);
      this.scene.tweens.add({
        targets: ring, scale: 0.6, alpha: 0.35, duration: seconds * 1000,
        onComplete: () => ring.destroy()
      });
    }

    strike(player) {
      if (this.dead || !player || player.dead) return;
      const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
      this.scene.enemyStrikeFx(this);
      if (dist < (this.def.range || 56) + 22) {
        this.scene.damagePlayer(this.atk, this, this.def.dmgType || 'physical');
      }
    }

    shoot(player) {
      if (this.dead || !player || player.dead) return;
      const a = Phaser.Math.Angle.Between(this.x, this.y + 2, player.x, player.y - 6);
      this.scene.spawnEnemyProjectile(this.x, this.y - 4, a, this.atk, this, { type: this.def.dmgType || 'physical' });
    }

    applySlow(factor, ms) {
      if (this.dead || this.isBoss && this.def.slowImmune) return;
      const f = Phaser.Math.Clamp(factor || 0.5, 0.15, 1);
      if (f < (this.slowUntil && this.scene.time.now < this.slowUntil ? this.slowFactor : 1)) {
        this.slowFactor = f;
        this.slowUntil = this.scene.time.now + (ms || 1500);
        if (this.setTint) {
          this.setTint(0x9fe3ff);
          this.scene.time.delayedCall(160, () => { if (this.active && !this.dead) this.clearTint(); });
        }
      }
    }

    takeDamage(amount, opts) {
      if (this.dead) return 0;
      opts = opts || {};
      const type = opts.type || 'physical';
      const resist = this.def.resist && this.def.resist[type];
      const mult = ROL.damage ? ROL.damage.multiplier(this.def.resist, type) : 1;
      // Armor turns aside steel, while elemental force is met by resistance.
      const armor = opts.pierce || type !== 'physical' ? 0 : this.def.armor || 0;
      const dmg = Math.max(1, Math.round(amount * mult - armor));
      this.lastHitType = type;
      this.lastHitResist = resist || 0;
      this.hp -= dmg;
      if (ROL.statbook) ROL.statbook.dealt(this.scene, dmg, opts);
      this.hpBarAlpha = 1;
      this.setTintFill(0xffffff);
      this.scene.time.delayedCall(70, () => { if (this.active) this.clearTint(); });
      if (!this.isBoss) {
        this.stagger = 0.12;
        const a = Phaser.Math.Angle.Between((opts.fromX || this.x), (opts.fromY || this.y), this.x, this.y);
        this.setVelocity(Math.cos(a) * 120, Math.sin(a) * 120);
      }
      if (this.hp <= 0) this.die(opts);
      return dmg;
    }

    die(opts) {
      if (this.dead) return;
      this.dead = true;
      this.state = 'dead';
      this.body.enable = false;
      if (this.hpBar) this.hpBar.destroy();
      if (this.shadow) this.shadow.destroy();
      this.scene.onEnemyDeath(this);
      this.setVelocity(0, 0);
      this.scene.tweens.add({
        targets: this, alpha: 0, scale: this.scaleX * 1.15, y: this.y - 6,
        duration: 380, ease: 'Quad.easeOut',
        onComplete: () => this.destroy()
      });
    }

    drawBar() {
      if (!this.hpBar) return;
      const g = this.hpBar;
      /* Clearing the graphics every frame for a hidden bar is pure waste, so
         it is only wiped on the frame the bar disappears. */
      if (this.hpBarAlpha <= 0.02 || this.dead) {
        if (this._barDrawn) { g.clear(); this._barDrawn = false; }
        return;
      }
      this._barDrawn = true;
      g.clear();
      const w = this.isBoss ? 90 : 44;
      const x = this.x - w / 2;
      const y = this.y - (this.def.barY || 50);
      g.fillStyle(0x000000, 0.55 * this.hpBarAlpha);
      g.fillRect(x - 1, y - 1, w + 2, 6);
      const pct = Math.max(0, this.hp / this.maxHp);
      const col = pct > 0.55 ? 0x6fbf7f : pct > 0.25 ? 0xd9a24a : 0xd15048;
      g.fillStyle(col, 0.95 * this.hpBarAlpha);
      g.fillRect(x, y, w * pct, 4);
    }
  }

  ROL.enemyDefs = DEFS;
  ROL.Enemy = Enemy;
  ROL.enemyScaled = scaled;
})();
