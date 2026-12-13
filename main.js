/* Bootstrap — title screen, save loading, keyboard and Telegram wiring. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  /* tiny event bus used by the interface to talk to the active scene */
  ROL.bus = {
    _h: {},
    on(evt, fn) { (this._h[evt] = this._h[evt] || []).push(fn); return fn; },
    off(evt, fn) { const a = this._h[evt]; if (!a) return; const i = a.indexOf(fn); if (i >= 0) a.splice(i, 1); },
    emit(evt, data) { (this._h[evt] || []).slice().forEach((fn) => { try { fn(data); } catch (e) { console.warn(e); } }); }
  };

  const $ = (id) => document.getElementById(id);
  const nf = (n) => String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  function newState(classId) {
    const chosen = ROL.classes ? ROL.classes.get(classId) : null;
    const st = {
      v: 1,
      t: Date.now(),
      player: {
        level: 1,
        class: chosen ? chosen.id : null,
        xp: 0,
        gold: 25,
        hp: 1,
        mp: 1,
        inv: [
          { id: 'potion_hp', q: 2 },
          { id: 'potion_mp', q: 1 }
        ],
        equip: { weapon: 'rusty_blade', armor: 'traveler_coat', trinket: null },
        skills: {},
        attr: { str: 0, agi: 0, int: 0, per: 0, vit: 0, spi: 0 },
        attrResets: 0,
        upgrades: { weapon: 0, armor: 0 },
        mastery: {},
        taught: [],
        pos: { x: ROL.world.playerStart.x, y: ROL.world.playerStart.y }
      },
      stash: [],
      flags: { bosses: {}, dungeons: {}, regions: {}, seenIntro: false, seenElyria: false, clearedCount: 0 },
      quests: { current: 'q1', done: [], progress: { q1: 0 }, ready: null },
      stats: { kills: 0, deaths: 0, playtime: 0 },
      settings: { lang: 'ru' }
    };
    const s = ROL.progress.stats(st);
    st.player.hp = s.maxHp;
    st.player.mp = s.maxMp;
    return st;
  }

  function timeAgo(ts) {
    if (!ts) return 'just now';
    const d = Math.max(0, Date.now() - ts);
    const m = Math.floor(d / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return m + 'm ago';
    const h = Math.floor(m / 60);
    if (h < 24) return h + 'h ago';
    const days = Math.floor(h / 24);
    return days === 1 ? 'yesterday' : days + 'd ago';
  }

  function refreshTitle() {
    const btn = $('btn-continue');
    const meta = $('continue-meta');
    if (!btn || !meta) return;
    const m = ROL.save.meta();
    if (m) {
      btn.disabled = false;
      const q = m.quest ? ROL.progress.questById(m.quest) : null;
      meta.textContent = `Level ${m.level} · ${nf(m.gold)} gold · ${timeAgo(m.updated)}` + (q ? '' : ' · chronicle complete');
    } else {
      btn.disabled = true;
      meta.textContent = 'No chronicle found';
    }
  }
  ROL.titleRefresh = refreshTitle;

  function spawnEmbers() {
    const host = $('title-embers');
    if (!host || host.childElementCount) return;
    for (let i = 0; i < 26; i++) {
      const e = document.createElement('span');
      e.className = 'ember';
      e.style.left = (Math.random() * 100).toFixed(2) + '%';
      e.style.animationDuration = (9 + Math.random() * 12).toFixed(1) + 's';
      e.style.animationDelay = (-Math.random() * 14).toFixed(1) + 's';
      e.style.setProperty('--drift', (Math.random() * 90 - 45).toFixed(0) + 'px');
      e.style.opacity = '0';
      const size = (2 + Math.random() * 3).toFixed(1);
      e.style.width = size + 'px';
      e.style.height = size + 'px';
      host.appendChild(e);
    }
  }

  function showHelp() {
    const app = $('app');
    if (!app) return;
    const wrap = document.createElement('div');
    wrap.className = 'overlay';
    wrap.innerHTML = `<div class="overlay-scrim"></div>
      <div class="panel" style="max-width:620px">
        <div class="panel-head"><div><p class="eyebrow">Field Manual</p><h2>How to Play</h2>
        <p class="panel-sub">A short guide to staying alive in the realms.</p></div>
        <button class="panel-close" data-close aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
        <div class="stat-row"><span>Move</span><b>WASD / arrow keys / joystick</b></div>
        <div class="stat-row" style="margin-top:6px"><span>Strike</span><b>J or Space — tap the world on mobile</b></div>
        <div class="stat-row" style="margin-top:6px"><span>Dash</span><b>K, R or Shift — brief invulnerability</b></div>
        <div class="stat-row" style="margin-top:6px"><span>Skills</span><b>1–4 · Q ultimate · unlock as you level</b></div>
        <div class="stat-row" style="margin-top:6px"><span>Potion</span><b>H — health potion · 3s cooldown</b></div>
        <div class="stat-row" style="margin-top:6px"><span>Interact</span><b>E — talk, enter portals, use shrines</b></div>
        <div class="stat-row" style="margin-top:6px"><span>Panels</span><b>I inventory · C character · K skills · T quests · M map · Esc menu</b></div>
        <p class="panel-sub" style="margin-top:16px;line-height:1.7">Follow Elder Maren's chronicle. Wolves first, then the barrow beneath Whisperwood. Shrines restore health and mana; Brann in the village sells steel and draughts. Your progress saves automatically — locally, and in Telegram cloud storage when available.</p>
        <div class="panel-foot"><span class="hint">Tip: dash through a wind-up attack, then punish.</span>
        <div class="panel-actions"><button class="btn btn-sm btn-primary" data-close>Understood</button></div></div>
      </div>`;
    app.appendChild(wrap);
    const close = () => wrap.remove();
    wrap.querySelector('.overlay-scrim').addEventListener('click', close);
    wrap.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', close));
  }

  function beginGame(state) {
    ROL.audio.unlock();
    ROL.game.start(state);
    if (ROL.tg && ROL.tg.backButton) {
      ROL.tg.backButton(true, () => {
        if (ROL.ui.isOpen()) ROL.ui.closePanel();
        else ROL.ui.togglePanel('pause');
      });
    }
  }

  function closeClassSelect() {
    const el = document.querySelector('.class-select');
    if (el) el.remove();
  }

  function showClassSelect() {
    closeClassSelect();
    const app = $('app');
    if (!app) return;
    const hasSave = !!ROL.save.meta();
    let selected = null;

    const cards = ROL.classes.list().map((c) => `<button class="class-card" type="button" data-class="${c.id}" aria-pressed="false">
      <span class="class-top"><span class="class-icon"><svg viewBox="0 0 24 24">${c.icon}</svg></span>
      <span class="class-title"><b>${c.name}</b><em>${c.role}</em></span><span class="class-check">✓</span></span>
      <span class="class-blurb">${c.blurb}</span>
      <span class="class-perks">${c.perks.map((p) => `<span class="class-perk">${p}</span>`).join('')}</span>
    </button>`).join('');

    const wrap = document.createElement('div');
    wrap.className = 'overlay class-select';
    wrap.innerHTML = `<div class="overlay-scrim"></div>
      <div class="panel class-panel">
        <div class="panel-head"><div><p class="eyebrow">New Chronicle</p><h2>Choose your path</h2>
        <p class="panel-sub">A beginning, not a cage. Every class can learn every art.</p></div>
        <button class="panel-close" data-close aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
        <p class="class-intro">Four callings stand at the edge of the chronicle. Each lends a different strength to the first steps — none closes a road forever.</p>
        <div class="class-grid">${cards}</div>
        <p class="class-warning${hasSave ? '' : ' is-hidden'}">Your current chronicle will be overwritten only when you begin.</p>
        <div class="panel-foot"><span class="hint">A calling is a beginning, not a limit.</span>
        <div class="panel-actions"><button class="btn btn-sm btn-ghost" data-close type="button">Back</button>
        <button class="btn btn-sm btn-primary" data-act="begin-class" type="button" disabled>Begin chronicle</button></div></div>
      </div>`;
    app.appendChild(wrap);

    const start = wrap.querySelector('[data-act="begin-class"]');
    const cardEls = Array.from(wrap.querySelectorAll('.class-card'));

    const close = () => {
      document.removeEventListener('keydown', onKey);
      wrap.remove();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
    };
    const begin = () => {
      if (!selected) return;
      close();
      startNew(selected);
    };

    cardEls.forEach((card) => {
      card.addEventListener('click', () => {
        selected = card.dataset.class;
        cardEls.forEach((c) => {
          const on = c === card;
          c.classList.toggle('is-on', on);
          c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        start.disabled = false;
      });
    });
    start.addEventListener('click', begin);
    wrap.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', close));
    wrap.querySelector('.overlay-scrim').addEventListener('click', close);
    document.addEventListener('keydown', onKey);
  }

  function startNew(classId) {
    if (!ROL.classes || !ROL.classes.get(classId)) return;
    const st = newState(classId);
    ROL.save.write(st);
    beginGame(st);
  }

  function continueGame() {
    let data = ROL.save.load();
    if (data) { beginGame(data); return; }
    if (ROL.tg && ROL.tg.cloudAvailable && ROL.tg.cloudAvailable()) {
      ROL.save.loadCloud().then((cloud) => {
        if (cloud) beginGame(cloud);
        else window.alert('No chronicle found on this device.');
      }).catch(() => window.alert('No chronicle found on this device.'));
      return;
    }
    window.alert('No chronicle found. Start a new one.');
  }

  function wireKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const st = ROL.state && ROL.state.data;
      if (!st) return;
      const k = e.key.toLowerCase();
      if (e.key === 'Escape') {
        if (ROL.ui.lockedOpen) return;
        e.preventDefault();
        if (ROL.ui.isOpen()) ROL.ui.closePanel();
        else ROL.ui.openPanel('pause');
        return;
      }
      if (ROL.ui.isOpen()) return;
      if (k === 'i') { e.preventDefault(); ROL.ui.openPanel('inventory'); }
      else if (k === 'c') { e.preventDefault(); ROL.ui.openPanel('character'); }
      else if (k === 'k') { e.preventDefault(); ROL.ui.openPanel('skills'); }
      else if (k === 't') { e.preventDefault(); ROL.ui.openPanel('quests'); }
      else if (k === 'm') { e.preventDefault(); ROL.ui.openPanel('map'); }
      else if (e.key === ' ') e.preventDefault();
    });
  }

  function init() {
    if (!window.Phaser) {
      document.body.innerHTML = '<div class="boot-note">The realm failed to load. Check your connection and refresh.</div>';
      return;
    }
    ROL.state = ROL.state || { data: null };
    ROL.ui.init();
    if (ROL.tg) ROL.tg.init();
    spawnEmbers();
    refreshTitle();
    wireKeyboard();

    const cont = $('btn-continue');
    const neu = $('btn-new');
    const help = $('btn-help');
    if (cont) cont.addEventListener('click', continueGame);
    if (neu) neu.addEventListener('click', showClassSelect);
    if (help) help.addEventListener('click', showHelp);

    const unlock = () => ROL.audio.unlock();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });

    const tryCloud = () => {
      if (ROL.save.meta()) return;
      if (!ROL.tg || !ROL.tg.cloudAvailable || !ROL.tg.cloudAvailable()) return;
      ROL.save.loadCloud().then((d) => { if (d) refreshTitle(); }).catch(() => {});
    };
    setTimeout(tryCloud, 800);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && ROL.game && ROL.game.activeScene()) {
        const s = ROL.game.activeScene();
        if (s.autosave) s.autosave();
      }
    });
    window.addEventListener('beforeunload', () => {
      const st = ROL.state && ROL.state.data;
      if (!st) return;
      const s = ROL.game && ROL.game.activeScene();
      if (s && s.player && s.scene && s.scene.key === 'World') {
        st.player.pos = { x: Math.round(s.player.x), y: Math.round(s.player.y) };
      }
      ROL.save.write(st);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
