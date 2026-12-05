/* ============================================================
   صوت الصفاء — محرك الصوت (Web Audio API)
   كل الأصوات تُولَّد داخل التطبيق. لا ملفات صوتية خارجية.
   ============================================================ */
const SA = (function () {
  let ctx = null;
  let master = null;
  let duck = null;
  let voiceBus = null;
  let timerGain = null;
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
    /* عقدة منفصلة لمؤقت النوم/مدة الجلسة: عشان خفض الصوت المجدول
       ما يلغيش fade-in اللي على الماستر */
    timerGain = ctx.createGain();
    timerGain.gain.value = 1;
    analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.8;
    /* عقدة ducking: بتخفض الموسيقى والخلفية وقت الكلام،
       والكلام بيمشي على bus منفصل عشان ميخفضش نفسه */
    duck = ctx.createGain();
    duck.gain.value = 1;
    voiceBus = ctx.createGain();
    voiceBus.gain.value = 1;
    master.connect(duck);
    duck.connect(timerGain);
    voiceBus.connect(timerGain);
    timerGain.connect(analyser);
    analyser.connect(ctx.destination);
    return ctx;
  }

  function resume() {
    init();
    if (ctx.state === 'suspended') return ctx.resume();
    return Promise.resolve();
  }

  function now() { return ctx ? ctx.currentTime : 0; }

  /* خفض الخلفية لـ35٪ في حوالي 200 ملّي ثانية، وترجيعها بعد نهاية الكلام.
     كله مجدول على ساعة الـAudioContext. */
  function duckFor(at, dur) {
    if (!duck) return;
    try {
      duck.gain.setTargetAtTime(0.35, Math.max(at, now()), 0.06);
      duck.gain.setTargetAtTime(1, Math.max(at, now()) + dur + 0.12, 0.08);
    } catch (e) {}
  }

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
    if (!timerGain) return;
    const t = now();
    const g = timerGain.gain;
    const secs = Math.max(0.5, seconds);
    g.cancelScheduledValues(t);
    g.setValueAtTime(1, t);
    g.linearRampToValueAtTime(0.0001, t + secs);
  }

  /* إرجاع الماستر لمستواه الطبيعي وإلغاء أي جدولة (بعد انتهاء مؤقت). */
  function resetMaster() {
    if (!master) return;
    const t = now();
    if (timerGain) {
      timerGain.gain.cancelScheduledValues(t);
      timerGain.gain.setValueAtTime(1, t);
    }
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

  /* نبضة قصيرة على وقت محدد من ساعة الـAudioContext */
  function burstAt(at, opts) {
    if (!ctx) return;
    const o = opts || {};
    const t = at != null ? at : now();
    const dur = o.dur || 0.08;
    const src = noiseSource(o.noise || 'white');
    const f = filter(o.filterType || 'bandpass', o.freq || 2000, o.q || 1.2);
    const g = gainNode(0);
    src.connect(f); f.connect(g); g.connect(o.dest || master);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(o.vol || 0.15, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.start(t);
    src.stop(t + dur + 0.05);
    setTimeout(() => { try { g.disconnect(); } catch (e) {} }, Math.max(0, (t - now() + dur + 0.3)) * 1000);
  }

  function burst(opts) { burstAt(now(), opts); }

  /* جدولة حبيبات صوتية على ساعة الـAudioContext (مش setInterval للصوت نفسه).
     بنحجز لقدام ١٢ ثانية، فالصوت بيفضل منتظم حتى لو الشاشة مقفولة
     والـJS اتبطأ أو المتصفح خفّف المؤقتات في الخلفية. */
  function grainScheduler(minGap, maxGap, make) {
    let next = now() + 0.05;
    let alive = true;
    function fill() {
      if (!alive || !ctx || ctx.state !== 'running') return;
      const horizon = now() + 12;
      /* لو الـJS اتوقف فترة طويلة (شاشة مقفولة مثلًا)، بنكمل من دلوقتي
         بدل ما نجدول حبيبات في الماضي تطلع كلها مع بعض مرة واحدة */
      if (next < now() - 0.5) next = now() + 0.05;
      let guard = 0;
      while (next < horizon && guard++ < 3000) {
        try { make(next); } catch (e) {}
        next += minGap + Math.random() * (maxGap - minGap);
      }
    }
    fill();
    const id = setInterval(fill, 500);
    return function stop() { alive = false; clearInterval(id); };
  }

  /* حركة بطيئة عشوائية بزخم لمعامل صوتي، مجدولة على ساعة الـAudioContext.
     بنحجز سلسلة ramps طويلة (دقايق) وبنزوّد عليها بشكل دوري. */
  function drift(param, base, spread, minDur, maxDur) {
    let t = now();
    let cur = base;
    let alive = true;
    function chain(n) {
      if (!alive || !ctx) return;
      for (let i = 0; i < n; i++) {
        const dur = minDur + Math.random() * (maxDur - minDur);
        cur = Math.max(base - spread, Math.min(base + spread, cur + (Math.random() * 2 - 1) * spread * 0.45));
        try { param.linearRampToValueAtTime(Math.max(0.0001, cur), t + dur); } catch (e) {}
        t += dur;
      }
    }
    chain(30);
    const id = setInterval(() => {
      if (!alive) return;
      if (t < now() - 0.5) t = now();
      if (t < now() + 45) chain(12);
    }, 2000);
    return function stop() { alive = false; clearInterval(id); };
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

  /* نبضات ثنائية الأذن: نغمتان بينهم فرق ثابت، واحدة على الأذن اليمين
     وواحدة على الشمال. الفرق بينهم هو تردد النبض اللي بيتولد في المخ.
     النغمتان متوزعين بالتساوي حوالين التردد الحامل (carrier)، زي ما بتعمل
     أدوات SBaGen وGnaural، عشان النغمة المسموعة تفضل هي الحامل نفسها.
     الفصل بين القناتين مضمون بمدخلين منفصلين في الـChannelMerger. */
  function makeBinaural(sound, out) {
    const carrier = sound.carrier || sound.hz || 200;
    const beat = sound.beat || 10;
    const half = beat / 2;
    const merger = ctx.createChannelMerger(2);
    const g = gainNode(1);
    merger.connect(g); g.connect(out);
    const mk = (freq, channel) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, now());
      const ng = gainNode(0.5);
      o.connect(ng);
      ng.connect(merger, 0, channel);
      o.start();
      return { o, ng };
    };
    const left = mk(carrier - half, 0);
    const right = mk(carrier + half, 1);
    /* تدرّج اختياري في تردد النبض (زي تسلسلات Gnaural وSBaGen) */
    if (sound.beatTo) {
      const secs = sound.beatSec || 900;
      const t0 = now() + 0.3;
      const to = sound.beatTo;
      try {
        left.o.frequency.setValueAtTime(carrier - half, t0);
        right.o.frequency.setValueAtTime(carrier + half, t0);
        left.o.frequency.linearRampToValueAtTime(carrier - to / 2, t0 + secs);
        right.o.frequency.linearRampToValueAtTime(carrier + to / 2, t0 + secs);
      } catch (e) {}
    }
    return {
      gain: g,
      stop() {
        try { left.o.stop(now() + 0.05); right.o.stop(now() + 0.05); } catch (e) {}
        setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 300);
      }
    };
  }

  /* منحنى بيفتح ويقفل النغمة بنعومة (مش قطع مربع) عشان مايبقاش فيه نقر */
  const PULSE_CURVES = {};
  function pulseCurve(k) {
    if (PULSE_CURVES[k]) return PULSE_CURVES[k];
    const N = 2048;
    const c = new Float32Array(N);
    const t = Math.tanh(k);
    for (let i = 0; i < N; i++) {
      const x = (i / (N - 1)) * 2 - 1;
      c[i] = Math.tanh(k * x) / t;
    }
    PULSE_CURVES[k] = c;
    return c;
  }

  /* نبضات إيقاعية (isochronic): نغمة واحدة بتفتح وتقفل بمعدل ثابت،
     فبتتسمع على أي سماعة مش لازم ستيريو. القطع نفسه بيحصل جوه الرسم
     الصوتي بـLFO + Waveshaper، مش بمؤقت JS، فالنبض بيفضل منتظم
     والشاشة مقفولة. */
  function makeIsochronic(sound, out) {
    const carrier = sound.carrier || sound.hz || 240;
    const rate = sound.beat || sound.rate || 10;
    const depth = Math.min(0.95, Math.max(0.2, sound.depth == null ? 0.85 : sound.depth));
    const g = gainNode(1);
    g.connect(out);

    const osc = ctx.createOscillator();
    osc.type = sound.wave || 'sine';
    osc.frequency.setValueAtTime(carrier, now());

    const pulse = gainNode(1 - depth / 2);
    const soft = filter('lowpass', Math.min(7000, carrier * 8), 0.7);
    osc.connect(pulse); pulse.connect(soft); soft.connect(g);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(rate, now());
    const shaper = ctx.createWaveShaper();
    shaper.curve = pulseCurve(3.2);
    const depthGain = gainNode(depth / 2);
    lfo.connect(shaper); shaper.connect(depthGain); depthGain.connect(pulse.gain);

    if (sound.rateTo) {
      const secs = sound.beatSec || 900;
      const t0 = now() + 0.3;
      try {
        lfo.frequency.setValueAtTime(rate, t0);
        lfo.frequency.linearRampToValueAtTime(sound.rateTo, t0 + secs);
      } catch (e) {}
    }

    osc.start(); lfo.start();
    return {
      gain: g,
      stop() {
        try { osc.stop(now() + 0.05); lfo.stop(now() + 0.05); } catch (e) {}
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

  /* ---------- أصوات الطبيعة (توليد إجرائي + منظر حي) ---------- */
  function makeNature(kind, out) {
    const stops = [];
    const nodes = [];
    const g = gainNode(1);
    g.connect(out);

    function addNoise(kindName, filtType, freq, q, vol) {
      const src = noiseSource(kindName);
      const f = filter(filtType, freq, q);
      const gg = gainNode(vol);
      src.connect(f); f.connect(gg); gg.connect(g);
      src.start();
      nodes.push(src, gg);
      return { src, f, gg };
    }

    function addLfo(rate, depth, target, base) {
      const osc = ctx.createOscillator();
      osc.frequency.value = rate;
      const gg = gainNode(depth);
      osc.connect(gg); gg.connect(target);
      if (base != null) target.value = base;
      osc.start();
      nodes.push(osc, gg);
      return osc;
    }

    if (kind === 'rain') {
      addNoise('white', 'highpass', 900, 0.7, 0.34);
      const band = addNoise('white', 'bandpass', 2600, 0.8, 0.26);
      stops.push(drift(band.f.frequency, 2600, 1100, 4, 11));
      stops.push(drift(band.gg.gain, 0.26, 0.10, 3, 8));
      const bed = addNoise('pink', 'lowpass', 700, 0.6, 0.16);
      stops.push(drift(bed.gg.gain, 0.16, 0.06, 6, 14));
      const drops = gainNode(0.85); drops.connect(g); nodes.push(drops);
      stops.push(drift(drops.gain, 0.85, 0.35, 5, 13));
      stops.push(grainScheduler(0.05, 0.22, (t) => burstAt(t, {
        freq: 1100 + Math.random() * 2600, q: 5 + Math.random() * 4,
        dur: 0.035 + Math.random() * 0.07, vol: 0.07 + Math.random() * 0.10, dest: drops
      })));
      stops.push(grainScheduler(1.4, 4.2, (t) => burstAt(t, {
        freq: 500 + Math.random() * 400, q: 1.1, dur: 0.35 + Math.random() * 0.3,
        vol: 0.10 + Math.random() * 0.08, dest: drops
      })));
    } else if (kind === 'ocean') {
      const wave = addNoise('brown', 'lowpass', 420, 0.6, 0.62);
      addLfo(0.072, 0.34, wave.gg.gain, 0.55);
      addLfo(0.031, 0.18, wave.gg.gain, null);
      stops.push(drift(wave.f.frequency, 420, 170, 9, 20));
      const surf = addNoise('white', 'bandpass', 1700, 0.7, 0.13);
      addLfo(0.072, 0.11, surf.gg.gain, 0.13);
      const sub = ctx.createOscillator();
      sub.type = 'sine'; sub.frequency.value = 62;
      const subG = gainNode(0.10);
      sub.connect(subG); subG.connect(g); sub.start();
      nodes.push(sub, subG);
      addLfo(0.072, 0.07, subG.gain, 0.10);
      stops.push(grainScheduler(0.6, 2.6, (t) => burstAt(t, {
        noise: 'white', freq: 2200 + Math.random() * 2500, q: 1.6,
        dur: 0.25 + Math.random() * 0.4, vol: 0.02 + Math.random() * 0.045, dest: g
      })));
    } else if (kind === 'fire') {
      const roar = addNoise('brown', 'lowpass', 620, 0.7, 0.5);
      stops.push(drift(roar.gg.gain, 0.5, 0.16, 3, 9));
      stops.push(drift(roar.f.frequency, 620, 220, 4, 10));
      const hiss = addNoise('pink', 'highpass', 1800, 0.6, 0.06);
      stops.push(drift(hiss.gg.gain, 0.06, 0.03, 5, 12));
      const crack = gainNode(1); crack.connect(g); nodes.push(crack);
      stops.push(grainScheduler(0.03, 0.16, (t) => burstAt(t, {
        freq: 1500 + Math.random() * 3200, q: 3 + Math.random() * 3,
        dur: 0.012 + Math.random() * 0.03, vol: 0.06 + Math.random() * 0.14, dest: crack
      })));
      stops.push(grainScheduler(0.7, 3.4, (t) => burstAt(t, {
        freq: 260 + Math.random() * 340, q: 1.3,
        dur: 0.18 + Math.random() * 0.25, vol: 0.10 + Math.random() * 0.16, dest: crack
      })));
    } else if (kind === 'wind') {
      const w = addNoise('brown', 'lowpass', 500, 0.6, 0.72);
      addLfo(0.06, 0.30, w.gg.gain, 0.5);
      addLfo(0.043, 240, w.f.frequency, 480);
      stops.push(drift(w.gg.gain, 0.55, 0.18, 6, 16));
      stops.push(drift(w.f.frequency, 500, 200, 7, 18));
      const whistle = addNoise('white', 'bandpass', 1100, 6, 0.07);
      addLfo(0.09, 0.05, whistle.gg.gain, 0.07);
      stops.push(drift(whistle.f.frequency, 1100, 420, 5, 14));
    } else if (kind === 'stream') {
      const s = addNoise('white', 'bandpass', 1800, 0.9, 0.36);
      addLfo(0.8, 0.09, s.gg.gain, 0.34);
      addLfo(1.6, 0.05, s.gg.gain, null);
      stops.push(drift(s.f.frequency, 1800, 500, 4, 12));
      addNoise('pink', 'highpass', 2500, 0.7, 0.10);
      stops.push(grainScheduler(0.25, 1.1, (t) => burstAt(t, {
        freq: 900 + Math.random() * 1800, q: 3,
        dur: 0.06 + Math.random() * 0.1, vol: 0.02 + Math.random() * 0.05, dest: g
      })));
    } else if (kind === 'forest' || kind === 'night') {
      const low = addNoise('pink', 'lowpass', 1400, 0.6, 0.24);
      addLfo(0.05, 0.07, low.gg.gain, 0.22);
      stops.push(drift(low.gg.gain, 0.24, 0.08, 8, 20));
      if (kind === 'forest') {
        stops.push(grainScheduler(0.9, 3.4, (t) => {
          const o = ctx.createOscillator();
          const gg = gainNode(0);
          o.type = 'sine';
          const f0 = 1700 + Math.random() * 1500;
          o.frequency.setValueAtTime(f0, t);
          o.frequency.exponentialRampToValueAtTime(f0 * (1.15 + Math.random() * 0.5), t + 0.09);
          o.connect(gg); gg.connect(g);
          gg.gain.setValueAtTime(0, t);
          gg.gain.linearRampToValueAtTime(0.075, t + 0.02);
          gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
          o.start(t); o.stop(t + 0.22);
        }));
      } else {
        stops.push(grainScheduler(0.45, 1.3, (t) => {
          const o = ctx.createOscillator();
          const gg = gainNode(0);
          o.type = 'sine';
          o.frequency.value = 4100 + Math.random() * 800;
          o.connect(gg); gg.connect(g);
          for (let i = 0; i < 3; i++) {
            const st = t + i * 0.055;
            gg.gain.setValueAtTime(0, st);
            gg.gain.linearRampToValueAtTime(0.045, st + 0.008);
            gg.gain.exponentialRampToValueAtTime(0.0001, st + 0.03);
          }
          o.start(t); o.stop(t + 0.32);
        }));
      }
    } else if (kind === 'bowl' || kind === 'bells') {
      const baseF = kind === 'bowl' ? 196 : 523;
      const ring = (t) => {
        const partials = kind === 'bowl' ? [1, 2.76, 5.4] : [1, 2, 3, 4.2];
        partials.forEach((pp, i) => {
          const o = ctx.createOscillator();
          const gg = gainNode(0);
          o.type = 'sine';
          o.frequency.value = baseF * pp;
          o.connect(gg); gg.connect(g);
          const vol = 0.2 / (i + 1.4);
          gg.gain.setValueAtTime(0, t);
          gg.gain.linearRampToValueAtTime(vol, t + 0.012);
          gg.gain.exponentialRampToValueAtTime(0.0001, t + 7);
          o.start(t); o.stop(t + 7.4);
        });
      };
      stops.push(grainScheduler(kind === 'bowl' ? 9 : 5, kind === 'bowl' ? 16 : 10, ring));
    } else if (kind === 'thunder') {
      const low = addNoise('brown', 'lowpass', 260, 0.6, 0.45);
      addLfo(0.03, 0.25, low.gg.gain, 0.35);
      addNoise('white', 'highpass', 3000, 0.7, 0.04);
      stops.push(grainScheduler(7, 18, (t) => {
        const gg = gainNode(0);
        const src = noiseSource('brown');
        const f = filter('lowpass', 180, 0.8);
        src.connect(f); f.connect(gg); gg.connect(g);
        gg.gain.setValueAtTime(0, t);
        gg.gain.linearRampToValueAtTime(0.8, t + 0.35);
        gg.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);
        src.start(t); src.stop(t + 3.6);
      }));
    } else {
      addNoise('pink', 'lowpass', 1200, 0.6, 0.3);
    }

    return {
      gain: g,
      stop() {
        stops.forEach((f) => { try { f(); } catch (e) {} });
        nodes.forEach((n) => { try { n.stop && n.stop(now() + 0.05); } catch (e) {} });
        setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 400);
      }
    };
  }

  /* ---------- ريفيرب مولّد (من ضوضاء بتخفت، من غير أي ملف) ---------- */
  const irCache = {};
  function reverbIR(secs) {
    init();
    const key = 'ir' + secs;
    if (irCache[key]) return irCache[key];
    const sr = ctx.sampleRate;
    const len = Math.max(1, Math.floor(sr * secs));
    const buf = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, 2.6);
        const n = Math.random() * 2 - 1;
        lp += 0.35 * (n - lp);
        d[i] = lp * env;
      }
    }
    irCache[key] = buf;
    return buf;
  }

  /* ---------- نظرية موسيقية عبر tonal (MIT) ----------
     السلالم والمقامات وتحويل النوتة لتردد كلها من tonal، مش أرقام يدوية. */
  const PENTA_FALLBACK = [0, 2, 4, 7, 9];
  function tonal() { return (typeof window !== 'undefined' && window.Tonal) || null; }

  function scaleSteps(scaleName) {
    const T = tonal();
    if (T && T.Scale && T.Interval) {
      try {
        const sc = T.Scale.get(scaleName);
        if (sc && sc.intervals && sc.intervals.length) {
          const out = sc.intervals.map((iv) => T.Interval.semitones(iv));
          if (out.every((x) => typeof x === 'number')) return out;
        }
      } catch (e) {}
    }
    return PENTA_FALLBACK;
  }

  function rootMidi(root) {
    const T = tonal();
    if (T && T.Note && T.Note.midi) {
      try { const m = T.Note.midi(root); if (typeof m === 'number') return m; } catch (e) {}
    }
    return 50; /* D3 */
  }

  function midiFreq(m) {
    const T = tonal();
    if (T && T.Note && T.Note.fromMidi && T.Note.freq) {
      try {
        const f = T.Note.freq(T.Note.fromMidi(m));
        if (typeof f === 'number' && f > 0) return f;
      } catch (e) {}
    }
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  /* درجة سلم رقم step من الجذر root (اسم نوتة زي D3) */
  function scaleFreq(root, scaleName, step) {
    const steps = scaleSteps(scaleName);
    const oct = Math.floor(step / steps.length);
    const semi = steps[((step % steps.length) + steps.length) % steps.length];
    return midiFreq(rootMidi(root) + semi + oct * 12);
  }

  function makeMusic(sound, out) {
    const g = gainNode(1);
    g.connect(out);
    const conv = ctx.createConvolver();
    conv.buffer = reverbIR(sound.irSec || 5.5);
    const wetLp = filter('lowpass', 3600, 0.6);
    const wet = gainNode(sound.wet == null ? 0.5 : sound.wet);
    conv.connect(wetLp); wetLp.connect(wet); wet.connect(g);
    const dry = gainNode(1); dry.connect(g);

    const root = sound.root || 'D3';
    const scaleName = sound.scale || 'D major pentatonic';
    const stops = [];
    const nodes = [conv, wet, dry, g];

    /* الباد: طبقات نغمية بتطلع ببطء */
    if (sound.notesOnly !== true) {
      const padG = gainNode(0.0001);
      const padF = filter('lowpass', 850, 0.7);
      padG.connect(padF); padF.connect(dry); padF.connect(conv);
      [0, 2, 4, 9].forEach((st, i) => {
        const f = scaleFreq(root, scaleName, st);
        const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
        const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 1.0016;
        const og = gainNode(0.16 / (i + 1));
        o.connect(og); o2.connect(og); og.connect(padG);
        o.start(); o2.start();
        nodes.push(o, o2, og);
      });
      const t0 = now();
      padG.gain.setValueAtTime(0.0001, t0);
      padG.gain.linearRampToValueAtTime(0.5, t0 + 9);
      nodes.push(lfo(0.028, 240, padF.frequency, 850));
      nodes.push(lfo(0.019, 0.09, padG.gain, null));
    }

    /* نغمات شبيهة بالبيانو، مجدولة على ساعة الصوت */
    if (sound.padOnly !== true) {
      const note = (t) => {
        const step = Math.floor(Math.random() * 10);
        const freq = scaleFreq(root, scaleName, step + 5);
        const vel = 0.09 + Math.random() * 0.10;
        const dur = 2.4 + Math.random() * 2.4;
        const car = ctx.createOscillator(); car.type = 'sine'; car.frequency.value = freq;
        const mod = ctx.createOscillator(); mod.type = 'sine'; mod.frequency.value = freq * 2.004;
        const modG = gainNode(freq * 1.4);
        mod.connect(modG); modG.connect(car.frequency);
        const ng = gainNode(0);
        car.connect(ng); ng.connect(dry); ng.connect(conv);
        ng.gain.setValueAtTime(0, t);
        ng.gain.linearRampToValueAtTime(vel, t + 0.012);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        modG.gain.setValueAtTime(freq * 1.4, t);
        modG.gain.exponentialRampToValueAtTime(freq * 0.05, t + 0.5);
        car.start(t); mod.start(t);
        car.stop(t + dur + 0.1); mod.stop(t + dur + 0.1);
        setTimeout(() => { try { ng.disconnect(); } catch (e) {} }, Math.max(0, (t - now() + dur + 0.4)) * 1000);
      };
      stops.push(grainScheduler(sound.gapMin || 2.4, sound.gapMax || 7, note));
    }

    return {
      gain: g,
      stop() {
        stops.forEach((f) => { try { f(); } catch (e) {} });
        nodes.forEach((n) => { try { n.stop && n.stop(now() + 0.05); } catch (e) {} });
        setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 400);
      }
    };
  }

  /* ---------- أوعية غنائية بتركيب modal ---------- */
  const BOWL_RATIOS = [1, 2.03, 2.76, 3.94, 5.42, 6.79];
  function makeModal(sound, out) {
    const g = gainNode(1);
    g.connect(out);
    const conv = ctx.createConvolver();
    conv.buffer = reverbIR(6);
    const wet = gainNode(0.45);
    conv.connect(wet); wet.connect(g);
    const dry = gainNode(1); dry.connect(g);
    const bowlScale = sound.scale || 'D minor pentatonic';
    const roots = sound.roots || scaleSteps(bowlScale).map(
      (semi) => midiFreq(rootMidi(sound.root || 'C3') + semi)
    );

    function strike(t) {
      const base = roots[Math.floor(Math.random() * roots.length)];
      const vel = 0.16 + Math.random() * 0.12;
      burstAt(t, { freq: 1400 + Math.random() * 900, q: 1.4, dur: 0.05, vol: vel * 0.4, dest: g });
      BOWL_RATIOS.forEach((r, i) => {
        const f = base * r;
        const dec = Math.max(2.5, (13 - i * 1.7) * (0.8 + Math.random() * 0.5));
        const amp = vel / (1 + i * 0.85);
        [-0.45, 0.45].forEach((cents) => {
          const o = ctx.createOscillator();
          o.type = 'sine';
          o.frequency.value = f * (1 + cents / 100);
          const og = gainNode(0);
          o.connect(og); og.connect(dry); og.connect(conv);
          og.gain.setValueAtTime(0, t);
          og.gain.linearRampToValueAtTime(amp / 2, t + 0.02 + i * 0.004);
          og.gain.exponentialRampToValueAtTime(0.0001, t + dec);
          o.start(t); o.stop(t + dec + 0.15);
          setTimeout(() => { try { og.disconnect(); } catch (e) {} }, Math.max(0, (t - now() + dec + 0.4)) * 1000);
        });
      });
    }

    const stops = [grainScheduler(sound.gapMin || 20, sound.gapMax || 40, strike)];
    return {
      gain: g,
      stop() {
        stops.forEach((f) => { try { f(); } catch (e) {} });
        setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 600);
      }
    };
  }

  /* ---------- تسجيلات حقيقية (CC0 / ملك عام) ---------- */
  const sampleCache = {};
  function loadSample(url) {
    if (sampleCache[url]) return sampleCache[url];
    const pr = fetch(url)
      .then((r) => r.arrayBuffer())
      .then((buf) => new Promise((res, rej) => ctx.decodeAudioData(buf, res, rej)));
    sampleCache[url] = pr;
    return pr;
  }

  function makeSample(sound, out) {
    const g = gainNode(1);
    g.connect(out);
    let stopped = false;
    let stopTimer = null;
    const src = ctx.createBufferSource();
    src.loop = !sound.xfade;

    if (!sound.xfade) {
      loadSample(sound.url).then((buf) => {
        if (stopped || !buf) return;
        src.buffer = buf;
        src.connect(g);
        try { src.start(); } catch (e) {}
      }).catch(() => {});
    } else {
      /* لوب بـcrossfade: بنركب نسختين متتاليتين بنفس الطول، وكل واحدة
         بتطلع وهي داخلة على اللي بعدها، فمكان الوصل مش مسموع.
         الجدولة على ساعة الـAudioContext، والمؤقت بس بيحجز لقدام. */
      loadSample(sound.url).then((buf) => {
        if (stopped || !buf) return;
        const xf = Math.min(sound.xfade, Math.max(0.5, buf.duration * 0.25));
        const period = Math.max(1, buf.duration - xf);
        let nextAt = now() + 0.15;
        const make = (at) => {
          const s2 = ctx.createBufferSource();
          s2.buffer = buf;
          const sg = gainNode(0.0001);
          s2.connect(sg); sg.connect(g);
          sg.gain.setValueAtTime(0.0001, at);
          sg.gain.linearRampToValueAtTime(1, at + xf);
          sg.gain.setValueAtTime(1, at + period);
          sg.gain.linearRampToValueAtTime(0.0001, at + period + xf);
          s2.start(at);
          s2.stop(at + period + xf + 0.1);
          setTimeout(() => { try { sg.disconnect(); } catch (e) {} },
            Math.max(0, (at - now() + period + xf + 0.6)) * 1000);
        };
        make(nextAt);
        const id = setInterval(() => {
          if (stopped || !ctx || ctx.state !== 'running') return;
          if (nextAt < now() - period) nextAt = now() + 0.15;
          let guard = 0;
          while (nextAt < now() + 12 && guard++ < 8) { nextAt += period; make(nextAt); }
        }, 800);
        stopTimer = () => clearInterval(id);
      }).catch(() => {});
    }

    return {
      gain: g,
      stop() {
        stopped = true;
        if (stopTimer) { try { stopTimer(); } catch (e) {} }
        try { src.stop(now() + 0.05); } catch (e) {}
        setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 400);
      }
    };
  }

  /* ---------- منظم تنفس (breath pacer) ----------
     نغمة ناعمة مختلفة لكل مرحلة، مجدولة على ساعة الـAudioContext
     عشان تفضل شغالة والشاشة مقفولة. الواجهة بتقرأ الحالة من pacerInfo(). */
  let pacerState = null;
  const PACER_TONES = {
    in: { f: 392, f2: 466, g: 0.14, dur: 0.9 },
    out: { f: 330, f2: 262, g: 0.14, dur: 0.9 },
    hold: { f: 294, f2: null, g: 0.10, dur: 0.55 },
    hold2: { f: 196, f2: null, g: 0.09, dur: 0.55 },
    fin: { f: 466, f2: null, g: 0.12, dur: 0.26 },
    fout: { f: 349, f2: null, g: 0.12, dur: 0.26 },
    deep: { f: 147, f2: null, g: 0.10, dur: 1.8 },
    peak: { f: 523, f2: null, g: 0.11, dur: 0.7 }
  };

  function makePacer(sound, out) {
    const g = gainNode(1);
    g.connect(out);
    const steps = (sound.steps || []).filter((s) => s && s.d > 0);
    const cycle = steps.reduce((a, s) => a + s.d, 0) || 1;
    const maxCycles = sound.cycles || 0;
    const level = sound.level == null ? 1 : sound.level;
    /* مقاطع الكلام المسجّلة لكل مرحلة: بتتحمّل مرة واحدة وبتتجدول
       على ساعة الصوت زي النغمة بالظبط */
    const vmap = sound.voice || {};
    const vbuf = {};
    Object.keys(vmap).forEach((ph) => {
      loadSample(vmap[ph]).then((b) => { if (b) vbuf[ph] = b; }).catch(() => {});
    });
    const voiceGain = sound.voiceGain == null ? 0.95 : sound.voiceGain;
    /* جملة إضافية بتتكرر كل كام دورة (زي «استرخي» في التأمل الموجّه) */
    const cue = sound.cue && sound.cue.url ? sound.cue : null;
    let cueBuf = null;
    if (cue) loadSample(cue.url).then((b) => { cueBuf = b; }).catch(() => {});
    let alive = true;
    let t = sound.startAt && sound.startAt > now() ? sound.startAt : now() + 0.35;
    const st = { t0: t, steps, cycle, maxCycles, done: false, cyclesDone: 0 };
    let i = 0;
    let cyc = 0;

    function tone(at, phase, stepDur) {
      const tn = PACER_TONES[phase] || PACER_TONES.hold;
      /* النغمة بتكمل معظم المرحلة (مش بليب لحظي)، عشان تقدر تتنفس
         وعينك مقفولة من غير ما تبص على الشاشة */
      const dur = Math.min(stepDur * 0.92, 8);
      const gPeak = Math.max(0.0002, tn.g * level);
      const atk = Math.min(0.3, dur * 0.3);
      const rel = Math.min(0.45, dur * 0.3);
      const o = ctx.createOscillator();
      o.type = 'sine';
      const env = gainNode(0.0001);
      o.frequency.setValueAtTime(tn.f, at);
      if (tn.f2) o.frequency.linearRampToValueAtTime(tn.f2, at + dur);
      env.gain.setValueAtTime(0.0001, at);
      env.gain.linearRampToValueAtTime(gPeak, at + atk);
      env.gain.setValueAtTime(gPeak, at + Math.max(atk, dur - rel));
      env.gain.linearRampToValueAtTime(0.0001, at + dur);
      o.connect(env);
      env.connect(g);
      o.start(at);
      o.stop(at + dur + 0.05);
      setTimeout(() => { try { env.disconnect(); } catch (e) {} },
        Math.max(0, (at - now() + dur + 0.4)) * 1000);
    }

    function playBufAt(at, b, gainMul) {
      if (!b || gainMul <= 0) return;
      const s = ctx.createBufferSource();
      s.buffer = b;
      const gv = gainNode(gainMul);
      s.connect(gv);
      gv.connect(voiceBus || g);
      s.start(at);
      duckFor(at, b.duration);
      setTimeout(() => { try { gv.disconnect(); } catch (e) {} },
        Math.max(0, (at - now() + b.duration + 0.4)) * 1000);
    }
    function voiceAt(at, phase) { playBufAt(at, vbuf[phase], voiceGain); }

    function fill() {
      if (!alive || !ctx || ctx.state !== 'running') return;
      if (t < now() - 0.5) t = now() + 0.05;
      let guard = 0;
      while (t < now() + 12 && guard++ < 400) {
        if (maxCycles && cyc >= maxCycles) { st.done = true; return; }
        const s = steps[i % steps.length];
        if (cue && cueBuf && i % steps.length === 0 && cyc > 0 && cyc % (cue.every || 4) === 0) {
          playBufAt(t, cueBuf, 0.95);
        }
        voiceAt(t, s.phase);
        tone(t, s.phase, s.d);
        t += s.d;
        i++;
        if (i % steps.length === 0) { cyc++; st.cyclesDone = cyc; }
      }
    }
    fill();
    const id = setInterval(fill, 500);
    pacerState = st;
    return {
      gain: g,
      stop() {
        alive = false;
        clearInterval(id);
        if (pacerState === st) pacerState = null;
        setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 400);
      }
    };
  }

  /* ---------- مقطع صوتي واحد (كلام مسجّل) ---------- */
  function makeClip(sound, out) {
    const g = gainNode(1);
    g.connect(voiceBus || out);
    let stopped = false;
    let src = null;
    loadSample(sound.url).then((buf) => {
      if (stopped || !buf) return;
      src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(g);
      const at = sound.at && sound.at > now() ? sound.at : now() + 0.05;
      src.start(at);
      duckFor(at, buf.duration);
    }).catch(() => {});
    return {
      gain: g,
      stop() {
        stopped = true;
        if (src) { try { src.stop(now() + 0.05); } catch (e) {} }
        setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 350);
      }
    };
  }

  /* ---------- بناء طبقة من وصف صوت ---------- */
  function build(sound, out) {
    switch (sound.kind) {
      case 'tone': return makeTone(sound, out);
      case 'binaural': return makeBinaural(sound, out);
      case 'isochronic': return makeIsochronic(sound, out);
      case 'music': return makeMusic(sound, out);
      case 'modal': return makeModal(sound, out);
      case 'sample': return makeSample(sound, out);
      case 'pacer': return makePacer(sound, out);
      case 'clip': return makeClip(sound, out);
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
    suspend, unsuspend, noiseBuffer, fadeOutIn, resetMaster, currentTime, reverbIR,
    pacerInfo: () => pacerState,
    getDuck: () => (duck ? duck.gain.value : 1),
    duck: (sec) => duckFor(now() + 0.02, sec || 1.5),
    clipDuration: (url) => loadSample(url).then((b) => (b ? b.duration : 0)).catch(() => 0)
  };
})();
