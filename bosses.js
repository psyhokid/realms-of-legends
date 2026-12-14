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
    tidebound_abbess: {
      id: 'tidebound_abbess', name: 'The Tidebound Abbess', tag: 'ice', boss: true, pattern: 'abbess', dmgType: 'frost',
      resist: { frost: 0.5, shadow: 0.2, fire: -0.2 },
      aura: [0x8fd8ff, 0xd8fff2], castTint: 0x8fd8ff, tint: 0xa8e6d8,
      hp: 1850, atk: 30, speed: 66, aggro: 980, range: 96, windup: 0.76, armor: 6,
      xp: 900, gold: [210, 290], tex: 'b_sovereign', body: [56, 34], bodyOff: [28, 64],
      barY: 124, scale: 1.02, loot: [{ id: 'elixir', chance: 1 }, { id: 'rune_shard', chance: 1 }, { id: 'hunting_bow', chance: 0.35 }]
    },
    obsidian_colossus: {
      id: 'obsidian_colossus', name: 'The Obsidian Colossus', tag: 'fire', boss: true, pattern: 'colossus', dmgType: 'physical',
      resist: { physical: 0.45, fire: 0.3, frost: -0.15 },
      aura: [0xff8a4c, 0x6b2d2d], castTint: 0xff7a3c, tint: 0xd07a48,
      hp: 4700, atk: 50, speed: 58, aggro: 1050, range: 104, windup: 0.9, armor: 16,
      xp: 3300, gold: [700, 950], tex: 'b_warden', body: [52, 32], bodyOff: [26, 56],
      barY: 108, scale: 1.28, loot: [{ id: 'elixir', chance: 1 }, { id: 'ember_mail', chance: 1 }, { id: 'ash_staff', chance: 0.35 }]
    },
    mirror_queen: {
      id: 'mirror_queen', name: 'The Mirror Queen', tag: 'void', boss: true, pattern: 'mirror', dmgType: 'arcane',
      resist: { arcane: 0.45, shadow: 0.25, physical: 0.1, light: -0.15 },
      aura: [0xd8c6ff, 0xffffff], castTint: 0xd8c6ff, tint: 0xe0d0ff,
      hp: 6400, atk: 62, speed: 86, aggro: 1150, range: 102, windup: 0.68, armor: 15,
      xp: 5200, gold: [1200, 1600], tex: 'b_sovereign', body: [56, 34], bodyOff: [28, 64],
      barY: 124, scale: 1.12, loot: [{ id: 'elixir', chance: 1 }, { id: 'voidreaver', chance: 1 }, { id: 'rune_shard', chance: 1 }]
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

  /* Each pattern has several telegraphed moves. A boss rolls one when its
     cast timer comes up, so the same fight no longer repeats one script. */
  const MOVES = {
    warden: ['slam', 'shockwave', 'sweep'],
    emberlord: ['ring', 'meteors', 'fan'],
    sovereign: ['rift', 'spiral', 'collapse'],
    abbess: ['tide', 'lanterns', 'call'],
    colossus: ['quake', 'boulders', 'pillars'],
    mirror: ['shards', 'mirrorfan', 'duplicates']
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
      const tint = this.def.castTint || (pattern === 'emberlord' || pattern === 'colossus' ? 0xff8a4c
        : pattern === 'abbess' ? 0x8fd8ff
        : pattern === 'mirror' ? 0xd8c6ff
        : pattern === 'sovereign' ? 0xb28cf5 : 0x9b86ff);
      const moves = MOVES[pattern] || MOVES.sovereign;
      const move = moves[Math.floor(Math.random() * moves.length)];
      const angleToPlayer = Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y);
      const later = (delay, fn) => {
        if (this.dead) return;
        this.scene.time.delayedCall(delay, () => {
          if (!this.dead && this.active) fn();
        });
      };
      const aoe = (x, y, radius, warn, mult, delay) => later(delay || 0, () => {
        this.scene.bossAoe(x, y, radius, warn, this.atk * mult, tint);
      });
      const shot = (angle, mult, opts, delay) => later(delay || 0, () => {
        this.scene.spawnEnemyProjectile(this.x, this.y - 10, angle, this.atk * mult, this,
          Object.assign({ tint: tint, speed: 260 }, opts || {}));
      });

      this.scene.tweens.add({ targets: this, scaleX: this.scaleX * 1.06, scaleY: this.scaleY * 1.06, duration: 180, yoyo: true });

      if (move === 'slam') {
        this.scene.audio.sfx('skill');
        const px = player.x, py = player.y;
        aoe(px, py, 92, 850, 1.25, 0);
        aoe(px + Phaser.Math.Between(-70, 70), py + Phaser.Math.Between(-70, 70), 78, 700, 1.1, 500);
        if (p2) aoe(player.x, player.y, 100, 650, 1.3, 1100);
      } else if (move === 'shockwave') {
        this.scene.audio.sfx('skill');
        const n = p2 ? 13 : 9;
        for (let i = 0; i < n; i++) {
          shot((i / n) * Math.PI * 2 + 0.15, 0.55, { speed: 225, size: 1.05 }, i * 38);
        }
        aoe(player.x, player.y, 82, 980, 1.15, 700);
      } else if (move === 'sweep') {
        this.scene.audio.sfx('skill');
        [130, 255, 380].forEach((dist, i) => {
          aoe(this.x + Math.cos(angleToPlayer) * dist, this.y + Math.sin(angleToPlayer) * dist,
            74, 620, 1.0, i * 170);
        });
        if (p2) aoe(player.x, player.y, 90, 760, 1.2, 760);
      } else if (move === 'ring') {
        this.scene.audio.sfx('fire');
        const n = p2 ? 14 : 9;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + Math.random() * 0.2;
          shot(a, 0.8, { speed: 250 }, 0);
        }
        aoe(player.x, player.y, 76, 1100, 1.55, 700);
        if (p2) aoe(player.x, player.y, 88, 900, 1.35, 1500);
      } else if (move === 'meteors') {
        this.scene.audio.sfx('fire');
        const n = p2 ? 7 : 5;
        for (let i = 0; i < n; i++) {
          aoe(player.x + Phaser.Math.Between(-145, 145), player.y + Phaser.Math.Between(-145, 145),
            66, 850, 1.25, i * 285);
        }
      } else if (move === 'fan') {
        this.scene.audio.sfx('fire');
        const spreads = p2 ? [0, 0.13, -0.13, 0.26, -0.26, 0.4, -0.4] : [0, 0.16, -0.16, 0.32, -0.32];
        spreads.forEach((off, i) => shot(angleToPlayer + off, 0.72, { speed: 330 }, i * 55));
        aoe(player.x, player.y, 84, 900, 1.3, 750);
      } else if (move === 'rift') {
        this.scene.audio.sfx('portal');
        const spreads = p2 ? [0, 0.18, -0.18, 0.36, -0.36] : [0, 0.16, -0.16];
        spreads.forEach((off, i) => shot(angleToPlayer + off, 0.75, { speed: 340, size: 1.2 }, i * 90));
        const rifts = p2 ? 3 : 2;
        for (let i = 0; i < rifts; i++) {
          aoe(player.x + Phaser.Math.Between(-110, 110), player.y + Phaser.Math.Between(-110, 110),
            86, 700, 1.25, 600 + i * 340);
        }
        if (p2 && !this.summoned) {
          this.summoned = true;
          for (let i = 0; i < 2; i++) {
            this.scene.spawnMinion(this.x + (i ? 60 : -60), this.y + 30, 'barrow_wisp', 12);
          }
        }
      } else if (move === 'spiral') {
        this.scene.audio.sfx('portal');
        const waves = p2 ? 3 : 2;
        for (let w = 0; w < waves; w++) {
          const n = 9;
          for (let i = 0; i < n; i++) {
            later(w * 360, () => this.scene.spawnEnemyProjectile(this.x, this.y - 10,
              (i / n) * Math.PI * 2 + w * 0.34, this.atk * 0.58, this,
              { tint: tint, speed: 220, size: 1.05 }));
          }
        }
        aoe(player.x, player.y, 90, 900, 1.25, 1200);
      } else if (move === 'collapse') {
        this.scene.audio.sfx('portal');
        const n = p2 ? 14 : 11;
        for (let i = 0; i < n; i++) shot((i / n) * Math.PI * 2, 0.55, { speed: 185, size: 1.3 }, 0);
        aoe(player.x, player.y, 72, 720, 1.15, 650);
        aoe(player.x + Phaser.Math.Between(-90, 90), player.y + Phaser.Math.Between(-90, 90),
          80, 720, 1.2, 1150);
        if (p2) aoe(player.x, player.y, 95, 700, 1.35, 1650);
      } else if (move === 'quake') {
        this.scene.audio.sfx('skill');
        const n = p2 ? 4 : 3;
        for (let i = 0; i < n; i++) {
          aoe(player.x + Phaser.Math.Between(-95, 95), player.y + Phaser.Math.Between(-95, 95),
            112, 1050, 1.42, i * 430);
        }
      } else if (move === 'boulders') {
        this.scene.audio.sfx('skill');
        const n = p2 ? 4 : 3;
        for (let i = 0; i < n; i++) {
          shot(angleToPlayer + Phaser.Math.Between(-8, 8) * 0.012, 0.92, { speed: 215, size: 1.9 }, i * 270);
        }
        aoe(player.x, player.y, 96, 950, 1.2, 800);
      } else if (move === 'pillars') {
        this.scene.audio.sfx('skill');
        const arms = [[0, 0], [118, 0], [-118, 0], [0, 118], [0, -118]];
        arms.forEach((off, i) => aoe(player.x + off[0], player.y + off[1], 68, 780, 1.05, i * 160));
        if (p2) aoe(player.x, player.y, 100, 800, 1.3, 1050);
      } else if (move === 'tide') {
        this.scene.audio.sfx('portal');
        const waves = p2 ? 3 : 2;
        for (let w = 0; w < waves; w++) {
          const n = 10;
          for (let i = 0; i < n; i++) {
            later(w * 420, () => this.scene.spawnEnemyProjectile(this.x, this.y - 10,
              (i / n) * Math.PI * 2 + w * 0.28, this.atk * 0.56, this,
              { tint: tint, speed: 175, size: 1.15 }));
          }
        }
        aoe(player.x, player.y, 84, 900, 1.2, 1000);
      } else if (move === 'lanterns') {
        this.scene.audio.sfx('portal');
        const n = p2 ? 5 : 4;
        for (let i = 0; i < n; i++) {
          aoe(player.x + Phaser.Math.Between(-150, 150), player.y + Phaser.Math.Between(-150, 150),
            70, 900, 1.28, i * 330);
        }
      } else if (move === 'call') {
        this.scene.audio.sfx('boss');
        for (let i = 0; i < 2; i++) {
          this.scene.spawnMinion(this.x + (i ? 72 : -72), this.y + 40, 'barrow_wisp', this.level);
        }
        const spreads = p2 ? [0, 0.18, -0.18, 0.36, -0.36] : [0, 0.2, -0.2];
        spreads.forEach((off, i) => shot(angleToPlayer + off, 0.65, { speed: 300 }, 350 + i * 70));
      } else if (move === 'shards') {
        this.scene.audio.sfx('portal');
        const n = p2 ? 5 : 4;
        for (let i = 0; i < n; i++) {
          aoe(player.x + Phaser.Math.Between(-125, 125), player.y + Phaser.Math.Between(-125, 125),
            66, 700, 1.3, i * 260);
        }
      } else if (move === 'mirrorfan') {
        this.scene.audio.sfx('portal');
        const spreads = p2 ? [0, 0.1, -0.1, 0.2, -0.2, 0.3, -0.3] : [0, 0.12, -0.12, 0.24, -0.24];
        spreads.forEach((off, i) => shot(angleToPlayer + off, 0.7, { speed: 380, size: 1.15 }, i * 45));
        aoe(player.x, player.y, 78, 820, 1.2, 620);
      } else {
        this.scene.audio.sfx('portal');
        for (let i = 0; i < 2; i++) {
          this.scene.spawnMinion(this.x + (i ? 74 : -74), this.y + 36, 'crypt_horror', this.level);
        }
        aoe(player.x + Phaser.Math.Between(-100, 100), player.y + Phaser.Math.Between(-100, 100),
          82, 720, 1.25, 450);
        aoe(player.x + Phaser.Math.Between(-100, 100), player.y + Phaser.Math.Between(-100, 100),
          82, 720, 1.25, 900);
        if (p2) {
          const spreads = [0, 0.2, -0.2, 0.4, -0.4];
          spreads.forEach((off, i) => shot(angleToPlayer + off, 0.62, { speed: 340 }, 1200 + i * 70));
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
