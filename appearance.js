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
    const chestId = eq.chest || eq.armor;
    const chestItem = chestId && ROL.items && ROL.items.get ? ROL.items.get(chestId) : null;
    const helmItem = eq.helmet && ROL.items && ROL.items.get ? ROL.items.get(eq.helmet) : null;
    const gloveItem = eq.gloves && ROL.items && ROL.items.get ? ROL.items.get(eq.gloves) : null;
    const bootItem = eq.boots && ROL.items && ROL.items.get ? ROL.items.get(eq.boots) : null;
    const weaponItem = eq.weapon && ROL.items && ROL.items.get ? ROL.items.get(eq.weapon) : null;
    const arm = (chestId && ARMOR[chestId]) || null;
    const helm = (eq.helmet && HELM[eq.helmet]) || null;
    const cloak = ((eq.amulet || eq.cloak) && CLOAK[eq.amulet || eq.cloak]) || null;
    const weapon = (weaponItem && weaponItem.wclass) || (eq.weapon && WEAPON_LOOK[eq.weapon]) || base.weapon;
    const ga = ROL.gearart || null;
    const armArt = ga ? ga.armor(chestItem) : null;
    const helmArt = ga ? ga.armor(helmItem) : null;
    const gloveArt = ga ? ga.armor(gloveItem) : null;
    const bootArt = ga ? ga.armor(bootItem) : null;
    const weaponArt = ga ? ga.weapon(weaponItem) : null;
    const ranks = [chestItem, helmItem, gloveItem, bootItem].map((it) => ga ? ga.rank(it && it.rarity) : 0);
    const look = {
      cls,
      skin: base.skin,
      eyes: base.eyes,
      legs: (armArt && armArt.legs) || (arm && arm.legs) || base.legs,
      armor: (armArt && armArt.armor) || (arm && arm.armor) || base.armor,
      light: (armArt && armArt.light) || (arm && arm.light) || base.light,
      trim: (armArt && armArt.trim) || (arm && arm.trim) || base.trim,
      style: (armArt && armArt.chest) || (arm && arm.style) || (base.robe ? 'robe' : 'cloth'),
      robe: base.robe || (armArt && armArt.key === 'arcane') || (arm && arm.style === 'robe'),
      cloakColor: (cloak && cloak.color) || base.cloak,
      cloakTrim: (cloak && cloak.trim) || 'rgba(0,0,0,.35)',
      hood: base.hood || !!(cloak && cloak.hood),
      helm,
      helmArt,
      armorArt: armArt,
      gloveArt,
      bootArt,
      weapon,
      weaponArt,
      weaponRarity: weaponItem ? ga.rank(weaponItem.rarity) : 0,
      gearRarity: Math.max.apply(Math, ranks.concat([0])),
      build: base.build,
      trinket: eq.ring || eq.trinket || null
    };
    look.sig = [cls, trimmed(eq.chest || eq.armor) || '-', trimmed(eq.helmet) || '-', trimmed(eq.amulet || eq.cloak) || '-', trimmed(eq.weapon) || '-'].join('_');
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
    const pose = o.pose || null;
    if (pose) {
      ctx.translate(pose.dx || 0, pose.dy || 0);
      ctx.rotate(pose.lean || 0);
    }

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
      const btl = o.bootArt;
      ctx.fillStyle = (btl && btl.boots) || '#2b2118';
      ctx.fillRect(-9, -4 + lA, 8, 5);
      ctx.fillRect(1, -4 + lB, 8, 5);
      if (btl) {
        ctx.fillStyle = btl.trim;
        ctx.fillRect(-9, -3 + lA, 8, 1);
        ctx.fillRect(1, -3 + lB, 8, 1);
        if (btl.shape === 'knight' || btl.shape === 'dragon') {
          ctx.fillStyle = btl.light;
          ctx.fillRect(-10, -5 + lA, 2, 3);
          ctx.fillRect(9, -5 + lB, 2, 3);
        } else if (btl.shape === 'frost') {
          ctx.fillStyle = btl.accent;
          ctx.fillRect(-8, -6 + lA, 1, 2);
          ctx.fillRect(6, -6 + lB, 1, 2);
        } else if (btl.shape === 'dark' || btl.shape === 'demon') {
          ctx.fillStyle = btl.accent;
          ctx.beginPath(); ctx.moveTo(-9, -4 + lA); ctx.lineTo(-12, -7 + lA); ctx.lineTo(-7, -5 + lA); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(8, -4 + lB); ctx.lineTo(11, -7 + lB); ctx.lineTo(6, -5 + lB); ctx.closePath(); ctx.fill();
        } else if (btl.shape === 'flame') {
          ctx.fillStyle = btl.accent;
          ctx.fillRect(-8, -6 + lA, 2, 2); ctx.fillRect(6, -6 + lB, 2, 2);
          ctx.fillStyle = btl.glow; ctx.globalAlpha = 0.7;
          ctx.fillRect(-7, -4 + lA, 4, 1); ctx.fillRect(3, -4 + lB, 4, 1); ctx.globalAlpha = 1;
        } else if (btl.shape === 'storm') {
          ctx.fillStyle = btl.accent;
          ctx.fillRect(-8, -6 + lA, 2, 1); ctx.fillRect(-6, -5 + lA, 2, 1); ctx.fillRect(-4, -4 + lA, 2, 1);
          ctx.fillRect(5, -6 + lB, 2, 1); ctx.fillRect(4, -5 + lB, 2, 1); ctx.fillRect(3, -4 + lB, 2, 1);
        } else if (btl.shape === 'ancient') {
          ctx.fillStyle = btl.light;
          ctx.fillRect(-9, -6 + lA, 7, 1); ctx.fillRect(2, -6 + lB, 7, 1);
        } else if (btl.shape === 'celestial') {
          ctx.fillStyle = btl.light;
          ctx.beginPath(); ctx.moveTo(-9, -5 + lA); ctx.lineTo(-13, -7 + lA); ctx.lineTo(-9, -3 + lA); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(8, -5 + lB); ctx.lineTo(12, -7 + lB); ctx.lineTo(8, -3 + lB); ctx.closePath(); ctx.fill();
        } else if (btl.shape === 'mythic') {
          ctx.fillStyle = btl.trim; ctx.fillRect(-9, -1 + lA, 8, 1); ctx.fillRect(1, -1 + lB, 8, 1);
          ctx.fillStyle = btl.accent; ctx.fillRect(-6, -6 + lA, 2, 2); ctx.fillRect(4, -6 + lB, 2, 2);
        } else if (btl.shape === 'arcane') {
          ctx.fillStyle = btl.accent;
          ctx.fillRect(-6, -5 + lA, 1, 1); ctx.fillRect(4, -5 + lB, 1, 1);
        }
      }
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

    if (o.armorArt) drawArmorTheme(ctx, o);
    if (o.armorArt) drawRarityTrim(ctx, o);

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

    drawArms(ctx, o, stp, pose);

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

    if (o.helmArt) {
      drawThemedHelm(ctx, o.helmArt);
    } else if (o.helm) {
      drawHelm(ctx, o.helm);
    } else if (o.face !== false) {
      ctx.fillStyle = o.eyes;
      ctx.beginPath(); ctx.arc(-3.2, -55.5, 1.15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(3.2, -55.5, 1.15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(-4, -51.5, 8, 2);
    }

    if (pose) drawAttackWeapon(ctx, o, pose);
    else { drawWeapon(ctx, o); drawWeaponEmbellish(ctx, o); }
    drawRarityGlint(ctx, o, pose);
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

  function limb(ctx, x0, y0, x1, y1, color, width, handColor, handSize) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    if (handColor) {
      ctx.fillStyle = handColor;
      ctx.beginPath();
      ctx.arc(x1, y1, handSize || 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawArms(ctx, o, stp, pose) {
    const glove = o.gloveArt;
    const sleeve = o.armor;
    const skin = o.skin;
    if (!pose || pose.handX == null) {
      const handCol = glove ? glove.glove : skin;
      limb(ctx, -11, -41, -14, -26 - Math.round(stp * 2), sleeve, 5, handCol, 1.8);
      limb(ctx, 11, -41, 14, -27 + Math.round(stp * 2), sleeve, 5, handCol, 1.8);
      ctx.strokeStyle = handCol;
      ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(-14, -28 - Math.round(stp * 2)); ctx.lineTo(-15, -24 - Math.round(stp * 2)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, -29 + Math.round(stp * 2)); ctx.lineTo(15, -25 + Math.round(stp * 2)); ctx.stroke();
      if (glove) {
        ctx.strokeStyle = glove.trim;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(-16, -28 - Math.round(stp * 2)); ctx.lineTo(-13, -27 - Math.round(stp * 2)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(13, -28 + Math.round(stp * 2)); ctx.lineTo(16, -27 + Math.round(stp * 2)); ctx.stroke();
        ctx.fillStyle = glove.light;
        ctx.fillRect(-16, -24 - Math.round(stp * 2), 2, 1);
        ctx.fillRect(14, -24 + Math.round(stp * 2), 2, 1);
      }
    } else {
      const hx = pose.handX, hy = pose.handY;
      ctx.strokeStyle = 'rgba(12,9,14,.5)';
      ctx.lineWidth = 7.2;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(11, -41); ctx.lineTo(hx, hy); ctx.stroke();
      limb(ctx, 11, -41, hx, hy, sleeve, 5, glove ? glove.glove : skin, 2.4);
      if (pose.twoHand) {
        limb(ctx, -11, -41, hx - 2, hy + 1, sleeve, 5, glove ? glove.glove : skin, 2.2);
      } else {
        const ohx = pose.offX == null ? -14 : pose.offX;
        const ohy = pose.offY == null ? -25 : pose.offY;
        limb(ctx, -11, -41, ohx, ohy, sleeve, 5, glove ? glove.glove : skin, 2.2);
      }
      if (glove) {
        ctx.strokeStyle = glove.trim;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(hx, hy, 3.2, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  function drawArmorTheme(ctx, o) {
    const a = o.armorArt;
    const key = a.key;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (key === 'knight') {
      ctx.fillStyle = a.light;
      ellipse(ctx, -13, -44, 8.5, 6.4, a.light);
      ellipse(ctx, 13, -44, 8.5, 6.4, a.light);
      ctx.strokeStyle = a.trim; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(-13, -44, 7.5, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(13, -44, 7.5, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = a.accent; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, -42); ctx.lineTo(0, -29); ctx.moveTo(-4, -36); ctx.lineTo(4, -36); ctx.stroke();
    } else if (key === 'dark') {
      ctx.fillStyle = a.light;
      ctx.beginPath(); ctx.moveTo(-15, -49); ctx.lineTo(-21, -56); ctx.lineTo(-8, -45); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(15, -49); ctx.lineTo(21, -56); ctx.lineTo(8, -45); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = a.accent; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-8, -43); ctx.lineTo(0, -35); ctx.lineTo(8, -43); ctx.stroke();
      ctx.fillStyle = a.glow; ctx.globalAlpha = 0.75;
      ctx.fillRect(-1.5, -39, 3, 3); ctx.globalAlpha = 1;
    } else if (key === 'arcane') {
      ctx.fillStyle = a.light;
      ctx.beginPath(); ctx.moveTo(-11, -49); ctx.lineTo(-17, -57); ctx.lineTo(-7, -48); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(11, -49); ctx.lineTo(17, -57); ctx.lineTo(7, -48); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = a.trim; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-6, -46); ctx.lineTo(0, -38); ctx.lineTo(6, -46); ctx.stroke();
      ctx.fillStyle = a.accent;
      ctx.beginPath(); ctx.arc(0, -42, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = a.glow; ctx.globalAlpha = 0.55;
      ctx.beginPath(); ctx.arc(-15, -43, 4.2, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(15, -43, 4.2, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (key === 'frost') {
      ctx.fillStyle = a.light;
      for (let side = -1; side <= 1; side += 2) {
        for (let i = 0; i < 3; i++) {
          const x = side * (10 + i * 3), yy = -49 - i * 3;
          ctx.beginPath(); ctx.moveTo(x - 2, yy + 5); ctx.lineTo(x, yy - 4); ctx.lineTo(x + 2, yy + 5); ctx.closePath(); ctx.fill();
        }
      }
      ctx.strokeStyle = a.accent; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-8, -43); ctx.lineTo(-4, -38); ctx.lineTo(0, -42); ctx.lineTo(4, -37); ctx.lineTo(8, -43); ctx.stroke();
    } else if (key === 'flame') {
      ctx.fillStyle = a.light;
      for (let side = -1; side <= 1; side += 2) {
        for (let i = 0; i < 2; i++) {
          const x = side * (12 + i * 4);
          ctx.beginPath(); ctx.moveTo(x - 5, -44); ctx.lineTo(x + side * 2, -55 - i * 3); ctx.lineTo(x + 4, -43); ctx.closePath(); ctx.fill();
        }
      }
      ctx.strokeStyle = a.trim; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, -43); ctx.quadraticCurveTo(5, -38, 0, -32); ctx.quadraticCurveTo(-5, -38, 0, -43); ctx.stroke();
      ctx.fillStyle = a.glow; ctx.globalAlpha = 0.85;
      ctx.fillRect(-1.5, -39, 3, 3); ctx.globalAlpha = 1;
    } else if (key === 'storm') {
      ctx.fillStyle = a.light;
      for (let side = -1; side <= 1; side += 2) {
        ctx.beginPath();
        ctx.moveTo(side * 9, -46);
        ctx.lineTo(side * 20, -53);
        ctx.lineTo(side * 16, -45);
        ctx.lineTo(side * 21, -42);
        ctx.lineTo(side * 8, -42);
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = a.trim; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-4, -47); ctx.lineTo(1, -42); ctx.lineTo(-2, -41); ctx.lineTo(4, -34); ctx.stroke();
    } else if (key === 'ancient') {
      ctx.fillStyle = a.light;
      ellipse(ctx, -13, -44, 8, 6, a.light);
      ellipse(ctx, 13, -44, 8, 6, a.light);
      ctx.strokeStyle = a.trim; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(-13, -44, 6.5, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(13, -44, 6.5, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -45); ctx.quadraticCurveTo(-6, -37, 0, -30); ctx.quadraticCurveTo(6, -37, 0, -45); ctx.stroke();
      ctx.fillStyle = a.accent; ctx.beginPath(); ctx.arc(0, -36, 1.8, 0, Math.PI * 2); ctx.fill();
    } else if (key === 'dragon') {
      ctx.fillStyle = a.light;
      for (let side = -1; side <= 1; side += 2) {
        ctx.beginPath();
        ctx.moveTo(side * 8, -49);
        ctx.lineTo(side * 20, -53);
        ctx.lineTo(side * 17, -47);
        ctx.lineTo(side * 21, -43);
        ctx.lineTo(side * 8, -43);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = a.trim; ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.fillStyle = a.accent;
      for (let i = 0; i < 3; i++) ctx.fillRect(-5 + i * 5, -40 + (i % 2) * 2, 2, 2);
    } else if (key === 'demon') {
      ctx.fillStyle = a.light;
      for (let side = -1; side <= 1; side += 2) {
        for (let i = 0; i < 2; i++) {
          const x = side * (12 + i * 4);
          ctx.beginPath();
          ctx.moveTo(x - 4, -44);
          ctx.lineTo(x + side * (i ? 6 : 9), -57 - i * 2);
          ctx.lineTo(x + 3, -43);
          ctx.closePath(); ctx.fill();
        }
      }
      ctx.strokeStyle = a.trim; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-7, -43); ctx.lineTo(0, -36); ctx.lineTo(7, -43); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5, -36); ctx.lineTo(0, -30); ctx.lineTo(5, -36); ctx.stroke();
    } else if (key === 'celestial') {
      ctx.fillStyle = a.light;
      for (let side = -1; side <= 1; side += 2) {
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(side * 8, -45);
          ctx.quadraticCurveTo(side * (16 + i * 3), -52 - i * 2, side * (19 + i * 2), -42 - i * 3);
          ctx.quadraticCurveTo(side * (13 + i * 2), -45 - i * 2, side * 8, -42);
          ctx.closePath(); ctx.fill();
        }
      }
      ctx.strokeStyle = a.trim; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(0, -41, 5, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = a.accent; ctx.beginPath(); ctx.arc(0, -41, 2, 0, Math.PI * 2); ctx.fill();
    } else if (key === 'mythic') {
      ctx.fillStyle = a.light;
      ellipse(ctx, -13, -45, 10, 7, a.light);
      ellipse(ctx, 13, -45, 10, 7, a.light);
      ctx.strokeStyle = a.trim; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(-13, -45, 8, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
      ctx.beginPath(); ctx.arc(13, -45, 8, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, -46); ctx.lineTo(0, -38); ctx.lineTo(8, -46); ctx.stroke();
      ctx.fillStyle = a.accent; ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.arc(0, -41, 3, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function drawThemedHelm(ctx, h) {
    const key = h.key;
    const c = h.armor, l = h.light, t = h.trim, g = h.accent;
    ctx.save();
    if (key === 'knight') {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(0, -56.5, 9.6, Math.PI * 0.92, Math.PI * 2.08); ctx.lineTo(8, -48); ctx.lineTo(-8, -48); ctx.closePath(); ctx.fill();
      ctx.fillStyle = l; ctx.fillRect(-1.6, -61, 3.2, 13);
      ctx.fillStyle = '#14171d'; ctx.fillRect(-7.5, -56, 15, 3.2);
      ctx.fillStyle = t;
      ctx.beginPath(); ctx.moveTo(-1.5, -64); ctx.lineTo(0, -73); ctx.lineTo(1.5, -64); ctx.closePath(); ctx.fill();
    } else if (key === 'dark') {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(0, -58, 10.4, Math.PI * 0.82, Math.PI * 2.18); ctx.lineTo(8, -49); ctx.quadraticCurveTo(0, -53, -8, -49); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = l; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-7, -61); ctx.quadraticCurveTo(-14, -67, -15, -73); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(7, -61); ctx.quadraticCurveTo(14, -67, 15, -73); ctx.stroke();
      ctx.fillStyle = g; ctx.fillRect(-5, -55, 2.4, 2); ctx.fillRect(3, -55, 2.4, 2);
    } else if (key === 'arcane') {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(0, -58, 10, Math.PI * 0.88, Math.PI * 2.12); ctx.lineTo(8, -50); ctx.lineTo(-8, -50); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = t; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-8, -61); ctx.lineTo(-10, -67); ctx.lineTo(-4, -63); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -61); ctx.lineTo(10, -67); ctx.lineTo(4, -63); ctx.stroke();
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -63, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.arc(0, -63, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    } else if (key === 'frost') {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(0, -57, 9.6, Math.PI * 0.9, Math.PI * 2.1); ctx.lineTo(8, -49); ctx.lineTo(-8, -49); ctx.closePath(); ctx.fill();
      ctx.fillStyle = l;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(i * 5 - 2, -63); ctx.lineTo(i * 5, -71 - Math.abs(i) * -2); ctx.lineTo(i * 5 + 2, -63); ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = g; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-7, -55); ctx.lineTo(7, -55); ctx.stroke();
    } else if (key === 'flame') {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(0, -57, 9.5, Math.PI * 0.9, Math.PI * 2.1); ctx.lineTo(8, -49); ctx.lineTo(-8, -49); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = l; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-8, -61); ctx.quadraticCurveTo(-15, -65, -13, -72); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -61); ctx.quadraticCurveTo(15, -65, 13, -72); ctx.stroke();
      ctx.fillStyle = g; ctx.fillRect(-6, -55, 12, 2);
    } else if (key === 'storm') {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(0, -57, 9.5, Math.PI * 0.9, Math.PI * 2.1); ctx.lineTo(8, -49); ctx.lineTo(-8, -49); ctx.closePath(); ctx.fill();
      ctx.fillStyle = l;
      ctx.beginPath(); ctx.moveTo(-8, -61); ctx.lineTo(-16, -70); ctx.lineTo(-5, -62); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(8, -61); ctx.lineTo(16, -70); ctx.lineTo(5, -62); ctx.closePath(); ctx.fill();
      ctx.fillStyle = t; ctx.fillRect(-1.5, -61, 3, 8);
    } else if (key === 'ancient') {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(0, -57, 9.5, Math.PI * 0.86, Math.PI * 2.14); ctx.lineTo(8, -49); ctx.lineTo(-8, -49); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = l; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-7, -60); ctx.quadraticCurveTo(-13, -67, -17, -73); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-10, -64); ctx.lineTo(-17, -64); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(7, -60); ctx.quadraticCurveTo(13, -67, 17, -73); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, -64); ctx.lineTo(17, -64); ctx.stroke();
      ctx.fillStyle = t; ctx.fillRect(-7, -55, 14, 2.2);
    } else if (key === 'dragon') {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(0, -57, 9.6, Math.PI * 0.9, Math.PI * 2.1); ctx.lineTo(8, -49); ctx.lineTo(-8, -49); ctx.closePath(); ctx.fill();
      ctx.fillStyle = l;
      ctx.beginPath(); ctx.moveTo(-7, -59); ctx.lineTo(-18, -68); ctx.lineTo(-13, -57); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(7, -59); ctx.lineTo(18, -68); ctx.lineTo(13, -57); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = t; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-6, -54); ctx.lineTo(6, -54); ctx.stroke();
    } else if (key === 'demon') {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(0, -57, 9.4, Math.PI * 0.9, Math.PI * 2.1); ctx.lineTo(8, -49); ctx.lineTo(-8, -49); ctx.closePath(); ctx.fill();
      ctx.fillStyle = l;
      ctx.beginPath(); ctx.moveTo(-6, -61); ctx.quadraticCurveTo(-15, -69, -17, -76); ctx.quadraticCurveTo(-10, -70, -4, -64); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(6, -61); ctx.quadraticCurveTo(15, -69, 17, -76); ctx.quadraticCurveTo(10, -70, 4, -64); ctx.closePath(); ctx.fill();
      ctx.fillStyle = g; ctx.fillRect(-6.5, -55, 13, 2);
    } else if (key === 'celestial') {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(0, -57, 9.3, Math.PI * 0.92, Math.PI * 2.08); ctx.lineTo(8, -50); ctx.lineTo(-8, -50); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = t; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -57, 13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.fillStyle = g;
      for (let i = 0; i < 3; i++) ctx.fillRect(-6 + i * 6, -66, 2, 2);
      ctx.fillStyle = l; ctx.fillRect(-1.2, -68, 2.4, 10);
    } else if (key === 'mythic') {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(0, -57, 9.6, Math.PI * 0.9, Math.PI * 2.1); ctx.lineTo(8, -49); ctx.lineTo(-8, -49); ctx.closePath(); ctx.fill();
      ctx.fillStyle = l;
      ctx.beginPath();
      ctx.moveTo(-10, -62); ctx.lineTo(-7, -73); ctx.lineTo(-2, -64); ctx.lineTo(2, -75); ctx.lineTo(6, -64); ctx.lineTo(10, -72); ctx.lineTo(10, -60); ctx.lineTo(-10, -60); ctx.closePath(); ctx.fill();
      ctx.fillStyle = t; ctx.fillRect(-10, -61, 20, 2.6);
      ctx.fillStyle = g; ctx.fillRect(-1.4, -60, 2.8, 2.8);
    }
    ctx.restore();
  }

  function drawRarityTrim(ctx, o) {
    const r = o.gearRarity || 0;
    const a = o.armorArt;
    if (!a || r < 1) return;
    const accent = a.accent || a.glow;
    const light = a.light;
    ctx.save();
    ctx.lineCap = 'round';
    if (r >= 1) {
      ctx.fillStyle = light;
      ctx.fillRect(-10, -44, 1.5, 1.5); ctx.fillRect(8.5, -44, 1.5, 1.5);
      ctx.fillRect(-4, -31, 1.5, 1.5); ctx.fillRect(2.5, -31, 1.5, 1.5);
    }
    if (r >= 2) {
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.arc(0, -40, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.28;
      ctx.beginPath(); ctx.arc(0, -40, 4.6, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = a.trim; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(-7, -36); ctx.lineTo(-7, -28); ctx.moveTo(7, -36); ctx.lineTo(7, -28); ctx.stroke();
    }
    if (r >= 3) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.15;
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.arc(0, -38, 11, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = accent; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(-2, -38); ctx.lineTo(0, -34); ctx.lineTo(2, -38); ctx.lineTo(6, -34); ctx.stroke();
      ctx.globalAlpha = 0.6;
      ctx.fillRect(-9, -46, 1.5, 1.5); ctx.fillRect(7.5, -46, 1.5, 1.5);
      ctx.globalAlpha = 1;
    }
    if (r >= 4) {
      ctx.fillStyle = a.trim;
      ctx.beginPath(); ctx.moveTo(-11, -48); ctx.lineTo(-13, -52); ctx.lineTo(-8, -50); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(11, -48); ctx.lineTo(13, -52); ctx.lineTo(8, -50); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = accent; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(0, -38); ctx.stroke();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = accent; ctx.globalAlpha = 0.42; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-12, -44); ctx.quadraticCurveTo(-18, -48, -15, -54); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12, -44); ctx.quadraticCurveTo(18, -48, 15, -54); ctx.stroke();
      ctx.restore();
    }
    if (r >= 5) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.arc(0, -58, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.arc(0, -58, 13, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(1.5, -46); ctx.lineTo(5, -46); ctx.lineTo(2.4, -43.5); ctx.lineTo(3.5, -40); ctx.lineTo(0, -42); ctx.lineTo(-3.5, -40); ctx.lineTo(-2.4, -43.5); ctx.lineTo(-5, -46); ctx.lineTo(-1.5, -46); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 0.35;
      ctx.beginPath(); ctx.arc(0, -45, 7, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  /* Rarity should change the silhouette of a weapon, not just its tint.
     Each tier adds another readable piece: a guard gem, glowing runes, orbiting
     sigils, energy wings, then a full mythic halo. */
  function drawWeaponEmbellish(ctx, o) {
    const r = o.weaponRarity || 0;
    if (!o.weaponArt || r < 1) return;
    const p = weaponPalette(o);
    const kind = o.weapon || 'sword';
    let bx = 18, by = -34, tx = 22, ty = -68;
    if (kind === 'greatsword') { bx = 19; by = -30; tx = 19; ty = -70; }
    else if (kind === 'axe') { bx = 20; by = -50; tx = 29; ty = -49; }
    else if (kind === 'bow') { bx = 16; by = -39; tx = 16; ty = -56; }
    else if (kind === 'staff') { bx = 19; by = -48; tx = 19; ty = -64; }
    else if (kind === 'daggers') { bx = 15; by = -40; tx = 17; ty = -52; }
    const mx = (bx + tx) / 2, my = (by + ty) / 2;
    ctx.save();
    ctx.lineCap = 'round';
    if (r >= 1) {
      ctx.fillStyle = p.edge;
      ctx.beginPath();
      ctx.moveTo(bx, by - 2.2); ctx.lineTo(bx + 1.3, by);
      ctx.lineTo(bx, by + 2.2); ctx.lineTo(bx - 1.3, by);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = p.grip;
      ctx.fillRect(bx - 4.5, by + 1.4, 2, 1);
      ctx.fillRect(bx + 2.5, by + 1.4, 2, 1);
      ctx.globalAlpha = 1;
    }
    if (r >= 2) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = p.edge;
      ctx.globalAlpha = 0.78;
      ctx.lineWidth = 0.9;
      if (kind === 'staff') {
        ctx.beginPath(); ctx.arc(tx, ty, 6.4, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(tx, ty, 8.8, 0, Math.PI * 2); ctx.stroke();
      } else if (kind === 'bow') {
        ctx.beginPath(); ctx.arc(bx, by, 4.2, -0.8, 0.8); ctx.stroke();
      } else {
        ctx.setLineDash([1.4, 2.2]);
        ctx.beginPath(); ctx.moveTo(bx + 0.5, by - 4); ctx.lineTo(tx, ty + 3); ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
    if (r >= 3) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const runes = [[mx - 6, my - 2], [mx + 6, my + 2], [tx - 2, ty + 7]];
      runes.forEach((q, i) => {
        ctx.globalAlpha = 0.55 + i * 0.1;
        ctx.fillStyle = i % 2 ? p.glow : p.edge;
        ctx.save();
        ctx.translate(q[0], q[1]);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-1.1, -1.1, 2.2, 2.2);
        ctx.restore();
      });
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = p.glow;
      ctx.beginPath(); ctx.arc(mx, my, 10, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (r >= 4) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = p.glow;
      ctx.lineWidth = 1.4;
      ctx.globalAlpha = 0.5;
      ctx.beginPath(); ctx.moveTo(bx - 5, by + 2); ctx.quadraticCurveTo(bx - 10, by - 6, bx - 4, by - 9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx + 5, by + 2); ctx.quadraticCurveTo(bx + 10, by - 6, bx + 4, by - 9); ctx.stroke();
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(bx, by - 4); ctx.lineTo(tx, ty + 3); ctx.stroke();
      ctx.restore();
    }
    if (r >= 5) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = p.edge;
      ctx.lineWidth = 0.8;
      ctx.globalAlpha = 0.62;
      ctx.beginPath(); ctx.ellipse(mx, my, 11, 5.5, -0.5, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = p.edge;
      const sy = ty - 4;
      ctx.beginPath();
      ctx.moveTo(tx, sy - 4); ctx.lineTo(tx + 1.2, sy - 1.2); ctx.lineTo(tx + 4, sy);
      ctx.lineTo(tx + 1.2, sy + 1.2); ctx.lineTo(tx, sy + 4); ctx.lineTo(tx - 1.2, sy + 1.2);
      ctx.lineTo(tx - 4, sy); ctx.lineTo(tx - 1.2, sy - 1.2); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 0.22;
      ctx.beginPath(); ctx.arc(tx, sy, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawRarityGlint(ctx, o, pose) {
    const r = o.gearRarity || 0;
    const wr = o.weaponRarity || 0;
    const art = o.armorArt;
    if ((r < 2 && wr < 2) || (!art && !o.weaponArt)) return;
    const color = (art && art.accent) || (o.weaponArt && o.weaponArt.glow) || '#ffe6a0';
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const n = Math.max(r, wr);
    const alpha = n >= 5 ? 0.5 : n === 4 ? 0.38 : n === 3 ? 0.24 : 0.14;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    if (art) {
      ctx.beginPath(); ctx.arc(-12, -45, 2.6 + n * 0.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(12, -45, 2.6 + n * 0.6, 0, Math.PI * 2); ctx.fill();
      if (n >= 3) {
        ctx.beginPath(); ctx.arc(0, -41, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      if (n >= 4) {
        ctx.fillRect(-17, -51, 1.5, 1.5);
        ctx.fillRect(15, -50, 1.5, 1.5);
      }
    }
    if (o.weaponArt) {
      ctx.fillStyle = o.weaponArt.glow;
      const wx = pose && pose.handX != null ? pose.handX : 19;
      const wy = pose && pose.handY != null ? pose.handY - 12 : -55;
      ctx.beginPath(); ctx.arc(wx, wy, 2 + wr * 0.45, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function weaponPalette(o) {
    const a = o.weaponArt;
    return {
      blade: (a && a.blade) || '#e0a35c',
      edge: (a && a.edge) || '#ffe6b0',
      grip: (a && a.grip) || '#7a5a2c',
      glow: (a && a.glow) || 'rgba(255,180,100,0.45)',
      key: (a && a.key) || 'steel'
    };
  }

  function decorateAttackBlade(ctx, key, p, len) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (key === 'ember' || key === 'demon' || key === 'boss') {
      ctx.strokeStyle = p.glow; ctx.globalAlpha = 0.55; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, -len); ctx.stroke();
      ctx.globalAlpha = 0.9; ctx.strokeStyle = p.edge; ctx.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        const yy = -10 - i * (len / 4);
        ctx.beginPath(); ctx.moveTo(-2, yy); ctx.quadraticCurveTo(-5, yy - 3, -1, yy - 5); ctx.stroke();
      }
    } else if (key === 'frost') {
      ctx.strokeStyle = p.glow; ctx.globalAlpha = 0.55; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -len); ctx.stroke();
      ctx.globalAlpha = 0.95; ctx.fillStyle = p.edge;
      for (let i = 0; i < 3; i++) {
        const yy = -12 - i * (len / 4);
        ctx.beginPath(); ctx.moveTo(-1, yy); ctx.lineTo(-5, yy - 2); ctx.lineTo(-1, yy - 4); ctx.closePath(); ctx.fill();
      }
    } else if (key === 'storm') {
      ctx.strokeStyle = p.edge; ctx.globalAlpha = 0.9; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(2, -10); ctx.lineTo(-2, -16); ctx.lineTo(2, -20); ctx.lineTo(-1, -27); ctx.lineTo(1, -32); ctx.stroke();
    } else if (key === 'shadow' || key === 'void') {
      ctx.strokeStyle = p.glow; ctx.globalAlpha = 0.42; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-3, -8); ctx.quadraticCurveTo(-7, -len * 0.6, -2, -len); ctx.stroke();
      ctx.globalAlpha = 0.8; ctx.fillStyle = p.edge;
      ctx.fillRect(-4, -len * 0.7, 1.5, 1.5); ctx.fillRect(2, -len * 0.45, 1.5, 1.5);
    } else if (key === 'arcane' || key === 'celestial' || key === 'mythic') {
      ctx.strokeStyle = p.glow; ctx.globalAlpha = 0.48; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -len); ctx.stroke();
      ctx.globalAlpha = 0.9; ctx.fillStyle = p.edge;
      for (let i = 0; i < 2; i++) {
        const yy = -len * (0.45 + i * 0.25);
        ctx.beginPath(); ctx.moveTo(5, yy); ctx.lineTo(8, yy + 2); ctx.lineTo(5, yy + 4); ctx.lineTo(2, yy + 2); ctx.closePath(); ctx.fill();
      }
    } else if (key === 'dragon') {
      ctx.strokeStyle = p.glow; ctx.globalAlpha = 0.5; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -len); ctx.stroke();
      ctx.globalAlpha = 0.9; ctx.fillStyle = p.edge;
      for (let i = 0; i < 3; i++) ctx.fillRect(2, -12 - i * 8, 2, 2);
    }
    ctx.restore();
  }

  function drawAttackWeapon(ctx, o, pose) {
    const p = weaponPalette(o);
    const kind = pose.kind || o.weapon;
    const glow = p.glow;
    ctx.save();
    ctx.translate(pose.handX, pose.handY);
    ctx.rotate(pose.weaponAngle || 0);
    ctx.lineCap = 'round';
    if (kind === 'bow') {
      const pull = pose.bowPull || 0;
      const nock = -3 - pull * 8;
      ctx.strokeStyle = p.grip;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-1, -21); ctx.quadraticCurveTo(12, 0, -1, 21); ctx.stroke();
      ctx.strokeStyle = p.edge;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-1, -21); ctx.lineTo(nock, 0); ctx.lineTo(-1, 21); ctx.stroke();
      if (!pose.release) {
        ctx.strokeStyle = p.blade;
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(nock, 0); ctx.lineTo(22, 0); ctx.stroke();
        ctx.fillStyle = p.edge;
        ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(19, -2); ctx.lineTo(19, 2); ctx.closePath(); ctx.fill();
      }
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = glow; ctx.globalAlpha = 0.35 + pull * 0.25; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-1, -21); ctx.quadraticCurveTo(12, 0, -1, 21); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.restore();
      return;
    }
    if (kind === 'staff') {
      ctx.strokeStyle = p.grip;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 21); ctx.lineTo(0, -28); ctx.stroke();
      const charge = pose.staffCharge || 0;
      const gy = -33;
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = glow;
      ctx.globalAlpha = 0.35 + charge * 0.55;
      ctx.beginPath(); ctx.arc(0, gy, 4 + charge * 7, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = p.edge;
      ctx.beginPath(); ctx.arc(0, gy, 2.4 + charge * 1.8, 0, Math.PI * 2); ctx.fill();
      if (charge > 0.4) {
        ctx.strokeStyle = p.edge; ctx.globalAlpha = 0.55 + charge * 0.3; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(0, gy, 9 + charge * 4, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
      return;
    }
    const len = kind === 'greatsword' ? 46 : kind === 'axe' ? 36 : kind === 'daggers' ? 20 : 34;
    ctx.strokeStyle = p.grip;
    ctx.lineWidth = kind === 'greatsword' ? 3.4 : 2.8;
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, -4); ctx.stroke();
    if (kind === 'axe') {
      ctx.fillStyle = p.blade;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.quadraticCurveTo(17, -9, 15, -21);
      ctx.quadraticCurveTo(6, -16, 0, -16);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = p.edge; ctx.lineWidth = 1; ctx.stroke();
    } else if (kind === 'daggers') {
      for (let side = -1; side <= 1; side += 2) {
        ctx.strokeStyle = p.blade; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(side * 2, 0); ctx.lineTo(side * 5, -len); ctx.stroke();
        ctx.strokeStyle = p.edge; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(side * 2, -2); ctx.lineTo(side * 4.5, -len + 2); ctx.stroke();
      }
      decorateAttackBlade(ctx, p.key, p, len);
    } else {
      const wide = kind === 'greatsword' ? 4.4 : 3.2;
      ctx.strokeStyle = p.blade;
      ctx.lineWidth = wide;
      ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -len); ctx.stroke();
      ctx.strokeStyle = p.edge;
      ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(-0.7, -5); ctx.lineTo(-0.7, -len + 2); ctx.stroke();
      ctx.strokeStyle = p.grip;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(4, -4); ctx.stroke();
      decorateAttackBlade(ctx, p.key, p, len);
    }
    ctx.restore();
  }

  function drawWeapon(ctx, o) {
    const kind = o.weapon;
    const p = weaponPalette(o);
    if (kind === 'bow') {
      ctx.strokeStyle = p.grip;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(16, -56);
      ctx.quadraticCurveTo(26, -40, 16, -22);
      ctx.stroke();
      ctx.strokeStyle = p.edge;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(16, -56); ctx.lineTo(16, -22); ctx.stroke();
      ctx.strokeStyle = p.blade;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(6, -39); ctx.lineTo(24, -39); ctx.stroke();
      ctx.fillStyle = p.edge;
      ctx.beginPath();
      ctx.moveTo(24, -39); ctx.lineTo(20, -41); ctx.lineTo(20, -37);
      ctx.closePath(); ctx.fill();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45;
      ctx.strokeStyle = p.glow; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(16, -56); ctx.quadraticCurveTo(26, -40, 16, -22); ctx.stroke();
      ctx.restore();
      return;
    }
    if (kind === 'staff') {
      ctx.strokeStyle = p.grip;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(17, -4); ctx.lineTo(19, -60); ctx.stroke();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = p.glow;
      ctx.globalAlpha = 0.38;
      ctx.beginPath(); ctx.arc(19, -64, 10, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = p.edge;
      ctx.beginPath(); ctx.arc(19, -64, 3.4, 0, Math.PI * 2); ctx.fill();
      if (p.key === 'arcane' || p.key === 'celestial' || p.key === 'mythic') {
        ctx.globalAlpha = 0.7;
        ctx.strokeStyle = p.edge; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(19, -64, 6.5, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
      return;
    }
    if (kind === 'daggers') {
      [-1, 1].forEach((side) => {
        const x = 15 * side;
        ctx.strokeStyle = p.grip;
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(x, -26); ctx.lineTo(x + 1 * side, -22); ctx.stroke();
        ctx.strokeStyle = p.blade;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x + 1 * side, -26); ctx.lineTo(x + 3 * side, -42); ctx.stroke();
        ctx.strokeStyle = p.edge;
        ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(x + 2 * side, -28); ctx.lineTo(x + 3.4 * side, -40); ctx.stroke();
      });
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3;
      ctx.strokeStyle = p.glow; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-18, -28); ctx.lineTo(-11, -42); ctx.moveTo(18, -28); ctx.lineTo(11, -42); ctx.stroke();
      ctx.restore();
      return;
    }
    if (kind === 'axe') {
      ctx.strokeStyle = p.grip;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(16, -12); ctx.lineTo(20, -54); ctx.stroke();
      ctx.fillStyle = p.blade;
      ctx.beginPath();
      ctx.moveTo(19, -54);
      ctx.quadraticCurveTo(31, -56, 30, -42);
      ctx.quadraticCurveTo(24, -46, 19, -44);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = p.edge;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35;
      ctx.strokeStyle = p.glow; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(20, -53); ctx.quadraticCurveTo(31, -54, 30, -43); ctx.stroke();
      ctx.restore();
      return;
    }
    if (kind === 'greatsword') {
      ctx.strokeStyle = p.grip;
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(16, -18); ctx.lineTo(19, -30); ctx.stroke();
      ctx.strokeStyle = p.blade;
      ctx.lineWidth = 5.2;
      ctx.beginPath(); ctx.moveTo(19, -30); ctx.lineTo(19, -70); ctx.stroke();
      ctx.strokeStyle = p.edge;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(18, -32); ctx.lineTo(18, -68); ctx.stroke();
      ctx.strokeStyle = p.grip;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(12, -30); ctx.lineTo(26, -30); ctx.stroke();
      ctx.save(); ctx.translate(19, -30); decorateAttackBlade(ctx, p.key, p, 40); ctx.restore();
      return;
    }
    // default sword
    ctx.strokeStyle = p.grip;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(16, -26); ctx.lineTo(18, -34); ctx.stroke();
    ctx.strokeStyle = p.blade;
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(18, -34); ctx.lineTo(22, -68); ctx.stroke();
    ctx.strokeStyle = p.edge;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(18.6, -36); ctx.lineTo(21.4, -64); ctx.stroke();
    ctx.save(); ctx.translate(18, -34); decorateAttackBlade(ctx, p.key, p, 34); ctx.restore();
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
  const sigHistory = [];

  /* Every distinct equipment combination gets its own generated frames. Keep
     only the few most recent sets so trying on gear for hours cannot fill the
     texture cache and slowly choke the renderer. */
  function dropLook(scene, sig) {
    delete lookCache[sig];
    ['down', 'up', 'side'].forEach((dir) => {
      const walk = 'hw_' + sig + '_' + dir;
      if (scene.anims.exists(walk)) scene.anims.remove(walk);
      for (let i = 0; i < 4; i++) {
        const key = 'h_' + sig + '_' + dir + '_' + i;
        if (scene.textures.exists(key)) scene.textures.remove(key);
      }
      const idle = 'hi_' + sig + '_' + dir;
      if (scene.anims.exists(idle)) scene.anims.remove(idle);
      for (let i = 0; i < 4; i++) {
        const key = 'h_' + sig + '_idle_' + dir + '_' + i;
        if (scene.textures.exists(key)) scene.textures.remove(key);
      }
    });
    ['melee', 'bow', 'staff'].forEach((kind) => {
      ['down', 'up', 'side'].forEach((dir) => {
        const cacheKey = sig + '|' + kind + '|' + dir;
        delete attackCache[cacheKey];
        const anim = 'ha_' + sig + '_' + kind + '_' + dir;
        if (scene.anims.exists(anim)) scene.anims.remove(anim);
        for (let i = 0; i < 9; i++) {
          const key = 'h_' + sig + '_atk_' + kind + '_' + dir + '_' + i;
          if (scene.textures.exists(key)) scene.textures.remove(key);
        }
      });
    });
  }

  function trimLooks(scene, sig) {
    if (sigHistory.indexOf(sig) < 0) sigHistory.push(sig);
    while (sigHistory.length > 3) {
      const old = sigHistory.shift();
      if (old !== sig) dropLook(scene, old);
    }
  }

  function ensureScene(scene, look) {
    const sig = look.sig;
    if (lookCache[sig] && lookCache[sig].scene === scene && scene.textures.exists('h_' + sig + '_down_0')) return;
    const DIRS = { down: 64, up: 64, side: 58 };
    const STEPS = [0, 1, 0, -1];
    /* Idle is its own frame set: a slow weight shift and breath rather than a
       frozen copy of the walk cycle. The tiny step values move the boots,
       arms and cloak edge by a pixel or two, which survives the same pixel
       quantisation as the rest of the hero. */
    const IDLE_STEPS = [0, 0.42, 0, -0.42];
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
          if (ROL.textures && ROL.textures.pixelate) ROL.textures.pixelate(scene, key, 3);
        }
        frames.push({ key });
      });
      if (!scene.anims.exists('hw_' + sig + '_' + dir)) {
        scene.anims.create({ key: 'hw_' + sig + '_' + dir, frames, frameRate: 9, repeat: -1 });
      }
      const idleFrames = [];
      IDLE_STEPS.forEach((step, i) => {
        const key = 'h_' + sig + '_idle_' + dir + '_' + i;
        if (!scene.textures.exists(key)) {
          const canvas = scene.textures.createCanvas(key, DIRS[dir], 88);
          const ctx = canvas.getContext ? canvas.getContext() : canvas.context;
          drawHero(ctx, DIRS[dir], 88, Object.assign({}, look, {
            step,
            face: dir !== 'up'
          }));
          canvas.refresh();
          if (ROL.textures && ROL.textures.pixelate) ROL.textures.pixelate(scene, key, 3);
        }
        idleFrames.push({ key });
      });
      if (!scene.anims.exists('hi_' + sig + '_' + dir)) {
        scene.anims.create({ key: 'hi_' + sig + '_' + dir, frames: idleFrames, frameRate: 3, repeat: -1 });
      }
      frameData[dir] = frames;
      frameData['idle_' + dir] = idleFrames;
    });
    lookCache[sig] = { scene, frames: frameData };
    trimLooks(scene, sig);
  }

  const attackCache = {};

  const ATTACK_DIRS = { down: 96, up: 96, side: 96 };

  function attackKind(style) {
    if (style && style.ranged) return style.scale === 'magic' ? 'staff' : 'bow';
    return 'melee';
  }

  function attackPose(kind, dir, i) {
    const front = dir === 'down' || dir === 'up';
    if (kind === 'bow') {
      const aim = dir === 'down' ? 1.45 : dir === 'up' ? -1.45 : 0;
      const hands = [[14, -26], [18, -32], [21, -34], [22, -35], [22, -35], [22, -35], [23, -34], [19, -29], [14, -26]];
      const pull = [0, 0, 0.3, 0.6, 0.85, 1, 0, 0, 0];
      return {
        handX: hands[i][0], handY: hands[i][1], offX: 8, offY: -33,
        weaponAngle: aim, bowPull: pull[i], release: i >= 6,
        dx: i > 1 && i < 6 ? -1 : 0, lean: i > 1 && i < 6 ? -0.03 : 0
      };
    }
    if (kind === 'staff') {
      const tilt = dir === 'down' ? 0.14 : dir === 'up' ? -0.14 : -0.06;
      const hands = [[14, -26], [16, -31], [18, -33], [18, -34], [18, -34], [18, -34], [19, -32], [16, -27], [14, -26]];
      const charge = [0, 0.15, 0.4, 0.7, 0.9, 1, 0.2, 0, 0];
      return {
        handX: hands[i][0], handY: hands[i][1], offX: 6, offY: -30,
        weaponAngle: tilt, staffCharge: charge[i], twoHand: i >= 1 && i <= 5,
        dx: i >= 2 && i <= 5 ? 1 : 0, lean: i >= 2 && i <= 5 ? 0.04 : 0
      };
    }
    /* The blade has to travel toward the target. Sideways swings for an
       enemy below or above you read as a miss, so front/back attacks get
       their own arc: a downward chop or an upward cut. */
    const angles = dir === 'side'
      ? [-0.55, -1.05, -1.55, -0.85, 0.3, 1.2, 1.55, 0.9, -0.55]
      : dir === 'down'
        ? [-0.4, -1.0, -1.5, -1.1, 0.2, 1.9, 2.65, 1.2, -0.4]
        : [0.2, 0.9, 1.6, 1.0, 0.1, -0.7, -1.1, 0.1, 0.2];
    const hx = [14, 12, 8, 9, 16, 23, 25, 20, 14];
    const hy = [-26, -32, -35, -36, -34, -30, -26, -25, -26];
    const lean = [0, -0.04, -0.08, -0.03, 0.07, 0.13, 0.1, 0.04, 0];
    const dx = [0, -1, -2, -1, 1, 3, 3, 1, 0];
    return {
      handX: hx[i], handY: hy[i], offX: -12, offY: -26,
      weaponAngle: angles[i], dx: dx[i], lean: lean[i], twoHand: i >= 2 && i <= 6,
      front: front
    };
  }

  function ensureAttack(scene, look, kind, dir) {
    const sig = look.sig;
    const cacheKey = sig + '|' + kind + '|' + dir;
    if (attackCache[cacheKey] && attackCache[cacheKey].scene === scene) return attackCache[cacheKey];
    const anim = 'ha_' + sig + '_' + kind + '_' + dir;
    const fps = kind === 'melee' ? 24 : 20;
    const frames = [];
    for (let i = 0; i < 9; i++) {
      const key = 'h_' + sig + '_atk_' + kind + '_' + dir + '_' + i;
      if (!scene.textures.exists(key)) {
        const canvas = scene.textures.createCanvas(key, ATTACK_DIRS[dir], 88);
        const ctx = canvas.getContext ? canvas.getContext() : canvas.context;
        drawHero(ctx, ATTACK_DIRS[dir], 88, Object.assign({}, look, {
          step: 0,
          face: dir !== 'up',
          pose: Object.assign(attackPose(kind, dir, i), { kind: kind })
        }));
        canvas.refresh();
        if (ROL.textures && ROL.textures.pixelate) ROL.textures.pixelate(scene, key, 3);
      }
      frames.push({ key });
    }
    if (!scene.anims.exists(anim)) {
      scene.anims.create({ key: anim, frames, frameRate: fps, repeat: 0 });
    }
    const contactIndex = kind === 'melee' ? 5 : 6;
    const info = {
      scene,
      anim,
      fps,
      duration: Math.round((frames.length / fps) * 1000),
      contactMs: Math.round(((contactIndex + 0.5) / fps) * 1000),
      kind,
      dir
    };
    attackCache[cacheKey] = info;
    return info;
  }

  function playAttack(player, style, aim) {
    if (!player || !player.scene) return null;
    const kind = attackKind(style);
    const ax = Math.abs(aim.x), ay = Math.abs(aim.y);
    const dir = ax > ay * 1.05 ? 'side' : aim.y < 0 ? 'up' : 'down';
    const look = player.lookLook || lookFor(player.state);
    const info = ensureAttack(player.scene, look, kind, dir);
    player.setFlipX(dir === 'side' && aim.x < 0);
    player.idleDir = dir;
    if (player.scene.anims.exists(info.anim)) player.play(info.anim, true);
    player.attacking = true;
    player.attackLock = info.duration / 1000;
    player.attackAnim = info.anim;
    const token = (player.attackToken || 0) + 1;
    player.attackToken = token;
    player.scene.time.delayedCall(info.duration, () => {
      if (player.attackToken === token) {
        player.attacking = false;
        player.attackAnim = null;
      }
    });
    return info;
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
    common: '#b9b4a8', uncommon: '#8ec08a', rare: '#7cb0ea', epic: '#b48be0',
    legendary: '#e8b45a', mythic: '#ff8a5c'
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
    if (it.kind === 'skill') return 'book';
    if (it.kind === 'aura' || it.slot === 'aura') return 'aura';
    if (it.slot === 'helmet') return 'helm';
    if (it.slot === 'chest') return (it.kind === 'robe' ? 'robe' : 'armor');
    if (it.slot === 'gloves') return 'glove';
    if (it.slot === 'boots') return 'boot';
    if (it.slot === 'ring') return 'ring';
    if (it.slot === 'amulet') return 'amulet';
    if (it.kind === 'armor' || it.kind === 'chest') return 'armor';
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
    } else if (shape === 'book') {
      ctx.fillStyle = '#3a2f2a';
      ctx.fillRect(5, 4, 14, 16);
      ctx.fillStyle = tint || ink;
      ctx.fillRect(6, 5, 12, 14);
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.fillRect(7, 6, 2, 12);
      ctx.fillStyle = '#efe6cf';
      ctx.fillRect(11, 8, 5, 1);
      ctx.fillRect(11, 11, 4, 1);
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      ctx.fillRect(15, 15, 2, 3);
    } else if (shape === 'aura') {
      ctx.strokeStyle = tint || ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(12, 12, 7, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(12, 12, 4.2, 0.4, Math.PI * 1.7); ctx.stroke();
      ctx.fillStyle = tint || ink;
      ctx.beginPath(); ctx.arc(12, 12, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.fillRect(11, 3, 2, 2); ctx.fillRect(11, 19, 2, 2);
    } else if (shape === 'glove') {
      ctx.fillStyle = tint || '#8a6a4a';
      ctx.fillRect(7, 8, 9, 8);
      ctx.fillRect(6, 10, 2, 2); ctx.fillRect(15, 10, 2, 2);
      ctx.fillRect(7, 5, 2, 4); ctx.fillRect(10, 4, 2, 5); ctx.fillRect(13, 5, 2, 4);
      ctx.fillStyle = 'rgba(0,0,0,.3)';
      ctx.fillRect(9, 15, 5, 1);
      ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.strokeRect(6.5, 7.5, 10, 9);
    } else if (shape === 'boot') {
      ctx.fillStyle = tint || '#6a4a34';
      ctx.fillRect(8, 4, 5, 11);
      ctx.fillRect(8, 14, 10, 4);
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.fillRect(8, 18, 10, 1);
      ctx.fillStyle = 'rgba(255,255,255,.25)';
      ctx.fillRect(9, 6, 1, 7);
      ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.strokeRect(8.5, 4.5, 4, 10);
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
    playAttack,
    attackKind,
    portrait,
    itemIcon,
    drawHero,
    refresh() {
      Object.keys(lookCache).forEach((k) => delete lookCache[k]);
      Object.keys(attackCache).forEach((k) => delete attackCache[k]);
    }
  };
})();
