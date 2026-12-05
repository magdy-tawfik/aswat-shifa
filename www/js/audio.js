/* ============================================================
   صوت الصفاء — محرك الصوت (Web Audio API)
   كل الأصوات تُولَّد داخل التطبيق. لا ملفات صوتية خارجية.
   ============================================================ */
const SA = (function () {
  let ctx = null;
  let master = null;
  let analyser = null;
  let masterVol = 0.35;
  const layers = new Map();
  const bufCache = {};

  function init() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC({ latencyHint: 'interactive' });
    master = ctx.createGain();
    master.gain.value = 0;
    analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.8;
    master.connect(analyser);
    analyser.connect(ctx.destination);
    return ctx;
  }

  function resume() {
    init();
    if (ctx.state === 'suspended') return ctx.resume();
    return Promise.resolve();
  }

  function now() { return ctx ? ctx.currentTime : 0; }

  function fadeMaster(to, sec) {
    if (!master) return;
    const t = now();
    const g = master.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(Math.max(g.value, 0.0001), t);
    g.linearRampToValueAtTime(Math.max(to, 0.0001), t + (sec || 1.2));
  }

  /* جدولة خفض تدريجي للصوت ينتهي عند وقت محدد (بالثواني) على ساعة AudioContext.
     الجدولة بتحصل في محرك الصوت نفسه، فبتنفذ حتى لو الشاشة مقفولة والـJS اتبطأ. */
  function fadeOutIn(seconds) {
    if (!master) return;
    const t = now();
    const g = master.gain;
    const secs = Math.max(0.5, seconds);
    g.cancelScheduledValues(t);
    g.setValueAtTime(Math.max(g.value, 0.0001), t);
    g.linearRampToValueAtTime(0.0001, t + secs);
  }

  /* إرجاع الماستر لمستواه الطبيعي وإلغاء أي جدولة (بعد انتهاء مؤقت). */
  function resetMaster() {
    if (!master) return;
    const t = now();
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(Math.max(masterVol, 0.0001), t);
  }

  function currentTime() {
    return ctx ? ctx.currentTime : null;
  }

  function setMasterVolume(v) {
    masterVol = Math.min(1, Math.max(0, v));
    if (master && layers.size) fadeMaster(masterVol, 0.35);
  }
  function getMasterVolume() { return masterVol; }

  /* ---------- توليد الضوضاء الملونة ---------- */
  function noiseBuffer(kind) {
    init();
    if (bufCache[kind]) return bufCache[kind];
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * 4);
    const buf = ctx.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);
    if (kind === 'white') {
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    } else if (kind === 'pink') {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.96900 * b2 + w * 0.1538520;
        b3 = 0.86650 * b3 + w * 0.3104856;
        b4 = 0.55000 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.0168980;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
        b6 = w * 0.115926;
      }
    } else if (kind === 'brown') {
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        last = (last + 0.02 * w) / 1.02;
        d[i] = Math.max(-1, Math.min(1, last * 3.5));
      }
    } else if (kind === 'blue') {
      let prev = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        d[i] = Math.max(-1, Math.min(1, (w - prev) * 0.5));
        prev = w;
      }
    }
    bufCache[kind] = buf;
    return buf;
  }

  function noiseSource(kind) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(kind);
    src.loop = true;
    return src;
  }

  /* ---------- أجزاء مساعدة ---------- */
  function gainNode(v) {
    const g = ctx.createGain();
    g.gain.value = v;
    return g;
  }

  function filter(type, freq, q) {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    if (q != null) f.Q.value = q;
    return f;
  }

  function lfo(rate, depth, target, base) {
    const osc = ctx.createOscillator();
    osc.frequency.value = rate;
    const g = gainNode(depth);
    osc.connect(g);
    g.connect(target);
    if (base != null) target.value = base;
    osc.start();
    return osc;
  }

  /* نبضة قصيرة: تُستخدم للمطر والنار والأجراس */
  function burst(opts) {
    if (!ctx || ctx.state !== 'running') return;
    const o = opts || {};
    const t = now();
    const dur = o.dur || 0.08;
    const src = noiseSource(o.noise || 'white');
    const f = filter(o.filterType || 'bandpass', o.freq || 2000, o.q || 1.2);
    const g = gainNode(0);
    src.connect(f); f.connect(g); g.connect(o.dest || master);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(o.vol || 0.15, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  /* ============================================================
     أنواع الأصوات
     كل نوع يرجّع { gain, stop }
     ============================================================ */

  function makeTone(sound, out) {
    const osc = ctx.createOscillator();
    osc.type = sound.wave || 'sine';
    osc.frequency.value = sound.hz;
    const g = gainNode(1);
    osc.connect(g); g.connect(out);
    osc.start();
    /* طبقة خفيفة جدًا من التوافقي لجعل النغمة أدفأ */
    let harm = null;
    if (!sound.pure) {
      harm = ctx.createOscillator();
      harm.type = 'sine';
      harm.frequency.value = sound.hz * 2;
      const hg = gainNode(0.045);
      harm.connect(hg); hg.connect(out);
      harm.start();
    }
    return {
      gain: g,
      stop() {
        try { osc.stop(now() + 0.05); } catch (e) {}
        if (harm) { try { harm.stop(now() + 0.05); } catch (e) {} }
        setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 300);
      }
    };
  }

  function makeBinaural(sound, out) {
    const base = sound.hz || 200;
    const beat = sound.beat || 10;
    const merger = ctx.createChannelMerger(2);
    const g = gainNode(1);
    merger.connect(g); g.connect(out);
    const mk = (freq, pan) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = freq;
      const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (p) { p.pan.value = pan; o.connect(p); p.connect(merger); }
      else o.connect(merger);
      o.start();
      return o;
    };
    const left = mk(base, -1);
    const right = mk(base + beat, 1);
    return {
      gain: g,
      stop() {
        try { left.stop(now() + 0.05); right.stop(now() + 0.05); } catch (e) {}
        setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 300);
      }
    };
  }

  function makeNoise(sound, out) {
    const src = noiseSource(sound.noise || 'white');
    const g = gainNode(1);
    let node = src;
    if (sound.lowpass) { const f = filter('lowpass', sound.lowpass); node.connect(f); node = f; }
    if (sound.highpass) { const f = filter('highpass', sound.highpass); node.connect(f); node = f; }
    node.connect(g); g.connect(out);
    src.start();
    return {
      gain: g,
      stop() {
        try { src.stop(now() + 0.05); } catch (e) {}
        setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 300);
      }
    };
  }

  /* ---------- أصوات الطبيعة (توليد إجرائي) ---------- */
  function makeNature(kind, out) {
    const timers = [];
    const nodes = [];
    const g = gainNode(1);
    g.connect(out);

    function every(minMs, maxMs, fn) {
      let alive = true;
      const tick = () => {
        if (!alive) return;
        fn();
        const wait = minMs + Math.random() * (maxMs - minMs);
        timers.push(setTimeout(tick, wait));
      };
      timers.push(setTimeout(tick, minMs));
      return () => { alive = false; };
    }

    function addNoise(kindName, filtType, freq, q, vol) {
      const src = noiseSource(kindName);
      const f = filter(filtType, freq, q);
      const gg = gainNode(vol);
      src.connect(f); f.connect(gg); gg.connect(g);
      src.start();
      nodes.push(src, gg);
      return { src, f, gg };
    }

    if (kind === 'rain') {
      addNoise('white', 'highpass', 900, 0.7, 0.5);
      const band = addNoise('white', 'bandpass', 2400, 0.8, 0.35);
      nodes.push(lfo(0.07, 0.12, band.gg.gain, 0.35));
      every(120, 420, () => burst({ freq: 1200 + Math.random() * 2400, q: 6, dur: 0.05 + Math.random() * 0.08, vol: 0.10 + Math.random() * 0.12, dest: g }));
    } else if (kind === 'wind') {
      const w = addNoise('brown', 'lowpass', 500, 0.6, 0.9);
      nodes.push(lfo(0.06, 0.35, w.gg.gain, 0.55));
      nodes.push(lfo(0.043, 260, w.f.frequency, 480));
      const whistle = addNoise('white', 'bandpass', 1100, 5, 0.08);
      nodes.push(lfo(0.09, 0.06, whistle.gg.gain, 0.08));
    } else if (kind === 'fire') {
      const base = addNoise('brown', 'lowpass', 700, 0.7, 0.75);
      nodes.push(lfo(0.4, 0.08, base.gg.gain, 0.7));
      every(60, 260, () => burst({ freq: 1400 + Math.random() * 3000, q: 3, dur: 0.03 + Math.random() * 0.06, vol: 0.12 + Math.random() * 0.2, dest: g }));
      every(700, 2200, () => burst({ freq: 300 + Math.random() * 300, q: 1.4, dur: 0.25, vol: 0.18, dest: g }));
    } else if (kind === 'ocean') {
      const wave = addNoise('brown', 'lowpass', 420, 0.6, 0.75);
      nodes.push(lfo(0.075, 0.42, wave.gg.gain, 0.5));
      const surf = addNoise('white', 'bandpass', 1600, 0.7, 0.16);
      nodes.push(lfo(0.075, 0.14, surf.gg.gain, 0.16));
      nodes.push(lfo(0.05, 180, wave.f.frequency, 400));
    } else if (kind === 'stream') {
      const s = addNoise('white', 'bandpass', 1800, 0.9, 0.42);
      nodes.push(lfo(0.8, 0.1, s.gg.gain, 0.4));
      nodes.push(lfo(1.6, 0.06, s.gg.gain, 0.4));
      addNoise('pink', 'highpass', 2500, 0.7, 0.12);
    } else if (kind === 'forest' || kind === 'night') {
      const low = addNoise('pink', 'lowpass', 1400, 0.6, 0.28);
      nodes.push(lfo(0.05, 0.08, low.gg.gain, 0.26));
      if (kind === 'forest') {
        every(900, 3200, () => {
          const o = ctx.createOscillator();
          const gg = gainNode(0);
          o.type = 'sine';
          const t = now();
          const f0 = 1800 + Math.random() * 1400;
          o.frequency.setValueAtTime(f0, t);
          o.frequency.exponentialRampToValueAtTime(f0 * (1.2 + Math.random() * 0.5), t + 0.09);
          o.connect(gg); gg.connect(g);
          gg.gain.setValueAtTime(0, t);
          gg.gain.linearRampToValueAtTime(0.09, t + 0.02);
          gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
          o.start(t); o.stop(t + 0.2);
        });
      } else {
        every(500, 1400, () => {
          const o = ctx.createOscillator();
          const gg = gainNode(0);
          o.type = 'sine';
          const t = now();
          o.frequency.value = 4200 + Math.random() * 700;
          o.connect(gg); gg.connect(g);
          for (let i = 0; i < 3; i++) {
            const s = t + i * 0.055;
            gg.gain.setValueAtTime(0, s);
            gg.gain.linearRampToValueAtTime(0.055, s + 0.008);
            gg.gain.exponentialRampToValueAtTime(0.0001, s + 0.03);
          }
          o.start(t); o.stop(t + 0.3);
        });
      }
    } else if (kind === 'bowl' || kind === 'bells') {
      const baseF = kind === 'bowl' ? 196 : 523;
      const ring = () => {
        const t = now();
        const partials = kind === 'bowl' ? [1, 2.76, 5.4] : [1, 2, 3, 4.2];
        partials.forEach((p, i) => {
          const o = ctx.createOscillator();
          const gg = gainNode(0);
          o.type = 'sine';
          o.frequency.value = baseF * p;
          o.connect(gg); gg.connect(g);
          const vol = 0.22 / (i + 1.4);
          gg.gain.setValueAtTime(0, t);
          gg.gain.linearRampToValueAtTime(vol, t + 0.012);
          gg.gain.exponentialRampToValueAtTime(0.0001, t + 7);
          o.start(t); o.stop(t + 7.4);
        });
      };
      ring();
      every(kind === 'bowl' ? 9000 : 5000, kind === 'bowl' ? 15000 : 9000, ring);
    } else if (kind === 'thunder') {
      const low = addNoise('brown', 'lowpass', 260, 0.6, 0.55);
      nodes.push(lfo(0.03, 0.3, low.gg.gain, 0.4));
      addNoise('white', 'highpass', 3000, 0.7, 0.05);
      every(6000, 16000, () => {
        const t = now();
        const gg = gainNode(0);
        const src = noiseSource('brown');
        const f = filter('lowpass', 180, 0.8);
        src.connect(f); f.connect(gg); gg.connect(g);
        gg.gain.setValueAtTime(0, t);
        gg.gain.linearRampToValueAtTime(0.85, t + 0.35);
        gg.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);
        src.start(t); src.stop(t + 3.6);
      });
    } else {
      addNoise('pink', 'lowpass', 1200, 0.6, 0.3);
    }

    return {
      gain: g,
      stop() {
        timers.forEach(clearTimeout);
        nodes.forEach((n) => { try { n.stop && n.stop(now() + 0.05); } catch (e) {} });
        setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 400);
      }
    };
  }

  /* ---------- بناء طبقة من وصف صوت ---------- */
  function build(sound, out) {
    switch (sound.kind) {
      case 'tone': return makeTone(sound, out);
      case 'binaural': return makeBinaural(sound, out);
      case 'noise': return makeNoise(sound, out);
      case 'nature': return makeNature(sound.id, out);
      default: return makeTone(sound, out);
    }
  }

  /* ============================================================
     واجهة التشغيل
     ============================================================ */

  /* مشغل واحد (شاشة المشغل) */
  let playerKey = null;

  function play(key, sound, vol) {
    init();
    stop(key);
    const l = build(sound, master);
    l.gain.gain.value = vol == null ? 1 : vol;
    layers.set(key, l);
    fadeMaster(masterVol, 1.4);
    if (ctx.state === 'suspended') ctx.resume();
    if (key === 'player') playerKey = key;
    return l;
  }

  function stop(key) {
    const l = layers.get(key);
    if (!l) return;
    try { l.stop(); } catch (e) {}
    layers.delete(key);
    if (layers.size === 0) fadeMaster(0, 1.0);
    if (key === 'player') playerKey = null;
  }

  function stopAll() {
    Array.from(layers.keys()).forEach(stop);
  }

  function has(key) { return layers.has(key); }
  function count() { return layers.size; }

  function setLayerVolume(key, v) {
    const l = layers.get(key);
    if (!l) return;
    const t = now();
    l.gain.gain.cancelScheduledValues(t);
    l.gain.gain.setTargetAtTime(Math.max(0.0001, v), t, 0.08);
  }

  function getAnalyser() { return analyser; }
  function getCtx() { return ctx; }
  function isRunning() { return !!ctx && ctx.state === 'running' && layers.size > 0; }

  function suspend() { if (ctx && ctx.state === 'running') return ctx.suspend(); }
  function unsuspend() { if (ctx && ctx.state === 'suspended') return ctx.resume(); }

  return {
    init, resume, play, stop, stopAll, has, count, setLayerVolume,
    setMasterVolume, getMasterVolume, getAnalyser, getCtx, isRunning,
    suspend, unsuspend, noiseBuffer, fadeOutIn, resetMaster, currentTime
  };
})();
