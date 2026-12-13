/* Hero appearance — class silhouettes plus gear that shows on the character. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  /* ---------- class baselines ---------- */
  const BASE = {
    warrior: {
      skin: '#c9a37a', eyes: '#f6d59a', cloak: '#3a2a22', hood: false,
      legs: '#2b2f3a', armor: '#5b6478', light: '#8b93a8', trim: 'rgba(224,176,92,.6)',
      weapon: 'sword', build: 1.06, robe: false
    },
    mage: {
      skin: '#d8b692', eyes: '#b9e2ff', cloak: '#3b2a55', hood: true,
      legs: '#2c2440', armor: '#4a3a6b', light: '#7b62a8', trim: 'rgba(170,150,255,.65)',
      weapon: 'staff', build: 0.96, robe: true
    },
    assassin: {
      skin: '#b9926c', eyes: '#ffd9a0', cloak: '#1e2430', hood: true,
      legs: '#1f2430', armor: '#2e3644', light: '#4d596c', trim: 'rgba(120,200,190,.5)',
      weapon: 'daggers', build: 0.93, robe: false
    },
    ranger: {
      skin: '#c7a377', eyes: '#d9f0b0', cloak: '#243b2a', hood: true,
      legs: '#2a3026', armor: '#3f5238', light: '#6d8358', trim: 'rgba(170,210,120,.5)',
      weapon: 'bow', build: 0.97, robe: false
    }
  };

  /* ---------- gear looks ---------- */
  const ARMOR = {
    traveler_coat: { style: 'coat', armor: '#4a3a2c', light: '#6d563f', legs: '#2f2a24', trim: 'rgba(224,176,92,.5)' },
    leather_vest: { style: 'leather', armor: '#4a3526', light: '#7a5a3c', legs: '#2b241f', trim: 'rgba(200,160,110,.55)' },
    warden_plate: { style: 'plate', armor: '#5a6470', light: '#98a3b2', legs: '#333a44', trim: 'rgba(210,225,240,.6)' },
    ember_mail: { style: 'mail', armor: '#6b3424', light: '#b0603a', legs: '#3a2118', trim: 'rgba(255,160,90,.65)' },
    void_aegis: { style: 'void', armor: '#2f2b47', light: '#6a5ca8', legs: '#241f38', trim: 'rgba(160,130,255,.7)' }
  };

  const HELM = {
    leather_cap: { style: 'cap', color: '#5b4530', light: '#8a6a48' },
    iron_helm: { style: 'plate', color: '#8b95a4', light: '#c8d2e0' },
    ember_helm: { style: 'horned', color: '#7a3a24', light: '#e08a4a' },
    void_crown: { style: 'crown', color: '#4a3f78', light: '#9b86e0' },
    old_hood: { style: 'hood', color: '#3c4436', light: '#5f6a54' }
  };

  const CLOAK = {
    worn_cloak: { color: '#3c3226', trim: '#6a563c', hood: true },
    forest_cloak: { color: '#2c4430', trim: '#5c7a52', hood: true },
    ember_cloak: { color: '#5a2a1e', trim: '#a8563a', hood: true },
    void_mantle: { color: '#2b2545', trim: '#6d5aa8', hood: true }
  };

  const WEAPON_LOOK = {
    emberfang: 'axe',
    wardens_edge: 'greatsword',
    voidreaver: 'greatsword',
    iron_longsword: 'sword',
    rusty_blade: 'sword',
    hunting_bow: 'bow',
    ash_staff: 'staff',
    twin_daggers: 'daggers'
  };

  function trimmed(v) {
    return String(v || '').replace(/[^a-z0-9_]/gi, '');
  }

  function lookFor(state) {
    const p = (state && state.player) || {};
    /* No classes: the weapon you carry sets the build and palette of your
       hero, so a bow looks like a hunter and a staff like a caster. */
    const arch = ROL.items ? ROL.items.archetype(state) : 'warrior';
    const cls = BASE[arch] ? arch : 'warrior';
    const base = BASE[cls];
    const eq = p.equip || {};
    const arm = (eq.armor && ARMOR[eq.armor]) || null;
    const helm = (eq.helmet && HELM[eq.helmet]) || null;
    const cloak = (eq.cloak && CLOAK[eq.cloak]) || null;
    const weapon = (eq.weapon && WEAPON_LOOK[eq.weapon]) || base.weapon;
    const look = {
      cls,
      skin: base.skin,
      eyes: base.eyes,
      legs: (arm && arm.legs) || base.legs,
      armor: (arm && arm.armor) || base.armor,
      light: (arm && arm.light) || base.light,
      trim: (arm && arm.trim) || base.trim,
      style: (arm && arm.style) || (base.robe ? 'robe' : 'cloth'),
      robe: base.robe || (arm && arm.style === 'robe'),
      cloakColor: (cloak && cloak.color) || base.cloak,
      cloakTrim: (cloak && cloak.trim) || 'rgba(0,0,0,.35)',
      hood: base.hood || !!(cloak && cloak.hood),
      helm,
      weapon,
      build: base.build,
      trinket: eq.trinket || null
    };
    look.sig = [cls, trimmed(eq.armor) || '-', trimmed(eq.helmet) || '-', trimmed(eq.cloak) || '-', trimmed(eq.weapon) || '-'].join('_');
    return look;
  }

  /* ---------- the sprite ---------- */
  function drawHero(ctx, w, h, o) {
    const baseY = h - 6;
    const stp = o.step || 0;
    const lA = Math.round(stp * 3);
    const lB = Math.round(-stp * 3);

    ctx.save();
    ctx.translate(w / 2, baseY);
    ctx.scale(o.build || 1, 1);

    // quiver for the ranger
    if (o.cls === 'ranger') {
      ctx.save();
      ctx.rotate(-0.35);
      ctx.fillStyle = '#4a3626';
      ctx.fillRect(7, -50, 7, 18);
      ctx.fillStyle = '#8a6a48';
      ctx.fillRect(7, -52, 7, 3);
      ctx.strokeStyle = '#c9b18a';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(8.5 + i * 2, -52);
        ctx.lineTo(8.5 + i * 2, -58);
        ctx.stroke();
      }
      ctx.restore();
    }

    // cloak
    ctx.fillStyle = o.cloakColor;
    ctx.beginPath();
    ctx.moveTo(-11, -46);
    ctx.quadraticCurveTo(-20 - (stp > 0 ? 1 : 0), -26, -16, -2);
    ctx.quadraticCurveTo(0, 6, 16, -2);
    ctx.quadraticCurveTo(20 + (stp < 0 ? 1 : 0), -26, 11, -46);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = o.cloakTrim;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // legs or a robe
    if (o.robe || o.style === 'robe') {
      const rg = ctx.createLinearGradient(0, -46, 0, 0);
      rg.addColorStop(0, o.light);
      rg.addColorStop(1, o.armor);
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(-10, -46);
      ctx.lineTo(10, -46);
      ctx.quadraticCurveTo(15, -16, 17, 0);
      ctx.quadraticCurveTo(0, 4, -17, 0);
      ctx.quadraticCurveTo(-15, -16, -10, -46);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = o.trim;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-15, -3);
      ctx.quadraticCurveTo(0, 1.5, 15, -3);
      ctx.stroke();
    } else {
      ctx.fillStyle = o.legs;
      ctx.fillRect(-8, -18 + lA, 6, 16 - Math.max(0, lA));
      ctx.fillRect(2, -18 + lB, 6, 16 - Math.max(0, lB));
      ctx.fillStyle = '#2b2118';
      ctx.fillRect(-9, -4 + lA, 8, 5);
      ctx.fillRect(1, -4 + lB, 8, 5);
    }

    // torso
    const tg = ctx.createLinearGradient(-12, -50, 12, -18);
    tg.addColorStop(0, o.light);
    tg.addColorStop(1, o.armor);
    ctx.fillStyle = tg;
    roundRect(ctx, -11, -48, 22, 30, 5);
    ctx.fill();
    ctx.strokeStyle = o.trim;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-9, -24); ctx.lineTo(9, -24);
    ctx.moveTo(0, -46); ctx.lineTo(0, -24);
    ctx.stroke();

    // armor detail
    if (o.style === 'plate' || o.style === 'void') {
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.fillRect(-9, -44, 18, 6);
      ctx.strokeStyle = o.trim;
      ctx.beginPath();
      ctx.moveTo(-6, -40); ctx.lineTo(-6, -26);
      ctx.moveTo(6, -40); ctx.lineTo(6, -26);
      ctx.stroke();
    } else if (o.style === 'mail') {
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      for (let y = -44; y < -22; y += 4) {
        for (let x = -8; x < 8; x += 4) ctx.fillRect(x + ((y / 4) % 2 ? 2 : 0), y, 1.5, 1.5);
      }
    } else if (o.style === 'leather' || o.style === 'coat') {
      ctx.strokeStyle = 'rgba(40,26,16,.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, -44); ctx.lineTo(6, -28);
      ctx.moveTo(8, -44); ctx.lineTo(-6, -28);
      ctx.stroke();
    }
    if (o.style === 'plate' || o.style === 'void' || o.style === 'mail') {
      // pauldrons
      ctx.fillStyle = o.light;
      ellipse(ctx, -12, -44, 7, 5.5, o.light);
      ellipse(ctx, 12, -44, 7, 5.5, o.light);
      ctx.strokeStyle = o.trim;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(-12, -44, 6.5, Math.PI, Math.PI * 2);
      ctx.arc(12, -44, 6.5, Math.PI, Math.PI * 2);
      ctx.stroke();
    }

    // belt and pendant
    ctx.fillStyle = 'rgba(20,16,12,.5)';
    ctx.fillRect(-10, -26, 20, 3);
    if (o.trinket) {
      const glow = o.trinket === 'heart_void' ? '#a78bff' : o.trinket === 'sigil_embers' ? '#ffb066' : '#ffe6a8';
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, -33, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.35;
      ctx.beginPath(); ctx.arc(0, -33, 5, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }

    // arms
    ctx.strokeStyle = o.armor;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-11, -41); ctx.lineTo(-14, -26 - Math.round(stp * 2)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11, -41); ctx.lineTo(14, -27 + Math.round(stp * 2)); ctx.stroke();
    ctx.strokeStyle = o.skin;
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(-14, -28 - Math.round(stp * 2)); ctx.lineTo(-15, -24 - Math.round(stp * 2)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -29 + Math.round(stp * 2)); ctx.lineTo(15, -25 + Math.round(stp * 2)); ctx.stroke();

    // head
    ctx.fillStyle = o.skin;
    ctx.beginPath(); ctx.arc(0, -56, 8.4, 0, Math.PI * 2); ctx.fill();

    // hood (behind a helmet)
    if (o.hood && !o.helm) {
      ctx.fillStyle = o.cloakColor;
      ctx.beginPath();
      ctx.arc(0, -58, 10.5, Math.PI * 0.85, Math.PI * 2.15);
      ctx.lineTo(8, -50);
      ctx.quadraticCurveTo(0, -54, -8, -50);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = o.cloakTrim;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    if (o.helm) {
      drawHelm(ctx, o.helm);
    } else if (o.face !== false) {
      ctx.fillStyle = o.eyes;
      ctx.beginPath(); ctx.arc(-3.2, -55.5, 1.15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(3.2, -55.5, 1.15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(-4, -51.5, 8, 2);
    }

    drawWeapon(ctx, o);
    ctx.restore();
  }

  function drawHelm(ctx, helm) {
    const c = helm.color;
    const l = helm.light;
    ctx.fillStyle = c;
    if (helm.style === 'cap') {
      ctx.beginPath();
      ctx.arc(0, -57, 9.2, Math.PI, Math.PI * 2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = l;
      ctx.fillRect(-10, -58, 20, 2.4);
      ctx.fillStyle = 'rgba(0,0,0,.18)';
      ctx.fillRect(-9, -57, 18, 1.2);
    } else if (helm.style === 'plate') {
      ctx.beginPath();
      ctx.arc(0, -56.5, 9.6, Math.PI * 0.95, Math.PI * 2.05);
      ctx.lineTo(8, -48);
      ctx.lineTo(-8, -48);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = l;
      ctx.fillRect(-1.6, -60, 3.2, 12);
      ctx.fillStyle = '#14171d';
      ctx.fillRect(-7.5, -56, 15, 3.4);
      ctx.fillStyle = 'rgba(255,255,255,.18)';
      ctx.fillRect(-7, -56.6, 14, 1);
    } else if (helm.style === 'horned') {
      ctx.beginPath();
      ctx.arc(0, -56.5, 9.4, Math.PI * 0.92, Math.PI * 2.08);
      ctx.lineTo(8, -49);
      ctx.lineTo(-8, -49);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = l;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-8, -61); ctx.quadraticCurveTo(-15, -66, -13, -72); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(8, -61); ctx.quadraticCurveTo(15, -66, 13, -72); ctx.stroke();
      ctx.fillStyle = '#14171d';
      ctx.fillRect(-7, -55, 14, 2.6);
    } else if (helm.style === 'crown') {
      ctx.fillStyle = l;
      ctx.beginPath();
      ctx.moveTo(-9, -62); ctx.lineTo(-6, -70); ctx.lineTo(-2, -63);
      ctx.lineTo(2, -70); ctx.lineTo(6, -63); ctx.lineTo(9, -70);
      ctx.lineTo(9, -60); ctx.lineTo(-9, -60);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = c;
      ctx.fillRect(-9, -61, 18, 3);
      ctx.fillStyle = 'rgba(255,240,190,0.9)';
      ctx.fillRect(-1.2, -60.2, 2.4, 2.4);
    } else if (helm.style === 'hood') {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(0, -58, 10.5, Math.PI * 0.85, Math.PI * 2.15);
      ctx.lineTo(8, -49);
      ctx.quadraticCurveTo(0, -53, -8, -49);
      ctx.closePath(); ctx.fill();
    }
  }

  function drawWeapon(ctx, o) {
    const kind = o.weapon;
    if (kind === 'bow') {
      ctx.strokeStyle = '#6b4a2a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(16, -56);
      ctx.quadraticCurveTo(26, -40, 16, -22);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(230,230,220,.75)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(16, -56); ctx.lineTo(16, -22); ctx.stroke();
      ctx.strokeStyle = '#c9b18a';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(6, -39); ctx.lineTo(24, -39); ctx.stroke();
      ctx.fillStyle = '#e8ddc0';
      ctx.beginPath();
      ctx.moveTo(24, -39); ctx.lineTo(20, -41); ctx.lineTo(20, -37);
      ctx.closePath(); ctx.fill();
      return;
    }
    if (kind === 'staff') {
      ctx.strokeStyle = '#5c452c';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(17, -4); ctx.lineTo(19, -60); ctx.stroke();
      const g = ctx.createRadialGradient(19, -64, 1, 19, -64, 9);
      g.addColorStop(0, 'rgba(220,205,255,.95)');
      g.addColorStop(0.5, 'rgba(150,120,255,.55)');
      g.addColorStop(1, 'rgba(120,90,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(19, -64, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8dcff';
      ctx.beginPath(); ctx.arc(19, -64, 3.4, 0, Math.PI * 2); ctx.fill();
      return;
    }
    if (kind === 'daggers') {
      [-1, 1].forEach((side) => {
        const x = 15 * side;
        ctx.strokeStyle = '#3a2a1c';
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(x, -26); ctx.lineTo(x + 1 * side, -22); ctx.stroke();
        const g = ctx.createLinearGradient(x, -50, x, -26);
        g.addColorStop(0, '#f2f6ff');
        g.addColorStop(1, '#8d98a8');
        ctx.strokeStyle = g;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x + 1 * side, -26); ctx.lineTo(x + 3 * side, -42); ctx.stroke();
      });
      return;
    }
    if (kind === 'axe') {
      ctx.strokeStyle = '#6b4a2a';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(16, -12); ctx.lineTo(20, -54); ctx.stroke();
      ctx.fillStyle = '#b9c0c9';
      ctx.beginPath();
      ctx.moveTo(19, -54);
      ctx.quadraticCurveTo(31, -56, 30, -42);
      ctx.quadraticCurveTo(24, -46, 19, -44);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.4)';
      ctx.lineWidth = 1;
      ctx.stroke();
      return;
    }
    if (kind === 'greatsword') {
      ctx.strokeStyle = '#5c452c';
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(16, -18); ctx.lineTo(19, -30); ctx.stroke();
      const g = ctx.createLinearGradient(19, -74, 19, -30);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.5, '#cfd9e6');
      g.addColorStop(1, 'rgba(150,165,185,.6)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 5.2;
      ctx.beginPath(); ctx.moveTo(19, -30); ctx.lineTo(19, -70); ctx.stroke();
      ctx.strokeStyle = '#8b6a3a';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(12, -30); ctx.lineTo(26, -30); ctx.stroke();
      return;
    }
    // default sword
    ctx.strokeStyle = '#7a5a2c';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(16, -26); ctx.lineTo(18, -34); ctx.stroke();
    const bg = ctx.createLinearGradient(18, -70, 18, -34);
    bg.addColorStop(0, '#ffe6b0');
    bg.addColorStop(0.55, '#e0a35c');
    bg.addColorStop(1, 'rgba(255,140,70,0.4)');
    ctx.strokeStyle = bg;
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(18, -34); ctx.lineTo(22, -68); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,150,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(18, -36); ctx.lineTo(21.4, -64); ctx.stroke();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function ellipse(ctx, x, y, rx, ry, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }

  /* ---------- runtime textures and animations ---------- */
  const lookCache = {};

  function ensureScene(scene, look) {
    const sig = look.sig;
    if (lookCache[sig] && lookCache[sig].scene === scene && scene.textures.exists('h_' + sig + '_down_0')) return;
    const DIRS = { down: 64, up: 64, side: 58 };
    const STEPS = [0, 1, 0, -1];
    const frameData = {};
    Object.keys(DIRS).forEach((dir) => {
      const frames = [];
      STEPS.forEach((step, i) => {
        const key = 'h_' + sig + '_' + dir + '_' + i;
        if (!scene.textures.exists(key)) {
          const canvas = scene.textures.createCanvas(key, DIRS[dir], 88);
          const ctx = canvas.getContext ? canvas.getContext() : canvas.context;
          drawHero(ctx, DIRS[dir], 88, Object.assign({}, look, {
            step,
            face: dir !== 'up'
          }));
          canvas.refresh();
        }
        frames.push({ key });
      });
      if (!scene.anims.exists('hw_' + sig + '_' + dir)) {
        scene.anims.create({ key: 'hw_' + sig + '_' + dir, frames, frameRate: 9, repeat: -1 });
      }
      frameData[dir] = frames;
    });
    lookCache[sig] = { scene, frames: frameData };
  }

  function sync(player, state) {
    if (!player || !player.scene || !player.scene.textures) return;
    const look = lookFor(state);
    if (player.lookSig === look.sig) return;
    ensureScene(player.scene, look);
    player.lookSig = look.sig;
    player.lookLook = look;
    const moving = player.anims && player.anims.isPlaying;
    player.setTexture('h_' + look.sig + '_down_0');
    if (moving && player.anims.currentAnim) {
      const dir = (player.anims.currentAnim.key || '').split('_').pop();
      const key = 'hw_' + look.sig + '_' + dir;
      if (player.scene.anims.exists(key)) player.play(key, true);
    }
  }

  function portrait(state, scale) {
    const look = lookFor(state);
    const s = scale || 1.4;
    const w = Math.round(64 * s), h = Math.round(88 * s);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    ctx.scale(s, s);
    drawHero(ctx, 64, 88, look);
    ctx.restore();
    return canvas.toDataURL();
  }

  /* ---------- item icons ---------- */
  const rarityInk = {
    common: '#b9b4a8', fine: '#8ec08a', rare: '#7cb0ea', epic: '#b48be0', legend: '#e8b45a'
  };

  const ITEM_SHAPE = {
    rusty_blade: 'sword', iron_longsword: 'sword', wardens_edge: 'greatsword', emberfang: 'axe', voidreaver: 'greatsword',
    traveler_coat: 'robe', leather_vest: 'armor', warden_plate: 'armor', ember_mail: 'armor', void_aegis: 'shield',
    wolf_fang: 'fang', sigil_embers: 'amulet', heart_void: 'skull',
    potion_hp: 'flask', potion_mp: 'flask', elixir: 'elixir',
    leather_cap: 'helm', iron_helm: 'helm', ember_helm: 'helm', void_crown: 'crown',
    worn_cloak: 'cloak', forest_cloak: 'cloak', ember_cloak: 'cloak', void_mantle: 'cloak'
  };

  const ITEM_TINT = {
    potion_hp: '#d63f4a', potion_mp: '#3f7fd6', elixir: '#e0b554',
    forest_amber: '#7fbf6a', grave_iron: '#8d93a0', frost_crystal: '#8fd6ea',
    ember_core: '#e07a3a', void_dust: '#9a7fe0', sky_marble: '#bcd8ee',
    rune_shard: '#c9a45a', ash_relic: '#c97a5a'
  };

  const iconCache = {};

  function itemShape(it) {
    if (ITEM_SHAPE[it.id]) return ITEM_SHAPE[it.id];
    if (it.kind === 'weapon') {
      const k = it.wclass || 'sword';
      return k === 'greatsword' || k === 'axe' || k === 'bow' || k === 'staff' || k === 'daggers' ? k : 'sword';
    }
    if (it.kind === 'armor') return 'armor';
    if (it.kind === 'trinket') return 'amulet';
    if (it.kind === 'consumable') return 'flask';
    return 'gem';
  }

  function drawItem(ctx, shape, ink, tint) {
    ctx.clearRect(0, 0, 24, 24);
    // frame
    ctx.fillStyle = 'rgba(12,14,18,.85)';
    roundRect(ctx, 1, 1, 22, 22, 4);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1;
    roundRect(ctx, 1.5, 1.5, 21, 21, 4);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const steel = '#cdd6e2';
    const steelDark = '#7f8898';
    const wood = '#7a5a34';
    const gold = '#e8c073';

    if (shape === 'sword' || shape === 'greatsword') {
      ctx.fillStyle = steel;
      for (let i = 0; i < 10; i++) ctx.fillRect(16 - i, 4 + i * 1.4, 2, 2);
      ctx.fillStyle = '#f2f6ff';
      ctx.fillRect(15.4, 4, 1, 10);
      ctx.fillStyle = wood;
      ctx.fillRect(5, 17, 6, 2);
      ctx.fillRect(4, 19, 4, 2);
      ctx.fillStyle = gold;
      ctx.fillRect(10, 15, 5, 2);
    } else if (shape === 'axe') {
      ctx.fillStyle = wood;
      ctx.fillRect(11, 6, 2, 14);
      ctx.fillStyle = steel;
      ctx.beginPath();
      ctx.moveTo(13, 6); ctx.lineTo(20, 8); ctx.lineTo(20, 13); ctx.lineTo(13, 14);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#eef3fa';
      ctx.fillRect(18, 8, 2, 5);
    } else if (shape === 'bow') {
      ctx.strokeStyle = wood; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(14, 12, 8, Math.PI * 0.55, Math.PI * 1.45); ctx.stroke();
      ctx.strokeStyle = 'rgba(235,235,225,.8)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(10, 5); ctx.lineTo(10, 19); ctx.stroke();
    } else if (shape === 'staff') {
      ctx.strokeStyle = wood; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(6, 20); ctx.lineTo(16, 6); ctx.stroke();
      const glow = ctx.createRadialGradient(17, 5, 0, 17, 5, 4);
      glow.addColorStop(0, '#e8d6ff'); glow.addColorStop(1, 'rgba(150,110,240,.1)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(17, 5, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b28cf5'; ctx.beginPath(); ctx.arc(17, 5, 2, 0, Math.PI * 2); ctx.fill();
    } else if (shape === 'daggers') {
      ctx.fillStyle = steel;
      ctx.beginPath(); ctx.moveTo(5, 19); ctx.lineTo(14, 6); ctx.lineTo(16, 8); ctx.lineTo(7, 21); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(19, 5); ctx.lineTo(10, 18); ctx.lineTo(8, 16); ctx.lineTo(17, 3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = gold; ctx.fillRect(5, 18, 4, 2); ctx.fillRect(15, 3, 4, 2);
    } else if (shape === 'armor') {
      ctx.fillStyle = steelDark;
      ctx.beginPath();
      ctx.moveTo(8, 4); ctx.lineTo(16, 4); ctx.lineTo(20, 8); ctx.lineTo(18, 20);
      ctx.lineTo(6, 20); ctx.lineTo(4, 8);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = steel;
      ctx.fillRect(11, 6, 2, 12);
      ctx.fillStyle = ink;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(11, 11, 2, 2);
      ctx.globalAlpha = 1;
    } else if (shape === 'robe') {
      ctx.fillStyle = tint || '#6a5a8a';
      ctx.beginPath();
      ctx.moveTo(9, 4); ctx.lineTo(15, 4); ctx.lineTo(19, 20); ctx.lineTo(5, 20);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(8, 15); ctx.lineTo(16, 15); ctx.stroke();
    } else if (shape === 'helm') {
      ctx.fillStyle = steelDark;
      ctx.beginPath(); ctx.arc(12, 12, 7, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(5, 12, 14, 5);
      ctx.fillStyle = steel;
      ctx.fillRect(11.3, 6, 1.6, 10);
      ctx.fillStyle = '#14171d';
      ctx.fillRect(7, 12.5, 10, 1.6);
    } else if (shape === 'crown') {
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.moveTo(5, 16); ctx.lineTo(7, 7); ctx.lineTo(10, 12); ctx.lineTo(12, 5);
      ctx.lineTo(14, 12); ctx.lineTo(17, 7); ctx.lineTo(19, 16);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b8863a';
      ctx.fillRect(5, 16, 14, 2);
    } else if (shape === 'cloak') {
      ctx.fillStyle = tint || '#3f5a44';
      ctx.beginPath();
      ctx.moveTo(12, 4);
      ctx.quadraticCurveTo(20, 8, 18, 20);
      ctx.lineTo(6, 20);
      ctx.quadraticCurveTo(4, 8, 12, 4);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ink; ctx.globalAlpha = 0.7; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(9, 6); ctx.lineTo(8, 20); ctx.moveTo(15, 6); ctx.lineTo(16, 20); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = gold;
      ctx.fillRect(10.5, 5, 3, 2);
    } else if (shape === 'flask' || shape === 'elixir') {
      ctx.fillStyle = '#9aa6b8';
      ctx.fillRect(10, 3, 4, 3);
      ctx.beginPath();
      ctx.moveTo(10, 6); ctx.lineTo(10, 10); ctx.lineTo(6, 18);
      ctx.quadraticCurveTo(6, 21, 9, 21); ctx.lineTo(15, 21);
      ctx.quadraticCurveTo(18, 21, 18, 18); ctx.lineTo(14, 10); ctx.lineTo(14, 6);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = tint || '#c94a58';
      ctx.fillRect(7.4, 14, 9.2, 5.4);
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.fillRect(8.6, 8, 1.4, 6);
    } else if (shape === 'shield') {
      ctx.fillStyle = steelDark;
      ctx.beginPath();
      ctx.moveTo(12, 3); ctx.lineTo(20, 6); ctx.lineTo(20, 12);
      ctx.quadraticCurveTo(20, 19, 12, 22);
      ctx.quadraticCurveTo(4, 19, 4, 12); ctx.lineTo(4, 6);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = steel;
      ctx.fillRect(11, 7, 2, 10);
      ctx.fillRect(8, 10, 8, 2);
    } else if (shape === 'amulet' || shape === 'ring') {
      ctx.strokeStyle = '#c9a45a'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(12, 8, 4, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = tint || ink;
      ctx.beginPath(); ctx.arc(12, 15, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.4)';
      ctx.beginPath(); ctx.arc(11, 14, 1.2, 0, Math.PI * 2); ctx.fill();
    } else if (shape === 'fang') {
      ctx.fillStyle = '#e8ddc0';
      ctx.beginPath();
      ctx.moveTo(8, 4); ctx.quadraticCurveTo(17, 9, 13, 21);
      ctx.quadraticCurveTo(10, 14, 8, 4);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(90,70,40,.5)'; ctx.lineWidth = 1; ctx.stroke();
    } else if (shape === 'skull') {
      ctx.fillStyle = '#e6e0d2';
      ctx.beginPath(); ctx.arc(12, 11, 6.5, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(6, 11, 12, 6);
      ctx.fillStyle = '#20242c';
      ctx.beginPath(); ctx.arc(9.5, 11, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(14.5, 11, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(10.5, 15, 3, 1.6);
    } else {
      // gem
      ctx.fillStyle = tint || ink;
      ctx.beginPath();
      ctx.moveTo(7, 5); ctx.lineTo(17, 5); ctx.lineTo(20, 10);
      ctx.lineTo(12, 21); ctx.lineTo(4, 10);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(7, 5); ctx.lineTo(12, 10); ctx.lineTo(17, 5); ctx.stroke();
    }
  }

  function itemIcon(id) {
    if (iconCache[id]) return iconCache[id];
    const it = ROL.items && ROL.items.get ? ROL.items.get(id) : null;
    if (!it) return '';
    const canvas = document.createElement('canvas');
    canvas.width = 48;
    canvas.height = 48;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.scale(2, 2);
    drawItem(ctx, itemShape(it), rarityInk[it.rarity] || '#b9b4a8', ITEM_TINT[id] || null);
    const url = canvas.toDataURL();
    iconCache[id] = url;
    return url;
  }

  ROL.appearance = {
    lookFor,
    sync,
    portrait,
    itemIcon,
    drawHero,
    refresh() { Object.keys(lookCache).forEach((k) => delete lookCache[k]); }
  };
})();
