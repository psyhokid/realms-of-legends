/* Rebindable controls. Physical key codes are stored, so the same binding
   works on any keyboard layout. World input is emitted through ROL.bus only
   after the capture mode has released the key. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const ACTIONS = [
    { id: 'moveUp', group: 'movement', def: 'KeyW', ru: 'Движение вверх', en: 'Move up' },
    { id: 'moveDown', group: 'movement', def: 'KeyS', ru: 'Движение вниз', en: 'Move down' },
    { id: 'moveLeft', group: 'movement', def: 'KeyA', ru: 'Движение влево', en: 'Move left' },
    { id: 'moveRight', group: 'movement', def: 'KeyD', ru: 'Движение вправо', en: 'Move right' },
    { id: 'attack', group: 'combat', def: 'KeyJ', ru: 'Обычная атака', en: 'Basic attack' },
    { id: 'dodge', group: 'combat', def: 'KeyK', ru: 'Уклонение', en: 'Dodge' },
    { id: 'skill1', group: 'combat', def: 'Digit1', ru: 'Активный навык 1', en: 'Skill 1' },
    { id: 'skill2', group: 'combat', def: 'Digit2', ru: 'Активный навык 2', en: 'Skill 2' },
    { id: 'skill3', group: 'combat', def: 'Digit3', ru: 'Активный навык 3', en: 'Skill 3' },
    { id: 'skill4', group: 'combat', def: 'Digit4', ru: 'Активный навык 4', en: 'Skill 4' },
    { id: 'ultimate', group: 'combat', def: 'KeyQ', ru: 'Ультимативная способность', en: 'Ultimate' },
    { id: 'potion', group: 'combat', def: 'KeyH', ru: 'Использование зелий', en: 'Use potion' },
    { id: 'interact', group: 'world', def: 'KeyE', ru: 'Взаимодействие', en: 'Interact' },
    { id: 'inventory', group: 'panels', def: 'KeyI', ru: 'Открытие инвентаря', en: 'Open inventory' },
    { id: 'map', group: 'panels', def: 'KeyM', ru: 'Открытие карты', en: 'Open map' },
    { id: 'character', group: 'panels', def: 'KeyC', ru: 'Открытие персонажа', en: 'Open character' },
    { id: 'menu', group: 'panels', def: 'Escape', ru: 'Открытие меню', en: 'Open menu' }
  ];

  const BY_ID = {};
  ACTIONS.forEach((a) => { BY_ID[a.id] = a; });

  const down = new Set();
  let state = null;
  let captureAction = null;
  let captureCallback = null;
  let bindings = {};

  const CODE_LABELS = {
    Escape: 'Esc', Space: 'Space', Enter: 'Enter', Tab: 'Tab', Backspace: 'Backspace',
    ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
    ShiftLeft: 'L Shift', ShiftRight: 'R Shift', ControlLeft: 'L Ctrl', ControlRight: 'R Ctrl',
    AltLeft: 'L Alt', AltRight: 'R Alt', CapsLock: 'Caps', Insert: 'Ins', Delete: 'Del',
    Home: 'Home', End: 'End', PageUp: 'PgUp', PageDown: 'PgDn',
    Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\',
    BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`'
  };

  function keyLabel(code) {
    if (!code) return '—';
    if (CODE_LABELS[code]) return CODE_LABELS[code];
    if (code.indexOf('Key') === 0) return code.slice(3);
    if (code.indexOf('Digit') === 0) return code.slice(5);
    if (code.indexOf('Numpad') === 0) return 'Num ' + code.slice(6);
    if (code.indexOf('F') === 1 && /^F\d+$/.test(code)) return code;
    return code.replace(/([a-z])([A-Z])/g, '$1 $2');
  }

  function defaults() {
    const out = {};
    ACTIONS.forEach((a) => { out[a.id] = a.def; });
    return out;
  }

  function normalizeMap(map) {
    const out = defaults();
    if (map && typeof map === 'object') {
      ACTIONS.forEach((a) => {
        if (typeof map[a.id] === 'string' && map[a.id]) out[a.id] = map[a.id];
      });
    }
    return out;
  }

  function setState(next) {
    state = next || null;
    if (!state) { bindings = defaults(); return bindings; }
    state.settings = state.settings && typeof state.settings === 'object' ? state.settings : {};
    state.settings.keybinds = normalizeMap(state.settings.keybinds);
    bindings = state.settings.keybinds;
    return bindings;
  }

  function bindingOf(action) {
    return bindings[action] || (BY_ID[action] ? BY_ID[action].def : null);
  }

  function conflictFor(action, code) {
    for (let i = 0; i < ACTIONS.length; i++) {
      const other = ACTIONS[i];
      if (other.id === action) continue;
      if (bindingOf(other.id) === code) return other;
    }
    return null;
  }

  function setBinding(action, code) {
    if (!BY_ID[action] || !code) return { ok: false, reason: 'invalid' };
    const conflict = conflictFor(action, code);
    if (conflict) return { ok: false, reason: 'conflict', action: conflict };
    bindings[action] = code;
    if (state) {
      state.settings = state.settings || {};
      state.settings.keybinds = Object.assign({}, bindings);
    }
    return { ok: true };
  }

  function resetBindings() {
    bindings = defaults();
    if (state) {
      state.settings = state.settings || {};
      state.settings.keybinds = Object.assign({}, bindings);
    }
    return bindings;
  }

  function isDown(action) {
    const code = bindingOf(action);
    return !!code && down.has(code);
  }

  function emitAction(action) {
    const st = ROL.state && ROL.state.data;
    if (!st) return;
    if (!ROL.ui || !ROL.ui.scene) return;
    const uiOpen = ROL.ui && ROL.ui.isOpen && ROL.ui.isOpen();
    if (action === 'menu') {
      if (!ROL.ui || (ROL.ui.lockedOpen && uiOpen)) return;
      if (uiOpen) ROL.ui.closePanel();
      else ROL.ui.openPanel('pause');
      return;
    }
    if (uiOpen) return;
    if (action === 'inventory' || action === 'map' || action === 'character') {
      ROL.ui.openPanel(action);
      return;
    }
    /* The combat scenes consume the action id 'dash'; the settings screen
       stores the player-facing action as 'dodge'. Translate once here so a
       rebound dodge key works in every scene. */
    if (action === 'dodge') {
      ROL.bus.emit('action', 'dash');
      return;
    }
    if (action.indexOf('skill') === 0 && action.length === 6) {
      const idx = Number(action.slice(5)) - 1;
      if (idx < 0 || idx > 3) return;
      const id = ROL.skills && ROL.skills.slot ? ROL.skills.slot(st, idx) : null;
      if (!id) return;
      ROL.bus.emit('action', 'skill:' + id);
      return;
    }
    ROL.bus.emit('action', action);
  }

  function isTypingTarget(target) {
    if (!target) return false;
    const tag = (target.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
  }

  function beginCapture(action, cb) {
    if (!BY_ID[action]) return false;
    captureAction = action;
    captureCallback = typeof cb === 'function' ? cb : null;
    return true;
  }

  function cancelCapture() {
    captureAction = null;
    captureCallback = null;
  }

  function onKeyDown(e) {
    const code = e.code || e.key;
    if (!code) return;
    if (captureAction) {
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      const action = captureAction;
      const cb = captureCallback;
      captureAction = null;
      captureCallback = null;
      if (cb) cb(code, action);
      return;
    }
    if (isTypingTarget(e.target)) return;
    if (e.repeat) { down.add(code); return; }
    if (!state) return;
    down.add(code);
    for (let i = 0; i < ACTIONS.length; i++) {
      const a = ACTIONS[i];
      if (bindingOf(a.id) === code) {
        e.preventDefault();
        emitAction(a.id);
        return;
      }
    }
  }

  function onKeyUp(e) {
    const code = e.code || e.key;
    if (code) down.delete(code);
  }

  function releaseAll() { down.clear(); }

  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    window.addEventListener('blur', releaseAll);
    document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });
  }

  bindings = defaults();

  ROL.controls = {
    ACTIONS, BY_ID, defaults, setState, bindingOf, keyLabel, conflictFor,
    setBinding, resetBindings, isDown, emitAction, beginCapture, cancelCapture,
    get capturing() { return captureAction; }
  };
})();
