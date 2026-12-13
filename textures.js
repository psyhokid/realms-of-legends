/* Procedural art — every texture is painted at boot, no external assets required. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  function tex(scene, key, w, h, draw) {
    if (scene.textures.exists(key)) return;
    const canvas = scene.textures.createCanvas(key, w, h);
    const ctx = canvas.getContext ? canvas.getContext() : canvas.context;
    ctx.clearRect(0, 0, w, h);
    draw(ctx, w, h);
    canvas.refresh();
  }

  function rgba(hex, a) {
    const n = parseInt(hex.replace('#', ''), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return `rgba(${r},${g},${b},${a})`;
  }

  function radial(ctx, x, y, r, stops) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    stops.forEach((s) => g.addColorStop(s[0], s[1]));
    return g;
  }

  function lin(ctx, x0, y0, x1, y1, stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach((s) => g.addColorStop(s[0], s[1]));
    return g;
  }

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function ell(ctx, x, y, rx, ry, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }

  /* ============================ GROUND ============================ */
  function ground(scene) {
    const W = ROL.world.WIDTH, H = ROL.world.HEIGHT;
    tex(scene, 'ground', W, H, (ctx) => {
      ctx.fillStyle = '#2a3d31';
      ctx.fillRect(0, 0, W, H);

      // broad meadow gradient
      const base = ctx.createLinearGradient(0, 0, W, H);
      base.addColorStop(0, '#2c4034');
      base.addColorStop(0.45, '#31483b');
      base.addColorStop(1, '#26382d');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);

      // region washes
      const washes = [
        { x: 400, y: 1040, r: 520, c: '#463726', a: 0.75 },
        { x: 1160, y: 620, r: 720, c: '#16281f', a: 0.85 },
        { x: 1840, y: 1360, r: 640, c: '#40302a', a: 0.8 },
        { x: 2080, y: 300, r: 420, c: '#2a2440', a: 0.85 },
        { x: 1700, y: 640, r: 380, c: '#243028', a: 0.5 }
      ];
      washes.forEach((w) => {
        ctx.fillStyle = radial(ctx, w.x, w.y, w.r, [[0, rgba(w.c, w.a)], [0.65, rgba(w.c, w.a * 0.6)], [1, rgba(w.c, 0)]]);
        ctx.fillRect(w.x - w.r, w.y - w.r, w.r * 2, w.r * 2);
      });

      // subtle large mottling
      for (let i = 0; i < 90; i++) {
        const x = Math.random() * W, y = Math.random() * H;
        const r = 40 + Math.random() * 130;
        ctx.fillStyle = radial(ctx, x, y, r, [[0, 'rgba(255,255,255,0.018)'], [1, 'rgba(255,255,255,0)']]);
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }

      // pond
      ctx.save();
      ctx.fillStyle = radial(ctx, 190, 1600, 130, [[0, '#1b3a44'], [0.75, '#173039'], [1, 'rgba(23,48,57,0)']]);
      ctx.beginPath();
      ctx.ellipse(190, 1600, 135, 95, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(140,200,210,0.14)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(180 + i * 6, 1580 + i * 9, 40 + i * 12, 16 + i * 6, 0.2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // paths
      const drawPath = (pts, w, color, alpha) => {
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = w;
        ctx.strokeStyle = color;
        ctx.globalAlpha = alpha;
        ctx.stroke();
        ctx.globalAlpha = 1;
      };
      ROL.world.paths.forEach((p) => {
        drawPath(p.pts, p.w + 16, '#1a1510', 0.5);
        drawPath(p.pts, p.w + 6, '#342a1e', 0.95);
        drawPath(p.pts, p.w, '#4a3a29', 0.9);
        drawPath(p.pts, p.w * 0.62, '#584634', 0.6);
        drawPath(p.pts, p.w * 0.22, '#64513b', 0.35);
      });

      // scatter detail: grass tufts, pebbles, embers
      for (let i = 0; i < 2600; i++) {
        const x = Math.random() * W, y = Math.random() * H;
        const dPath = ROL.world.distToPaths(x, y);
        const inWaste = Math.hypot(x - 1840, y - 1360) < 460;
        const inForest = Math.hypot(x - 1160, y - 620) < 500;
        if (dPath > 22) {
          if (inWaste) {
            ctx.fillStyle = `rgba(${120 + Math.random() * 60},${70 + Math.random() * 30},40,${0.08 + Math.random() * 0.12})`;
            ctx.fillRect(x, y, 2 + Math.random() * 2, 1 + Math.random() * 2);
          } else {
            ctx.strokeStyle = inForest ? `rgba(70,110,80,${0.1 + Math.random() * 0.16})` : `rgba(80,120,80,${0.06 + Math.random() * 0.1})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + (Math.random() - 0.5) * 4, y - 3 - Math.random() * 5);
            ctx.stroke();
          }
        } else {
          ctx.fillStyle = `rgba(120,100,75,${0.08 + Math.random() * 0.14})`;
          ctx.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 2);
        }
      }

      // ember flecks in the wastes
      for (let i = 0; i < 90; i++) {
        const a = Math.random() * Math.PI * 2, r = Math.random() * 430;
        const x = 1840 + Math.cos(a) * r, y = 1360 + Math.sin(a) * r * 0.9;
        ctx.fillStyle = `rgba(255,${100 + Math.random() * 60},60,${0.06 + Math.random() * 0.18})`;
        ctx.beginPath();
        ctx.arc(x, y, 0.8 + Math.random() * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // village dirt ring
      ctx.fillStyle = radial(ctx, 430, 1080, 240, [[0, 'rgba(96,76,50,0.2)'], [1, 'rgba(96,76,50,0)']]);
      ctx.fillRect(150, 800, 560, 560);
    });
  }

  /* ============================ PROPS ============================ */
  function props(scene) {
    // shadow
    tex(scene, 'shadow', 64, 32, (ctx) => {
      ctx.fillStyle = radial(ctx, 32, 16, 30, [[0, 'rgba(0,0,0,0.5)'], [0.6, 'rgba(0,0,0,0.28)'], [1, 'rgba(0,0,0,0)']]);
      ctx.fillRect(0, 0, 64, 32);
    });

    tex(scene, 'glow', 64, 64, (ctx) => {
      ctx.fillStyle = radial(ctx, 32, 32, 31, [[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,0.55)'], [0.6, 'rgba(255,255,255,0.16)'], [1, 'rgba(255,255,255,0)']]);
      ctx.fillRect(0, 0, 64, 64);
    });

    tex(scene, 'spark', 12, 12, (ctx) => {
      ctx.fillStyle = radial(ctx, 6, 6, 6, [[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,0.6)'], [1, 'rgba(255,255,255,0)']]);
      ctx.fillRect(0, 0, 12, 12);
    });

    tex(scene, 'orb', 24, 24, (ctx) => {
      ctx.fillStyle = radial(ctx, 12, 12, 11, [[0, '#ffffff'], [0.45, 'rgba(255,240,220,0.95)'], [0.8, 'rgba(255,200,150,0.4)'], [1, 'rgba(255,180,120,0)']]);
      ctx.beginPath(); ctx.arc(12, 12, 11, 0, Math.PI * 2); ctx.fill();
    });

    tex(scene, 'coin', 18, 18, (ctx) => {
      ctx.fillStyle = radial(ctx, 8, 7, 9, [[0, '#ffe9b8'], [0.6, '#e0b05c'], [1, '#8a6425']]);
      ctx.beginPath(); ctx.arc(9, 9, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,245,210,0.7)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(9, 9, 5.5, 0, Math.PI * 2); ctx.stroke();
    });

    tex(scene, 'loot', 26, 26, (ctx) => {
      ctx.fillStyle = radial(ctx, 13, 13, 13, [[0, 'rgba(255,255,255,0.95)'], [0.45, 'rgba(255,255,255,0.5)'], [1, 'rgba(255,255,255,0)']]);
      ctx.fillRect(0, 0, 26, 26);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(13, 3); ctx.lineTo(21, 13); ctx.lineTo(13, 23); ctx.lineTo(5, 13);
      ctx.closePath(); ctx.fill();
    });

    // trees
    const tree = (key, wide, dark) => tex(scene, key, wide ? 130 : 104, wide ? 156 : 176, (ctx, w, h) => {
      const bx = w / 2;
      const baseY = h - 10;
      ctx.strokeStyle = '#2b2318';
      ctx.lineWidth = wide ? 13 : 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx, baseY);
      ctx.lineTo(bx - 3, baseY - 50);
      ctx.stroke();
      ctx.strokeStyle = '#3b3022';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx - 1, baseY - 8);
      ctx.lineTo(bx - 2, baseY - 46);
      ctx.stroke();
      // roots
      ctx.strokeStyle = '#241d14'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(bx, baseY); ctx.lineTo(bx - 14, baseY + 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx, baseY); ctx.lineTo(bx + 13, baseY + 3); ctx.stroke();

      const canopy = wide
        ? [[0, -96, 44, 34], [-30, -76, 32, 26], [30, -78, 34, 27], [0, -122, 32, 24]]
        : [[0, -100, 30, 38], [-16, -78, 24, 24], [16, -82, 24, 25], [0, -132, 24, 26]];
      canopy.forEach((c, i) => {
        const cx = bx + c[0], cy = baseY + c[1];
        ctx.fillStyle = radial(ctx, cx - c[2] * 0.3, cy - c[3] * 0.4, c[2] * 1.1, [
          [0, dark ? '#274437' : '#2f5240'],
          [0.6, dark ? '#1b3328' : '#22392c'],
          [1, 'rgba(20,38,30,0)']
        ]);
        ctx.beginPath();
        ctx.ellipse(cx, cy, c[2], c[3], 0, 0, Math.PI * 2);
        ctx.fill();
      });
      // highlights
      ctx.strokeStyle = 'rgba(120,170,130,0.14)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(bx + (Math.random() - 0.5) * 46, baseY + canopy[0][1] + (Math.random() - 0.5) * 44, 8 + Math.random() * 14, 0.6, 2.4);
        ctx.stroke();
      }
    });
    tree('tree_a', true, false);
    tree('tree_b', false, true);

    tex(scene, 'bush', 52, 40, (ctx) => {
      [[26, 28, 20, 13], [16, 24, 13, 10], [36, 23, 14, 11]].forEach((b) => {
        ctx.fillStyle = radial(ctx, b[0], b[1], b[2], [[0, '#2b4a38'], [1, 'rgba(25,45,35,0.2)']]);
        ctx.beginPath(); ctx.ellipse(b[0], b[1], b[2], b[3], 0, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = 'rgba(140,180,140,0.18)';
      for (let i = 0; i < 6; i++) ctx.fillRect(12 + Math.random() * 26, 14 + Math.random() * 14, 2, 2);
    });

    tex(scene, 'fern', 48, 44, (ctx) => {
      ctx.strokeStyle = '#2f5140';
      ctx.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + (i - 3) * 0.32;
        ctx.beginPath();
        ctx.moveTo(24, 40);
        ctx.quadraticCurveTo(24 + Math.cos(a) * 14, 40 + Math.sin(a) * 22, 24 + Math.cos(a) * 20, 40 + Math.sin(a) * 34);
        ctx.stroke();
      }
    });

    tex(scene, 'flowers', 44, 36, (ctx) => {
      ctx.strokeStyle = 'rgba(120,160,120,0.4)'; ctx.lineWidth = 1.4;
      for (let i = 0; i < 8; i++) {
        const x = 8 + Math.random() * 28, y = 14 + Math.random() * 18;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - 0.5) * 3, y + 6); ctx.stroke();
        ctx.fillStyle = i % 3 === 0 ? '#e8c67a' : i % 3 === 1 ? '#c99ad6' : '#e6e0cf';
        ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
      }
    });

    tex(scene, 'rock_a', 72, 58, (ctx) => {
      ctx.fillStyle = radial(ctx, 32, 24, 30, [[0, '#5a5f66'], [0.7, '#3c4048'], [1, '#2a2d34']]);
      ctx.beginPath();
      ctx.moveTo(10, 50); ctx.lineTo(20, 24); ctx.lineTo(40, 12); ctx.lineTo(60, 26); ctx.lineTo(64, 50);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(20, 24); ctx.lineTo(38, 34); ctx.lineTo(60, 26); ctx.stroke();
    });

    tex(scene, 'rock_b', 86, 52, (ctx) => {
      ctx.fillStyle = radial(ctx, 40, 22, 34, [[0, '#4a4f57'], [0.7, '#33373e'], [1, '#24272d']]);
      ctx.beginPath();
      ctx.moveTo(6, 46); ctx.lineTo(18, 22); ctx.lineTo(44, 8); ctx.lineTo(70, 18); ctx.lineTo(80, 44);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,140,70,0.12)';
      ctx.beginPath(); ctx.moveTo(30, 20); ctx.lineTo(48, 16); ctx.lineTo(50, 38); ctx.lineTo(32, 40); ctx.closePath(); ctx.fill();
    });

    tex(scene, 'pillar', 46, 104, (ctx) => {
      ctx.fillStyle = lin(ctx, 0, 0, 46, 0, [[0, '#2f2a3a'], [0.4, '#4a4358'], [1, '#292534']]);
      ctx.fillRect(14, 22, 20, 72);
      ctx.fillStyle = '#3b3648';
      ctx.fillRect(8, 92, 32, 10);
      ctx.fillRect(8, 14, 32, 10);
      ctx.strokeStyle = 'rgba(180,150,255,0.18)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.arc(24, 34 + i * 16, 4, 0, Math.PI * 2); ctx.stroke();
      }
    });

    tex(scene, 'fence', 26, 40, (ctx) => {
      ctx.fillStyle = '#3a2e20';
      ctx.fillRect(11, 6, 4, 32);
      ctx.fillRect(0, 12, 26, 3);
      ctx.fillRect(0, 22, 26, 3);
    });

    tex(scene, 'sign', 54, 54, (ctx) => {
      ctx.fillStyle = '#3a2e20'; ctx.fillRect(24, 22, 4, 30);
      ctx.fillStyle = '#5a4630'; rr(ctx, 6, 8, 42, 20, 3); ctx.fill();
      ctx.strokeStyle = '#2a2016'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = 'rgba(220,200,160,0.55)';
      ctx.fillRect(12, 14, 30, 2);
      ctx.fillRect(12, 19, 20, 2);
    });

    // campfire
    tex(scene, 'campfire', 64, 56, (ctx) => {
      ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      [[16, 44, 48, 50], [18, 50, 46, 42]].forEach((l) => {
        ctx.beginPath(); ctx.moveTo(l[0], l[1]); ctx.lineTo(l[2], l[3]); ctx.stroke();
      });
      const g = radial(ctx, 32, 38, 22, [[0, 'rgba(255,220,140,0.95)'], [0.4, 'rgba(255,140,60,0.8)'], [1, 'rgba(255,90,30,0)']]);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(32, 34, 18, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,190,0.9)';
      ctx.beginPath(); ctx.moveTo(32, 14); ctx.quadraticCurveTo(40, 30, 32, 42); ctx.quadraticCurveTo(24, 30, 32, 14); ctx.fill();
    });

    // well
    tex(scene, 'well', 96, 90, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath(); ctx.ellipse(48, 70, 36, 14, 0, 0, Math.PI * 2); ctx.fill();
      // stone body
      ctx.fillStyle = '#565044';
      ctx.beginPath(); ctx.moveTo(16, 38); ctx.lineTo(80, 38); ctx.lineTo(76, 66); ctx.quadraticCurveTo(48, 78, 20, 66); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3f3a31';
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
        ctx.fillRect(20 + c * 15 + (r % 2) * 7, 42 + r * 8, 12, 1.6);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath(); ctx.ellipse(48, 68, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
      // water
      ctx.fillStyle = '#2b5b6e';
      ctx.beginPath(); ctx.ellipse(48, 36, 30, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4a8ba1';
      ctx.beginPath(); ctx.ellipse(46, 34, 24, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(190,235,245,0.65)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(44, 32, 17, 5, -0.12, 0.2, 2.4); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(52, 38, 10, 3, 0.1, 3.4, 5.6); ctx.stroke();
      ctx.fillStyle = 'rgba(225,250,255,0.9)';
      ctx.fillRect(38, 30, 4, 2); ctx.fillRect(56, 34, 3, 2);
      // stone rim
      ctx.strokeStyle = '#8b8471'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(48, 36, 31, 14, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#6d6757'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(48, 39, 32, 14, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(214,208,188,0.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(48, 31, 28, 10, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      // posts and roof
      ctx.strokeStyle = '#6b5638'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(22, 34); ctx.lineTo(22, 12); ctx.moveTo(74, 34); ctx.lineTo(74, 12); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,225,170,0.28)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(20, 32); ctx.lineTo(20, 13); ctx.stroke();
      ctx.fillStyle = '#4d3a26';
      ctx.beginPath(); ctx.moveTo(10, 14); ctx.lineTo(86, 14); ctx.lineTo(72, 4); ctx.lineTo(24, 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6a5233';
      ctx.beginPath(); ctx.moveTo(12, 13); ctx.lineTo(84, 13); ctx.lineTo(84, 17); ctx.lineTo(12, 17); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3a2c1d';
      ctx.beginPath(); ctx.ellipse(48, 15, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
    });

    // market stall
    tex(scene, 'stall', 118, 92, (ctx) => {
      ctx.fillStyle = '#4a3628'; ctx.fillRect(10, 48, 98, 38);
      ctx.fillStyle = '#6a4c31'; ctx.fillRect(6, 44, 106, 8);
      ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(14, 48); ctx.lineTo(14, 20); ctx.moveTo(104, 48); ctx.lineTo(104, 20); ctx.stroke();
      // awning
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? '#7a3a34' : '#8c6a3a';
        ctx.beginPath();
        ctx.moveTo(8 + i * 21, 18); ctx.lineTo(29 + i * 21, 18); ctx.lineTo(29 + i * 21, 30);
        ctx.quadraticCurveTo(18 + i * 21, 36, 8 + i * 21, 30); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,220,160,0.16)';
      ctx.fillRect(20, 52, 78, 4);
    });

    // houses
    const house = (key, w, h, wall, roof, accent) => tex(scene, key, w, h, (ctx) => {
      const bw = w * 0.78, bx = (w - bw) / 2, by = h * 0.42, bh = h * 0.42;
      ctx.fillStyle = wall;
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(bx, by, bw, 6);
      // beams
      ctx.strokeStyle = 'rgba(30,22,14,0.45)'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx + 8, by); ctx.lineTo(bx + 8, by + bh);
      ctx.moveTo(bx + bw - 8, by); ctx.lineTo(bx + bw - 8, by + bh);
      ctx.moveTo(bx, by + bh * 0.55); ctx.lineTo(bx + bw, by + bh * 0.55);
      ctx.stroke();
      // roof
      ctx.fillStyle = roof;
      ctx.beginPath();
      ctx.moveTo(bx - 12, by + 4);
      ctx.lineTo(w / 2, h * 0.06);
      ctx.lineTo(bx + bw + 12, by + 4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; ctx.stroke();
      // shingles
      ctx.strokeStyle = 'rgba(0,0,0,0.14)'; ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const yy = h * 0.1 + i * (by - h * 0.08) / 5;
        ctx.beginPath(); ctx.moveTo(bx - 6 + i * 4, yy); ctx.lineTo(bx + bw + 6 - i * 4, yy); ctx.stroke();
      }
      // door + window
      ctx.fillStyle = '#2a1e14';
      rr(ctx, w / 2 - 13, by + bh - 34, 26, 34, 2); ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(bx + 14, by + 14, 18, 16);
      ctx.fillRect(bx + bw - 32, by + 14, 18, 16);
      ctx.fillStyle = 'rgba(255,210,140,0.5)';
      ctx.fillRect(bx + 16, by + 16, 14, 12);
      ctx.fillRect(bx + bw - 30, by + 16, 14, 12);
      // chimney
      ctx.fillStyle = '#4a3a30';
      ctx.fillRect(bx + bw - 30, h * 0.07, 14, 26);
    });
    house('house_a', 170, 150, '#5b4a38', '#4a2f2a', 'rgba(255,200,120,0.25)');
    house('house_b', 162, 146, '#514234', '#3d3a4a', 'rgba(255,200,120,0.25)');
    house('house_c', 156, 142, '#5e4c3a', '#46352b', 'rgba(255,200,120,0.25)');

    // portal
    tex(scene, 'portal', 150, 170, (ctx) => {
      const cx = 75, cy = 90;
      const g = radial(ctx, cx, cy, 66, [[0, 'rgba(255,255,255,0.95)'], [0.35, 'rgba(220,220,255,0.5)'], [0.7, 'rgba(180,180,255,0.12)'], [1, 'rgba(160,160,255,0)']]);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(cx, cy, 66, 78, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, 20 + i * 12, 26 + i * 14, i * 0.5, 0.2, Math.PI * 1.7);
        ctx.stroke();
      }
      // stones around
      ctx.fillStyle = '#2c2838';
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + (i - 3) * 0.34;
        const x = cx + Math.cos(a) * 62, y = cy + Math.sin(a) * 70;
        ctx.beginPath();
        ctx.ellipse(x, y, 9, 13, a, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    tex(scene, 'shrine', 74, 96, (ctx) => {
      ctx.fillStyle = '#3c3a40';
      ctx.fillRect(18, 70, 38, 18);
      ctx.fillStyle = '#4a4750';
      ctx.fillRect(24, 44, 26, 28);
      ctx.fillStyle = '#333138';
      ctx.fillRect(14, 88, 46, 6);
      ctx.strokeStyle = 'rgba(255,220,160,0.4)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(37, 44); ctx.lineTo(37, 24); ctx.stroke();
      ctx.fillStyle = radial(ctx, 37, 20, 16, [[0, 'rgba(255,240,200,0.95)'], [0.4, 'rgba(255,200,120,0.6)'], [1, 'rgba(255,180,80,0)']]);
      ctx.beginPath(); ctx.arc(37, 20, 16, 0, Math.PI * 2); ctx.fill();
    });

    // dungeon floors
    const floor = (key, base, line, accent, ember) => tex(scene, key, 256, 256, (ctx) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = line;
      ctx.lineWidth = 3;
      for (let y = 0; y <= 256; y += 64) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
      }
      for (let y = 0; y < 256; y += 64) {
        const off = (y / 64) % 2 ? 0 : 64;
        for (let x = -64 + off; x <= 256; x += 128) {
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 64); ctx.stroke();
        }
      }
      for (let i = 0; i < 700; i++) {
        ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.03})`;
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1.5);
      }
      // fine cracks and chips instead of soft blobs, so tiles stay crisp
      for (let i = 0; i < 14; i++) {
        const x = Math.random() * 256, y = Math.random() * 256;
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.05 + Math.random() * 0.06;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        let cx = x, cy = y;
        for (let j = 0; j < 3; j++) { cx += (Math.random() - 0.5) * 22; cy += (Math.random() - 0.5) * 22; ctx.lineTo(cx, cy); }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (ember) {
        for (let i = 0; i < 8; i++) {
          ctx.strokeStyle = 'rgba(255,140,70,0.18)';
          ctx.lineWidth = 1.4;
          let x = Math.random() * 256, y = Math.random() * 256;
          ctx.beginPath(); ctx.moveTo(x, y);
          for (let j = 0; j < 3; j++) { x += (Math.random() - 0.5) * 26; y += (Math.random() - 0.5) * 26; ctx.lineTo(x, y); }
          ctx.stroke();
        }
      }
    });
    floor('floor_barrow', '#31333f', 'rgba(0,0,0,0.26)', '#8b7fc4', false);
    floor('floor_crypt', '#3a2c26', 'rgba(0,0,0,0.28)', '#c07048', true);
    floor('floor_void', '#262238', 'rgba(0,0,0,0.3)', '#9d82e4', false);
    floor('floor_forest', '#2b3a2c', 'rgba(0,0,0,0.3)', '#7fae7f', false);
    floor('floor_ice', '#384a58', 'rgba(0,0,0,0.24)', '#bfe8ff', false);
    floor('floor_fire', '#3a2620', 'rgba(0,0,0,0.3)', '#ff9a52', true);
    floor('floor_sky', '#43414f', 'rgba(0,0,0,0.22)', '#ffe3a0', false);
  }

  /* ============================ CHARACTERS ============================ */
  function humanoid(ctx, w, h, o) {
    const cx = w / 2;
    const baseY = h - 6;
    const s = o.scale || 1;
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(s, s);
    // cloak
    ctx.fillStyle = o.cloak;
    ctx.beginPath();
    ctx.moveTo(-11, -46);
    ctx.quadraticCurveTo(-20, -26, -16, -2);
    ctx.quadraticCurveTo(0, 6, 16, -2);
    ctx.quadraticCurveTo(20, -26, 11, -46);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // legs (step animates the walk cycle)
    const stp = o.step || 0;
    const lA = Math.round(stp * 3), lB = Math.round(-stp * 3);
    ctx.fillStyle = o.legs;
    ctx.fillRect(-8, -18 + lA, 6, 16 - Math.max(0, lA));
    ctx.fillRect(2, -18 + lB, 6, 16 - Math.max(0, lB));
    ctx.fillStyle = o.boots || '#2b2118';
    ctx.fillRect(-9, -4 + lA, 8, 5);
    ctx.fillRect(1, -4 + lB, 8, 5);
    // torso
    const tg = ctx.createLinearGradient(-12, -50, 12, -18);
    tg.addColorStop(0, o.armorLight || '#5b6478');
    tg.addColorStop(1, o.armor || '#39404f');
    ctx.fillStyle = tg;
    rr(ctx, -11, -48, 22, 30, 5);
    ctx.fill();
    ctx.strokeStyle = o.trim || 'rgba(224,176,92,0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-9, -24); ctx.lineTo(9, -24);
    ctx.moveTo(0, -46); ctx.lineTo(0, -24);
    ctx.stroke();
    // pauldrons
    ctx.fillStyle = o.armorLight || '#5b6478';
    ell(ctx, -12, -44, 7, 5.5, o.armorLight || '#5b6478');
    ell(ctx, 12, -44, 7, 5.5, o.armorLight || '#5b6478');
    // arms
    ctx.strokeStyle = o.armor || '#39404f';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-11, -41); ctx.lineTo(-14, -26 - Math.round(stp * 2)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11, -41); ctx.lineTo(14, -27 + Math.round(stp * 2)); ctx.stroke();
    // head
    ctx.fillStyle = o.skin || '#c9a37a';
    ctx.beginPath(); ctx.arc(0, -56, 8.4, 0, Math.PI * 2); ctx.fill();
    // hood
    ctx.fillStyle = o.hood || o.cloak;
    ctx.beginPath();
    ctx.arc(0, -58, 10.5, Math.PI * 0.85, Math.PI * 2.15);
    ctx.lineTo(8, -50);
    ctx.quadraticCurveTo(0, -54, -8, -50);
    ctx.closePath();
    ctx.fill();
    if (o.face !== false) {
      ctx.fillStyle = o.eyes || '#f6d59a';
      ctx.beginPath(); ctx.arc(-3.2, -55.5, 1.15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(3.2, -55.5, 1.15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(-4, -51.5, 8, 2);
    }
    // weapon
    if (!o.noWeapon) {
      const wx = o.weaponLeft ? -16 : 15;
      ctx.strokeStyle = '#7a5a2c';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(wx, -26); ctx.lineTo(wx + (o.weaponLeft ? -2 : 2), -34); ctx.stroke();
      const bg = ctx.createLinearGradient(wx, -70, wx, -34);
      bg.addColorStop(0, o.bladeHi || '#ffe6b0');
      bg.addColorStop(0.55, o.blade || '#e0a35c');
      bg.addColorStop(1, 'rgba(255,140,70,0.4)');
      ctx.strokeStyle = bg;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(wx + (o.weaponLeft ? -2 : 2), -34);
      ctx.lineTo(wx + (o.weaponLeft ? -5 : 5), -68);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,220,150,0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(wx + (o.weaponLeft ? -2 : 2), -36);
      ctx.lineTo(wx + (o.weaponLeft ? -4.5 : 4.5), -64);
      ctx.stroke();
    }
    ctx.restore();
  }

  function characters(scene) {
    const HERO = {
      down: {
        cloak: '#1e2d42', armor: '#3a4357', armorLight: '#68738b', legs: '#252a35',
        hood: '#1a2638', skin: '#c9a37a', eyes: '#f6d59a', trim: 'rgba(224,176,92,0.6)',
        blade: '#f0a860', bladeHi: '#ffe9c0'
      },
      up: {
        cloak: '#1b2839', armor: '#333b4d', armorLight: '#59637a', legs: '#22262f',
        hood: '#17212f', skin: '#a8845e', eyes: '#f6d59a', trim: 'rgba(224,176,92,0.4)',
        blade: '#f0a860', bladeHi: '#ffe9c0', face: false
      },
      side: {
        cloak: '#20304a', armor: '#414b61', armorLight: '#707c96', legs: '#252a35',
        hood: '#1b2738', skin: '#c9a37a', eyes: '#f6d59a', trim: 'rgba(224,176,92,0.55)',
        blade: '#f0a860', bladeHi: '#ffe9c0'
      }
    };
    const STEPS = [0, 1, 0, -1];
    const W = { down: 64, up: 64, side: 58 };
    Object.keys(HERO).forEach((dir) => {
      STEPS.forEach((step, i) => {
        tex(scene, 'p_' + dir + '_' + i, W[dir], 88, (ctx, w, h) => {
          humanoid(ctx, w, h, Object.assign({}, HERO[dir], { step }));
        });
      });
      // base key stays frame 0 so older call sites keep working
      tex(scene, 'p_' + dir, W[dir], 88, (ctx, w, h) => humanoid(ctx, w, h, HERO[dir]));
    });

    tex(scene, 'npc_maren', 60, 84, (ctx, w, h) => humanoid(ctx, w, h, {
      cloak: '#3b2b3f', armor: '#4a3a4e', armorLight: '#6a536d', legs: '#2a2230',
      hood: '#33253a', skin: '#c9a98a', eyes: '#e8d6b0', trim: 'rgba(200,160,220,0.5)',
      noWeapon: true
    }));
    // maren staff
    tex(scene, 'npc_maren', 60, 84, () => {});
    tex(scene, 'npc_brann', 64, 86, (ctx, w, h) => {
      humanoid(ctx, w, h, {
        cloak: '#3a2a1e', armor: '#4a3a2a', armorLight: '#6b543a', legs: '#2a2018',
        hood: '#2e2218', skin: '#c0946a', eyes: '#e8d6b0', trim: 'rgba(224,176,92,0.5)',
        noWeapon: true
      });
      ctx.fillStyle = 'rgba(120,80,50,0.9)';
      ctx.fillRect(w / 2 - 9, h - 50, 18, 22);
      ctx.strokeStyle = '#8a8a92'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(w / 2 + 14, h - 30); ctx.lineTo(w / 2 + 20, h - 62); ctx.stroke();
    });
  }

  function enemies(scene) {
    // wolf
    tex(scene, 'e_wolf', 76, 58, (ctx) => {
      ctx.fillStyle = '#363c44';
      ell(ctx, 40, 34, 22, 13, '#363c44');
      ctx.fillStyle = '#2a2f36';
      ell(ctx, 40, 30, 18, 9, '#2a2f36');
      // legs
      ctx.strokeStyle = '#2b3037'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      [[26, 42, 24, 52], [36, 44, 34, 54], [48, 43, 50, 53], [56, 41, 58, 51]].forEach((l) => {
        ctx.beginPath(); ctx.moveTo(l[0], l[1]); ctx.lineTo(l[2], l[3]); ctx.stroke();
      });
      // tail
      ctx.strokeStyle = '#33383f'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(61, 28); ctx.quadraticCurveTo(72, 20, 68, 10); ctx.stroke();
      // head
      ctx.fillStyle = '#3d434b';
      ctx.beginPath(); ctx.arc(19, 26, 11, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(9, 18); ctx.lineTo(6, 6); ctx.lineTo(15, 14); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(20, 16); ctx.lineTo(23, 4); ctx.lineTo(28, 15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2b3037';
      ctx.beginPath(); ctx.moveTo(8, 27); ctx.lineTo(0, 31); ctx.lineTo(8, 34); ctx.closePath(); ctx.fill();
      // eyes
      ctx.fillStyle = '#9be0a0';
      ctx.beginPath(); ctx.arc(15, 24, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(22, 23, 1.8, 0, Math.PI * 2); ctx.fill();
      // fur spikes
      ctx.strokeStyle = 'rgba(150,160,170,0.25)'; ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.moveTo(30 + i * 6, 22); ctx.lineTo(33 + i * 6, 17); ctx.stroke();
      }
    });

    // brute
    tex(scene, 'e_brute', 84, 78, (ctx) => {
      ctx.fillStyle = '#3d4230';
      ell(ctx, 44, 46, 26, 22, '#3d4230');
      ell(ctx, 34, 32, 20, 14, '#474d38');
      // arms
      ctx.strokeStyle = '#3a3f2e'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(26, 38); ctx.lineTo(14, 56); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(60, 36); ctx.lineTo(72, 54); ctx.stroke();
      // legs
      ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(34, 58); ctx.lineTo(30, 72); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(54, 58); ctx.lineTo(58, 72); ctx.stroke();
      // head
      ctx.fillStyle = '#4b5138';
      ctx.beginPath(); ctx.arc(44, 28, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d15048';
      ctx.beginPath(); ctx.arc(40, 27, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(49, 27, 2, 0, Math.PI * 2); ctx.fill();
      // thorns
      ctx.fillStyle = '#6b7050';
      for (let i = 0; i < 5; i++) {
        const x = 26 + i * 9, y = 20 + Math.abs(i - 2) * 3;
        ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.lineTo(x + 3, y - 6); ctx.lineTo(x + 7, y + 10); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = 'rgba(120,150,90,0.18)';
      ell(ctx, 40, 44, 14, 8, 'rgba(120,150,90,0.18)');
    });

    // imp
    tex(scene, 'e_imp', 58, 66, (ctx) => {
      // wings
      ctx.fillStyle = 'rgba(80,50,60,0.85)';
      ctx.beginPath(); ctx.moveTo(22, 30); ctx.quadraticCurveTo(4, 14, 8, 40); ctx.quadraticCurveTo(14, 38, 22, 40); ctx.fill();
      ctx.beginPath(); ctx.moveTo(36, 30); ctx.quadraticCurveTo(54, 14, 50, 40); ctx.quadraticCurveTo(44, 38, 36, 40); ctx.fill();
      // body
      ctx.fillStyle = radial(ctx, 29, 40, 20, [[0, '#e8724c'], [0.6, '#a13a30'], [1, '#5c221f']]);
      ell(ctx, 29, 42, 15, 16, null);
      ctx.fillStyle = radial(ctx, 29, 40, 20, [[0, '#e8724c'], [0.6, '#a13a30'], [1, '#5c221f']]);
      ctx.beginPath(); ctx.ellipse(29, 42, 15, 16, 0, 0, Math.PI * 2); ctx.fill();
      // head
      ctx.fillStyle = '#b8442f';
      ctx.beginPath(); ctx.arc(29, 24, 10, 0, Math.PI * 2); ctx.fill();
      // horns
      ctx.fillStyle = '#3a2420';
      ctx.beginPath(); ctx.moveTo(21, 18); ctx.lineTo(15, 8); ctx.lineTo(24, 14); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(37, 18); ctx.lineTo(43, 8); ctx.lineTo(34, 14); ctx.closePath(); ctx.fill();
      // eyes
      ctx.fillStyle = '#ffe9a0';
      ctx.beginPath(); ctx.arc(25, 24, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(33, 24, 1.8, 0, Math.PI * 2); ctx.fill();
      // legs
      ctx.strokeStyle = '#7a2f28'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(23, 56); ctx.lineTo(20, 62); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(35, 56); ctx.lineTo(38, 62); ctx.stroke();
      // core
      ctx.fillStyle = 'rgba(255,190,120,0.8)';
      ctx.beginPath(); ctx.arc(29, 42, 4, 0, Math.PI * 2); ctx.fill();
    });

    // golem
    tex(scene, 'e_golem', 88, 84, (ctx) => {
      const stone = '#4a4f56';
      const dark = '#33373d';
      ctx.fillStyle = dark;
      rr(ctx, 26, 40, 36, 30, 6); ctx.fill();
      ctx.fillStyle = stone;
      rr(ctx, 22, 30, 44, 26, 7); ctx.fill();
      rr(ctx, 30, 12, 28, 22, 8); ctx.fill();
      // arms
      ctx.fillStyle = '#41464d';
      rr(ctx, 8, 32, 16, 30, 6); ctx.fill();
      rr(ctx, 64, 32, 16, 30, 6); ctx.fill();
      // legs
      ctx.fillStyle = '#3a3e45';
      rr(ctx, 28, 66, 14, 14, 4); ctx.fill();
      rr(ctx, 46, 66, 14, 14, 4); ctx.fill();
      // cracks
      ctx.strokeStyle = 'rgba(255,140,70,0.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(36, 34); ctx.lineTo(42, 44); ctx.lineTo(38, 52); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(56, 26); ctx.lineTo(52, 38); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12, 40); ctx.lineTo(18, 50); ctx.stroke();
      // eyes
      ctx.fillStyle = '#ffb066';
      ctx.beginPath(); ctx.arc(39, 23, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(49, 23, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.fillRect(34, 31, 20, 2);
    });

    // wisp
    tex(scene, 'e_wisp', 58, 68, (ctx) => {
      ctx.fillStyle = radial(ctx, 29, 38, 22, [[0, 'rgba(200,180,255,0.9)'], [0.5, 'rgba(140,110,220,0.5)'], [1, 'rgba(120,90,200,0)']]);
      ctx.beginPath(); ctx.ellipse(29, 38, 22, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2c2740';
      ctx.beginPath();
      ctx.moveTo(18, 34);
      ctx.quadraticCurveTo(18, 12, 29, 12);
      ctx.quadraticCurveTo(40, 12, 40, 34);
      ctx.quadraticCurveTo(40, 48, 29, 46);
      ctx.quadraticCurveTo(18, 48, 18, 34);
      ctx.fill();
      ctx.fillStyle = '#0e0b16';
      ell(ctx, 29, 30, 8, 9, '#0e0b16');
      ctx.fillStyle = '#b28cf5';
      ctx.beginPath(); ctx.arc(25.5, 30, 1.7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(32.5, 30, 1.7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(170,140,255,0.4)'; ctx.lineWidth = 1.4;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.arc(29, 46, 6 + i * 5, 0.3, Math.PI - 0.3); ctx.stroke();
      }
    });

    // crypt horror
    tex(scene, 'e_horror', 88, 86, (ctx) => {
      ctx.fillStyle = '#3b3340';
      ell(ctx, 44, 52, 24, 22, '#3b3340');
      ctx.fillStyle = '#4a4050';
      ell(ctx, 44, 34, 18, 16, '#4a4050');
      // ribs
      ctx.strokeStyle = 'rgba(200,190,210,0.35)'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.arc(44, 40 + i * 6, 14 - i, 0.3, Math.PI - 0.3); ctx.stroke();
      }
      // arms
      ctx.strokeStyle = '#423a4a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(26, 40); ctx.lineTo(12, 58); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(62, 40); ctx.lineTo(76, 58); ctx.stroke();
      // claws
      ctx.strokeStyle = '#a898b8'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(12, 58); ctx.lineTo(7 + i * 3, 67); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(76, 58); ctx.lineTo(81 - i * 3, 67); ctx.stroke();
      }
      // skull head
      ctx.fillStyle = '#c9c0c8';
      ctx.beginPath(); ctx.arc(44, 26, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#241f2a';
      ctx.beginPath(); ctx.arc(40, 26, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(48, 26, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b28cf5';
      ctx.beginPath(); ctx.arc(40, 26, 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(48, 26, 1.3, 0, Math.PI * 2); ctx.fill();
      // legs
      ctx.strokeStyle = '#37303f'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(36, 68); ctx.lineTo(34, 80); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(52, 68); ctx.lineTo(54, 80); ctx.stroke();
    });
  }

  function bosses(scene) {
    // Warden
    tex(scene, 'b_warden', 116, 118, (ctx) => {
      const cx = 58, by = 108;
      // cape
      ctx.fillStyle = '#2b2440';
      ctx.beginPath();
      ctx.moveTo(cx - 20, by - 70);
      ctx.quadraticCurveTo(cx - 40, by - 30, cx - 26, by + 2);
      ctx.quadraticCurveTo(cx, by + 10, cx + 26, by + 2);
      ctx.quadraticCurveTo(cx + 40, by - 30, cx + 20, by - 70);
      ctx.closePath(); ctx.fill();
      // legs
      ctx.fillStyle = '#33323d';
      ctx.fillRect(cx - 16, by - 26, 12, 26);
      ctx.fillRect(cx + 4, by - 26, 12, 26);
      // torso armor
      const g = ctx.createLinearGradient(cx - 24, by - 80, cx + 24, by - 30);
      g.addColorStop(0, '#5c5a70'); g.addColorStop(0.5, '#444254'); g.addColorStop(1, '#2b2a37');
      ctx.fillStyle = g;
      rr(ctx, cx - 24, by - 82, 48, 54, 9); ctx.fill();
      ctx.strokeStyle = 'rgba(155,134,255,0.5)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(cx, by - 78); ctx.lineTo(cx, by - 34); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, by - 60, 7, 0, Math.PI * 2); ctx.stroke();
      // pauldrons
      ctx.fillStyle = '#57556a';
      ell(ctx, cx - 27, by - 74, 13, 9, '#57556a');
      ell(ctx, cx + 27, by - 74, 13, 9, '#57556a');
      // helm
      ctx.fillStyle = '#4a4859';
      rr(ctx, cx - 13, by - 110, 26, 30, 10); ctx.fill();
      ctx.fillStyle = '#12111a';
      ctx.fillRect(cx - 9, by - 98, 18, 6);
      ctx.fillStyle = '#b28cf5';
      ctx.beginPath(); ctx.arc(cx - 5, by - 95, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 5, by - 95, 2, 0, Math.PI * 2); ctx.fill();
      // horns
      ctx.fillStyle = '#6b6880';
      ctx.beginPath(); ctx.moveTo(cx - 12, by - 108); ctx.lineTo(cx - 26, by - 122); ctx.lineTo(cx - 16, by - 100); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx + 12, by - 108); ctx.lineTo(cx + 26, by - 122); ctx.lineTo(cx + 16, by - 100); ctx.closePath(); ctx.fill();
      // great sword
      ctx.save();
      ctx.translate(cx + 40, by - 40);
      ctx.rotate(-0.18);
      ctx.fillStyle = '#6b5a34';
      ctx.fillRect(-4, -6, 8, 26);
      const bg = ctx.createLinearGradient(0, -88, 0, -6);
      bg.addColorStop(0, '#d8cbf5'); bg.addColorStop(0.5, '#9b86ff'); bg.addColorStop(1, '#5a4a94');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(-7, -6); ctx.lineTo(7, -6); ctx.lineTo(5, -78); ctx.lineTo(0, -90); ctx.lineTo(-5, -78);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    });

    // Emberlord
    tex(scene, 'b_emberlord', 118, 126, (ctx) => {
      const cx = 59, by = 116;
      ctx.fillStyle = '#3a1f1c';
      ctx.beginPath();
      ctx.moveTo(cx - 24, by - 78);
      ctx.quadraticCurveTo(cx - 46, by - 30, cx - 30, by + 4);
      ctx.quadraticCurveTo(cx, by + 14, cx + 30, by + 4);
      ctx.quadraticCurveTo(cx + 46, by - 30, cx + 24, by - 78);
      ctx.closePath(); ctx.fill();
      // legs
      ctx.fillStyle = '#2a1a18';
      ctx.fillRect(cx - 17, by - 28, 13, 28);
      ctx.fillRect(cx + 4, by - 28, 13, 28);
      // body
      const g = ctx.createLinearGradient(cx - 26, by - 86, cx + 26, by - 30);
      g.addColorStop(0, '#5a2a24'); g.addColorStop(0.55, '#3a1c1a'); g.addColorStop(1, '#24100f');
      ctx.fillStyle = g;
      rr(ctx, cx - 26, by - 88, 52, 58, 10); ctx.fill();
      // molten cracks
      ctx.strokeStyle = 'rgba(255,140,70,0.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 16, by - 78); ctx.lineTo(cx - 6, by - 62); ctx.lineTo(cx - 14, by - 44); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 14, by - 82); ctx.lineTo(cx + 6, by - 66); ctx.lineTo(cx + 16, by - 50); ctx.stroke();
      // arms
      ctx.strokeStyle = '#3a1c1a'; ctx.lineWidth = 11; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 24, by - 76); ctx.lineTo(cx - 38, by - 44); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 24, by - 76); ctx.lineTo(cx + 38, by - 46); ctx.stroke();
      // head
      ctx.fillStyle = '#4a221e';
      ctx.beginPath(); ctx.arc(cx, by - 100, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1a0a09';
      ell(ctx, cx, by - 98, 10, 9, '#1a0a09');
      ctx.fillStyle = '#ffb066';
      ctx.beginPath(); ctx.arc(cx - 5, by - 100, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 5, by - 100, 2.6, 0, Math.PI * 2); ctx.fill();
      // horns
      ctx.fillStyle = '#6b4a30';
      ctx.beginPath(); ctx.moveTo(cx - 12, by - 110); ctx.lineTo(cx - 30, by - 126); ctx.lineTo(cx - 15, by - 100); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx + 12, by - 110); ctx.lineTo(cx + 30, by - 126); ctx.lineTo(cx + 15, by - 100); ctx.closePath(); ctx.fill();
      // crown of coals
      ctx.fillStyle = '#ff8a4c';
      for (let i = 0; i < 5; i++) {
        const x = cx - 14 + i * 7;
        ctx.beginPath();
        ctx.moveTo(x, by - 118);
        ctx.lineTo(x + 3, by - 128 - (i % 2) * 3);
        ctx.lineTo(x + 6, by - 118);
        ctx.closePath(); ctx.fill();
      }
      // axe
      ctx.save();
      ctx.translate(cx + 42, by - 44);
      ctx.strokeStyle = '#4a3524'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(0, -66); ctx.stroke();
      ctx.fillStyle = '#8a6a4a';
      ctx.beginPath();
      ctx.moveTo(0, -60);
      ctx.quadraticCurveTo(26, -56, 24, -30);
      ctx.quadraticCurveTo(12, -38, 0, -34);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,140,70,0.7)';
      ctx.beginPath(); ctx.moveTo(24, -30); ctx.quadraticCurveTo(16, -38, 0, -34); ctx.lineTo(0, -40); ctx.quadraticCurveTo(18, -44, 24, -30); ctx.fill();
      ctx.restore();
    });

    // Void Sovereign
    tex(scene, 'b_sovereign', 126, 132, (ctx) => {
      const cx = 63, by = 122;
      // void aura body
      ctx.fillStyle = radial(ctx, cx, by - 60, 54, [[0, 'rgba(120,95,200,0.5)'], [0.6, 'rgba(90,70,160,0.22)'], [1, 'rgba(80,60,150,0)']]);
      ctx.beginPath(); ctx.ellipse(cx, by - 60, 54, 62, 0, 0, Math.PI * 2); ctx.fill();
      // robe
      const g = ctx.createLinearGradient(0, by - 110, 0, by);
      g.addColorStop(0, '#2d2547'); g.addColorStop(0.6, '#1b1730'); g.addColorStop(1, '#0e0c1a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx - 20, by - 92);
      ctx.quadraticCurveTo(cx - 48, by - 30, cx - 34, by + 4);
      ctx.quadraticCurveTo(cx, by + 16, cx + 34, by + 4);
      ctx.quadraticCurveTo(cx + 48, by - 30, cx + 20, by - 92);
      ctx.closePath(); ctx.fill();
      // inner stars
      ctx.fillStyle = 'rgba(200,190,255,0.6)';
      for (let i = 0; i < 22; i++) {
        const a = Math.random() * Math.PI * 2, r = Math.random() * 34;
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, by - 50 + Math.sin(a) * r * 1.2, 0.8 + Math.random(), 0, Math.PI * 2); ctx.fill();
      }
      // shoulders
      ctx.fillStyle = '#3a3160';
      ell(ctx, cx - 24, by - 88, 13, 10, '#3a3160');
      ell(ctx, cx + 24, by - 88, 13, 10, '#3a3160');
      // hood
      ctx.fillStyle = '#221c3a';
      ctx.beginPath();
      ctx.moveTo(cx - 18, by - 92);
      ctx.quadraticCurveTo(cx - 16, by - 124, cx, by - 126);
      ctx.quadraticCurveTo(cx + 16, by - 124, cx + 18, by - 92);
      ctx.quadraticCurveTo(cx, by - 84, cx - 18, by - 92);
      ctx.closePath(); ctx.fill();
      // face void with eyes
      ctx.fillStyle = '#07060d';
      ell(ctx, cx, by - 105, 13, 14, '#07060d');
      ctx.fillStyle = '#cfc0ff';
      [[-6, -108], [5, -107], [0, -99], [-4, -95], [7, -97]].forEach((e, i) => {
        ctx.beginPath(); ctx.arc(cx + e[0], by + e[1], i % 2 ? 1.4 : 2.1, 0, Math.PI * 2); ctx.fill();
      });
      // crown of shards
      ctx.fillStyle = '#8a6ed6';
      for (let i = 0; i < 6; i++) {
        const x = cx - 18 + i * 7;
        ctx.beginPath();
        ctx.moveTo(x, by - 122);
        ctx.lineTo(x + 2.5, by - 136 - (i % 2) * 5);
        ctx.lineTo(x + 5, by - 122);
        ctx.closePath(); ctx.fill();
      }
      // floating hands
      ctx.fillStyle = '#2d2547';
      ell(ctx, cx - 46, by - 54, 8, 11, '#2d2547');
      ell(ctx, cx + 46, by - 54, 8, 11, '#2d2547');
      ctx.strokeStyle = 'rgba(170,140,255,0.6)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(cx, by - 56, 40, 0.2, Math.PI - 0.2); ctx.stroke();
      // staff
      ctx.strokeStyle = '#3a3160'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx + 44, by - 64); ctx.lineTo(cx + 48, by + 2); ctx.stroke();
      ctx.fillStyle = radial(ctx, cx + 44, by - 70, 12, [[0, 'rgba(230,220,255,0.95)'], [0.5, 'rgba(160,130,255,0.5)'], [1, 'rgba(130,100,255,0)']]);
      ctx.beginPath(); ctx.arc(cx + 44, by - 70, 12, 0, Math.PI * 2); ctx.fill();
    });
  }


  /* ============================ CITY GROUND ============================ */
  function cityGround(scene) {
    const W = 1600, H = 1200;
    tex(scene, 'ground_city', W, H, (ctx) => {
      const base = ctx.createLinearGradient(0, 0, W, H);
      base.addColorStop(0, '#3a5544');
      base.addColorStop(0.5, '#446150');
      base.addColorStop(1, '#354c3e');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);

      // sunlit and mossy patches across the lawns
      for (let i = 0; i < 90; i++) {
        const x = Math.random() * W, y = Math.random() * H;
        const r = 40 + Math.random() * 130;
        ctx.fillStyle = radial(ctx, x, y, r, [[0, 'rgba(150,190,130,0.05)'], [1, 'rgba(150,190,130,0)']]);
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      for (let i = 0; i < 3600; i++) {
        const x = Math.random() * W, y = Math.random() * H;
        ctx.strokeStyle = `rgba(96,138,92,${0.08 + Math.random() * 0.16})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (Math.random() - 0.5) * 5, y - 3 - Math.random() * 6);
        ctx.stroke();
      }
      // a few wildflower specks in the grass
      for (let i = 0; i < 260; i++) {
        const x = Math.random() * W, y = Math.random() * H;
        if (x > 300 && x < 1300 && y > 260 && y < 1000) continue;
        const c = ['#d8b979', '#c98fa0', '#e6dcc0', '#9fc6a4'][Math.floor(Math.random() * 4)];
        ctx.fillStyle = c;
        ctx.globalAlpha = 0.6;
        ctx.fillRect(x, y, 2, 2);
        ctx.globalAlpha = 1;
      }

      // central stone plaza
      ctx.save();
      rr(ctx, 360, 300, 880, 640, 130);
      ctx.fillStyle = '#4a4740';
      ctx.fill();
      rr(ctx, 360, 300, 880, 640, 130);
      ctx.strokeStyle = 'rgba(28,26,22,0.5)';
      ctx.lineWidth = 9;
      ctx.stroke();
      // cobbles, warm and varied
      for (let ry = 312; ry < 930; ry += 18) {
        for (let rx = 372; rx < 1230; rx += 24) {
          const off = (Math.floor(ry / 18) % 2) * 12;
          const x = rx + off, y = ry;
          const edge = x < 440 || x > 1160;
          if (edge && (y < 380 || y > 860)) continue;
          const shade = 82 + Math.floor(Math.random() * 30);
          ctx.fillStyle = `rgb(${shade + 12},${shade + 7},${shade - 5})`;
          rr(ctx, x, y, 20, 14, 3.5);
          ctx.fill();
          ctx.strokeStyle = 'rgba(38,32,24,0.55)';
          ctx.lineWidth = 1.4;
          rr(ctx, x, y, 20, 14, 3.5);
          ctx.stroke();
          if (Math.random() > 0.9) {
            ctx.fillStyle = 'rgba(126,158,112,0.18)';
            ctx.fillRect(x + 4, y + 4, 8, 3);
          }
        }
      }
      // grassy garden islands soften the stone square
      const islands = [[565, 470, 128, 74], [1035, 470, 128, 74], [565, 800, 136, 78], [1035, 800, 136, 78]];
      islands.forEach(([x, y, rx, ry]) => {
        ctx.beginPath(); ctx.ellipse(x, y, rx + 6, ry + 6, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(40,44,32,0.55)'; ctx.fill();
        ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#3d5a42'; ctx.fill();
        ctx.strokeStyle = 'rgba(120,150,110,0.35)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 90; i++) {
          const a = Math.random() * Math.PI * 2, rr2 = Math.sqrt(Math.random());
          const gx = x + Math.cos(a) * rx * 0.92 * rr2, gy = y + Math.sin(a) * ry * 0.92 * rr2;
          ctx.strokeStyle = `rgba(110,150,100,${0.12 + Math.random() * 0.2})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + (Math.random() - 0.5) * 4, gy - 3 - Math.random() * 4); ctx.stroke();
        }
        for (let i = 0; i < 20; i++) {
          const a = Math.random() * Math.PI * 2, rr2 = Math.sqrt(Math.random());
          const fx = x + Math.cos(a) * rx * 0.8 * rr2, fy = y + Math.sin(a) * ry * 0.8 * rr2;
          ctx.fillStyle = ['#d8b979', '#c98fa0', '#e6dcc0', '#9fc6a4'][Math.floor(Math.random() * 4)];
          ctx.fillRect(fx, fy, 3, 3);
        }
      });

      // warmth pooled in the middle of the square
      const warm = ctx.createRadialGradient(800, 620, 40, 800, 620, 520);
      warm.addColorStop(0, 'rgba(255,206,140,0.10)');
      warm.addColorStop(1, 'rgba(255,206,140,0)');
      ctx.fillStyle = warm;
      ctx.fillRect(360, 300, 880, 640);
      // mosaic ring around the fountain
      const cx = 800, cy = 620;
      [[196, 'rgba(198,166,102,0.22)', 9], [156, 'rgba(132,166,182,0.16)', 5], [104, 'rgba(198,166,102,0.16)', 3]].forEach(([r, col, lw]) => {
        ctx.strokeStyle = col; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.fillStyle = 'rgba(210,176,112,0.20)';
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 176, cy + Math.sin(a) * 176, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // grass paths worn by feet
      const path = (pts, w) => {
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.lineWidth = w + 10; ctx.strokeStyle = 'rgba(52,62,44,0.55)'; ctx.stroke();
        ctx.lineWidth = w; ctx.strokeStyle = '#5c5747'; ctx.stroke();
        ctx.lineWidth = w * 0.55; ctx.strokeStyle = '#6a6450'; ctx.stroke();
      };
      path([[800, 300], [800, 120], [800, 60]], 70);
      path([[800, 940], [800, 1150]], 78);
      path([[800, 680], [560, 720], [400, 760]], 44);
      path([[800, 680], [1040, 720], [1200, 760]], 44);
      path([[770, 430], [560, 360], [440, 350]], 40);
      path([[830, 430], [1040, 360], [1160, 350]], 40);

      // flower beds along the plaza rim
      const beds = [[480, 340], [1120, 340], [480, 900], [1120, 900], [650, 290], [950, 290], [650, 950], [950, 950]];
      beds.forEach(([x, y]) => {
        ctx.fillStyle = 'rgba(64,52,36,0.5)';
        ctx.beginPath(); ctx.ellipse(x, y, 58, 26, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(200,168,104,0.3)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(x, y, 58, 26, 0, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 22; i++) {
          const a = Math.random() * Math.PI * 2, r = Math.random();
          const fx = x + Math.cos(a) * 50 * r, fy = y + Math.sin(a) * 20 * r;
          const colors = ['#d8b979', '#c98fa0', '#9fc6a4', '#e0c9a0'];
          ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
          ctx.fillRect(fx, fy, 2.5, 2.5);
        }
      });

      const vg = ctx.createRadialGradient(800, 620, 320, 800, 620, 900);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(8,12,10,0.28)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    });
  }


  /* ============================ DUNGEON PROPS ============================ */
  function dungeonProps(scene) {
    tex(scene, 'chest', 52, 44, (ctx) => {
      ctx.clearRect(0, 0, 52, 44);
      // feet
      ctx.fillStyle = '#2a1c14'; ctx.fillRect(5, 36, 8, 5); ctx.fillRect(39, 36, 8, 5);
      // body
      ctx.fillStyle = '#5a3820'; ctx.fillRect(5, 15, 42, 24);
      ctx.fillStyle = '#74482a'; ctx.fillRect(8, 18, 36, 18);
      ctx.fillStyle = '#8b5b34'; ctx.fillRect(8, 18, 36, 5);
      // planks
      ctx.strokeStyle = 'rgba(44,26,16,.55)'; ctx.lineWidth = 1;
      for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(8 + i * 9, 18); ctx.lineTo(8 + i * 9, 36); ctx.stroke(); }
      // lid
      ctx.fillStyle = '#6b4226';
      ctx.beginPath(); ctx.moveTo(5, 16); ctx.quadraticCurveTo(5, 6, 26, 6); ctx.quadraticCurveTo(47, 6, 47, 16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#8f5d35';
      ctx.beginPath(); ctx.moveTo(8, 15); ctx.quadraticCurveTo(8, 9, 26, 9); ctx.quadraticCurveTo(44, 9, 44, 15); ctx.closePath(); ctx.fill();
      // iron bands
      ctx.fillStyle = '#3b3f49'; ctx.fillRect(12, 7, 5, 31); ctx.fillRect(35, 7, 5, 31);
      ctx.fillStyle = '#6a7180'; ctx.fillRect(12, 7, 2, 31); ctx.fillRect(35, 7, 2, 31);
      // lock
      ctx.fillStyle = '#c9a24e'; ctx.fillRect(22, 17, 8, 9);
      ctx.fillStyle = '#f0cf7a'; ctx.fillRect(23, 18, 6, 3);
      ctx.fillStyle = '#2b2013'; ctx.fillRect(25, 21, 2, 3);
      // rim highlight
      ctx.strokeStyle = 'rgba(236,210,160,.45)'; ctx.lineWidth = 1; ctx.strokeRect(8.5, 18.5, 35, 17);
    });
    tex(scene, 'chest_open', 52, 44, (ctx) => {
      ctx.clearRect(0, 0, 52, 44);
      ctx.fillStyle = '#2a1c14'; ctx.fillRect(5, 36, 8, 5); ctx.fillRect(39, 36, 8, 5);
      ctx.fillStyle = '#5a3820'; ctx.fillRect(5, 18, 42, 21);
      ctx.fillStyle = '#74482a'; ctx.fillRect(8, 21, 36, 15);
      // dark interior
      ctx.fillStyle = '#1c120c'; ctx.fillRect(8, 12, 36, 10);
      // open lid tilted back
      ctx.fillStyle = '#6b4226'; ctx.beginPath(); ctx.moveTo(5, 13); ctx.quadraticCurveTo(8, 1, 26, 1); ctx.quadraticCurveTo(44, 1, 47, 13); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#8f5d35'; ctx.beginPath(); ctx.moveTo(9, 11); ctx.quadraticCurveTo(12, 5, 26, 5); ctx.quadraticCurveTo(40, 5, 43, 11); ctx.closePath(); ctx.fill();
      // bands
      ctx.fillStyle = '#3b3f49'; ctx.fillRect(12, 2, 5, 11); ctx.fillRect(35, 2, 5, 11); ctx.fillRect(12, 18, 5, 18); ctx.fillRect(35, 18, 5, 18);
      ctx.fillStyle = '#6a7180'; ctx.fillRect(12, 2, 2, 11); ctx.fillRect(35, 2, 2, 11);
      // gold glint inside
      ctx.fillStyle = '#e8b34a'; ctx.fillRect(16, 19, 4, 3); ctx.fillRect(30, 20, 5, 2); ctx.fillRect(23, 22, 3, 2);
      ctx.fillStyle = '#f6d59a'; ctx.fillRect(17, 19, 2, 1); ctx.fillRect(31, 20, 2, 1);
    });
    tex(scene, 'gate_seal', 64, 40, (ctx) => {
      ctx.clearRect(0, 0, 64, 40);
      const g = ctx.createLinearGradient(0, 0, 0, 40);
      g.addColorStop(0, 'rgba(120,96,190,0)');
      g.addColorStop(0.35, 'rgba(146,116,232,.5)');
      g.addColorStop(0.5, 'rgba(210,186,255,.75)');
      g.addColorStop(0.65, 'rgba(146,116,232,.5)');
      g.addColorStop(1, 'rgba(120,96,190,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 2, 64, 36);
      // rune lines
      ctx.strokeStyle = 'rgba(235,222,255,.55)'; ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const x = 8 + i * 16;
        ctx.beginPath(); ctx.moveTo(x, 6); ctx.lineTo(x, 34); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, 20, 3, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.fillRect(0, 19, 64, 2);
    });
  }

  function build(scene) {
    ground(scene);
    cityGround(scene);
    props(scene);
    dungeonProps(scene);
    characters(scene);
    enemies(scene);
    bosses(scene);
    if (ROL.pixelart) {
      ROL.pixelart.extras(scene);
      ROL.pixelart.apply(scene);
      ROL.pixelart.ensurePlayerAnims(scene);
    }
  }

  ROL.textures = { build, tex };
})();
