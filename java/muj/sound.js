/* Sounds and music, all made with Web Audio. Nothing exists before the first key or tap. */
{
  let ctx, out, noise, wanted = null, playing = null
  const last = {}
  const free = (src, ...rest) => { src.onended = () => [src, ...rest].forEach(n => n.disconnect()) }

  // One soft note: f Hz (sliding to f2) at time t for d seconds
  const note = (f, t, d, v = .1, type = 'triangle', f2 = f, to = out) => {
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + d)
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d)
    o.connect(g).connect(to); free(o, g); o.start(t); o.stop(t + d + .02)
  }
  const hiss = (t, d, v = .1, f = 1200, to = out) => {
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain()
    s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d)
    s.connect(b).connect(g).connect(to); free(s, b, g); s.start(t, Math.random() * .5, d + .02)
  }

  // Loops of 32 half beats. Numbers are semitones above A3 (lead) and A2 (bass), '.' is a rest.
  const tune = s => s.trim().split(/\s+/).map(n => n === '.' ? null : +n)
  const songs = {
    day: { bpm: 104, v: .05, type: 'triangle', hat: 4,
      lead: tune('3 . 7 10 . 7 12 . 10 . 7 . 5 7 . . 3 . 5 8 . 12 10 . 8 . 7 5 3 . . .'),
      bass: tune('3 . . 10 . . 3 . 0 . . 7 . . 0 . 8 . . 3 . . 8 . -2 . . 5 . . -2 .') },
    night: { bpm: 66, v: .045, type: 'sine', hat: 0,
      lead: tune('12 . . 7 . . 3 . . . 5 . 7 . . . 10 . . 8 . . 3 . . . 2 . . . . .'),
      bass: tune('0 . . . 7 . . . -4 . . . 3 . . . 1 . . . 8 . . . -5 . . . 2 . . .') },
    sneak: { bpm: 92, v: .045, type: 'triangle', hat: 8,
      lead: tune('. . 12 . . 11 . . . . 8 . 7 . . . . . 12 . . 13 . . . 11 . 8 . . . .'),
      bass: tune('0 . 0 . 3 . 2 . 0 . 0 . -4 . -1 . 0 . 0 . 3 . 5 . 6 . 5 . 2 . -1 .') },
    fest: { bpm: 126, v: .045, type: 'square', hat: 2, kick: 1,
      lead: tune('0 . 3 0 5 . 7 . 10 . 7 5 . 3 5 . 0 . 3 5 7 . 12 . 10 7 . 5 3 . 2 .'),
      bass: tune('0 0 . 0 0 . 0 7 -4 -4 . -4 -4 . -4 3 5 5 . 5 5 . 5 0 -2 -2 . -2 -2 . 2 -2') },
  }
  const stop = () => {
    if (!playing) return
    const { timer, bus } = playing, t = ctx.currentTime
    playing = null; clearInterval(timer)
    bus.gain.cancelScheduledValues(t); bus.gain.setTargetAtTime(0, t, .06)
    setTimeout(() => bus.disconnect(), 500)
  }
  const start = () => {
    if (!ctx || !sound.on || playing?.name === wanted) return
    stop()
    const s = songs[wanted]
    if (!s) return
    const bus = ctx.createGain(), half = 30 / s.bpm, hz = (n, base) => base * 2 ** (n / 12)
    // a low-pass keeps the square lead soft
    const soft = ctx.createBiquadFilter(); soft.frequency.value = 1800; soft.connect(bus); bus.connect(out)
    let i = 0, next = ctx.currentTime + .08
    const fill = () => {
      if (ctx.state !== 'running') return
      if (next < ctx.currentTime) next = ctx.currentTime + .05 // a sleeping tab must not replay what it missed
      for (; next < ctx.currentTime + .3; next += half, i = (i + 1) % 32) {
        const a = s.lead[i], b = s.bass[i]
        if (a !== null) note(hz(a, 220), next, half * 2.2, s.v, s.type, undefined, soft)
        if (b !== null) note(hz(b, 110), next, half * 1.8, s.v * 1.5, 'triangle', undefined, soft)
        if (s.hat && i % s.hat === s.hat / 2) hiss(next, .04, s.v * .6, 6000, bus)
        if (s.kick && i % 4 === 0) note(120, next, .14, .12, 'sine', 45, bus)
      }
    }
    playing = { name: wanted, bus, timer: setInterval(fill, 100) }
    fill()
  }

  const wake = () => {
    if (document.hidden || !sound.on) return
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return
      ctx = new AC(); out = ctx.createGain(); out.gain.value = .5; out.connect(ctx.destination)
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
    start()
  }
  for (const e of ['pointerup', 'click', 'keydown']) addEventListener(e, wake, { capture: true, passive: true })
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : wake() })

  // Plays f(now) when sound is allowed; the same effect cannot repeat within gap ms
  const fx = (name, gap, f) => arg => {
    const now = performance.now()
    if (!ctx || !sound.on || ctx.state !== 'running' || now - (last[name] ?? -1e9) < gap) return
    last[name] = now; f(ctx.currentTime + .005, arg)
  }
  const VOICE = { guard: 130, warden: 120, chaiwala: 150, senior: 160, friend: 195, me: 180, topper: 215, aunty: 260, singer: 290, girl1: 300, girl2: 320, girl3: 280, girl4: 335, boy1: 175, boy2: 205, boy3: 165, boy4: 190 }
  const woof = t => { note(420, t, .09, .16, 'sawtooth', 170); hiss(t, .07, .12, 900) }

  const sound = MUJ.sound = {
    on: true,
    set(on) { sound.on = !!on; if (on) wake(); else if (ctx) stop() },
    music(name) { wanted = songs[name] ? name : null; if (!ctx) return; if (wanted) start(); else stop() },
    step: fx('step', 110, t => hiss(t, .05, .2, 500 + Math.random() * 250)),
    talk: fx('talk', 200, (t, look) => {
      if (look === 'dog') return woof(t)
      const f = VOICE[look] || 200
      for (let i = 0; i < 3; i++) { const k = f * (.9 + Math.random() * .3); note(k, t + i * .065, .06, .07, 'triangle', k * 1.08) }
    }),
    good: fx('good', 100, t => [523, 659, 784, 1047].forEach((f, i) => note(f, t + i * .08, .22, .09))),
    bad: fx('bad', 100, t => { note(294, t, .2, .1, 'triangle', 262); note(220, t + .18, .35, .1, 'triangle', 165) }),
    dot: fx('dot', 100, t => { note(98, t, .45, .2, 'triangle', 70); note(104, t, .3, .08, 'square', 74) }),
    coin: fx('coin', 60, t => { note(988, t, .08, .07); note(1319, t + .07, .25, .07) }),
    door: fx('door', 100, t => { hiss(t, .16, .1, 350); note(130, t + .12, .12, .15, 'sine', 70) }),
    bark: fx('bark', 200, t => { woof(t); woof(t + .17) }),
    whistle: fx('whistle', 200, t => { for (let i = 0; i < 8; i++) note(i % 2 ? 2150 : 2000, t + i * .045, .06, .045, 'sine') }),
    click: fx('click', 30, t => note(700, t, .035, .07, 'triangle', 500)),
    bell: fx('bell', 200, t => [[740, .1], [1480, .04], [2035, .025]].forEach(([f, v]) => { note(f, t, 1.1, v, 'sine'); note(f, t + .35, 1.2, v, 'sine') })),
  }
}
