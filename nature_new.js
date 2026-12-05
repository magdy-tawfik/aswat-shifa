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
     بنحجز لقدام ٣ ثواني، فالصوت بيفضل منتظم حتى لو الشاشة مقفولة والـJS اتبطأ. */
  function grainScheduler(minGap, maxGap, make) {
    let next = now() + 0.05;
    let alive = true;
    function fill() {
      if (!alive || !ctx || ctx.state !== 'running') return;
      const horizon = now() + 3;
      let guard = 0;
      while (next < horizon && guard++ < 400) {
        try { make(next); } catch (e) {}
        next += minGap + Math.random() * (maxGap - minGap);
      }
    }
    fill();
    const id = setInterval(fill, 700);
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
    chain(24);
    const id = setInterval(() => { if (alive && t < now() + 20) chain(12); }, 4000);
    return function stop() { alive = false; clearInterval(id); };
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

