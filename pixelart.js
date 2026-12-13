/* Pixel-art pipeline — chunky sprites, ordered dithering, walk cycles and atmosphere FX. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function channel(v, levels, bias) {
    const step = 255 / (levels - 1);
    let q = Math.round(v / step + bias);
    q = Math.max(0, Math.min(levels - 1, q));
    return q * step;
  }

  function pixelateCanvas(src, factor, levels, dither) {
    const w = src.width, h = src.height;
    const tw = Math.max(1, Math.round(w / factor));
    const th = Math.max(1, Math.round(h / factor));
    const small = document.createElement('canvas');
    small.width = tw; small.height = th;
    const sctx = small.getContext('2d');
    sctx.imageSmoothingEnabled = false;
    sctx.drawImage(src, 0, 0, tw, th);

    const img = sctx.getImageData(0, 0, tw, th);
    const d = img.data;
    for (let y = 0; y < th; y++) {
      for (let x = 0; x < tw; x++) {
        const i = (y * tw + x) * 4;
        const a = d[i + 3];
        if (a < 12) { d[i + 3] = 0; continue; }
        const amt = dither == null ? 0.3 : dither;
        const bias = ((BAYER[y & 3][x & 3] / 16) - 0.5) * amt;
        d[i] = channel(d[i], levels, bias);
        d[i + 1] = channel(d[i + 1], levels, bias);
        d[i + 2] = channel(d[i + 2], levels, bias);
        if (a < 250) d[i + 3] = Math.round(a / 32) * 32;
      }
    }
    sctx.putImageData(img, 0, 0);

    const big = document.createElement('canvas');
    big.width = w; big.height = h;
    const bctx = big.getContext('2d');
    bctx.imageSmoothingEnabled = false;
    bctx.drawImage(small, 0, 0, w, h);
    return big;
  }

  function factorFor(w, h) {
    const m = Math.max(w, h);
    if (m >= 512) return 4;
    if (m <= 20) return 2;
    return 3;
  }

  const SKIP = { title_art: 1, shadow: 0, glow: 1, fog: 1 };

  function apply(scene, opts) {
    const o = opts || {};
    const keys = scene.textures.getTextureKeys().slice();
    keys.forEach((key) => {
      if (SKIP[key]) return;
      const tex = scene.textures.get(key);
      if (!tex || tex.key === '__MISSING' || tex.key === '__DEFAULT' || tex.key === '__WHITE') return;
      const src = tex.getSourceImage && tex.getSourceImage();
      if (!src || !src.width || !src.getContext) return;
      if (src.width < 6 || src.height < 6) return;
      const huge = Math.max(src.width, src.height) >= 1024;
      const factor = o.factor || factorFor(src.width, src.height);
      const levels = o.levels || (huge ? 28 : 10);
      const dither = o.dither != null ? o.dither : (huge ? 0 : 0.24);
      let out;
      try { out = pixelateCanvas(src, factor, levels, dither); } catch (e) { return; }
      const ctx = tex.getContext ? tex.getContext() : tex.context;
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, src.width, src.height);
      ctx.drawImage(out, 0, 0);
      if (tex.refresh) tex.refresh();
    });
    scene.textures.each((t) => { if (t.setFilter) t.setFilter(Phaser.Textures.FilterMode.NEAREST); }, scene);
    // soft gradients stay smooth so fog and light pools read as air, not blocks
    ['glow', 'fog'].forEach((k) => {
      const t = scene.textures.get(k);
      if (t && t.setFilter) t.setFilter(Phaser.Textures.FilterMode.LINEAR);
    });
    scene._rolPixelDone = true;
  }

  /* ---------- hand-made pixel spell FX ---------- */
  function extras(scene) {
    const tex = (key, w, h, draw) => {
      if (scene.textures.exists(key)) return;
      const c = scene.textures.createCanvas(key, w, h);
      const ctx = c.getContext ? c.getContext() : c.context;
      ctx.clearRect(0, 0, w, h);
      draw(ctx, w, h);
      c.refresh();
    };

    // rune circle cast under the hero
    tex('rune_ring', 128, 128, (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      ctx.strokeStyle = 'rgba(255, 224, 168, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, 56, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, 44, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const x = cx + Math.cos(a) * 50, y = cy + Math.sin(a) * 50;
        ctx.fillStyle = i % 2 ? 'rgba(255, 214, 140, 0.95)' : 'rgba(255, 246, 214, 0.8)';
        ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4);
      }
      ctx.strokeStyle = 'rgba(255, 236, 190, 0.6)';
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(a) * 38, y = cy + Math.sin(a) * 38;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.stroke();
    });

    // ambient dust mote / ember / fog puff
    tex('dust', 8, 8, (ctx) => {
      ctx.fillStyle = 'rgba(255, 244, 214, 0.9)';
      ctx.fillRect(3, 3, 2, 2);
      ctx.fillStyle = 'rgba(255, 240, 200, 0.35)';
      ctx.fillRect(2, 2, 4, 4);
    });
    tex('ember', 8, 8, (ctx) => {
      ctx.fillStyle = 'rgba(255, 150, 70, 0.95)';
      ctx.fillRect(3, 3, 2, 2);
      ctx.fillStyle = 'rgba(255, 210, 120, 0.4)';
      ctx.fillRect(2, 2, 4, 4);
    });
    tex('fog', 96, 96, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(190, 205, 230, 0.18)');
      g.addColorStop(1, 'rgba(190, 205, 230, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });

    ['rune_ring', 'dust', 'ember', 'fog'].forEach((k) => {
      const t = scene.textures.get(k);
      if (t && t.setFilter) t.setFilter(Phaser.Textures.FilterMode.NEAREST);
    });
  }

  /* ---------- animated pixel walk frames for the hero ---------- */
  function ensurePlayerAnims(scene) {
    if (!scene.anims || scene.anims.exists('walk_down')) return;
    ['down', 'up', 'side'].forEach((dir) => {
      const frames = [0, 1, 2, 3]
        .filter((i) => scene.textures.exists('p_' + dir + '_' + i))
        .map((i) => ({ key: 'p_' + dir + '_' + i }));
      if (!frames.length) return;
      scene.anims.create({ key: 'walk_' + dir, frames, frameRate: 9, repeat: -1 });
    });
  }

  ROL.pixelart = { apply, extras, ensurePlayerAnims, pixelateCanvas };
})();
