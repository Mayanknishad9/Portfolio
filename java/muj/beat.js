// BEAT: the whole soundtrack, synthesised live. The only sample file is voice.mp3 (one sprite, table below).
window.BEAT = (() => {
  // id: [start, length] in seconds inside voice.mp3
  const CLIPS = {
    jaldi: [0.08, 1.083], grout: [1.243, 1.198], krrish: [2.521, 1.399], bachcha: [4.0, 1.295], money: [5.375, 1.497],
    six7: [6.952, 1.096], cortisol: [8.128, 1.696], proxy: [9.903, 1.298], chai: [11.282, 1.289], paneer: [12.65, 1.024],
    reel: [13.754, 1.499], couple: [15.333, 1.163], gym: [16.576, 1.326], topper: [17.982, 1.401], id: [19.463, 1.498],
    kahan: [21.04, 1.197], dekh: [22.317, 1.098], pocha: [23.495, 1.299], parcel: [24.874, 1.495], package: [26.449, 1.4],
    fresher: [27.929, 1.5], wifi: [29.509, 1.4], cr: [30.989, 1.181], start: [32.25, 1.548], ten: [33.878, 1.054],
    c1: [35.012, 0.898], c2: [35.99, 0.842], c3: [36.912, 1.096], hero: [38.088, 1.399], present: [39.567, 1.146],
    over: [40.793, 0.982], best: [41.854, 1.021]
  };
  const ANNOUNCER = new Set(['start', 'ten', 'c1', 'c2', 'c3', 'hero', 'present', 'over', 'best']);
  const BPM = 128, S = 60 / BPM / 4, SWING = .14 * S, D = 62;
  const PENTA = [0, 3, 5, 7, 10], ROOT = [0, 0, -4, -2];
  const CHORD = [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-2, 2, 5]];
  const _ = null;
  const TUMBI = [
    [12, _, 12, 12, _, 15, _, 12, 17, _, 15, _, 12, _, 10, _],
    [12, _, 12, 12, _, 15, _, 12, 19, _, 17, _, 15, _, 12, _],
    [10, _, 10, 10, _, 12, _, 15, 17, _, 15, _, 12, _, 10, _],
    [12, _, 12, 14, _, 17, _, 19, 17, _, 14, 12, _, 10, 12, _]];
  const BELL = [
    [0, _, _, 0, _, _, 3, _, 5, _, _, 3, _, _, 0, _],
    [0, _, _, 0, _, _, 3, _, 7, _, _, 5, _, _, 3, _],
    [-4, _, _, -4, _, _, 0, _, 3, _, _, 0, _, _, -4, _],
    [-2, _, _, -2, _, _, 2, _, 5, _, _, 2, _, _, 3, 5]];
  // shehnai: step: [note, length in 16ths]
  const LEAD = [
    { 0: [12, 6], 6: [15, 2], 8: [17, 4], 12: [15, 4] },
    { 0: [19, 8], 8: [17, 2], 10: [15, 2], 12: [12, 4] },
    { 0: [10, 6], 6: [12, 2], 8: [15, 4], 12: [17, 4] },
    { 0: [19, 4], 4: [17, 4], 8: [14, 2], 10: [17, 2], 12: [12, 4] }];
  const BASS = { 0: [0, 3], 3: [0, 3], 6: [0, 4], 10: [12, 2], 12: [0, 2], 14: [-2, 2] };
  const DAGGA = { 0: 1, 3: .7, 6: .9, 11: .7, 14: .8 };
  const TILLI = { 2: .6, 4: 1, 5: .4, 7: .6, 8: .8, 10: .6, 12: 1, 13: .5, 15: .6 };

  let ctx, out, master, comp, duck, tape, tapeLp, tapeGain, shelf, fxBus, voiceBus, noiseBuf;
  let voice, loading, voiceShift = 0;
  let want = null, cur = null, lvl = 0, hero = false, hideTimer;
  let said = null, lastNormal = -9, stopEnd = 0;

  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const now = () => ctx.currentTime;
  const live = () => ctx && !document.hidden;
  const gain = (v, dest) => { const g = ctx.createGain(); g.gain.value = v; g.connect(dest); return g; };
  const filt = (type, f, q, dest) => {
    const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(dest); return b;
  };
  const shaper = (fn, dest) => {
    const w = ctx.createWaveShaper(), c = new Float32Array(2049);
    for (let i = 0; i < 2049; i++) c[i] = fn(i / 1024 - 1);
    w.curve = c; w.connect(dest); return w;
  };
  // Holds the automated value at t, then glides: no jump, so no click.
  const glide = (p, v, t, tc) => {
    p.cancelScheduledValues(t);
    p.setTargetAtTime(v, t, tc);
  };

  // ---- voices: every one stops itself and drops its nodes ----
  const run = (src, t, end, nodes) => {
    src.start(t); src.stop(end);
    src.onended = () => { src.disconnect(); nodes.forEach(n => n.disconnect()); };
  };
  function env(dest, t, dur, peak, a = .003, hold = 0) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    if (hold) g.gain.setValueAtTime(peak, t + a + hold);
    g.gain.exponentialRampToValueAtTime(.0005, t + a + hold + dur);
    g.gain.linearRampToValueAtTime(0, t + a + hold + dur + .005);
    g.connect(dest);
    return g;
  }
  function tone(dest, type, f0, t, dur, peak, o = {}) {
    const osc = ctx.createOscillator(), g = env(dest, t, dur, peak, o.a, o.hold);
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
    const nodes = [g];
    if (o.lp) { const f = filt(o.kind || 'lowpass', o.lp, o.q || 1, g); osc.connect(f); nodes.push(f); } else osc.connect(g);
    if (o.vib) {
      const l = ctx.createOscillator(), d = gain(0, osc.frequency);
      l.frequency.value = o.vib; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(f0 * (o.depth || .012), t + .15);
      l.connect(d); run(l, t, t + dur + (o.hold || 0) + .05, [d]);
    }
    run(osc, t, t + (o.a || .003) + (o.hold || 0) + dur + .01, nodes);
  }
  function hiss(dest, type, f, q, t, dur, peak, o = {}) {
    const src = ctx.createBufferSource(), g = env(dest, t, dur, peak, o.a || .001, o.hold), b = filt(type, f, q, g);
    src.buffer = noiseBuf; src.loop = true;
    if (o.to) { b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(o.to, t + dur); }
    src.connect(b);
    src.start(t, Math.random() * .8); src.stop(t + dur + (o.a || 0) + (o.hold || 0) + .02);
    src.onended = () => [src, b, g].forEach(n => n.disconnect());
  }

  const kick = (d, t, v) => { tone(d, 'sine', 150, t, .24, v, { to: 48, glide: .09 }); };
  const clap = (d, t, v) => {
    [0, .011, .022].forEach((o, i) => hiss(d, 'bandpass', 1500, 1.1, t + o, i < 2 ? .012 : .13, v));
  };
  const dagga = (d, t, v) => { tone(d, 'sine', 92, t, .2, v, { to: 128, glide: .13 }); hiss(d, 'lowpass', 500, 1, t, .04, v * .5); };
  const tilli = (d, t, v) => {
    tone(d, 'triangle', 470, t, .05, v * .7, { to: 390 });
    hiss(d, 'bandpass', 3200, 1.4, t, .035, v);
  };
  const tumbi = (d, m, t, v) => {
    tone(d, 'sawtooth', hz(m) * 1.03, t, .16, v, { to: hz(m), glide: .03, lp: 3200, q: 5 });
    tone(d, 'square', hz(m + 12), t, .05, v * .35);
  };
  const bell = (d, m, t, v) => {
    tone(d, 'square', hz(m), t, .22, v, { lp: hz(m) * 2.2, q: 1.2, kind: 'bandpass' });
    tone(d, 'square', hz(m) * 1.483, t, .13, v * .55, { lp: hz(m) * 2.6, q: 1.2, kind: 'bandpass' });
  };
  const shehnai = (d, m, t, len, v) => {
    const o = { to: hz(m), glide: .06, a: .025, hold: Math.max(.02, len - .11), vib: 6.2 };
    tone(d, 'sawtooth', hz(m - 1), t, .08, v, { ...o, lp: 1500, q: 1.6, kind: 'bandpass' });
    tone(d, 'square', hz(m - 1) * 1.004, t, .08, v * .5, { ...o, lp: 3000, q: 2.5, kind: 'bandpass' });
  };

  // ---- graph ----
  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = gain(BEAT.on ? 1 : 0, ctx.destination);
    // Final clamp: straight below .6, then bends and can never pass .88.
    out = shaper(x => { const a = Math.abs(x) * 2, y = a < .6 ? a : .6 + .28 * Math.tanh((a - .6) / .28); return Math.sign(x) * y; }, master);
    const half = gain(.5, out);
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .14;
    comp.connect(half);
    duck = gain(1, comp);
    shelf = filt('highshelf', 3500, 1, duck); shelf.gain.value = 0;
    tapeGain = gain(1, shelf);
    tapeLp = filt('lowpass', 19000, .5, tapeGain);
    tape = ctx.createDelay(.5); tape.delayTime.value = 0; tape.connect(tapeLp);
    fxBus = gain(.8, comp);
    voiceBus = gain(1.15, comp);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const n = noiseBuf.getChannelData(0);
    for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    setInterval(tick, 25);
    document.addEventListener('visibilitychange', () => {
      clearTimeout(hideTimer);
      // The audio clock freezes while suspended, so the scheduler picks up exactly where it was.
      if (document.hidden) {
        glide(master.gain, 0, now(), .01);
        hideTimer = setTimeout(() => ctx.suspend().catch(() => {}), 60);
      } else {
        ctx.resume().catch(() => {});
        glide(master.gain, BEAT.on ? 1 : 0, now(), .03);
      }
    });
  }

  function loadVoice() {
    if (voice || loading) return;
    loading = true;
    fetch('voice.mp3').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); })
      .then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no)))
      .then(b => {
        // Some decoders keep the mp3 encoder delay. Find the first sound and shift the table to match.
        const d = b.getChannelData(0); let i = 0;
        while (i < d.length && Math.abs(d[i]) < .02) i++;
        const shift = i / b.sampleRate - FIRST;
        voiceShift = shift > .01 && shift < .12 ? shift : 0;
        voice = b;
      })
      .catch(() => {}).then(() => { loading = false; });
  }
  const FIRST = 0.085; // first sound in the sprite, seconds

  // ---- sequencer ----
  // Layers: 0 soft kick + shaker, 1 dhol, 2 808, 3 claps + hard kick, 4 tumbi, 5 hats, 6 cowbell, 7 harmonium stabs, 8 shehnai
  const MIX = [.9, 1, .25, 1, .95, .9, 1.7, 2.4, .8];
  const audible = i => cur.name === 'menu' ? i === 0 || i === 4 || i === 7 : hero || i <= lvl;

  function startTrack(name) {
    const t = now() + .06, bus = gain(name === 'menu' ? .6 : 1, tape), pump = gain(1, bus);
    // tonal layers breathe with the kick; the 808 gets its own grit
    const layer = MIX.map((v, i) => gain(0, [2, 4, 6, 7, 8].includes(i) ? pump : bus));
    const grit = shaper(x => Math.tanh(x * 2.6) * .8, layer[2]);
    cur = { name, bus, pump, layer, grit, t0: t, n: 0 };
    MIX.forEach((v, i) => { layer[i].gain.value = audible(i) ? v : 0; });
    tick();
  }
  function stopTrack() {
    if (!cur) return;
    const { bus } = cur;
    glide(bus.gain, 0, now(), .012);
    setTimeout(() => bus.disconnect(), 200);
    cur = null;
  }
  const timeOf = n => cur.t0 + n * S;
  // Next 16th that has not sounded yet
  const next16 = () => Math.max(cur.t0, cur.t0 + Math.ceil((now() - cur.t0) / S) * S);
  const mixLayers = (t, tc = .012) => MIX.forEach((v, i) => glide(cur.layer[i].gain, audible(i) ? v : 0, t, tc));

  function tick() {
    if (!live() || !cur) return;
    const t = now();
    // After a long main-thread stall, skip what was missed instead of firing it all at once.
    while (timeOf(cur.n) < t - .03) cur.n++;
    while (timeOf(cur.n) < t + .12) { step(cur.n, timeOf(cur.n) + (cur.n % 2 ? SWING : 0)); cur.n++; }
  }

  function step(n, t) {
    const s = n % 16, bar = (n >> 4) % 4, L = cur.layer, key = D + (hero && cur.name === 'run' ? 2 : 0), menu = cur.name === 'menu';
    if (s % 4 === 0) {
      kick(L[0], t, .55);
      const p = cur.pump.gain;
      p.setValueAtTime(1, t); p.linearRampToValueAtTime(.5, t + .012); p.linearRampToValueAtTime(1, t + .2);
    }
    hiss(L[0], 'highpass', 6500, .7, t, s % 4 === 2 ? .06 : .03, s % 4 === 2 ? .2 : s % 2 ? .07 : .11);
    if (CHORD[bar] && (menu ? s === 0 || s === 6 : s % 4 === 2))
      CHORD[bar].forEach(c => tone(L[7], 'sawtooth', hz(key + c), t, menu ? .5 : .19, menu ? .19 : .3, { lp: menu ? 1100 : 3200, a: .008 }));
    const tu = TUMBI[bar][s];
    if (tu !== _ && !(menu && bar % 2)) tumbi(L[4], key + tu, t, s % 4 ? .5 : .65);
    if (menu) return;

    const fill = bar === 3 && s >= 12;
    if (DAGGA[s]) dagga(L[1], t, DAGGA[s]);
    if (TILLI[s] || fill) tilli(L[1], t, fill ? .8 : TILLI[s] * .8);
    if (fill) tilli(L[1], t + S / 2, .55);

    if (BASS[s]) {
      const [m, len] = BASS[s], f = hz(key - 24 + ROOT[bar] + m);
      tone(cur.grit, 'sine', f * 1.5, t, .08, .75, { to: f, glide: .035, hold: len * S - .09 });
    }

    if (s % 4 === 0) { kick(L[3], t, .55); hiss(L[3], 'highpass', 2500, .7, t, .008, .25); }
    if (s === 4 || s === 12) clap(L[3], t, 2.2);
    else if (hero && s % 4 === 2) clap(L[3], t, 1.3);

    if (s % 4 === 2) hiss(L[5], 'highpass', 8000, .8, t, .13, .5);
    else hiss(L[5], 'highpass', 9500, .8, t, .03, s % 2 ? .28 : .42);
    if (s === 7 || s === 15 || (hero && s % 4 === 3)) hiss(L[5], 'highpass', 9500, .8, t + S / 2, .025, .35);

    const b = BELL[bar][s];
    if (b !== _) bell(L[6], key + b, t, .8);
    const l = LEAD[bar][s];
    if (l) {
      shehnai(L[8], key + l[0], t, l[1] * S, .6);
      if (hero) shehnai(L[8], key + l[0] + 12, t, l[1] * S, .22);
    }
  }

  // Tape-stop: a growing delay slows playback, the filter closes, then the soft groove is back.
  function recordStop() {
    if (now() < stopEnd) return mixLayers(stopEnd);
    const t = now() + .005, d = tape.delayTime, f = tapeLp.frequency, g = tapeGain.gain;
    [d, f, g].forEach(p => p.cancelScheduledValues(t));
    d.setValueAtTime(0, t); d.linearRampToValueAtTime(.02, t + .1); d.linearRampToValueAtTime(.08, t + .2); d.linearRampToValueAtTime(.19, t + .33);
    f.setValueAtTime(9000, t); f.exponentialRampToValueAtTime(300, t + .33);
    g.setValueAtTime(1, t); g.setValueAtTime(1, t + .25); g.linearRampToValueAtTime(0, t + .34);
    d.setValueAtTime(0, t + .36); f.setValueAtTime(19000, t + .36);
    g.setValueAtTime(0, t + .37); g.linearRampToValueAtTime(1, t + .41);
    stopEnd = t + .42;
    mixLayers(t + .35, .001);
  }

  // ---- one-shots ----
  const climb = n => { n = Math.max(0, n | 0); if (n > 14) n = 10 + (n - 10) % 5; return PENTA[n % 5] + 12 * Math.floor(n / 5); };
  const arp = (notes, gap, type, v, dur, o) => { const t = now() + .005; notes.forEach((m, i) => tone(fxBus, type, hz(m), t + i * gap, dur, v, o)); };
  const FX = {
    bump(t) { tone(fxBus, 'sine', 170, t, .22, .9, { to: 45 }); hiss(fxBus, 'lowpass', 900, 1, t, .09, .7); tone(fxBus, 'square', 196, t + .03, .16, .18, { to: 98, lp: 1200 }); },
    boost(t) { [0, 5, 7, 12, 17, 19, 24].forEach((m, i) => tone(fxBus, 'sawtooth', hz(D + m), t + i * .035, .12, .28, { lp: 4000 })); hiss(fxBus, 'bandpass', 600, 1, t, .4, .5, { to: 7000, a: .05 }); },
    tick(t) { tone(fxBus, 'triangle', 1400, t, .035, .5, { to: 1100 }); },
    go(t) { [0, 7, 12, 15, 19].forEach(m => tone(fxBus, 'sawtooth', hz(D + m), t, .35, .2, { lp: 3500, hold: .08 })); kick(fxBus, t, .9); hiss(fxBus, 'highpass', 5000, .7, t, .6, .35); },
    win(t) {
      [[12, 0], [15, 1], [19, 2], [24, 3], [22, 5], [24, 6]].forEach(([m, i]) => {
        shehnai(fxBus, D + m - 12, t + i * .11, i === 6 ? .7 : .14, .6);
        tone(fxBus, 'triangle', hz(D + m), t + i * .11, .3, .3);
      });
      [0, 3, 6].forEach(i => { dagga(fxBus, t + i * .11, .8); clap(fxBus, t + i * .11, .5); });
    },
    lose(t) { [7, 6, 5, 4].forEach((m, i) => tone(fxBus, 'sawtooth', hz(D - 12 + m), t + i * .24, i === 3 ? .5 : .1, .5, { hold: .1, a: .02, lp: 1100, q: 3, to: hz(D - 12 + m - (i === 3 ? 3 : .3)), vib: i === 3 ? 5 : 0, depth: .03 })); },
    warden(t) { [[0, .1], [.2, .42]].forEach(([o, h]) => { tone(fxBus, 'sine', 2350, t + o, .05, .4, { a: .012, hold: h, vib: 32, depth: .05 }); tone(fxBus, 'sine', 2480, t + o, .05, .25, { a: .012, hold: h, vib: 29, depth: .05 }); hiss(fxBus, 'bandpass', 2600, 3, t + o, .05, .25, { a: .012, hold: h }); }); },
    bark(t) { [0, .19].forEach(o => { tone(fxBus, 'sawtooth', 420, t + o, .1, 1, { to: 190, a: .012, lp: 900, q: 2, kind: 'bandpass' }); hiss(fxBus, 'bandpass', 1100, 1.5, t + o, .08, .7, { a: .01 }); }); },
    sad(t) {
      // two bars of a falling minor phrase, felt-piano style
      [[19, 0], [17, .3], [15, .6], [14, .95], [12, 1.3], [0, 0], [7, .3], [-4, .6], [-5, .95], [0, 1.3], [-12, 1.3]].forEach(([m, o]) => {
        tone(fxBus, 'triangle', hz(D + m), t + o, o === 1.3 ? .7 : .55, .32);
        tone(fxBus, 'sine', hz(D + m + 12), t + o, .22, .1);
      });
    },
    whoosh(t) { hiss(fxBus, 'bandpass', 400, 1.2, t, .28, 1.5, { to: 3800, a: .07 }); }
  };

  const BEAT = {
    on: true,
    unlock() {
      try {
        if (!ctx) build();
        if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
        loadVoice();
        if (want && !cur) startTrack(want);
      } catch (e) { /* no Web Audio: the game stays silent */ }
    },
    play(name) {
      name = name === 'run' || name === 'menu' ? name : null;
      if (name === 'menu' && cur && cur.name === 'menu') return;
      want = name;
      if (!ctx) return;
      stopTrack();
      if (name) startTrack(name);
      glide(shelf.gain, name === 'run' && hero ? 4 : 0, now(), .03);
    },
    level(n) {
      n = Math.max(0, Math.min(8, Math.round(n) || 0));
      if (n === lvl) return;
      const was = lvl; lvl = n;
      if (!cur || cur.name !== 'run') return;
      if (!n && was && !hero) recordStop(); else mixLayers(next16());
    },
    hero(on) {
      on = !!on;
      if (on === hero) return;
      hero = on;
      if (!cur || cur.name !== 'run') return;
      const t = next16();
      mixLayers(t);
      glide(shelf.gain, on ? 4 : 0, t, .03);
      if (on) hiss(fxBus, 'highpass', 4500, .7, t, 1.1, .4);
    },
    hit(n) {
      if (!live()) return;
      let t = now() + .002;
      if (cur) {
        // next 16th, or the 32nd before it when that is over 60 ms away
        t = next16();
        if (t - now() > .06) t -= S / 2;
        t = Math.max(t, now() + .001);
      }
      const m = D + (hero ? 2 : 0) + 12 + climb(n);
      tumbi(fxBus, m, t, .42);
      tone(fxBus, 'sine', hz(m), t, .3, .4);
      tone(fxBus, 'triangle', hz(m + 7), t, .14, .16);
      tilli(fxBus, t, .55);
      tone(fxBus, 'sine', 190, t, .1, .5, { to: 80 });
    },
    coin(n) {
      if (!live()) return;
      const t = now() + .002, m = D + 24 + PENTA[((n | 0) % 5 + 5) % 5] + 12 * ((((n | 0) % 10 + 10) % 10) > 4);
      tone(fxBus, 'square', hz(m), t, .04, .1, { lp: 5000 });
      tone(fxBus, 'triangle', hz(m + 7), t + .04, .1, .22);
    },
    fx(name) { if (live() && Object.hasOwn(FX, name)) FX[name](now() + .005); },
    say(id) {
      if (!live() || !voice || !BEAT.on || !Object.hasOwn(CLIPS, id)) return false;
      const t = now(), big = ANNOUNCER.has(id), [at, len] = CLIPS[id];
      if (!big && t - lastNormal < .35) return false;
      const overBig = said && said.big && said.end > t;
      // A normal line never cuts the announcer: it plays quieter under it.
      if (said && said.end > t && (big || !said.big)) { glide(said.g.gain, 0, t, .01); try { said.src.stop(t + .06); } catch (e) { /* already over */ } }
      const src = ctx.createBufferSource(), g = gain(overBig && !big ? .5 : 1, voiceBus);
      src.buffer = voice; src.connect(g);
      src.start(t, at + voiceShift, len + .02);
      src.onended = () => { src.disconnect(); g.disconnect(); };
      if (!big) lastNormal = t;
      const end = Math.max(t + len, overBig && !big ? said.end : 0);
      if (!(overBig && !big)) said = { src, g, big, end: t + len };
      glide(duck.gain, .45, t, .015);
      duck.gain.setTargetAtTime(1, end, .07);
      return true;
    },
    beat() {
      if (!ctx || !cur) return 0;
      const p = (now() - (ctx.outputLatency || 0) - cur.t0) / (4 * S);
      return p < 0 ? 0 : p % 1;
    },
    set(on) { BEAT.on = !!on; if (ctx) glide(master.gain, BEAT.on ? 1 : 0, now(), .015); }
  };
  return BEAT;
})();
