/* The player character — movement, strikes, dash and defensive timing. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, state) {
      super(scene, x, y, 'p_down_0');
      this.state = state;
      this.lookSig = null;
      this.sceneRef = scene;
      this.dead = false;
      this.facing = new Phaser.Math.Vector2(0, 1);
      this.attackCd = 0;
      this.attackLock = 0;
      this.attackAnim = null;
      this.attacking = false;
      this.attackToken = 0;
      this.dashCd = 0;
      this.dashT = 0;
      this.invuln = 0;
      this.bob = 0;
      this.skillsCd = {};
      this.ultCd = 0;
      this.potionCd = 0;
      this.swingSide = 1;
      this.stepT = 0;
      this.regenT = 0;
      this.hpCarry = 0;
      this.mpCarry = 0;
      this.shield = 0;
      this.shieldUntil = 0;

      if (ROL.pixelart) ROL.pixelart.ensurePlayerAnims(scene);
      scene.add.existing(this);
      scene.physics.add.existing(this);
      this.setDepth(y);
      this.body.setSize(22, 16);
      this.body.setOffset((this.width - 22) / 2, this.height - 24);
      this.body.setCollideWorldBounds(true);
      this.setOrigin(0.5, 0.5);

      this.shadow = scene.add.image(x, y + 34, 'shadow').setAlpha(0.38).setScale(0.8, 0.55).setDepth(y - 1);
      this.aura = scene.add.image(x, y, 'glow').setTint(0xe3b667).setAlpha(0.05).setScale(0.9).setDepth(y - 2);

      this.refreshStats();
      const p = state.player;
      if (p.hp == null) p.hp = this.stats.maxHp;
      if (p.mp == null) p.mp = this.stats.maxMp;
    }

    refreshStats() {
      this.stats = ROL.progress.stats(this.state);
      if (ROL.appearance) ROL.appearance.sync(this, this.state);
      if (ROL.charfx) ROL.charfx.attachPlayer(this, this.state);
      const p = this.state.player;
      p.hp = Math.min(p.hp == null ? this.stats.maxHp : p.hp, this.stats.maxHp);
      p.mp = Math.min(p.mp == null ? this.stats.maxMp : p.mp, this.stats.maxMp);
      this.speed = this.stats.speed;
    }

    get hp() { return this.state.player.hp; }
    set hp(v) { this.state.player.hp = Phaser.Math.Clamp(Math.round(v), 0, this.stats.maxHp); }
    get mp() { return this.state.player.mp; }
    set mp(v) { this.state.player.mp = Phaser.Math.Clamp(Math.round(v), 0, this.stats.maxMp); }
    get maxHp() { return this.stats.maxHp; }
    get maxMp() { return this.stats.maxMp; }

    update(dt, moveVec) {
      if (this.dead) return;
      this.attackCd = Math.max(0, this.attackCd - dt);
      this.attackLock = Math.max(0, this.attackLock - dt);
      this.dashCd = Math.max(0, this.dashCd - dt);
      this.invuln = Math.max(0, this.invuln - dt);
      this.ultCd = Math.max(0, this.ultCd - dt);
      if (this.shield > 0 && this.shieldUntil && this.scene.time.now > this.shieldUntil) {
        this.shield = 0;
        this.shieldUntil = 0;
      }
      this.potionCd = Math.max(0, this.potionCd - dt);
      Object.keys(this.skillsCd).forEach((k) => {
        this.skillsCd[k] = Math.max(0, this.skillsCd[k] - dt);
      });

      this.regenT += dt;
      if (this.regenT >= 1 && !this.dead) {
        const sec = this.regenT;
        this.regenT = 0;
        this.hpCarry += (this.stats.hpRegen || 0) * sec;
        this.mpCarry += (this.stats.mpRegen || 0) * sec;
        if (this.hpCarry >= 1) {
          const whole = Math.floor(this.hpCarry);
          this.hpCarry -= whole;
          this.hp = Math.min(this.maxHp, this.hp + whole);
        }
        if (this.mpCarry >= 1) {
          const whole = Math.floor(this.mpCarry);
          this.mpCarry -= whole;
          this.mp = Math.min(this.maxMp, this.mp + whole);
        }
      }

      let vx = moveVec.x, vy = moveVec.y;
      const len = Math.hypot(vx, vy);
      if (len > 1) { vx /= len; vy /= len; }
      if (len < 0.08) { vx = 0; vy = 0; }

      if (this.dashT > 0) {
        this.dashT -= dt;
        const d = this.facing;
        this.setVelocity(d.x * 640, d.y * 640);
        if (Math.random() < 0.7) this.scene.emitTrail(this.x, this.y + 18, 0x9fc6ff);
        return;
      }

      if (vx || vy) {
        this.facing.set(vx, vy).normalize();
        this.setVelocity(vx * this.speed, vy * this.speed);
        const ax = Math.abs(vx), ay = Math.abs(vy);
        if (this.attackLock <= 0) {
          if (ax > ay * 1.15) {
            this.playWalk('side');
            this.setFlipX(vx < 0);
          } else if (vy < 0) {
            this.playWalk('up');
            this.setFlipX(false);
          } else {
            this.playWalk('down');
            this.setFlipX(false);
          }
        }
        this.bob += dt * 11;
        this.setScale(1, 1 + Math.sin(this.bob) * 0.018);
      } else {
        this.setVelocity(0, 0);
        this.bob = 0;
        this.setScale(1, 1);
        if (this.attackLock <= 0) this.idlePose();
      }

      this.setDepth(this.y + 36);
      if (this.shadow) {
        this.shadow.setPosition(this.x, this.y + 34);
        this.shadow.setDepth(this.y - 2);
      }
      if (this.aura) {
        this.aura.setPosition(this.x, this.y + 6);
        this.aura.setDepth(this.y - 3);
      }
      if (this.invuln > 0) this.setAlpha(0.72 + Math.sin(this.scene.time.now * 0.04) * 0.18);
      else this.setAlpha(1);
      if (ROL.charfx) ROL.charfx.updatePlayer(this, dt);
    }

    playWalk(dir) {
      this.idleDir = dir;
      const sig = this.lookSig || '';
      const key = sig ? 'hw_' + sig + '_' + dir : 'walk_' + dir;
      if (this.anims && this.scene.anims.exists(key)) {
        if (!this.anims.currentAnim || this.anims.currentAnim.key !== key || !this.anims.isPlaying) this.play(key, true);
      } else {
        const tex = sig ? 'h_' + sig + '_' + dir + '_0' : 'p_' + dir + '_0';
        if (this.texture.key !== tex) this.setTexture(tex);
      }
    }

    idlePose() {
      const sig = this.lookSig || '';
      const dir = this.idleDir || 'down';
      const anim = sig ? 'hi_' + sig + '_' + dir : '';
      if (this.anims && anim && this.scene.anims.exists(anim)) {
        if (!this.anims.currentAnim || this.anims.currentAnim.key !== anim || !this.anims.isPlaying) {
          this.play(anim, true);
        }
        return;
      }
      if (this.anims && this.anims.isPlaying) this.anims.stop();
      const tex = sig ? 'h_' + sig + '_' + dir + '_0' : 'p_' + dir + '_0';
      if (this.texture.key !== tex) this.setTexture(tex);
    }

    aimTarget(enemies, range) {
      let best = null, bestD = range || 150;
      (enemies || []).forEach((e) => {
        if (!e || e.dead || !e.active) return;
        const d = Phaser.Math.Distance.Between(this.x, this.y, e.x, e.y);
        if (d < bestD) { bestD = d; best = e; }
      });
      if (best) {
        const a = Phaser.Math.Angle.Between(this.x, this.y, best.x, best.y);
        this.facing.set(Math.cos(a), Math.sin(a));
      }
      return this.facing.clone();
    }

    attack(enemies) {
      if (this.dead || this.attackCd > 0) return false;
      /* The weapon in hand decides how the basic attack works. There are no
         classes any more: pick up a bow and you shoot, pick up a staff and you
         throw arcane bolts, pick up daggers and you strike twice as fast.
         Damage lands on the animation's contact frame, not on the key press. */
      const style = ROL.items.equippedStyle(this.state);
      const ranged = !!style.ranged;
      this.attackCd = style.cd / (this.stats.attackSpeed || 1);
      const dir = this.aimTarget(enemies, ranged ? style.range : 150);
      const angle = Math.atan2(dir.y, dir.x);
      const scale = style.scale === 'magic' ? 'magic' : 'physical';
      const power = scale === 'magic' ? this.stats.magicPower : this.stats.physicalPower;
      const dmg = power * (0.95 + Math.random() * 0.18) * (style.mult || 1);
      const crit = Math.random() < this.stats.crit;
      this.swingSide *= -1;
      const anim = ROL.appearance && ROL.appearance.playAttack
        ? ROL.appearance.playAttack(this, style, dir)
        : null;
      if (anim) this.attackCd = Math.max(this.attackCd, anim.duration / 1000 * 0.72);
      if (this.scene.weaponAttack) {
        this.scene.weaponAttack(this, style, dir, angle, dmg, crit, anim);
      }
      return true;
    }

    dash() {
      if (this.dead || this.dashCd > 0) return false;
      this.dashCd = this.stats.dashCooldown || 1.4;
      this.dashT = 0.16;
      this.invuln = Math.max(this.invuln, 0.32);
      this.scene.audio.sfx('dodge');
      this.scene.emitBurstAt(this.x, this.y + 20, 0x9fc6ff, 8);
      return true;
    }

    takeDamage(amount) {
      if (this.dead || this.invuln > 0) return 0;
      if (Math.random() < (this.stats.dodge || 0)) {
        this.invuln = 0.35;
        if (this.scene.spawnDamageText) {
          this.scene.spawnDamageText(this.x, this.y - 46, 0, { color: '#9fdcc4', label: 'Dodge' });
        }
        this.scene.emitBurstAt(this.x, this.y + 12, 0x9fdcc4, 5);
        this.scene.audio.sfx('dodge');
        return 0;
      }
      let incoming = amount;
      if (this.shield > 0) {
        const absorbed = Math.min(this.shield, incoming);
        this.shield -= absorbed;
        incoming -= absorbed;
        if (absorbed > 0 && this.scene.spawnDamageText) {
          this.scene.spawnDamageText(this.x, this.y - 52, 0, { color: '#bdefff', label: 'Blocked ' + Math.round(absorbed) });
        }
        if (incoming <= 0) {
          this.invuln = 0.35;
          this.scene.emitBurstAt(this.x, this.y + 6, 0xbdefff, 8);
          return 0;
        }
      }
      const dmg = Math.max(1, Math.round(incoming - this.stats.def * 0.55));
      this.hp -= dmg;
      if (ROL.statbook) ROL.statbook.taken(this.scene, dmg);
      this.invuln = 0.55;
      this.setTint(0xff7a6a);
      this.scene.time.delayedCall(180, () => { if (this.active) this.clearTint(); });
      this.scene.cameras.main.shake(160, 0.006);
      this.scene.onPlayerHurt(dmg);
      if (this.hp <= 0) {
        this.hp = 0;
        this.die();
      }
      return dmg;
    }

    heal(amount) {
      const before = this.hp;
      this.hp = Math.min(this.maxHp, this.hp + amount);
      return this.hp - before;
    }

    restoreMana(amount) {
      const before = this.mp;
      this.mp = Math.min(this.maxMp, this.mp + amount);
      return this.mp - before;
    }

    die() {
      if (this.dead) return;
      this.dead = true;
      this.setVelocity(0, 0);
      this.body.enable = false;
      this.setTint(0x886060);
      this.scene.tweens.add({ targets: this, angle: 78, alpha: 0.7, y: this.y + 12, duration: 700, ease: 'Quad.easeOut' });
      this.scene.onPlayerDeath();
    }

    reviveAt(x, y) {
      this.dead = false;
      this.body.enable = true;
      this.setAngle(0);
      this.setAlpha(1);
      this.clearTint();
      this.setPosition(x, y);
      this.hp = Math.round(this.maxHp * 0.6);
      this.mp = Math.round(this.maxMp * 0.5);
    }
  }

  ROL.Player = Player;
})();
