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

    // animated, pixel-cut frame sequence for the Elyria gate
    const portalFrame = (ctx, phase) => {
      const cx = 75, cy = 88;
      ctx.clearRect(0, 0, 150, 170);

      // dark stone arch, laid as chunky blocks rather than a smooth ellipse
      for (let i = 0; i < 13; i++) {
        const a = -Math.PI / 2 + (i - 6) * 0.28;
        const sx = Math.round(cx + Math.cos(a) * 63);
        const sy = Math.round(cy + Math.sin(a) * 71);
        const w = 14, h = 20;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = i % 2 ? '#343045' : '#292636';
        ctx.fillRect(-w / 2, -h / 2, w, h);
        ctx.fillStyle = '#4b4563';
        ctx.fillRect(-w / 2 + 2, -h / 2 + 2, w - 4, 3);
        ctx.fillStyle = '#17141f';
        ctx.fillRect(-w / 2 + 2, h / 2 - 4, w - 4, 2);
        ctx.restore();
      }

      // portal light, quantised by the shared pixel pass afterwards
      const g = radial(ctx, cx, cy, 62, [
        [0, 'rgba(255,255,255,0.92)'], [0.28, 'rgba(211,197,255,0.62)'],
        [0.62, 'rgba(139,112,236,0.24)'], [1, 'rgba(98,72,180,0)']
      ]);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(cx, cy, 58, 72, 0, 0, Math.PI * 2); ctx.fill();

      // rotating spiral arms
      ctx.lineWidth = 2;
      for (let arm = 0; arm < 3; arm++) {
        const start = phase + arm * (Math.PI * 2 / 3);
        for (let i = 0; i < 7; i++) {
          const t = i / 6;
          const rad = 9 + t * 45;
          const ang = start + t * 1.8;
          const x = cx + Math.cos(ang) * rad;
          const y = cy + Math.sin(ang) * rad * 1.16;
          ctx.fillStyle = i % 2 ? 'rgba(243,235,255,0.78)' : 'rgba(171,146,255,0.6)';
          ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4);
        }
      }

      // orbiting motes
      for (let i = 0; i < 10; i++) {
        const a = phase * -1.4 + (i / 10) * Math.PI * 2;
        const rad = 48 + (i % 3) * 5;
        const x = Math.round(cx + Math.cos(a) * rad);
        const y = Math.round(cy + Math.sin(a) * rad * 1.14);
        ctx.fillStyle = i % 2 ? 'rgba(255,235,188,0.85)' : 'rgba(205,190,255,0.78)';
        ctx.fillRect(x, y, 3, 3);
      }

      // hot core, kept small so the gate reads as a doorway not a flash
      ctx.fillStyle = 'rgba(255,252,255,0.9)';
      ctx.fillRect(cx - 3, cy - 5, 6, 10);
      ctx.fillStyle = 'rgba(227,210,255,0.5)';
      ctx.fillRect(cx - 8, cy - 13, 16, 26);
    };
    for (let f = 0; f < 6; f++) {
      const key = 'portal_anim_' + f;
      tex(scene, key, 150, 170, (ctx) => portalFrame(ctx, (f / 6) * Math.PI * 2));
      pixelate(scene, key, 4);
    }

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
    // dark stone edging for the dungeon chambers
    tex(scene, 'dungeon_wall', 48, 48, (ctx) => {
      ctx.fillStyle = '#24212d';
      ctx.fillRect(0, 0, 48, 48);
      ctx.fillStyle = '#15131c';
      ctx.fillRect(0, 0, 48, 3);
      ctx.fillRect(0, 24, 48, 3);
      for (let row = 0; row < 2; row++) {
        const y = row * 24 + 3;
        const off = row ? 12 : 0;
        for (let x = -24 + off; x < 48; x += 24) {
          ctx.fillStyle = row ? '#2d2938' : '#292532';
          ctx.fillRect(x + 1, y + 1, 22, 19);
          ctx.fillStyle = 'rgba(255,255,255,0.045)';
          ctx.fillRect(x + 2, y + 2, 20, 2);
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          ctx.fillRect(x + 2, y + 17, 20, 2);
        }
      }
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = 'rgba(255,255,255,' + (0.02 + Math.random() * 0.035) + ')';
        ctx.fillRect(Math.floor(Math.random() * 46), Math.floor(Math.random() * 46), 2, 2);
      }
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


  /* Snap a finished character texture to the same chunky pixel grid as the
     world art. Draw at full size first, average down, then nearest-neighbour
     scale back up. This removes smooth vector edges without changing the
     sprite's footprint or hitbox. */
  function pixelate(scene, key, block) {
    block = block || 2;
    if (!scene.textures.exists(key)) return;
    const texture = scene.textures.get(key);
    const src = texture.getSourceImage();
    if (!src || !src.width || !src.height) return;
    const w = Math.max(1, Math.ceil(src.width / block));
    const h = Math.max(1, Math.ceil(src.height / block));
    const ctx = texture.getContext ? texture.getContext() : texture.context;
    if (!ctx) return;
    let out;
    if (ROL.pixelart && ROL.pixelart.pixelateCanvas) {
      /* Use the exact same quantisation and dithering as the world art so a
         freshly equipped hero belongs to the same pixel grid. */
      out = ROL.pixelart.pixelateCanvas(src, block, 10, 0.24);
    } else {
      const small = document.createElement('canvas');
      small.width = w; small.height = h;
      const sctx = small.getContext('2d');
      sctx.imageSmoothingEnabled = true;
      sctx.drawImage(src, 0, 0, src.width, src.height, 0, 0, w, h);
      out = document.createElement('canvas');
      out.width = src.width; out.height = src.height;
      const octx = out.getContext('2d');
      octx.imageSmoothingEnabled = false;
      octx.drawImage(small, 0, 0, w, h, 0, 0, src.width, src.height);
    }
    ctx.clearRect(0, 0, src.width, src.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(out, 0, 0);
    if (texture.setFilter) texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
    texture.refresh();
  }


  /* ============================ ELYRIA CITY DETAIL ============================ */
  function cityDetail(scene) {
    const block = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const outline = (ctx, x, y, w, h, c) => { ctx.strokeStyle = c || 'rgba(22,18,13,.65)'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h); };
    const shingle = (ctx, x, y, w, h, c1, c2) => {
      for (let r = 0; r < Math.ceil(h / 8); r++) {
        for (let q = 0; q < Math.ceil(w / 12); q++) {
          block(ctx, x + q * 12 + (r % 2) * 6, y + r * 8, 11, 7, (q + r) % 3 ? c1 : c2);
        }
      }
    };

    // ---- Merchant's cosy shop ----
    tex(scene, 'bld_shop', 210, 170, (ctx, w, h) => {
      block(ctx, 28, 70, 154, 82, '#6b4c33');
      block(ctx, 28, 70, 154, 6, '#4b3424');
      for (let i = 0; i < 4; i++) block(ctx, 32 + i * 38, 76, 5, 76, 'rgba(47,30,19,.55)');
      // roof and awning
      ctx.fillStyle = '#4d3027'; ctx.beginPath(); ctx.moveTo(16, 72); ctx.lineTo(54, 34); ctx.lineTo(164, 34); ctx.lineTo(198, 72); ctx.closePath(); ctx.fill();
      shingle(ctx, 44, 40, 130, 30, '#6e4435', '#814f3a');
      for (let i = 0; i < 6; i++) {
        block(ctx, 22 + i * 27, 80, 27, 22, i % 2 ? '#8b5b3f' : '#b98b57');
        ctx.fillStyle = 'rgba(36,20,15,.35)'; ctx.fillRect(22 + i * 27, 99, 27, 3);
      }
      // door and windows
      block(ctx, 92, 112, 28, 40, '#2b1c13'); block(ctx, 95, 116, 22, 34, '#4b2d1d');
      block(ctx, 44, 94, 28, 24, '#2a1d15'); block(ctx, 47, 97, 22, 17, '#e8bb6b'); block(ctx, 57, 97, 3, 17, '#6b4524');
      block(ctx, 144, 94, 28, 24, '#2a1d15'); block(ctx, 147, 97, 22, 17, '#e8bb6b'); block(ctx, 157, 97, 3, 17, '#6b4524');
      // hanging sign with coin
      block(ctx, 160, 80, 3, 26, '#3a281b'); block(ctx, 146, 101, 33, 22, '#6e4b2e'); outline(ctx, 146, 101, 33, 22);
      ctx.fillStyle = '#e6b95e'; ctx.beginPath(); ctx.arc(162, 112, 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8b6427'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(162, 112, 4, 0, Math.PI * 2); ctx.stroke();
      // stacked crates and barrels
      block(ctx, 12, 134, 26, 24, '#6b4c2c'); outline(ctx, 12, 134, 26, 24, '#3b2919');
      block(ctx, 16, 138, 18, 2, '#a47a45'); block(ctx, 16, 148, 18, 2, '#a47a45');
      block(ctx, 178, 130, 23, 28, '#5a3e28'); block(ctx, 181, 134, 17, 20, '#7b5737');
      block(ctx, 181, 140, 17, 2, '#3f2a1a');
    });

    // ---- Stone forge, anvil and furnace ----
    tex(scene, 'bld_forge', 220, 184, (ctx, w, h) => {
      block(ctx, 26, 78, 168, 86, '#655d50');
      for (let r = 0; r < 7; r++) for (let q = 0; q < 10; q++) block(ctx, 29 + q * 16 + (r % 2) * 7, 82 + r * 11, 14, 9, (q + r) % 2 ? '#777061' : '#5b5549');
      // heavy slate roof
      ctx.fillStyle = '#3c3c42'; ctx.beginPath(); ctx.moveTo(12, 82); ctx.lineTo(45, 40); ctx.lineTo(176, 40); ctx.lineTo(206, 82); ctx.closePath(); ctx.fill();
      shingle(ctx, 38, 48, 148, 30, '#50505a', '#5e5d67');
      // chimney
      block(ctx, 43, 10, 34, 58, '#4d4740'); block(ctx, 37, 6, 46, 10, '#655d50');
      for (let r = 0; r < 4; r++) block(ctx, 44, 18 + r * 12, 32, 2, '#393530');
      // furnace glow
      block(ctx, 64, 104, 42, 48, '#241d19'); block(ctx, 70, 110, 30, 36, '#c85b2d');
      block(ctx, 75, 116, 20, 25, '#ffb44c'); block(ctx, 81, 123, 10, 15, '#ffe29a');
      ctx.fillStyle = 'rgba(255,140,60,.28)'; ctx.beginPath(); ctx.ellipse(85, 135, 42, 26, 0, 0, Math.PI * 2); ctx.fill();
      // door
      block(ctx, 132, 112, 34, 52, '#2c2018'); block(ctx, 137, 117, 24, 47, '#4d3422'); block(ctx, 146, 117, 3, 47, '#2a1b12');
      // anvil outside
      block(ctx, 184, 148, 28, 8, '#393d43'); block(ctx, 190, 156, 14, 12, '#2f3338'); block(ctx, 181, 138, 32, 10, '#4b5158');
      ctx.fillStyle = '#7d858d'; ctx.beginPath(); ctx.moveTo(180, 140); ctx.lineTo(206, 140); ctx.lineTo(198, 145); ctx.lineTo(186, 145); ctx.closePath(); ctx.fill();
      // sparks
      ['#ffd36b', '#ff8a45', '#fff0b0'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(176 + i * 9, 128 - i * 5, 3, 3); });
    });

    // ---- Enchanter workshop with crooked roof and runes ----
    tex(scene, 'bld_enchant', 194, 196, (ctx, w, h) => {
      block(ctx, 35, 92, 126, 78, '#4f4256'); block(ctx, 35, 92, 126, 6, '#352d3b');
      for (let i = 0; i < 4; i++) block(ctx, 41 + i * 31, 98, 4, 70, 'rgba(33,25,38,.5)');
      // crooked slate roof
      ctx.fillStyle = '#4c3562'; ctx.beginPath();
      ctx.moveTo(12, 96); ctx.lineTo(55, 44); ctx.lineTo(71, 30); ctx.lineTo(144, 43); ctx.lineTo(184, 92); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(166,126,222,.35)'; ctx.lineWidth = 2; ctx.stroke();
      for (let i = 0; i < 10; i++) block(ctx, 30 + i * 14, 72 - (i % 3) * 6, 12, 4, '#5d4177');
      // round window and door
      ctx.fillStyle = '#281f31'; ctx.beginPath(); ctx.arc(68, 126, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9d7be2'; ctx.beginPath(); ctx.arc(68, 126, 16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e3d0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(68, 126, 10, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(68, 110); ctx.lineTo(68, 142); ctx.moveTo(52, 126); ctx.lineTo(84, 126); ctx.stroke();
      block(ctx, 118, 128, 30, 42, '#271e2f'); block(ctx, 122, 133, 22, 37, '#453454');
      // rune sign and pipes
      block(ctx, 138, 84, 4, 36, '#34283e');
      ctx.strokeStyle = '#b896ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(140, 104, 12, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(140, 96); ctx.lineTo(146, 108); ctx.lineTo(134, 108); ctx.closePath(); ctx.stroke();
      ['#b695ff', '#e1d2ff', '#8b6cd0'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(38 + i * 12, 66 - i * 4, 4, 4); });
      // crystal apparatus
      ctx.fillStyle = '#7f5bc4'; ctx.beginPath(); ctx.moveTo(171, 166); ctx.lineTo(164, 146); ctx.lineTo(172, 132); ctx.lineTo(180, 146); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#cdb4ff'; ctx.beginPath(); ctx.moveTo(171, 158); ctx.lineTo(168, 147); ctx.lineTo(172, 140); ctx.lineTo(176, 147); ctx.closePath(); ctx.fill();
    });

    // ---- Archive / statistics hall with boards ----
    tex(scene, 'bld_archive', 210, 176, (ctx, w, h) => {
      block(ctx, 22, 64, 166, 96, '#5d5444'); block(ctx, 22, 64, 166, 7, '#403a30');
      // flat roof with crenellations
      block(ctx, 14, 48, 182, 18, '#4a4338');
      for (let i = 0; i < 7; i++) block(ctx, 20 + i * 27, 38, 18, 12, '#5b5244');
      // columns
      [28, 174].forEach((x) => { block(ctx, x, 74, 14, 86, '#857b67'); block(ctx, x - 3, 70, 20, 6, '#a89b81'); block(ctx, x - 2, 156, 18, 6, '#a89b81'); });
      // door
      block(ctx, 91, 112, 30, 48, '#32281d'); block(ctx, 96, 118, 20, 42, '#5c4630');
      ctx.strokeStyle = '#8b6c42'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(106, 118); ctx.lineTo(106, 160); ctx.stroke();
      // achievement boards and windows
      [[55, 86], [137, 86]].forEach(([x, y]) => {
        block(ctx, x, y, 22, 30, '#2d241b'); block(ctx, x + 3, y + 4, 16, 22, '#a08051');
        for (let i = 0; i < 3; i++) block(ctx, x + 6, y + 7 + i * 6, 10, 2, '#5b4327');
      });
      block(ctx, 58, 130, 26, 32, '#33291e'); block(ctx, 62, 134, 18, 24, '#d9b36b');
      block(ctx, 130, 130, 26, 32, '#33291e'); block(ctx, 134, 134, 18, 24, '#d9b36b');
      // hanging plaques
      for (let i = 0; i < 3; i++) block(ctx, 146 + i * 12, 50, 8, 14, i % 2 ? '#7b643f' : '#a78955');
    });

    // ---- Mage tower / hall of arts ----
    tex(scene, 'bld_tower', 178, 232, (ctx, w, h) => {
      block(ctx, 46, 84, 86, 132, '#54495f'); block(ctx, 46, 84, 86, 7, '#3a3243');
      for (let i = 0; i < 5; i++) block(ctx, 48 + i * 18, 91, 3, 125, 'rgba(35,28,44,.45)');
      // tall conical roof
      ctx.fillStyle = '#453061'; ctx.beginPath(); ctx.moveTo(32, 88); ctx.lineTo(89, 8); ctx.lineTo(146, 88); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(176,139,230,.4)'; ctx.lineWidth = 2; ctx.stroke();
      for (let i = 0; i < 6; i++) block(ctx, 52 + i * 13, 72 - i * 2, 10, 4, '#60447f');
      // glowing windows
      [[66, 112], [112, 112], [66, 154], [112, 154]].forEach(([x, y], i) => {
        block(ctx, x, y, 20, 26, '#2b2136'); block(ctx, x + 3, y + 3, 14, 20, i % 2 ? '#9d83dd' : '#c9b5ff');
        block(ctx, x + 9, y + 3, 2, 20, '#4d3a6a');
      });
      block(ctx, 79, 188, 24, 28, '#2a2033'); block(ctx, 83, 191, 16, 25, '#4f3b63');
      // hanging book sign
      block(ctx, 139, 98, 3, 28, '#37283f'); block(ctx, 126, 122, 30, 24, '#5f4776'); outline(ctx, 126, 122, 30, 24, '#2e2138');
      block(ctx, 132, 128, 7, 12, '#d6c2ff'); block(ctx, 140, 128, 10, 12, '#9a7fd4');
      // floating rune
      ctx.strokeStyle = '#cbb2ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(89, 22, 12, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#e6dcff'; ctx.fillRect(87, 16, 4, 12); ctx.fillRect(83, 20, 12, 4);
    });

    // ---- Vault ----
    tex(scene, 'bld_vault', 184, 164, (ctx, w, h) => {
      block(ctx, 28, 66, 128, 84, '#59564b');
      for (let r = 0; r < 6; r++) for (let q = 0; q < 7; q++) block(ctx, 31 + q * 18 + (r % 2) * 8, 70 + r * 13, 16, 11, (q + r) % 2 ? '#6c6859' : '#514e44');
      // bronze dome
      ctx.fillStyle = '#4e4132'; ctx.beginPath(); ctx.ellipse(92, 64, 66, 34, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#69583f'; ctx.beginPath(); ctx.ellipse(92, 61, 58, 26, 0, Math.PI, Math.PI * 2); ctx.fill();
      block(ctx, 88, 30, 8, 16, '#8b7449'); block(ctx, 82, 24, 20, 8, '#b19055');
      // great iron door
      block(ctx, 70, 88, 44, 62, '#27272a'); block(ctx, 75, 93, 34, 57, '#42454b');
      ctx.strokeStyle = '#1d1e20'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(92, 121, 21, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#7d8288'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(92, 121, 14, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(92, 110); ctx.lineTo(92, 132); ctx.moveTo(81, 121); ctx.lineTo(103, 121); ctx.stroke();
      block(ctx, 90, 119, 4, 4, '#d8b26a');
      // coin sign
      block(ctx, 147, 86, 3, 28, '#3c3021'); ctx.fillStyle = '#caa35a'; ctx.beginPath(); ctx.arc(150, 116, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6e5227'; ctx.fillRect(146, 111, 8, 2); ctx.fillRect(146, 117, 8, 2);
      block(ctx, 28, 150, 12, 12, '#796d55'); block(ctx, 146, 150, 12, 12, '#796d55');
    });

    // ---- Chronicle house (Maren) ----
    tex(scene, 'bld_chronicle', 176, 164, (ctx, w, h) => {
      block(ctx, 32, 76, 112, 74, '#574a3b');
      ctx.fillStyle = '#3b2d2d'; ctx.beginPath(); ctx.moveTo(18, 80); ctx.lineTo(54, 38); ctx.lineTo(122, 38); ctx.lineTo(158, 80); ctx.closePath(); ctx.fill();
      shingle(ctx, 44, 46, 94, 28, '#4e3838', '#5d4441');
      block(ctx, 55, 20, 14, 28, '#4a3b31'); block(ctx, 51, 18, 22, 6, '#65513f');
      // arched window
      block(ctx, 50, 98, 26, 24, '#2a201a'); ctx.fillStyle = '#edc77b'; ctx.beginPath(); ctx.arc(63, 101, 9, Math.PI, Math.PI * 2); ctx.fill(); block(ctx, 54, 101, 18, 17, '#edc77b');
      block(ctx, 62, 101, 2, 17, '#6a4b2f');
      block(ctx, 102, 98, 26, 24, '#2a201a'); block(ctx, 106, 102, 18, 16, '#edc77b'); block(ctx, 114, 102, 2, 16, '#6a4b2f');
      block(ctx, 78, 124, 24, 26, '#2b1e16'); block(ctx, 82, 128, 16, 22, '#523623');
      // bookshelf sign
      block(ctx, 140, 88, 3, 30, '#36281d'); block(ctx, 126, 114, 32, 30, '#614428'); outline(ctx, 126, 114, 32, 30);
      ['#b58f58', '#8b5e45', '#c4a86b'].forEach((c, i) => block(ctx, 131 + i * 7, 120, 5, 18, c));
    });

    // ---- Gate temple behind the dungeon portal ----
    tex(scene, 'bld_depths', 224, 206, (ctx, w, h) => {
      // dark arch temple
      block(ctx, 30, 80, 164, 96, '#3f394b');
      for (let r = 0; r < 5; r++) for (let q = 0; q < 8; q++) block(ctx, 34 + q * 19 + (r % 2) * 9, 84 + r * 17, 17, 14, (q + r) % 2 ? '#4a4357' : '#393344');
      // stepped roof
      block(ctx, 18, 64, 188, 20, '#2f2a3a'); block(ctx, 36, 46, 152, 20, '#383146'); block(ctx, 62, 30, 100, 18, '#423a54');
      [40, 178].forEach((x) => { block(ctx, x, 60, 14, 116, '#5a5269'); block(ctx, x - 4, 56, 22, 7, '#746a87'); });
      // giant arch
      ctx.fillStyle = '#1d1a24'; ctx.beginPath(); ctx.moveTo(78, 176); ctx.lineTo(78, 117); ctx.arc(112, 117, 34, Math.PI, Math.PI * 2); ctx.lineTo(146, 176); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#7c679d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(112, 117, 30, Math.PI, Math.PI * 2); ctx.stroke();
      // purple crystal focus
      ctx.fillStyle = '#6a4b9a'; ctx.beginPath(); ctx.moveTo(112, 98); ctx.lineTo(103, 119); ctx.lineTo(112, 136); ctx.lineTo(121, 119); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c9afff'; ctx.beginPath(); ctx.moveTo(112, 104); ctx.lineTo(108, 119); ctx.lineTo(112, 129); ctx.lineTo(116, 119); ctx.closePath(); ctx.fill();
      // runes
      ['#a98fe0', '#d6c5ff'].forEach((c, j) => { ctx.fillStyle = c; for (let i = 0; i < 4; i++) ctx.fillRect(58 + j * 108, 92 + i * 11, 6, 3); });
      // steps
      block(ctx, 66, 176, 92, 8, '#5c5468'); block(ctx, 58, 184, 108, 8, '#4c4558');
    });

    // ---- Decorative props ----
    tex(scene, 'bench', 74, 40, (ctx, w, h) => {
      block(ctx, 8, 18, 58, 7, '#6d4a2b'); block(ctx, 8, 12, 58, 5, '#875d36');
      block(ctx, 13, 25, 6, 12, '#4a321d'); block(ctx, 55, 25, 6, 12, '#4a321d');
      block(ctx, 10, 27, 54, 3, '#3e2a18');
    });
    tex(scene, 'lamp_post', 36, 98, (ctx, w, h) => {
      block(ctx, 16, 26, 5, 68, '#3b3025'); block(ctx, 12, 90, 13, 5, '#544432');
      block(ctx, 8, 16, 21, 22, '#3d3428'); block(ctx, 11, 19, 15, 16, '#ffd27a');
      ctx.fillStyle = 'rgba(255,210,120,.35)'; ctx.beginPath(); ctx.arc(18, 27, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#64513a'; ctx.beginPath(); ctx.moveTo(5, 17); ctx.lineTo(18, 8); ctx.lineTo(32, 17); ctx.closePath(); ctx.fill();
    });
    tex(scene, 'fountain', 132, 106, (ctx, w, h) => {
      ctx.fillStyle = '#4b4840'; ctx.beginPath(); ctx.ellipse(66, 72, 58, 25, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7d7666'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(66, 67, 55, 22, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#2b5c70'; ctx.beginPath(); ctx.ellipse(66, 67, 49, 18, 0, 0, Math.PI * 2); ctx.fill();
      block(ctx, 59, 38, 15, 30, '#706858'); block(ctx, 54, 34, 25, 7, '#8f856f');
      ctx.fillStyle = '#5fa3b8'; ctx.beginPath(); ctx.ellipse(66, 34, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(165,224,240,.75)'; ctx.lineWidth = 3;
      [[66, 34, 46, 54], [66, 34, 86, 54], [66, 34, 66, 58]].forEach(([x1, y1, x2, y2]) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, y1 - 18, x2, y2); ctx.stroke(); });
      ctx.strokeStyle = 'rgba(200,245,255,.45)'; ctx.lineWidth = 1;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(66, 71, 22 + i * 8, 7 + i * 3, 0, 0.2, 2.7); ctx.stroke(); }
    });
    tex(scene, 'crate', 46, 44, (ctx, w, h) => {
      block(ctx, 4, 8, 38, 32, '#73522f'); outline(ctx, 4, 8, 38, 32, '#3d2a18');
      block(ctx, 7, 11, 32, 3, '#a57945'); block(ctx, 7, 34, 32, 3, '#a57945');
      ctx.strokeStyle = '#a57945'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(8, 12); ctx.lineTo(38, 36); ctx.moveTo(38, 12); ctx.lineTo(8, 36); ctx.stroke();
      block(ctx, 4, 4, 38, 5, '#5a3e24');
    });
    tex(scene, 'barrel', 42, 50, (ctx, w, h) => {
      block(ctx, 8, 10, 26, 34, '#62452b'); block(ctx, 5, 14, 32, 5, '#85603a'); block(ctx, 5, 34, 32, 5, '#85603a');
      block(ctx, 9, 8, 24, 4, '#4b3420'); block(ctx, 9, 42, 24, 3, '#4b3420');
      ctx.strokeStyle = '#3b2a1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(12, 11); ctx.lineTo(12, 43); ctx.moveTo(30, 11); ctx.lineTo(30, 43); ctx.stroke();
    });
    tex(scene, 'cart', 112, 76, (ctx, w, h) => {
      block(ctx, 14, 30, 78, 20, '#6b4b2c'); block(ctx, 14, 26, 78, 6, '#8c653a');
      block(ctx, 20, 20, 5, 12, '#85603a'); block(ctx, 82, 20, 5, 12, '#85603a');
      ctx.strokeStyle = '#3c2b1b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(90, 40); ctx.lineTo(106, 34); ctx.lineTo(106, 68); ctx.stroke();
      [42, 84].forEach((x) => { ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.arc(x, 56, 14, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#8a6b41'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, 56, 8, 0, Math.PI * 2); ctx.stroke(); });
      block(ctx, 18, 12, 22, 15, '#5a3d24'); block(ctx, 42, 10, 18, 17, '#7a5733');
    });
    tex(scene, 'tent', 112, 92, (ctx, w, h) => {
      ctx.fillStyle = '#6f3e39'; ctx.beginPath(); ctx.moveTo(56, 8); ctx.lineTo(104, 78); ctx.lineTo(8, 78); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#a97f57' : '#7d4b41'; ctx.beginPath(); ctx.moveTo(56, 8); ctx.lineTo(30 + i * 20, 78); ctx.lineTo(38 + i * 20, 78); ctx.closePath(); ctx.fill(); }
      block(ctx, 48, 52, 16, 26, '#30201a');
      ctx.strokeStyle = '#4b321f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(10, 78); ctx.lineTo(6, 88); ctx.moveTo(102, 78); ctx.lineTo(106, 88); ctx.stroke();
    });
    tex(scene, 'crystal', 48, 76, (ctx, w, h) => {
      ctx.fillStyle = '#4e3f73'; ctx.beginPath(); ctx.moveTo(24, 4); ctx.lineTo(38, 34); ctx.lineTo(31, 68); ctx.lineTo(17, 68); ctx.lineTo(10, 34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#8f75c9'; ctx.beginPath(); ctx.moveTo(24, 8); ctx.lineTo(31, 34); ctx.lineTo(26, 64); ctx.lineTo(18, 64); ctx.lineTo(15, 34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(220,205,255,.8)'; ctx.beginPath(); ctx.moveTo(24, 12); ctx.lineTo(26, 34); ctx.lineTo(22, 56); ctx.lineTo(19, 34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#65518a'; ctx.beginPath(); ctx.moveTo(8, 58); ctx.lineTo(16, 40); ctx.lineTo(21, 68); ctx.closePath(); ctx.fill();
    });
    tex(scene, 'brazier', 48, 64, (ctx, w, h) => {
      block(ctx, 16, 34, 16, 24, '#3b3530'); block(ctx, 10, 56, 28, 5, '#544b42');
      ctx.fillStyle = '#4d4740'; ctx.beginPath(); ctx.ellipse(24, 34, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff8a42'; ctx.beginPath(); ctx.moveTo(24, 8); ctx.quadraticCurveTo(36, 24, 24, 36); ctx.quadraticCurveTo(12, 24, 24, 8); ctx.fill();
      ctx.fillStyle = '#ffe29a'; ctx.beginPath(); ctx.moveTo(24, 17); ctx.quadraticCurveTo(30, 26, 24, 33); ctx.quadraticCurveTo(18, 26, 24, 17); ctx.fill();
    });
    tex(scene, 'flowerbed', 84, 34, (ctx, w, h) => {
      block(ctx, 4, 20, 76, 9, '#5a422c'); block(ctx, 8, 16, 68, 5, '#3f2f20');
      for (let i = 0; i < 12; i++) { const x = 9 + i * 6, y = 12 + (i % 3) * 3; ctx.fillStyle = ['#d08a9d', '#e5c36c', '#d7d3b2', '#ad87c7'][i % 4]; ctx.fillRect(x, y, 4, 4); ctx.fillStyle = '#4e7a4e'; ctx.fillRect(x + 1, y + 4, 2, 5); }
    });
    tex(scene, 'bridge', 138, 56, (ctx, w, h) => {
      block(ctx, 6, 24, 126, 14, '#74502f');
      for (let i = 0; i < 9; i++) block(ctx, 8 + i * 14, 25, 12, 11, i % 2 ? '#855e37' : '#68472a');
      block(ctx, 6, 20, 126, 5, '#9a7145'); block(ctx, 6, 37, 126, 4, '#4c3420');
      [10, 122].forEach((x) => block(ctx, x, 6, 5, 42, '#4b3420'));
      block(ctx, 6, 8, 126, 4, '#5e4027');
    });
    tex(scene, 'signpost', 62, 88, (ctx, w, h) => {
      block(ctx, 28, 20, 6, 62, '#4a3421'); block(ctx, 18, 80, 26, 4, '#5d432b');
      block(ctx, 4, 20, 44, 16, '#6a4b2d'); ctx.fillStyle = '#6a4b2d'; ctx.beginPath(); ctx.moveTo(4, 20); ctx.lineTo(4, 36); ctx.lineTo(0, 28); ctx.closePath(); ctx.fill();
      block(ctx, 18, 42, 42, 16, '#5b4028'); ctx.fillStyle = '#5b4028'; ctx.beginPath(); ctx.moveTo(60, 42); ctx.lineTo(60, 58); ctx.lineTo(62, 50); ctx.closePath(); ctx.fill();
      ['#d9c49a', '#c4ab7c'].forEach((c, j) => { ctx.strokeStyle = c; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(12 + j * 8, 25 + j * 22 + i * 4); ctx.lineTo(36 + j * 8, 25 + j * 22 + i * 4); ctx.stroke(); } });
    });
    tex(scene, 'banner', 44, 94, (ctx, w, h) => {
      block(ctx, 20, 4, 4, 82, '#4c3824'); block(ctx, 8, 8, 28, 4, '#73553a');
      ctx.fillStyle = '#633c3d'; ctx.beginPath(); ctx.moveTo(12, 12); ctx.lineTo(32, 12); ctx.lineTo(32, 72); ctx.lineTo(22, 64); ctx.lineTo(12, 72); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#c9a96b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(22, 36, 7, 0, Math.PI * 2); ctx.stroke();
      block(ctx, 21, 30, 2, 12, '#c9a96b'); block(ctx, 17, 34, 10, 2, '#c9a96b');
    });
    tex(scene, 'statue', 54, 100, (ctx, w, h) => {
      block(ctx, 8, 84, 38, 10, '#615a4c'); block(ctx, 13, 78, 28, 7, '#807765');
      block(ctx, 20, 42, 14, 38, '#7a7262'); block(ctx, 16, 24, 22, 20, '#8b8270');
      ctx.fillStyle = '#9a917d'; ctx.beginPath(); ctx.arc(27, 20, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6d6555'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(20, 46); ctx.lineTo(10, 62); ctx.moveTo(34, 46); ctx.lineTo(40, 64); ctx.stroke();
      ctx.strokeStyle = 'rgba(190,180,150,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(18, 30); ctx.lineTo(16, 74); ctx.stroke();
    });
    tex(scene, 'bookshelf', 54, 78, (ctx, w, h) => {
      block(ctx, 4, 8, 46, 64, '#4d3522'); block(ctx, 7, 11, 40, 58, '#2d2016');
      for (let r = 0; r < 3; r++) { block(ctx, 6, 28 + r * 18, 42, 3, '#6c4a2c'); for (let i = 0; i < 6; i++) block(ctx, 9 + i * 6, 15 + r * 18, 4, 12, ['#a05c4a', '#54718c', '#a58b4a', '#6d8a60'][i % 4]); }
    });
    tex(scene, 'anvil', 50, 38, (ctx, w, h) => {
      block(ctx, 16, 24, 18, 10, '#34383e'); block(ctx, 12, 32, 26, 4, '#25282d');
      ctx.fillStyle = '#4d555e'; ctx.beginPath(); ctx.moveTo(4, 14); ctx.lineTo(44, 14); ctx.lineTo(32, 24); ctx.lineTo(16, 24); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#79838d'; ctx.beginPath(); ctx.moveTo(6, 14); ctx.lineTo(42, 14); ctx.lineTo(39, 18); ctx.lineTo(9, 18); ctx.closePath(); ctx.fill();
    });

    // ---- Training yard floor ----
    tex(scene, 'training_yard', 440, 260, (ctx, w, h) => {
      ctx.fillStyle = 'rgba(38,31,23,.86)'; ctx.beginPath(); ctx.ellipse(220, 130, 210, 118, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(83,66,43,.65)'; ctx.beginPath(); ctx.ellipse(220, 128, 196, 106, 0, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 130; i++) {
        const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random());
        const x = 220 + Math.cos(a) * r * 186, y = 128 + Math.sin(a) * r * 98;
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(116,91,56,.35)' : 'rgba(45,35,25,.35)';
        ctx.fillRect(x, y, 3 + Math.random() * 4, 2 + Math.random() * 3);
      }
      ctx.strokeStyle = 'rgba(173,137,79,.55)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(220, 128, 198, 108, 0, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const x = 220 + Math.cos(a) * 200, y = 128 + Math.sin(a) * 110;
        ctx.fillStyle = '#4a3722'; ctx.fillRect(x - 3, y - 14, 6, 26);
        ctx.fillStyle = '#d3aa61'; ctx.fillRect(x - 3, y - 18, 6, 6);
      }
    });

    // ---- Training dummies ----
    const dummyBase = (ctx, w, h, straw) => {
      block(ctx, 12, h - 12, 26, 6, '#4a3825');
      block(ctx, 23, 30, 5, h - 40, '#5a4228');
      block(ctx, 8, 48, 35, 5, '#5a4228');
      ctx.fillStyle = straw ? '#b99551' : '#75604a'; ctx.beginPath(); ctx.ellipse(25, 30, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = straw ? '#7e6233' : '#4f4033'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(16, 22); ctx.lineTo(34, 38); ctx.moveTo(34, 22); ctx.lineTo(16, 38); ctx.stroke();
      ctx.fillStyle = straw ? '#d1af6d' : '#8e7659'; ctx.beginPath(); ctx.arc(25, 18, 9, 0, Math.PI * 2); ctx.fill();
    };
    tex(scene, 'dummy_wood', 50, 94, (ctx, w, h) => {
      dummyBase(ctx, w, h, true);
      ctx.strokeStyle = '#7a5d31'; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(15 + i * 5, 20); ctx.lineTo(12 + i * 5, 39); ctx.stroke(); }
      block(ctx, 11, 44, 28, 3, '#dbc184');
    });
    tex(scene, 'dummy_armor', 54, 96, (ctx, w, h) => {
      dummyBase(ctx, w, h, false);
      ctx.fillStyle = '#626b73'; ctx.beginPath(); ctx.moveTo(10, 30); ctx.lineTo(44, 30); ctx.lineTo(38, 44); ctx.lineTo(16, 44); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#a4afb8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(15, 33); ctx.lineTo(39, 33); ctx.stroke();
      block(ctx, 13, 34, 28, 3, '#394148'); block(ctx, 24, 30, 3, 14, '#87939b');
      ctx.fillStyle = '#7b858d'; ctx.beginPath(); ctx.arc(27, 18, 12, 0, Math.PI * 2); ctx.fill();
      block(ctx, 21, 13, 12, 3, '#394148');
    });
    tex(scene, 'dummy_arcane', 54, 98, (ctx, w, h) => {
      dummyBase(ctx, w, h, false);
      ctx.fillStyle = '#4a3b66'; ctx.beginPath(); ctx.ellipse(27, 32, 16, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b79cff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(27, 32, 10, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(27, 22); ctx.lineTo(35, 38); ctx.lineTo(19, 38); ctx.closePath(); ctx.stroke();
      ctx.fillStyle = '#8d73d0'; ctx.beginPath(); ctx.arc(27, 18, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#dfd4ff'; ctx.fillRect(23, 12, 3, 4); ctx.fillRect(29, 20, 4, 3);
      ['#c7b5ff', '#8f78cf'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(8 + i * 36, 12 + i * 8, 4, 4); });
    });
    tex(scene, 'dummy_crit', 54, 98, (ctx, w, h) => {
      dummyBase(ctx, w, h, false);
      ctx.fillStyle = '#593435'; ctx.beginPath(); ctx.ellipse(27, 32, 16, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c9a267'; ctx.beginPath(); ctx.arc(27, 32, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7d3f3b'; ctx.beginPath(); ctx.arc(27, 32, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e5c184'; ctx.beginPath(); ctx.arc(27, 32, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e2b16c'; ctx.beginPath(); ctx.arc(27, 18, 11, 0, Math.PI * 2); ctx.fill();
      block(ctx, 22, 16, 10, 4, '#6b3733'); block(ctx, 24, 15, 6, 6, '#c94f4a');
    });

    // ---- Faceless citizens, two walk frames each ----
    for (let v = 0; v < 5; v++) {
      for (let f = 0; f < 2; f++) {
        tex(scene, 'resident_' + v + '_' + f, 30, 46, (ctx, w, h) => {
          const cloak = ['#17191e', '#1c1b20', '#13171c', '#201a1c', '#181e1b'][v];
          const trim = ['#2c3038', '#34303a', '#283238', '#392e31', '#2c3832'][v];
          const step = f ? 2 : -2;
          ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(15, 42, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = cloak; ctx.beginPath(); ctx.moveTo(8, 20); ctx.lineTo(22, 20); ctx.lineTo(25, 39); ctx.lineTo(5, 39); ctx.closePath(); ctx.fill();
          ctx.fillStyle = trim; ctx.fillRect(8, 24, 14, 3);
          ctx.fillStyle = cloak; ctx.beginPath(); ctx.arc(15, 14, 8, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#08090b'; ctx.beginPath(); ctx.arc(15, 14, 6, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = cloak; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(9, 25); ctx.lineTo(6 + step, 36); ctx.moveTo(21, 25); ctx.lineTo(24 - step, 36); ctx.stroke();
          ctx.strokeStyle = '#0e1013'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(12, 38); ctx.lineTo(11 + step, 44); ctx.moveTo(18, 38); ctx.lineTo(19 - step, 44); ctx.stroke();
          if (v === 4) { ctx.fillStyle = '#3d3528'; ctx.fillRect(20, 22, 4, 12); }
          if (v === 3) { ctx.fillStyle = trim; ctx.beginPath(); ctx.moveTo(15, 2); ctx.lineTo(23, 8); ctx.lineTo(15, 12); ctx.lineTo(7, 8); ctx.closePath(); ctx.fill(); }
        });
      }
    }
  }

  function build(scene) {
    ground(scene);
    cityGround(scene);
    props(scene);
    cityDetail(scene);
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

  ROL.textures = { build, tex, pixelate };
})();
