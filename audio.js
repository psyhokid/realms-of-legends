/* Procedural audio — no external files. Ambient score + combat SFX via Web Audio. */
(function () {
  const ROL = (window.ROL = window.ROL || {});

  const A = {
    ctx: null,
    master: null,
    musicBus: null,
    sfxBus: null,
    started: false,
    musicOn: true,
    sfxOn: true,
    _chord: 0,
    _timer: null,

    init() {
      if (this.ctx) return this.ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        const ctx = new AC();
        this.ctx = ctx;
        this.master = ctx.createGain();
        this.master.gain.value = 0.9;
        this.master.connect(ctx.destination);

        this.musicBus = ctx.createGain();
        this.musicBus.gain.value = this.musicOn ? 0.34 : 0;
        const verb = ctx.createConvolver();
        verb.buffer = this._impulse(2.6, 2.4);
        const wet = ctx.createGain();
        wet.gain.value = 0.55;
        this.musicBus.connect(this.master);
        this.musicBus.connect(verb);
        verb.connect(wet);
        wet.connect(this.master);

        this.sfxBus = ctx.createGain();
        this.sfxBus.gain.value = this.sfxOn ? 0.5 : 0;
        this.sfxBus.connect(this.master);
      } catch (e) {
        return null;
      }
      return this.ctx;
    },

    _impulse(seconds, decay) {
      const ctx = this.ctx;
      const rate = ctx.sampleRate;
      const len = Math.floor(rate * seconds);
      const buf = ctx.createBuffer(2, len, rate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
        }
      }
      return buf;
    },

    unlock() {
      const ctx = this.init();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();
      if (!this.started) {
        this.started = true;
        this._startMusic();
      }
    },

    setMusic(on) {
      this.musicOn = !!on;
      if (this.musicBus) this.musicBus.gain.value = on ? 0.34 : 0;
    },

    setSfx(on) {
      this.sfxOn = !!on;
      if (this.sfxBus) this.sfxBus.gain.value = on ? 0.5 : 0;
    },

    /* ---------------- music ---------------- */
    _startMusic() {
      if (!this.ctx) return;
      this._playChord(0);
      if (this._timer) clearInterval(this._timer);
      this._timer = setInterval(() => {
        this._chord = (this._chord + 1) % 4;
        this._playChord(this._chord);
      }, 7600);
    },

    _playChord(index) {
      const ctx = this.ctx;
      if (!ctx || !this.musicBus) return;
      // D minor: Dm - Bb - F - C
      const chords = [
        [50, 57, 62, 65],
        [46, 53, 58, 62],
        [41, 48, 53, 57],
        [48, 55, 60, 64]
      ];
      const notes = chords[index % 4];
      const t = ctx.currentTime + 0.05;
      notes.forEach((midi, i) => {
        const f = 440 * Math.pow(2, (midi - 69) / 12);
        [0, 0.7].forEach((detune, j) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          const flt = ctx.createBiquadFilter();
          o.type = j === 0 ? 'triangle' : 'sine';
          o.frequency.value = f;
          o.detune.value = detune * 6;
          flt.type = 'lowpass';
          flt.frequency.value = 900 + i * 140;
          flt.Q.value = 0.6;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.09 / (i + 1.3), t + 2.2);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 7.4);
          o.connect(flt).connect(g).connect(this.musicBus);
          o.start(t);
          o.stop(t + 7.6);
        });
      });

      // sparse high bell
      if (Math.random() < 0.75) {
        const midi = notes[Math.floor(Math.random() * notes.length)] + 24;
        this._bell(440 * Math.pow(2, (midi - 69) / 12), t + 2 + Math.random() * 3);
      }
    },

    _bell(freq, t) {
      const ctx = this.ctx;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.05, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);
      o.connect(g).connect(this.musicBus);
      o.start(t);
      o.stop(t + 3.5);
    },

    /* ---------------- sfx ---------------- */
    _noise(dur, filterType, freq, q, vol, sweepTo) {
      const ctx = this.ctx;
      if (!ctx) return;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const flt = ctx.createBiquadFilter();
      flt.type = filterType;
      flt.frequency.setValueAtTime(freq, ctx.currentTime);
      if (sweepTo) flt.frequency.exponentialRampToValueAtTime(sweepTo, ctx.currentTime + dur);
      flt.Q.value = q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(vol, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      src.connect(flt).connect(g).connect(this.sfxBus);
      src.start();
    },

    tone(freq, dur, type, vol, slideTo, delay) {
      const ctx = this.ctx;
      if (!ctx) return;
      const t = ctx.currentTime + (delay || 0);
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(this.sfxBus);
      o.start(t);
      o.stop(t + dur + 0.05);
    },

    sfx(name) {
      if (!this.ctx || !this.sfxOn) return;
      switch (name) {
        case 'swing':
          this._noise(0.18, 'highpass', 700, 1.2, 0.16, 2600);
          break;
        case 'hit':
          this.tone(150, 0.13, 'square', 0.16, 60);
          this._noise(0.12, 'bandpass', 900, 1, 0.2, 300);
          break;
        case 'crit':
          this.tone(950, 0.1, 'square', 0.12, 480);
          this.tone(140, 0.2, 'sawtooth', 0.14, 55);
          this._noise(0.16, 'highpass', 1800, 1, 0.16, 600);
          break;
        case 'hurt':
          this.tone(220, 0.26, 'sawtooth', 0.15, 70);
          this._noise(0.2, 'lowpass', 900, 1, 0.2, 200);
          break;
        case 'pickup':
          this.tone(660, 0.09, 'sine', 0.12);
          this.tone(990, 0.12, 'sine', 0.1, null, 0.07);
          break;
        case 'coin':
          this.tone(1250, 0.06, 'square', 0.07);
          this.tone(1700, 0.1, 'square', 0.05, null, 0.05);
          break;
        case 'ui':
          this.tone(420, 0.05, 'sine', 0.07);
          break;
        case 'open':
          this.tone(300, 0.14, 'sine', 0.08, 500);
          break;
        case 'level':
          [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.4, 'triangle', 0.11, null, i * 0.11));
          break;
        case 'skill':
          this._noise(0.3, 'bandpass', 400, 1.4, 0.14, 2200);
          this.tone(320, 0.28, 'sawtooth', 0.08, 620);
          break;
        case 'fire':
          this._noise(0.42, 'bandpass', 600, 1, 0.2, 180);
          this.tone(120, 0.3, 'sawtooth', 0.09, 55);
          break;
        case 'heal':
          [392, 523, 659].forEach((f, i) => this.tone(f, 0.75, 'sine', 0.09, null, i * 0.06));
          break;
        case 'portal':
          this.tone(180, 0.9, 'sine', 0.12, 720);
          this._noise(0.9, 'bandpass', 300, 0.7, 0.1, 1800);
          break;
        case 'boss':
          this.tone(55, 1.4, 'sawtooth', 0.18, 41);
          this.tone(82, 1.2, 'triangle', 0.12, 55);
          this._noise(1.1, 'lowpass', 400, 0.8, 0.16, 90);
          break;
        case 'death':
          [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.8, 'triangle', 0.12, f * 0.8, i * 0.16));
          break;
        case 'victory':
          [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 1.2, 'triangle', 0.1, null, i * 0.13));
          break;
        case 'dodge':
          this._noise(0.2, 'highpass', 1200, 1, 0.1, 3200);
          break;
        default:
          break;
      }
    }
  };

  ROL.audio = A;
})();
