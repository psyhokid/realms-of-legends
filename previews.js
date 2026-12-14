/* Dungeon preview illustrations — small pixel scenes painted once and cached. */
(function () {
  const ROL = (window.ROL = window.ROL || {});
  const W = 192, H = 108;
  const cache = {};

  const P = (ctx, pts, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.fill();
  };
  const R = (ctx, x, y, w, h, fill) => { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); };
  const E = (ctx, x, y, rx, ry, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  };
  const glow = (ctx, x, y, r, color) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const sky = (ctx, stops) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };
  const stars = (ctx, n, maxY, color) => {
    for (let i = 0; i < n; i++) {
      const a = 0.2 + Math.random() * 0.6;
      ctx.fillStyle = color.replace('ALPHA', a.toFixed(2));
      const s = Math.random() < 0.15 ? 2 : 1;
      ctx.fillRect(Math.random() * W, Math.random() * maxY, s, s);
    }
  };
  const vignette = (ctx) => {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.95);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };
  const eyes = (ctx, x, y, gap, color, r) => {
    E(ctx, x - gap, y, r, r, color);
    E(ctx, x + gap, y, r, r, color);
  };

  const DRAW = {
    hollow_barrow(ctx) {
      sky(ctx, ['#081310', '#0e2418', '#17382a']);
      stars(ctx, 22, 42, 'rgba(210,240,200,ALPHA)');
      glow(ctx, 152, 22, 22, 'rgba(220,240,190,0.35)');
      E(ctx, 152, 22, 10, 10, '#dfecc6');
      E(ctx, 155, 20, 8, 8, '#c9dcae');
      // far treeline
      for (let i = 0; i < 9; i++) {
        const x = i * 24 - 6;
        P(ctx, [[x, 78], [x + 12, 50 + (i % 3) * 6], [x + 24, 78]], '#0d2119');
      }
      // barrow arch
      R(ctx, 36, 62, 46, 30, '#26302a');
      R(ctx, 40, 58, 38, 6, '#313d33');
      E(ctx, 59, 66, 14, 16, '#070d0a');
      R(ctx, 45, 70, 28, 22, '#070d0a');
      R(ctx, 49, 88, 4, 4, '#7fce8a');
      R(ctx, 63, 88, 4, 4, '#7fce8a');
      glow(ctx, 59, 80, 14, 'rgba(120,220,150,0.25)');
      // trees framing
      const tree = (x, base, s, col) => {
        R(ctx, x - 2, base - 26 * s, 4, 26 * s, '#20301f');
        P(ctx, [[x, base - 56 * s], [x + 18 * s, base - 22 * s], [x - 18 * s, base - 22 * s]], col);
        P(ctx, [[x, base - 66 * s], [x + 14 * s, base - 36 * s], [x - 14 * s, base - 36 * s]], col);
      };
      tree(16, 96, 1.25, '#14301f');
      tree(178, 100, 1.35, '#112a1c');
      tree(148, 92, 0.85, '#173523');
      // warden silhouette
      const cx = 104, by = 92;
      P(ctx, [[cx - 18, by], [cx - 12, by - 40], [cx + 12, by - 40], [cx + 18, by]], '#0b1512');
      R(ctx, cx - 10, by - 52, 20, 14, '#0b1512');
      R(ctx, cx - 12, by - 56, 24, 4, '#1c2a22');
      P(ctx, [[cx - 10, by - 52], [cx - 20, by - 64], [cx - 6, by - 54]], '#1c2a22');
      P(ctx, [[cx + 10, by - 52], [cx + 20, by - 64], [cx + 6, by - 54]], '#1c2a22');
      glow(ctx, cx, by - 46, 12, 'rgba(150,255,170,0.3)');
      eyes(ctx, cx, by - 46, 4, '#b6ff9a', 1.4);
      // fireflies
      for (let i = 0; i < 24; i++) {
        const x = Math.random() * W, y = 40 + Math.random() * 60;
        ctx.fillStyle = 'rgba(230,240,150,' + (0.25 + Math.random() * 0.5).toFixed(2) + ')';
        ctx.fillRect(x, y, 1.4, 1.4);
      }
      const fog = ctx.createLinearGradient(0, 76, 0, H);
      fog.addColorStop(0, 'rgba(120,170,140,0)');
      fog.addColorStop(1, 'rgba(120,170,140,0.18)');
      ctx.fillStyle = fog; ctx.fillRect(0, 76, W, H - 76);
      vignette(ctx);
    },

    cinder_crypt(ctx) {
      sky(ctx, ['#120a07', '#24120c', '#301710']);
      // receding arches
      const arch = (x, y, w, h, col, lw) => {
        ctx.strokeStyle = col; ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(x, y + h);
        ctx.lineTo(x, y + h * 0.35);
        ctx.quadraticCurveTo(x + w / 2, y - h * 0.15, x + w, y + h * 0.35);
        ctx.lineTo(x + w, y + h);
        ctx.stroke();
      };
      for (let i = 0; i < 3; i++) {
        const w = 108 - i * 22, h = 86 - i * 14;
        arch(ctx, (W - w) / 2, 26 + i * 4, w, h, i ? '#4a2a1c' : '#5c3522', 5 - i);
      }
      R(ctx, 26, 18, 8, 76, '#1c0f0a');
      R(ctx, 158, 18, 8, 76, '#1c0f0a');
      // floor tiles
      for (let i = 0; i < 5; i++) R(ctx, 30 + i * 27, 96, 22, 3, 'rgba(0,0,0,0.35)');
      // candles
      const candle = (x, y) => {
        R(ctx, x - 1, y, 2, 7, '#c9b18a');
        glow(ctx, x, y - 2, 9, 'rgba(255,170,90,0.4)');
        R(ctx, x - 0.7, y - 4, 1.6, 3, '#ffd08a');
      };
      candle(38, 78); candle(152, 74); candle(44, 58); candle(146, 56);
      // dead king
      const cx = 96, by = 94;
      P(ctx, [[cx - 24, by], [cx - 15, by - 46], [cx + 15, by - 46], [cx + 24, by]], '#160b08');
      R(ctx, cx - 9, by - 60, 18, 16, '#1d0e0a');
      P(ctx, [[cx - 13, by - 60], [cx - 6, by - 72], [cx - 2, by - 60]], '#c9a24a');
      P(ctx, [[cx - 4, by - 60], [cx, by - 78], [cx + 4, by - 60]], '#e0bc63');
      P(ctx, [[cx + 2, by - 60], [cx + 8, by - 74], [cx + 12, by - 60]], '#c9a24a');
      R(ctx, cx - 11, by - 63, 22, 3, '#b8913f');
      glow(ctx, cx, by - 52, 14, 'rgba(255,120,70,0.28)');
      eyes(ctx, cx, by - 52, 4, '#ff9a6a', 1.4);
      // bones
      for (let i = 0; i < 10; i++) {
        const x = Math.random() < 0.5 ? 10 + Math.random() * 28 : 154 + Math.random() * 28;
        const y = 84 + Math.random() * 18;
        ctx.strokeStyle = 'rgba(220,205,180,0.4)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 5, y + 2); ctx.stroke();
      }
      glow(ctx, 96, 100, 60, 'rgba(255,110,50,0.12)');
      vignette(ctx);
    },

    ice_fortress(ctx) {
      sky(ctx, ['#06101e', '#0e2a3e', '#1b4a60']);
      stars(ctx, 26, 50, 'rgba(220,245,255,ALPHA)');
      // aurora
      for (let i = 0; i < 3; i++) {
        const g = ctx.createLinearGradient(0, 10, W, 60);
        g.addColorStop(0, 'rgba(90,230,200,0)');
        g.addColorStop(0.5, 'rgba(90,230,200,' + (0.12 - i * 0.03) + ')');
        g.addColorStop(1, 'rgba(120,170,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, 20 + i * 9);
        ctx.quadraticCurveTo(W * 0.5, 4 + i * 12, W, 34 + i * 8);
        ctx.lineTo(W, 44 + i * 8);
        ctx.quadraticCurveTo(W * 0.5, 18 + i * 12, 0, 34 + i * 9);
        ctx.closePath(); ctx.fill();
      }
      P(ctx, [[0, 84], [26, 62], [48, 78], [74, 56], [104, 80], [134, 60], [164, 78], [192, 58], [192, 108], [0, 108]], '#0a2130');
      // fortress
      const tower = (x, w, h, top) => {
        R(ctx, x, 88 - h, w, h, '#1d4256');
        R(ctx, x + 2, 88 - h, w - 4, h - 4, '#2a5a72');
        P(ctx, [[x - 4, 88 - h], [x + w / 2, 88 - h - top], [x + w + 4, 88 - h]], '#bfe8f5');
        R(ctx, x + w / 2 - 2, 70 - h, 4, 5, '#e8fbff');
      };
      tower(22, 18, 44, 16);
      tower(152, 18, 44, 16);
      R(ctx, 44, 66, 104, 24, '#173a4c');
      R(ctx, 48, 70, 96, 20, '#1f4a60');
      for (let i = 0; i < 4; i++) R(ctx, 54 + i * 24, 74, 5, 9, 'rgba(150,225,255,0.75)');
      // ice lord
      const cx = 96, by = 96;
      P(ctx, [[cx - 20, by], [cx - 13, by - 42], [cx + 13, by - 42], [cx + 20, by]], '#123344');
      R(ctx, cx - 9, by - 56, 18, 15, '#1b4a60');
      P(ctx, [[cx - 13, by - 56], [cx - 22, by - 68], [cx - 10, by - 58]], '#bfe8f5');
      P(ctx, [[cx + 13, by - 56], [cx + 22, by - 68], [cx + 10, by - 58]], '#bfe8f5');
      P(ctx, [[cx - 4, by - 58], [cx, by - 72], [cx + 4, by - 58]], '#dff6ff');
      glow(ctx, cx, by - 50, 16, 'rgba(150,230,255,0.35)');
      eyes(ctx, cx, by - 50, 4, '#d8f8ff', 1.4);
      // snow
      for (let i = 0; i < 44; i++) {
        ctx.fillStyle = 'rgba(235,250,255,' + (0.3 + Math.random() * 0.6).toFixed(2) + ')';
        const s = Math.random() < 0.2 ? 2 : 1;
        ctx.fillRect(Math.random() * W, Math.random() * H, s, s);
      }
      vignette(ctx);
    },

    fire_ruins(ctx) {
      sky(ctx, ['#150605', '#3a0f07', '#5a1a0a']);
      // smoke
      for (let i = 0; i < 5; i++) {
        E(ctx, 30 + i * 36, 22 + (i % 3) * 8, 26, 10, 'rgba(40,18,14,0.5)');
      }
      glow(ctx, 96, 96, 66, 'rgba(255,110,40,0.28)');
      // ruined columns
      const col = (x, h, w) => {
        R(ctx, x, 96 - h, w, h, '#1c0d09');
        R(ctx, x - 2, 96 - h, w + 4, 4, '#2a1610');
        R(ctx, x - 2, 94, w + 4, 4, '#2a1610');
      };
      col(16, 58, 10); col(34, 34, 9); col(150, 40, 10); col(168, 64, 9);
      P(ctx, [[40, 40], [70, 26], [76, 32], [46, 48]], '#24120d');
      P(ctx, [[118, 30], [148, 44], [144, 50], [114, 36]], '#24120d');
      // lava cracks
      ctx.strokeStyle = 'rgba(255,130,50,0.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(20, 104); ctx.lineTo(48, 96); ctx.lineTo(62, 102); ctx.lineTo(88, 94); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(110, 104); ctx.lineTo(138, 95); ctx.lineTo(158, 101); ctx.lineTo(182, 94); ctx.stroke();
      // dragon
      const cx = 96, by = 88;
      P(ctx, [[cx, by - 34], [cx - 46, by - 54], [cx - 60, by - 30], [cx - 34, by - 22], [cx - 18, by - 6]], '#160a07');
      P(ctx, [[cx, by - 34], [cx + 46, by - 54], [cx + 60, by - 30], [cx + 34, by - 22], [cx + 18, by - 6]], '#160a07');
      E(ctx, cx, by - 22, 15, 13, '#1d0d09');
      R(ctx, cx - 6, by - 46, 12, 20, '#1d0d09');
      E(ctx, cx, by - 50, 8, 7, '#24110c');
      P(ctx, [[cx - 7, by - 56], [cx - 14, by - 66], [cx - 3, by - 56]], '#3a2016');
      P(ctx, [[cx + 7, by - 56], [cx + 14, by - 66], [cx + 3, by - 56]], '#3a2016');
      P(ctx, [[cx - 4, by - 10], [cx - 16, by + 6], [cx - 2, by - 2]], '#1d0d09');
      glow(ctx, cx, by - 50, 16, 'rgba(255,160,70,0.35)');
      eyes(ctx, cx, by - 50, 4, '#ffd08a', 1.3);
      // embers
      for (let i = 0; i < 30; i++) {
        ctx.fillStyle = 'rgba(255,' + (130 + Math.floor(Math.random() * 80)) + ',70,' + (0.3 + Math.random() * 0.6).toFixed(2) + ')';
        ctx.fillRect(Math.random() * W, 20 + Math.random() * 84, 1.5, 1.5);
      }
      vignette(ctx);
    },

    drowned_abbey(ctx) {
      sky(ctx, ['#041318', '#062a32', '#0a4048']);
      // shafts of pale water light
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = 'rgba(140,230,235,' + (0.04 + i * 0.012) + ')';
        ctx.beginPath();
        ctx.moveTo(22 + i * 42, 0); ctx.lineTo(52 + i * 42, 0);
        ctx.lineTo(82 + i * 30, H); ctx.lineTo(42 + i * 34, H); ctx.closePath(); ctx.fill();
      }
      // sunken gothic arches
      const arch = (x, y, w, h, col) => {
        ctx.strokeStyle = col; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + h * 0.35);
        ctx.quadraticCurveTo(x + w / 2, y - h * 0.1, x + w, y + h * 0.35);
        ctx.lineTo(x + w, y + h); ctx.stroke();
      };
      arch(ctx, 24, 38, 54, 60, '#123f46');
      arch(ctx, 114, 38, 54, 60, '#123f46');
      arch(ctx, 56, 48, 80, 50, '#0c3038');
      R(ctx, 36, 90, 120, 4, 'rgba(120,220,225,0.14)');
      // floating bell
      ctx.strokeStyle = '#8fd8df'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(96, 16); ctx.lineTo(96, 38); ctx.stroke();
      P(ctx, [[82, 52], [88, 38], [104, 38], [110, 52], [104, 56], [88, 56]], '#7faeb0');
      R(ctx, 92, 55, 8, 3, '#d5f5ee');
      glow(ctx, 96, 48, 18, 'rgba(140,235,230,0.28)');
      // abbess
      const cx = 96, by = 96;
      P(ctx, [[cx - 20, by], [cx - 11, by - 42], [cx + 11, by - 42], [cx + 20, by]], '#0a2b30');
      R(ctx, cx - 8, by - 55, 16, 15, '#0d353a');
      P(ctx, [[cx - 11, by - 55], [cx, by - 76], [cx + 11, by - 55]], '#17494c');
      R(ctx, cx - 12, by - 47, 24, 4, '#8fd8df');
      glow(ctx, cx, by - 48, 13, 'rgba(150,245,235,0.3)');
      eyes(ctx, cx, by - 48, 3.5, '#d8fff8', 1.2);
      // ripples and drifting motes
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = 'rgba(140,230,230,0.12)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(cx, 100 + i * 3, 38 + i * 8, 4 + i, 0, 0, Math.PI * 2); ctx.stroke();
      }
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = 'rgba(190,245,240,' + (0.18 + Math.random() * 0.45).toFixed(2) + ')';
        ctx.fillRect(Math.random() * W, 30 + Math.random() * 74, 1.4, 1.4);
      }
      vignette(ctx);
    },

    obsidian_pit(ctx) {
      sky(ctx, ['#100604', '#2a0d06', '#451508']);
      glow(ctx, 96, 104, 70, 'rgba(255,100,30,0.32)');
      // jagged pit rim and glass shards
      P(ctx, [[0, 86], [28, 70], [48, 82], [74, 62], [102, 80], [132, 64], [158, 80], [192, 68], [192, 108], [0, 108]], '#160a07');
      const shard = (x, h, w) => {
        P(ctx, [[x, 96], [x + w / 2, 96 - h], [x + w, 96]], '#24100b');
        P(ctx, [[x + w * 0.3, 96], [x + w / 2, 96 - h * 0.6], [x + w * 0.55, 96]], '#3b180f');
      };
      shard(8, 46, 13); shard(36, 66, 16); shard(146, 58, 16); shard(172, 40, 12);
      // molten cracks
      ctx.strokeStyle = 'rgba(255,120,40,0.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(12, 104); ctx.lineTo(38, 96); ctx.lineTo(54, 102); ctx.lineTo(74, 94); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(120, 104); ctx.lineTo(142, 96); ctx.lineTo(166, 102); ctx.lineTo(184, 94); ctx.stroke();
      // colossus
      const cx = 96, by = 94;
      P(ctx, [[cx - 24, by], [cx - 18, by - 48], [cx + 18, by - 48], [cx + 24, by]], '#120806');
      P(ctx, [[cx - 18, by - 40], [cx - 34, by - 24], [cx - 26, by - 18], [cx - 13, by - 32]], '#1c0c08');
      P(ctx, [[cx + 18, by - 40], [cx + 34, by - 24], [cx + 26, by - 18], [cx + 13, by - 32]], '#1c0c08');
      R(ctx, cx - 10, by - 62, 20, 16, '#1b0b08');
      P(ctx, [[cx - 13, by - 62], [cx, by - 76], [cx + 13, by - 62]], '#2b100a');
      glow(ctx, cx, by - 54, 16, 'rgba(255,125,45,0.3)');
      eyes(ctx, cx, by - 55, 4, '#ffb066', 1.5);
      // embers
      for (let i = 0; i < 28; i++) {
        ctx.fillStyle = 'rgba(255,' + (110 + Math.floor(Math.random() * 80)) + ',45,' + (0.24 + Math.random() * 0.55).toFixed(2) + ')';
        ctx.fillRect(Math.random() * W, 26 + Math.random() * 74, 1.5, 1.5);
      }
      vignette(ctx);
    },

    mirror_sanctum(ctx) {
      sky(ctx, ['#07050f', '#160c26', '#281642']);
      // mirrored arch panels
      for (let i = 0; i < 4; i++) {
        const x = 14 + i * 46, y = 20 + (i % 2) * 12;
        R(ctx, x, y, 32, 68, i % 2 ? '#1c1230' : '#21163a');
        ctx.strokeStyle = 'rgba(205,180,255,0.25)'; ctx.lineWidth = 1;
        ctx.strokeRect(x + 3, y + 3, 26, 62);
        ctx.beginPath(); ctx.moveTo(x + 16, y + 4); ctx.lineTo(x + 16, y + 64); ctx.stroke();
      }
      // cracked central mirror
      R(ctx, 70, 24, 52, 66, '#100a1c');
      ctx.strokeStyle = 'rgba(226,210,255,0.42)'; ctx.lineWidth = 2;
      ctx.strokeRect(74, 28, 44, 58);
      ctx.strokeStyle = 'rgba(226,210,255,0.5)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(88, 28); ctx.lineTo(95, 44); ctx.lineTo(84, 55); ctx.lineTo(94, 72); ctx.lineTo(90, 86); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(112, 28); ctx.lineTo(105, 42); ctx.lineTo(116, 58); ctx.lineTo(108, 76); ctx.stroke();
      glow(ctx, 96, 58, 34, 'rgba(190,160,255,0.2)');
      // queen silhouette
      const cx = 96, by = 96;
      P(ctx, [[cx - 18, by], [cx - 10, by - 40], [cx + 10, by - 40], [cx + 18, by]], '#160d25');
      R(ctx, cx - 8, by - 54, 16, 15, '#1b112d');
      P(ctx, [[cx - 12, by - 54], [cx - 6, by - 68], [cx - 2, by - 54]], '#cbb6ef');
      P(ctx, [[cx - 4, by - 54], [cx, by - 72], [cx + 4, by - 54]], '#e5d8ff');
      P(ctx, [[cx + 2, by - 54], [cx + 6, by - 68], [cx + 12, by - 54]], '#cbb6ef');
      glow(ctx, cx, by - 48, 12, 'rgba(220,200,255,0.3)');
      eyes(ctx, cx, by - 48, 3.5, '#f0e8ff', 1.2);
      // silver shards
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = 'rgba(220,205,255,' + (0.2 + Math.random() * 0.5).toFixed(2) + ')';
        ctx.fillRect(Math.random() * W, 24 + Math.random() * 78, 1.4, 1.4);
      }
      vignette(ctx);
    },

    void_sanctum(ctx) {
      sky(ctx, ['#060310', '#150a2c', '#241244']);
      stars(ctx, 40, 70, 'rgba(220,200,255,ALPHA)');
      glow(ctx, 96, 46, 52, 'rgba(150,90,255,0.22)');
      // portal ring
      ctx.strokeStyle = 'rgba(190,140,255,0.75)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(96, 46, 34, 40, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(240,220,255,0.35)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(96, 46, 40, 46, 0, 0, Math.PI * 2); ctx.stroke();
      // floating shards
      const shard = (x, y, s) => {
        P(ctx, [[x, y - s], [x + s * 0.9, y], [x + s * 0.4, y + s * 0.5], [x - s * 0.6, y + s * 0.3]], '#1c1230');
        P(ctx, [[x - s * 0.6, y + s * 0.3], [x + s * 0.4, y + s * 0.5], [x + s * 0.2, y + s * 0.7]], '#3a2560');
      };
      shard(24, 30, 10); shard(160, 24, 12); shard(146, 82, 8); shard(40, 74, 7);
      // keeper
      const cx = 96, by = 96;
      P(ctx, [[cx - 20, by], [cx - 16, by - 48], [cx - 6, by - 62], [cx + 6, by - 62], [cx + 16, by - 48], [cx + 20, by]], '#0c0718');
      E(ctx, cx, by - 56, 11, 13, '#07040f');
      glow(ctx, cx, by - 56, 18, 'rgba(190,140,255,0.3)');
      [[-6, -58], [5, -57], [0, -49], [-4, -45], [7, -46]].forEach((e, i) => {
        E(ctx, cx + e[0], by + e[1], i % 2 ? 1 : 1.5, i % 2 ? 1 : 1.5, '#e0ccff');
      });
      // tendrils
      ctx.strokeStyle = 'rgba(120,80,190,0.6)'; ctx.lineWidth = 2;
      [[-18, 6], [-8, 10], [4, 8], [14, 6]].forEach((t) => {
        ctx.beginPath(); ctx.moveTo(cx + t[0], by - 8);
        ctx.quadraticCurveTo(cx + t[0] + t[1], by + 4, cx + t[0] - 4, by + 8);
        ctx.stroke();
      });
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = 'rgba(210,180,255,' + (0.2 + Math.random() * 0.55).toFixed(2) + ')';
        ctx.fillRect(Math.random() * W, Math.random() * H, 1.4, 1.4);
      }
      vignette(ctx);
    },

    sky_citadel(ctx) {
      sky(ctx, ['#0c1830', '#2c4468', '#8a7a86', '#d9ac74']);
      stars(ctx, 14, 26, 'rgba(230,240,255,ALPHA)');
      // light rays
      for (let i = 0; i < 4; i++) {
        const g = ctx.createLinearGradient(96, 0, 96 + (i - 1.5) * 50, H);
        g.addColorStop(0, 'rgba(255,230,170,0.18)');
        g.addColorStop(1, 'rgba(255,230,170,0)');
        ctx.fillStyle = g;
        P(ctx, [[90, 0], [102, 0], [116 + (i - 1.5) * 46, H], [72 + (i - 1.5) * 40, H]], g);
      }
      // clouds
      for (let i = 0; i < 5; i++) {
        E(ctx, 20 + i * 42, 62 + (i % 2) * 7, 26, 7, 'rgba(240,205,170,0.16)');
      }
      // citadel
      const tower = (x, w, h, roof) => {
        R(ctx, x, 92 - h, w, h, '#cfc4b4');
        R(ctx, x + 3, 92 - h, w - 6, h, '#e6ddcd');
        P(ctx, [[x - 4, 92 - h], [x + w / 2, 92 - h - roof], [x + w + 4, 92 - h]], '#d8b26a');
        R(ctx, x + w / 2 - 2, 92 - h + 8, 4, 7, '#8a6a3a');
        R(ctx, x + w / 2 - 1, 92 - h + 10, 2, 3, 'rgba(255,235,180,0.95)');
      };
      tower(52, 16, 36, 16);
      tower(124, 16, 36, 16);
      tower(88, 20, 48, 20);
      R(ctx, 68, 76, 56, 16, '#b9ad9c');
      for (let i = 0; i < 3; i++) {
        R(ctx, 74 + i * 18, 80, 6, 8, 'rgba(255,235,180,0.85)');
        E(ctx, 77 + i * 18, 80, 3, 2, 'rgba(255,235,180,0.85)');
      }
      // broken halo
      ctx.strokeStyle = 'rgba(255,225,150,0.75)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(96, 26, 14, 0.3, Math.PI * 1.75); ctx.stroke();
      glow(ctx, 96, 26, 22, 'rgba(255,225,150,0.18)');
      // fallen god
      const cx = 96, by = 88;
      P(ctx, [[cx, by - 26], [cx - 34, by - 44], [cx - 44, by - 26], [cx - 20, by - 18], [cx - 12, by]], '#3a2c24');
      P(ctx, [[cx, by - 26], [cx + 34, by - 44], [cx + 44, by - 26], [cx + 20, by - 18], [cx + 12, by]], '#3a2c24');
      P(ctx, [[cx - 8, by], [cx - 6, by - 30], [cx + 6, by - 30], [cx + 8, by]], '#2a1e18');
      E(ctx, cx, by - 34, 6, 6, '#3a2c24');
      glow(ctx, cx, by - 34, 10, 'rgba(255,230,160,0.3)');
      eyes(ctx, cx, by - 35, 2.4, '#ffe9b0', 1);
      // spear
      ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(cx + 18, by - 52); ctx.lineTo(cx + 12, by + 2); ctx.stroke();
      P(ctx, [[cx + 18, by - 56], [cx + 21, by - 48], [cx + 15, by - 48]], '#f0d59a');
      vignette(ctx);
    }
  };

  function build(id) {
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const draw = DRAW[id];
    if (draw) draw(ctx);
    return canvas.toDataURL('image/png');
  }

  ROL.previews = {
    get(id) {
      if (!cache[id]) cache[id] = build(id);
      return cache[id];
    }
  };
})();
