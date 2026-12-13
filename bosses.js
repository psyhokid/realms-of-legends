/* Bosses — extended enemies with telegraphed special attacks and phases. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const BOSS_DEFS = {
    hollow_warden: {
      id: 'hollow_warden', name: 'The Ancient Warden', tag: 'barrow', boss: true, pattern: 'warden', dmgType: 'shadow',
      resist: { shadow: 0.35, physical: 0.15, fire: -0.15 },
      aura: [0x9b86ff, 0xff8a4c],
      hp: 880, atk: 24, speed: 76, aggro: 900, range: 86, windup: 0.72, armor: 4,
      xp: 520, gold: [120, 170], tex: 'b_warden', body: [52, 32], bodyOff: [26, 56],
      barY: 108, scale: 1, loot: [{ id: 'potion_hp', chance: 1 }, { id: 'rune_shard', chance: 1 }, { id: 'twin_daggers', chance: 0.45 }]
    },
    emberlord: {
      id: 'emberlord', name: 'The Dead King', tag: 'crypt', boss: true, pattern: 'emberlord', dmgType: 'fire',
      resist: { fire: 0.5, shadow: 0.2, frost: -0.25 },
      aura: [0xff8a4c, 0xffd166],
      hp: 1950, atk: 34, speed: 68, aggro: 950, range: 98, windup: 0.8, armor: 7,
      xp: 1150, gold: [260, 340], tex: 'b_emberlord', body: [54, 34], bodyOff: [27, 58],
      barY: 116, scale: 1, loot: [{ id: 'elixir', chance: 1 }, { id: 'ash_relic', chance: 1 }, { id: 'ash_staff', chance: 0.45 }]
    },
    void_sovereign: {
      id: 'void_sovereign', name: 'The Abyss Keeper', tag: 'void', boss: true, pattern: 'sovereign', dmgType: 'shadow',
      resist: { shadow: 0.45, arcane: 0.2, fire: -0.1 },
      aura: [0x9b86ff, 0xff8a4c],
      hp: 3600, atk: 46, speed: 84, aggro: 1100, range: 100, windup: 0.68, armor: 10,
      xp: 2600, gold: [620, 820], tex: 'b_sovereign', body: [56, 34], bodyOff: [28, 64],
      barY: 124, scale: 1.05, loot: [{ id: 'elixir', chance: 1 }, { id: 'ash_relic', chance: 1 }]
    },
    frost_lord: {
      id: 'frost_lord', name: 'The Frost Lord', tag: 'ice', boss: true, pattern: 'sovereign', dmgType: 'frost',
      resist: { frost: 0.55, physical: 0.1, fire: -0.25 },
      aura: [0x8fd8ff, 0xe8fbff], castTint: 0x8fd8ff, tint: 0x9fd8ff,
      hp: 5200, atk: 50, speed: 80, aggro: 1100, range: 100, windup: 0.7, armor: 12,
      xp: 4000, gold: [800, 1100], tex: 'b_sovereign', body: [56, 34], bodyOff: [28, 64],
      barY: 124, scale: 1.08, loot: [{ id: 'elixir', chance: 1 }, { id: 'rune_shard', chance: 1 }, { id: 'hunting_bow', chance: 0.45 }]
    },
    ashen_dragon: {
      id: 'ashen_dragon', name: 'The Ashen Dragon', tag: 'fire', boss: true, pattern: 'emberlord', dmgType: 'fire',
      resist: { fire: 0.55, physical: 0.15, frost: -0.3 },
      aura: [0xff8a4c, 0xffd166], castTint: 0xff8a4c, tint: 0xffc078,
      hp: 7000, atk: 58, speed: 72, aggro: 1150, range: 104, windup: 0.78, armor: 14,
      xp: 5600, gold: [1200, 1600], tex: 'b_emberlord', body: [54, 34], bodyOff: [27, 58],
      barY: 116, scale: 1.22, loot: [{ id: 'elixir', chance: 1 }, { id: 'ember_mail', chance: 1 }]
    },
    fallen_god: {
      id: 'fallen_god', name: 'The Fallen God', tag: 'sky', boss: true, pattern: 'sovereign', dmgType: 'light',
      resist: { light: 0.5, arcane: 0.35, physical: 0.1, fire: -0.15 },
      aura: [0xffe3a0, 0xffffff], castTint: 0xffe3a0, tint: 0xffe3a0,
      hp: 9000, atk: 68, speed: 88, aggro: 1200, range: 108, windup: 0.66, armor: 18,
      xp: 8000, gold: [1800, 2400], tex: 'b_warden', body: [52, 32], bodyOff: [26, 56],
      barY: 108, scale: 1.3, loot: [{ id: 'elixir', chance: 1 }, { id: 'void_aegis', chance: 1 }]
    }
  };

  Object.assign(ROL.enemyDefs, BOSS_DEFS);

  class Boss extends ROL.Enemy {
    constructor(scene, x, y, defId, level) {
      super(scene, x, y, defId, level);
      this.isBoss = true;
      this.phase = 1;
      this.nextCast = scene.time.now + 2200;
      this.barY = this.def.barY;
      this.setScale((this.def.scale || 1) * 1.05);
      if (this.def.tint) this.setTint(this.def.tint);
      const aura = this.def.aura || [0x9b86ff, 0xff8a4c];
      this.aura = scene.add.image(x, y + 6, 'glow')
        .setTint(aura[0]).setAlpha(0.16).setScale(1.4).setDepth(y - 2);
      this.auraBlend = scene.add.image(x, y + 6, 'glow')
        .setTint(aura[1]).setAlpha(0.1).setScale(1.1).setDepth(y - 2);
      this.nameTag = scene.add.text(x, y - 96, (ROL.lang ? ROL.lang.t(this.def.name) : this.def.name).toUpperCase(), {
        fontFamily: 'Cormorant Garamond, serif', fontSize: '13px', color: '#e9dcc2'
      }).setOrigin(0.5).setAlpha(0.55).setDepth(9001);
    }

    update(time, delta, player) {
      super.update(time, delta, player);
      if (!this.active || this.dead) return;
      if (this.aura) {
        this.aura.setPosition(this.x, this.y + 6);
        this.auraBlend.setPosition(this.x, this.y + 6);
        this.aura.rotation += delta * 0.0004;
        this.auraBlend.rotation -= delta * 0.0006;
      }
      if (this.nameTag) this.nameTag.setPosition(this.x, this.y - 96);
      if (!player || player.dead) return;

      if (this.phase === 1 && this.hp < this.maxHp * 0.5) this.enrage();
      if (time > this.nextCast && this.state !== 'windup') {
        this.cast(time, player);
      }
    }

    enrage() {
      this.phase = 2;
      this.def = Object.assign({}, this.def, { speed: this.def.speed * 1.22 });
      this.setTint(0xffb0a0);
      this.scene.time.delayedCall(220, () => {
        if (!this.active) return;
        if (this.def.tint) this.setTint(this.def.tint); else this.clearTint();
      });
      this.scene.showCinematic(this.def.name + ' is enraged');
      this.scene.cameras.main.shake(280, 0.006);
      this.scene.spawnBurst(this.x, this.y, 0xff8a4c, 22);
      this.nextCast = this.scene.time.now + 800;
    }

    cast(time, player) {
      const p2 = this.phase === 2;
      this.nextCast = time + (p2 ? 2700 : 4300) + Math.random() * 900;
      const pattern = this.def.pattern || this.def.id;
      const tint = this.def.castTint || (pattern === 'emberlord' ? 0xff8a4c : pattern === 'sovereign' ? 0xb28cf5 : 0x9b86ff);
      this.scene.tweens.add({ targets: this, scaleX: this.scaleX * 1.06, scaleY: this.scaleY * 1.06, duration: 180, yoyo: true });
      if (pattern === 'warden') {
        this.scene.audio.sfx('skill');
        const px = player.x, py = player.y;
        this.scene.bossAoe(px, py, 92, 850, this.atk * 1.25, tint);
        this.scene.time.delayedCall(500, () => {
          if (this.dead) return;
          this.scene.bossAoe(px + Phaser.Math.Between(-70, 70), py + Phaser.Math.Between(-70, 70), 78, 700, this.atk * 1.1, tint);
        });
        if (p2) {
          this.scene.time.delayedCall(1100, () => {
            if (this.dead) return;
            this.scene.bossAoe(player.x, player.y, 100, 650, this.atk * 1.3, tint);
          });
        }
      } else if (pattern === 'emberlord') {
        this.scene.audio.sfx('fire');
        const n = p2 ? 14 : 9;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + Math.random() * 0.2;
          this.scene.spawnEnemyProjectile(this.x, this.y, a, this.atk * 0.8, this, { tint: tint, speed: 250 });
        }
        this.scene.time.delayedCall(700, () => {
          if (this.dead) return;
          this.scene.bossAoe(player.x, player.y, 74, 1100, this.atk * 1.6, tint);
        });
        if (p2) {
          this.scene.time.delayedCall(1500, () => {
            if (this.dead) return;
            this.scene.bossAoe(player.x, player.y, 86, 900, this.atk * 1.4, tint);
          });
        }
      } else {
        this.scene.audio.sfx('portal');
        const spreads = p2 ? [0, 0.18, -0.18, 0.36, -0.36] : [0, 0.16, -0.16];
        const base = Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y);
        spreads.forEach((off, i) => {
          this.scene.time.delayedCall(i * 90, () => {
            if (this.dead) return;
            this.scene.spawnEnemyProjectile(this.x, this.y - 10, base + off, this.atk * 0.75, this, { tint: tint, speed: 340, size: 1.2 });
          });
        });
        const rifts = p2 ? 3 : 2;
        for (let i = 0; i < rifts; i++) {
          this.scene.time.delayedCall(600 + i * 340, () => {
            if (this.dead) return;
            this.scene.bossAoe(
              player.x + Phaser.Math.Between(-110, 110),
              player.y + Phaser.Math.Between(-110, 110),
              86, 700, this.atk * 1.25, tint
            );
          });
        }
        if (p2 && !this.summoned) {
          this.summoned = true;
          for (let i = 0; i < 2; i++) {
            this.scene.spawnMinion(this.x + (i ? 60 : -60), this.y + 30, 'barrow_wisp', 12);
          }
        }
      }
    }

    die(opts) {
      if (this.aura) { this.aura.destroy(); this.aura = null; }
      if (this.auraBlend) { this.auraBlend.destroy(); this.auraBlend = null; }
      if (this.nameTag) { this.nameTag.destroy(); this.nameTag = null; }
      this.scene.cameras.main.shake(420, 0.012);
      this.scene.flashScreen('#f6d59a');
      this.scene.spawnBurst(this.x, this.y, 0xffd9a0, 40);
      super.die(opts);
    }
  }

  ROL.bossDefs = BOSS_DEFS;
  ROL.Boss = Boss;
})();
