const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const store = { get: k => { try { return localStorage[k] } catch {} }, set: (k, v) => { try { localStorage[k] = v } catch {} } }

/* Draws text rows as pixels: each letter is a key of `ink`, a dot is empty. */
function sprite(c, rows, ink, x = 0, y = 0) {
  rows.forEach((row, j) => [...row].forEach((k, i) => { if (ink[k]) { c.fillStyle = ink[k]; c.fillRect(x + i, y + j, 1, 1) } }))
}

/* Sound. Everything is made here with Web Audio, so there are no audio files. */
let audio, muted = store.get('sound') === 'off'
function note(freq, at = 0, length = .12, volume = .05, type = 'square') {
  audio ??= new AudioContext()
  if (audio.state === 'suspended') audio.resume()
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at
  o.type = type; o.frequency.value = freq
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + length)
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + length)
}
const beep = (...a) => { if (!muted) note(...a) }

/* A few petals fly out of every click on a control. */
addEventListener('click', e => {
  if (!e.target.closest('a, button') || calm || !e.clientX) return
  for (let i = 0; i < 8; i++) {
    const p = document.createElement('i'), a = i * Math.PI / 4
    p.className = 'petal'; p.style.cssText = `left:${e.clientX - 3}px;top:${e.clientY - 3}px;background:${i % 2 ? '#f5b041' : '#f28c28'}`
    document.body.append(p)
    Motion.animate(p, { x: Math.cos(a) * 26, y: Math.sin(a) * 26, scale: 0 }, { duration: .45, ease: 'easeOut' }).then(() => p.remove())
  }
  beep(620, 0, .05, .02)
})

function setTheme(t) { root.dataset.theme = t; store.set('theme', t); dispatchEvent(new Event('theme')) }
const flipTheme = () => { setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'); beep(root.dataset.theme === 'dark' ? 240 : 420, 0, .1) }

$('#copy-email').onclick = async e => {
  const b = e.currentTarget
  try { await navigator.clipboard.writeText($('.contact a').textContent); b.title = 'Copied' } catch { b.title = 'Copy failed' }
  b.setAttribute('aria-label', b.title); b.style.color = b.title === 'Copied' ? 'var(--now)' : 'red'
  setTimeout(() => { b.title = ''; b.style.color = ''; b.setAttribute('aria-label', 'Copy email address') }, 1500)
}

/* Mustard field across the bottom of the page. */
const field = $('#field')
function grow() {
  const w = Math.ceil(document.body.clientWidth / 8), h = 16, c = field.getContext('2d')
  if (field.width === w && field.height === h) return
  field.width = w; field.height = h
  let q = 7; const r = n => (q = (q * 16807) % 2147483647) % n, dot = (x, y, k) => { c.fillStyle = k; c.fillRect(x, y, 1, 1) }
  const G = ['#3f8f2f', '#57a93b', '#6fc44a', '#2f7426']
  for (let x = 0; x < w; x++) { const t = 3 + r(5) + (r(9) === 0 ? 4 : 0), k = G[r(4)]; for (let y = 0; y < t; y++) dot(x, h - 1 - y, y === t - 1 ? '#8be05a' : k) }
  for (let x = 3; x < w; x += 6 + r(7)) { // mustard in bloom
    const t = 9 + r(4)
    for (let y = 0; y < t; y++) dot(x, h - 1 - y, '#4c9a34')
    for (const [i, j] of [[0, 0], [-1, 1], [1, 1], [0, 1], [-1, 3], [1, 2], [0, 2]]) dot(x + i, h - 1 - t + j, r(3) ? '#ffd52e' : '#f0ab1b')
  }
  for (let x = Math.round(w * .12); x < w; x += Math.round(w / 4) + r(5)) { // marigolds
    for (let y = 0; y < 8; y++) dot(x, h - 1 - y, '#2f7426')
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (Math.abs(i) + Math.abs(j) < 4) dot(x + i, h - 9 + j, Math.abs(i) + Math.abs(j) < 2 ? '#c94a12' : '#f57f17')
  }
  c.fillStyle = '#2b641f'; c.fillRect(0, h - 2, w, 2)
}
grow(); addEventListener('resize', grow)

/* A parrot that flies around the page and keeps away from the pointer. */
if (!calm) {
  const ink = { g: '#4caf3a', d: '#2f7d2a', l: '#86d95e', r: '#e23b2e', k: '#1a1a1a', b: '#e889a5', w: '#fff' }
  const body = ['...........ggg.', '..........ggggg', '..........gwkgr', '.........bbgggr', '........ggggg..', '.....ddggggll..', '...ddggggglll..', '.ddd.gggglll...', 'dd.....ggl.....', '........kk.....']
  const up = ['.......dd......', '......ddd......', '......dddd.....', '.......dddd....', '.......dddd....', '........ddd....'], down = ['.......dddd....', '.......dddd....', '......dddd.....', '......ddd......', '.....ddd.......']
  const cv = Object.assign(document.createElement('canvas'), { width: 15, height: 14, className: 'parrot' }), c = cv.getContext('2d')
  cv.setAttribute('aria-hidden', 'true'); document.body.append(cv)
  let x = innerWidth * .7, y = 90, vx = 0, vy = 0, to = { x, y }, next = 0, px = -999, py = -999, side = 1, was
  addEventListener('pointermove', e => { px = e.clientX; py = e.clientY })
  const fly = now => {
    requestAnimationFrame(fly)
    if (now > next) { // rest beside the text, not on it
      const gap = (innerWidth - 832) / 2, wide = gap > 90
      to = { x: wide ? (Math.random() < .5 ? Math.random() * (gap - 70) : innerWidth - gap + 15 + Math.random() * (gap - 70)) : 20 + Math.random() * (innerWidth - 80), y: wide ? 60 + Math.random() * (innerHeight - 260) : 60 + Math.random() * 70 }
      next = now + 3500 + Math.random() * 3000
    }
    const dx = x + 22 - px, dy = y + 20 - py, d = Math.hypot(dx, dy)
    if (d < 90) { vx += dx / d * .9; vy += dy / d * .9 }
    vx = (vx + (to.x - x) * .0009) * .965; vy = (vy + (to.y - y) * .0009 + Math.sin(now / 260) * .03) * .965
    x = Math.max(4, Math.min(innerWidth - 50, x + vx)); y += vy
    if (Math.abs(vx) > .25) side = Math.sign(vx)
    cv.style.transform = `translate(${x}px, ${y - (innerWidth < 1012 ? scrollY : 0)}px) scaleX(${side})`
    const flap = Math.floor(now / 110) % 2
    if (flap !== was) { was = flap; c.clearRect(0, 0, 15, 14); sprite(c, body, ink, 0, 3); sprite(c, flap ? up : down, ink, 0, flap ? 2 : 8) }
  }
  requestAnimationFrame(fly)
}
