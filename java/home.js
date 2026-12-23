const MOTION = !calm

/* Icons for the two square buttons, drawn on an 11 pixel grid. */
const ICONS = {
  on: ['...........', '....#......', '...##..#...', '#####...#..', '#####.#.#..', '#####.#.#..', '#####.#.#..', '#####...#..', '...##..#...', '....#......', '...........'],
  off: ['...........', '....#......', '...##......', '#####.#...#', '#####..#.#.', '#####...#..', '#####..#.#.', '#####.#...#', '...##......', '....#......', '...........'],
  sun: ['.....#.....', '.#.......#.', '....###....', '...#####...', '..#######..', '#.#######.#', '..#######..', '...#####...', '....###....', '.#.......#.', '.....#.....'],
  moon: ['...........', '....###....', '..####.....', '..###......', '.####......', '.####......', '.#####...#.', '..#######..', '..#######..', '....###....', '...........']
}
const icon = (n, c) => `<svg viewBox="0 0 11 11" style="fill:${c}" aria-hidden="true">${ICONS[n].map((r, y) => [...r].map((k, x) => k === '#' ? `<path d="M${x} ${y}h1v1h-1z"/>` : '').join('')).join('')}</svg>`
const label = (b, html, text) => { b.innerHTML = html; b.setAttribute('aria-label', text); b.title = text }
const showSound = () => label($('#sound'), icon(muted ? 'off' : 'on', '#e8e8e8'), muted ? 'Turn sound on' : 'Turn sound off')
const showTheme = () => label($('#theme'), root.dataset.theme === 'dark' ? icon('sun', '#f5b041') : icon('moon', '#e8e8e8'), 'Switch the lights')
showSound(); showTheme(); addEventListener('theme', showTheme)
$('#theme').onclick = flipTheme
$('#sound').onclick = () => { muted = !muted; store.set('sound', muted ? 'off' : 'on'); if (muted) stopTape(); showSound() }

/* Lantern: click it or pull it down to switch the lights. */
{
  const el = $('#lantern'), c = el.querySelector('canvas').getContext('2d')
  sprite(c, ['.......kk.......', '......k..k......', '......kkkk......', '.....dbbbbd.....', '....dbbbbbbd....', '...dbbbbbbbbd...', '..dddddddddddd..', '..b.oo.bb.oo.b..', '..booyybbyyoob..', '..boyyybbyyyob..', '..boywybbywyob..', '..boywybbywyob..', '..boyyybbyyyob..', '..booyybbyyoob..', '..b.oo.bb.oo.b..', '..dddddddddddd..', '...dbbbbbbbbd...', '.....dddddd.....', '.......bb.......', '.......dd.......'],
    { k: '#6b7080', b: '#c98b2b', d: '#8a5a17', o: '#f07f13', y: '#ffc43d', w: '#fff6cf' })
  let from = null, pull = 0
  const spring = { type: 'spring', stiffness: 380, damping: 11 }
  if (MOTION) Motion.animate(el, { rotate: [-3, 3] }, { duration: 2.4, ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror' })
  el.onpointerdown = e => { from = e.clientY; el.setPointerCapture(e.pointerId) }
  el.onpointermove = e => { if (from !== null) { pull = Math.max(0, Math.min(56, e.clientY - from)); el.style.translate = `0 ${pull}px` } }
  el.onpointerup = el.onpointercancel = () => {
    if (from === null) return
    from = null
    if (pull) Motion.animate(pull, 0, { ...(MOTION ? spring : { duration: 0 }), onUpdate: v => { el.style.translate = `0 ${v}px` } })
  }
  el.onclick = () => { flipTheme(); if (!pull && MOTION) Motion.animate(0, 0, { ...spring, velocity: 700, onUpdate: v => { el.style.translate = `0 ${v}px` } }); pull = 0 }
}

/* Cassette: plays "Aisay Kaisay" from Hasan Raheem's own YouTube channel, in a small player. Nothing loads from YouTube before the click. */
const SONG = 'wS7wz14Q4Yg'
let tapeTimer, reel = 0
function drawTape() {
  const c = $('#tape canvas').getContext('2d'), rows = ['.kkkkkkkkkkkkkkkkkkkk.', 'krrrrrrrrrrrrrrrrrrrrk', 'krwwwwwwwwwwwwwwwwwwrk', 'krwyyyyyyyyyyyyyyyywrk', 'krwwwwwwwwwwwwwwwwwwrk', 'krkkkkkkkkkkkkkkkkkkrk', 'krkk....kkkkkk....kkrk', 'krkk....kkkkkk....kkrk', 'krkk....kkkkkk....kkrk', 'krkk....kkkkkk....kkrk', 'krkkkkkkkkkkkkkkkkkkrk', 'krrrrrrrrrrrrrrrrrrrrk', 'krrrrkkkkkkkkkkkkrrrrk', 'krrrkkwkkkkkkkkwkkrrrk', '.kkkkkkkkkkkkkkkkkkkk.']
  c.clearRect(0, 0, 22, 15)
  sprite(c, rows, { k: '#26262b', r: '#e2574c', w: '#f4ecd8', y: '#f5b041' })
  for (const x of [4, 14]) sprite(c, reel % 2 ? ['.ww.', 'wkkw', 'wkkw', '.ww.'] : ['w..w', '.ww.', '.ww.', 'w..w'], { w: '#fff', k: '#26262b' }, x, 6)
}
function tapeOn(on) { $('#tape').setAttribute('aria-pressed', on); $('#tape').setAttribute('aria-label', on ? 'Stop the song' : 'Play Aisay Kaisay by Hasan Raheem'); $('#player').hidden = !on }
function stopTape() { clearInterval(tapeTimer); tapeTimer = 0; $('#player iframe')?.remove(); tapeOn(false) }
$('#tape').onclick = () => {
  if (tapeTimer) return stopTape()
  if (muted) { muted = false; store.set('sound', 'on'); showSound() }
  const f = document.createElement('iframe')
  f.title = 'Aisay Kaisay by Hasan Raheem, on YouTube'; f.allow = 'autoplay; encrypted-media'; f.referrerPolicy = 'strict-origin-when-cross-origin'
  f.src = `https://www.youtube-nocookie.com/embed/${SONG}?autoplay=1&loop=1&playlist=${SONG}&playsinline=1`
  $('#player').append(f)
  tapeTimer = setInterval(() => { reel++; drawTape() }, 230)
  tapeOn(true)
}
$('#player button').onclick = () => { stopTape(); $('#tape').focus({ preventScroll: true }) }
tapeOn(false)
drawTape()

/* Human and agent views. The agent view shows llms.txt, so there is one copy of the text. */
let profile
$$('[data-view]').forEach(b => b.onclick = async () => {
  const agent = b.dataset.view === 'agent'
  $$('[data-view]').forEach(x => x.setAttribute('aria-pressed', x === b))
  $('#human').hidden = agent; $('#agent').hidden = !agent
  if (!agent || profile) return
  try {
    const r = await fetch('llms.txt')
    if (!r.ok) throw r.status
    $('#llms').textContent = profile = await r.text()
  } catch { $('#llms').textContent = 'Could not load the text. Open /llms.txt instead.' }
})
$('#copy').onclick = async e => {
  const b = e.currentTarget
  try { await navigator.clipboard.writeText($('#llms').textContent); b.textContent = 'Copied' } catch { b.textContent = 'Copy failed' }
  setTimeout(() => { b.textContent = 'Copy text' }, 1600)
}

/* The bio comes into focus word by word, and a light follows the pointer over the work cards. */
if (MOTION) {
  const bio = $('#bio'), words = bio.textContent.split(/(?<= )/)
  bio.replaceChildren(...words.map(w => Object.assign(document.createElement('span'), { textContent: w })))
  Motion.animate('#bio span', { opacity: [0, 1], filter: ['blur(8px)', 'blur(0px)'], y: [-8, 0] }, { duration: .4, delay: Motion.stagger(.035) })
}
$$('.job').forEach(j => j.onpointermove = e => {
  const r = j.getBoundingClientRect()
  j.style.setProperty('--x', e.clientX - r.left + 'px'); j.style.setProperty('--y', e.clientY - r.top + 'px')
})

/* Contribution graph: the same numbers as the GitHub profile. contributions.json is a saved copy for when the live one fails. */
const load = url => fetch(url, { signal: AbortSignal.timeout(6000) }).then(r => r.ok ? r.json() : Promise.reject(r.status))
load('https://github-contributions-api.jogruber.de/v4/Mayanknishad9?y=last').catch(() => load('contributions.json')).then(({ contributions }) => {
  const when = (date, opts) => new Date(date).toLocaleDateString('en-GB', { timeZone: 'UTC', ...opts })
  const days = contributions, lead = new Date(days[0].date).getUTCDay(), months = []
  const cells = days.map(({ date, count, level }) => {
    const cell = document.createElement('i')
    if (level) cell.className = 'l' + level
    cell.title = `${count} contribution${count === 1 ? '' : 's'} on ${when(date, { day: 'numeric', month: 'long', year: 'numeric' })}`
    return cell
  })
  cells[0].style.gridRowStart = lead + 1
  let total = 0, month = days[0].date.slice(0, 7)
  days.forEach(({ date, count }, i) => {
    total += count
    if ((lead + i) % 7 || date.slice(0, 7) === month) return
    month = date.slice(0, 7)
    const m = document.createElement('span')
    m.textContent = when(date, { month: 'short' }).slice(0, 3); m.style.left = (lead + i) / 7 * 15 + 'px'; months.push(m)
  })
  $('#days').replaceChildren(...cells); $('#months').replaceChildren(...months)
  $('#days').setAttribute('aria-label', `${total} contributions on GitHub in the last year`)
  const box = $('.scroll'), show = v => { $('#count').textContent = Math.round(v).toLocaleString('en-US') }
  box.scrollLeft = box.scrollWidth
  show(total)
  if (MOTION) Motion.inView('.graph', () => { Motion.animate(0, total, { duration: 1.1, ease: 'easeOut', onUpdate: show }) })
}).catch(() => { $('.scroll').hidden = true })

/* Keep the pull request count fresh. On any failure the number in the HTML stays. */
fetch('https://api.github.com/search/issues?per_page=1&q=' + encodeURIComponent('is:pr is:merged author:Mayanknishad9 -user:Mayanknishad9'))
  .then(r => r.ok ? r.json() : Promise.reject(r.status)).then(d => { if (d.total_count) $('#pr-count').textContent = d.total_count }).catch(() => {})

/* Lucknow skyline: the first view is the time there now, the dots show other times of day. */
const cv = $('#sky'), ctx = cv.getContext('2d'), PX = 2
const still = document.createElement('canvas'), old = document.createElement('canvas')
let game = null, sc = still.getContext('2d'), W, H, visible = true, stars = [], fade = 0, slide = 0
const nowThere = () => (Date.now() / 36e5 + 5.5) % 24
const apart = (a, b) => Math.min(Math.abs(a - b), 24 - Math.abs(a - b))
const others = [7, 12, 17.7, 21.5].sort((a, b) => apart(b, nowThere()) - apart(a, nowThere())).slice(0, 2).sort((a, b) => a - b)
const hour = () => game?.on || game?.over ? STOPS[game.stop % STOPS.length].h : slide ? others[slide - 1] : nowThere()
// hour, sky top, sky bottom, far buildings, walls, shadows
const KEYS = [
  [0, '0a0e24', '1f2a52', '1a2142', '131930', '090c1a'],
  [5, '151a3e', '4d3c66', '2b2a52', '1c1c39', '10112a'],
  [6.8, '4d6cab', 'f4aa7c', '96708c', '6a4a58', '43303f'],
  [9, '5aa0d8', 'cfe6ee', 'a9b6bd', 'bd9367', '855f42'],
  [15.5, '5398d0', 'e6e8d8', 'b0afa6', 'c08f5b', '855b3c'],
  [17.6, '4a4f95', 'f58f4c', '935a6d', '613746', '3a2030'],
  [19, '1c2152', '8d4c72', '3d315d', '271f40', '17132b'],
  [21, '0a0e24', '1f2a52', '1a2142', '131930', '090c1a'],
  [24, '0a0e24', '1f2a52', '1a2142', '131930', '090c1a']]
const rgb = h => [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16))
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const css = c => `rgb(${c.map(Math.round)})`
function palette(h) {
  const i = KEYS.findIndex(k => k[0] > h), a = KEYS[i - 1], b = KEYS[i], t = (h - a[0]) / (b[0] - a[0])
  return [1, 2, 3, 4, 5].map(n => mix(rgb(a[n]), rgb(b[n]), t))
}
const isNight = h => h < 6 || h > 18

function box(x, y, w, h, c) { sc.fillStyle = c; sc.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)) }
function arch(cx, base, w, h, c) { // pointed arch
  for (let y = 0; y < h; y++) { const half = w / 2 * Math.min(1, Math.sqrt(y / (w * .55))); box(cx - half, base - h + y, half * 2, 1, c) }
}
function dome(cx, base, r, c) { // onion dome with a finial
  const p = [.12, .3, .52, .72, .87, .97, 1, 1, .95, .84], h = Math.max(3, Math.round(r * 1.7))
  for (let y = 0; y < h; y++) { const half = Math.max(.5, r * p[Math.floor(y / h * p.length)]); box(cx - half, base - h + y, half * 2, 1, c) }
  box(cx - .5, base - h - 3, 1, 3, c)
}
function minaret(cx, base, w, h, wall, dark) {
  box(cx - w / 2, base - h, w, h, wall)
  for (let y = 12; y < h; y += 13) box(cx - w / 2 - 1, base - y, w + 2, 2, dark)
  dome(cx, base - h, w / 2 + 1, wall)
}
function rumi(rx, g, N, D, L) {
  box(rx - 30, g - 34, 60, 34, N); arch(rx, g, 54, 62, N)
  for (let y = 3; y < 28; y += 4) { const half = 27 * Math.sqrt(y / 29.7); box(rx - half - 1, g - 64 + y, 1, 3, N); box(rx + half, g - 64 + y, 1, 3, N) }
  arch(rx, g, 42, 50, D); arch(rx, g, 34, 41, N); arch(rx, g, 15, 24, L)
  box(rx - 13, g - 22, 3, 8, D); box(rx + 10, g - 22, 3, 8, D)
  minaret(rx - 31, g, 5, 40, N, D); minaret(rx + 31, g, 5, 40, N, D)
  box(rx - 4, g - 69, 8, 8, N); box(rx - 1, g - 67, 2, 5, L); dome(rx, g - 69, 4, N)
}
function paint() {
  const h = hour(), [top, bot, far, wall, dark] = palette(h), night = isNight(h), g = H - 9
  still.width = W; still.height = H
  // Dithered sky
  const im = sc.createImageData(W, H), bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
  const bands = Array.from({ length: 15 }, (_, i) => mix(top, bot, i / 14))
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = Math.min(1, y / g) ** 1.2 * 14, c = bands[Math.min(14, Math.floor(v + bayer[(y % 4) * 4 + x % 4] / 16))]
    im.data.set([...c, 255], (y * W + x) * 4)
  }
  sc.putImageData(im, 0, 0)
  // Sun or moon
  const day = (h - 6) / 12, t = night ? ((h + 6) % 24) / 12 : day, sx = W * (.12 + .76 * t), sy = H * (.72 - .52 * Math.sin(Math.PI * t))
  const disc = (x, y, r, c) => { for (let i = -r; i <= r; i++) { const w = Math.round(Math.sqrt(r * r - i * i)); box(x - w, y + i, w * 2, 1, c) } }
  disc(sx, sy, 7, night ? '#e9ebf5' : h > 16 || h < 8 ? '#ffd28a' : '#fff4c9')
  if (night) { box(sx - 3, sy - 2, 2, 2, '#c5cade'); box(sx + 2, sy + 2, 3, 2, '#c5cade'); box(sx + 1, sy - 4, 1, 1, '#c5cade') }
  // Distant city
  const F = css(far), N = css(wall), D = css(dark), L = night ? '#f7b955' : D
  let x = 0, s = 7
  while (x < W) { s = (s * 73 + 41) % 101; const w = 9 + s % 13, hh = 9 + s % 12; box(x, g - hh, w, hh, F); if (s % 5 === 0) dome(x + w / 2, g - hh, 4, F); if (night && s % 3 === 0) box(x + 4, g - hh + 4, 1, 2, '#c98f4a'); x += w }
  if (game?.on || game?.over) return box(0, g, W, H - g, D) // on the run, the stops draw their own landmarks
  // Bara Imambara
  const ix = W * .7 - 168
  box(ix, g - 24, 116, 24, N); box(ix, g - 26, 116, 1, D)
  for (let i = 0; i < 10; i++) { arch(ix + 8 + i * 11.2, g, 7, 14, i % 3 ? D : L); dome(ix + 8 + i * 11.2, g - 26, 2, N) }
  minaret(ix - 5, g, 6, 52, N, D); minaret(ix + 121, g, 6, 52, N, D)
  // Rumi Darwaza
  rumi(W * .7, g, N, D, L)
  // Clock tower
  const tx = W * .9
  box(tx - 7, g - 10, 14, 10, N); box(tx - 5, g - 58, 10, 50, N)
  for (const y of [18, 32, 44]) { box(tx - 6, g - y, 12, 1, D); box(tx - 1, g - y + 4, 2, 5, D) }
  disc(tx, g - 51, 3, night ? '#ffe2a0' : '#f3ead6'); box(tx, g - 53, 1, 3, D); box(tx, g - 51, 2, 1, D)
  dome(tx, g - 58, 5, N)
  // Trees and ground
  box(0, g, W, H - g, D)
  for (let i = 0, q = 13; i < W; i += 7) { q = (q * 57 + 29) % 97; if (q % 3) disc(i, g + 1, 2 + q % 3, D) }
}
const kite = { x: 0, y: 0, vx: 0, vy: 0 }, aim = { x: 0, y: 0, until: 0 }
function drawKite(k, c1, c2, ax, ay) {
  const line = isNight(hour()) ? 'rgba(255,255,255,.45)' : 'rgba(30,30,40,.5)'
  ctx.fillStyle = line
  const n = Math.max(1, Math.ceil(Math.hypot(k.x - ax, k.y - ay)))
  for (let i = 0; i <= n; i += 2) { const t = i / n; ctx.fillRect(Math.round(ax + (k.x - ax) * t), Math.round(ay + (k.y - ay) * t + Math.sin(Math.PI * t) * 9), 1, 1) }
  const x = Math.round(k.x), y = Math.round(k.y)
  for (let i = -6; i <= 6; i++) { const w = 6 - Math.abs(i); ctx.fillStyle = i < 0 ? c1 : c2; ctx.fillRect(x - w, y + i, w * 2 + 1, 1) }
  ctx.fillStyle = c1; ctx.fillRect(x - 1, y + 7, 3, 2)
}
const names = h => h < 10 ? 'Morning' : h < 16 ? 'Midday' : h < 19 ? 'Sunset' : 'Night'
const dots = ['Now in Lucknow', ...others.map(names)].map((n, i) => {
  const b = document.createElement('button')
  b.type = 'button'; b.title = n; b.setAttribute('aria-label', n); b.onclick = () => { clearInterval(turn); show(i) }
  $('.dots').append(b)
  return b
})
function show(i) {
  slide = i; dots.forEach((d, n) => d.setAttribute('aria-pressed', n === i))
  if (!W) return
  old.width = W; old.height = H; old.getContext('2d').drawImage(still, 0, 0)
  fade = MOTION ? 1 : 0; paint(); if (!MOTION) frame(0)
}
const turn = MOTION ? setInterval(() => { if (visible && !game) show((slide + 1) % 3) }, 9000) : 0

/* Lucknow Run: a trip through the stops in trip.js, one every SPAN steps, then round again. */
const SPAN = 1000
let best = +store.get('mango') || 0
const BOY = { k: '#24160f', s: '#c98a5b', w: '#f4efe2', o: '#f28c28', b: '#2f4a7a' }
const TORSO = ['...kkkk..', '..kkkkkk.', '..kksskk.', '..ssssks.', '...ssss..', '..wwwww..', '.swowwws.', '.swowwws.', '..wwwww..', '..wwwww..']
const LEGS = [['..bb.bb..', '.bb...bb.', '.k.....k.'], ['...bbb...', '...bb....', '...kk....']]
const CRATE = ['dddddddddd', 'dllllllllb', 'dlddddddlb', 'dllllllllb', 'dlddddddlb', 'dllllllllb', 'dddddddddd']
const fresh = () => ({ on: false, over: false, y: 0, v: 0, d: 0, got: 0, bonus: 0, stop: 0, speed: 1.9, things: [], gap: 90, pop: 0 })
const pad = n => String(Math.floor(n)).padStart(5, '0'), points = () => game.d / 8 + game.got * 50 + game.bonus
function hud(title, tip, start) { $('#card b').textContent = title; $('#tip').textContent = tip; $('#start').textContent = start; $('#card').hidden = false }
let views = []
function drawStops() { // each landmark once, on its own canvas
  const main = sc
  views = STOPS.map(s => {
    const c = document.createElement('canvas'), [, , , wall, dark] = palette(s.h)
    c.width = s.w; c.height = H; sc = c.getContext('2d')
    s.draw(s.w / 2, H - 9, css(wall), css(dark), isNight(s.h) ? '#f7b955' : css(dark))
    return c
  })
  sc = main
}
function arrive(n) {
  const s = STOPS[n % STOPS.length], mall = s === STOPS.at(-1)
  old.width = W; old.height = H; old.getContext('2d').drawImage(still, 0, 0)
  game.stop = n; fade = MOTION ? 1 : 0; paint()
  $('#place b').textContent = mall ? 'You made it to LuLu Mall!' : s.name
  $('#place span').textContent = mall ? `+500, now grab some ${s.food}` : `Grab the ${s.food}`
  $('#place').hidden = false
  if (MOTION) Motion.animate('#place', { opacity: [0, 1], x: [-12, 0] }, { duration: .35 })
  if (mall) { game.bonus += 500; [523, 659, 784, 1047].forEach((f, i) => beep(f, i * .09, .14)) }
}
function openGame(yes) {
  game = yes ? fresh() : null; $('#place').hidden = true; paint()
  $('#banner').classList.toggle('playing', yes); $('#hud').hidden = !yes
  $$('.seg, .tools, .dots, .play').forEach(x => { x.hidden = yes })
  if (yes) { drawStops(); hud('LUCKNOW RUN', 'Charbagh to LuLu Mall. Jump the crates, eat everything.', 'Press space or tap to start'); $('#score').textContent = `00000  HI ${pad(best)}`; $('#quit').focus({ preventScroll: true }); if (!MOTION) requestAnimationFrame(loop) }
  else { $('#play').focus({ preventScroll: true }); if (!MOTION) frame(0) }
}
function jump() {
  if (!game) return
  if (!game.on) { if (performance.now() < (game.wait || 0)) return; game = fresh(); game.on = true; $('#card').hidden = true; arrive(0); return beep(440) }
  if (game.y === 0) { game.v = 4.3; beep(520, 0, .09) }
}
$('#play').onclick = () => openGame(true)
$('#quit').onclick = e => { e.stopPropagation(); openGame(false) }
$('#banner').addEventListener('pointerdown', e => { if (game && !e.target.closest('button')) { e.preventDefault(); jump() } })
addEventListener('keydown', e => {
  if (!game) return
  if (e.key === 'Escape') openGame(false)
  else if ((e.key === ' ' || e.key === 'ArrowUp') && !e.repeat) { e.preventDefault(); jump() }
  else if (e.key === ' ' || e.key === 'ArrowUp') e.preventDefault()
})
addEventListener('keyup', e => { if (game && e.key === ' ') e.preventDefault() })
const bx = 34
function step() {
  const G = game
  if (G.on) {
    G.speed = Math.min(4.2, 1.9 + G.d / 2600); G.d += G.speed; G.gap -= G.speed
    const at = Math.floor(G.d / SPAN + .35); if (at > G.stop) arrive(at)
    G.y = Math.max(0, G.y + G.v); G.v = G.y > 0 ? G.v - .24 : 0
    if (G.gap < 0) {
      const crate = Math.random() < .62
      const food = STOPS[G.stop % STOPS.length].food, art = crate ? CRATE : FOOD[food]
      G.things.push({ x: W + 10, crate, art, y: crate ? 0 : 12 + Math.random() * 22, w: art[0].length, h: art.length })
      G.gap = (crate ? 62 : 34) + G.speed * 14 + Math.random() * 70
    }
    for (const t of G.things) {
      t.x -= G.speed
      if (t.x < bx + 8 && t.x + t.w > bx + 1 && t.y < G.y + 12 && t.y + t.h > G.y + 1) {
        if (!t.crate) { t.x = -99; G.got++; beep(784, 0, .08); beep(1047, .06, .1) }
        else {
          const s = points(), record = s > best
          if (record) { best = Math.floor(s); store.set('mango', best) }
          $('#place').hidden = true; G.on = false; G.over = true; G.wait = performance.now() + 500; beep(160, 0, .3, .08, 'sawtooth')
          hud(record ? 'NEW BEST' : 'GAME OVER', `${G.stop < STOPS.length - 1 ? `You got as far as ${STOPS[G.stop].name}` : 'You reached LuLu Mall'}. ${G.got} snack${G.got === 1 ? '' : 's'}, ${Math.floor(s)} points.`, 'Press space or tap to run again')
        }
      }
    }
    G.things = G.things.filter(t => t.x > -12)
    $('#score').textContent = `${pad(points())}  HI ${pad(best)}`
  }
}
function play() {
  const g = H - 9, G = game
  ctx.fillStyle = `rgba(0,0,0,${G.on ? .08 : .45})`
  if (G.on || G.over) for (let n = Math.max(0, G.stop - 1); n <= G.stop + 1; n++) { const v = views[n % STOPS.length]; ctx.drawImage(v, Math.round(W * .55 + (n * SPAN - G.d) * .42 - v.width / 2), 0) }
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(0, g, W, H - g); ctx.fillStyle = '#5fae3c'; ctx.fillRect(0, g, W, 2)
  ctx.fillStyle = '#442a18'; for (let i = 0; i < W / 16 + 1; i++) ctx.fillRect(Math.round(i * 16 - G.d % 16), g + 5, 3, 1)
  for (const t of G.things) {
    const x = Math.round(t.x), y = Math.round(g - t.y - t.h)
    if (!t.crate) for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) sprite(ctx, t.art, FOOD_EDGE, x + i, y + j)
    sprite(ctx, t.art, t.crate ? { d: '#7a4a1e', l: '#c98f4a', b: '#7a4a1e' } : FOOD_INK, x, y)
  }
  const y = Math.round(g - G.y - 13)
  sprite(ctx, TORSO, BOY, bx, y); sprite(ctx, LEGS[G.y > 0 ? 0 : G.on ? Math.floor(G.d / 14) % 2 : 1], BOY, bx, y + 10)
}

function frame(now) {
  ctx.globalAlpha = 1; ctx.drawImage(still, 0, 0)
  if (fade > 0) { ctx.globalAlpha = fade; ctx.drawImage(old, 0, 0); ctx.globalAlpha = 1; fade -= .05 }
  if (isNight(hour())) for (const [x, y, p] of stars) { ctx.fillStyle = `rgba(255,255,255,${.35 + .45 * Math.abs(Math.sin(now / 1400 + p))})`; ctx.fillRect(x, y, 1, 1) }
  if (game) return play()
  const g = H - 9, t = now / 1000
  if (now > aim.until) { aim.x = W * .4 + Math.sin(t * .5) * W * .07; aim.y = H * .36 + Math.sin(t * .8) * 7 }
  kite.vx = (kite.vx + (aim.x - kite.x) * .02) * .88; kite.vy = (kite.vy + (aim.y - kite.y) * .02) * .88
  kite.x += kite.vx; kite.y += kite.vy
  drawKite({ x: W * .57 + Math.sin(t * .4 + 2) * 9, y: H * .24 + Math.sin(t * .7) * 5 }, '#2fa58b', '#f1e3c0', W * .62, g)
  drawKite(kite, '#e8445a', '#f7c548', W * .3, g)
}
let last = 0, lag = 0
function loop(now) {
  if (MOTION || game) requestAnimationFrame(loop)
  // Fixed 60 steps a second, so the game runs at one speed on every screen.
  lag = Math.min(100, lag + now - last); last = now
  const steps = Math.floor(lag / (1000 / 60))
  if (!visible || !steps) return
  lag -= steps * 1000 / 60
  for (let i = 0; i < steps && game; i++) step()
  frame(now)
}
function size() {
  const w = Math.round(cv.clientWidth / PX), h = Math.round(cv.clientHeight / PX)
  if (!w || (w === W && h === H)) return
  W = cv.width = w; H = cv.height = h
  stars = Array.from({ length: Math.round(W / 6) }, (_, i) => [(i * 137) % W, (i * 53) % Math.round(H * .55), i])
  kite.x = W * .4; kite.y = H * .36
  if (game) drawStops()
  paint(); frame(last)
}
$('#banner').addEventListener('pointermove', e => {
  const r = cv.getBoundingClientRect()
  aim.x = (e.clientX - r.left) / PX; aim.y = Math.min((e.clientY - r.top) / PX, H - 22); aim.until = performance.now() + 2500
})
show(0)
new ResizeObserver(size).observe(cv)
new IntersectionObserver(([e]) => { visible = e.isIntersecting }).observe(cv)
setInterval(() => { if (!slide) paint() }, 60000)
size()
requestAnimationFrame(loop)

/* Mango orchard by the river, drawn once. */
{
  const o = $('#orchard'), w = o.width = 416, h = o.height = 120, main = sc
  sc = o.getContext('2d')
  const R = (() => { let q = 11; return n => (q = (q * 16807) % 2147483647) % n })()
  const blob = (x, y, r, c) => { for (let i = -r; i <= r; i++) { const k = Math.round(Math.sqrt(r * r - i * i)); box(x - k, y + i, k * 2, 1, c) } }
  for (let y = 0; y < 70; y++) for (let x = 0; x < w; x += 2) box(x, y, 2, 1, css(mix(rgb('5b4a86'), rgb('ffb765'), Math.min(1, Math.max(0, Math.round((y / 66 + ((x / 2 + y) % 2) * .05) * 12) / 12)))))
  blob(206, 27, 12, '#ffe7a3')
  for (let x = 0; x < w; x++) box(x, 60 - 7 * Math.sin(x / 47) - 4 * Math.sin(x / 19 + 2), 1, 30, '#7c5478')
  for (const x of [262, 276, 330, 344]) { box(x, 38, 3, 26, '#5d3d63'); dome(x + 1.5, 38, 3, '#5d3d63') }
  box(276, 48, 57, 16, '#5d3d63'); dome(304, 48, 9, '#5d3d63')
  for (let y = 64; y < 104; y++) box(0, y, w, 1, css(mix(rgb('e89a68'), rgb('6a5a92'), Math.min(1, (y - 64) / 22))))
  for (let i = 0; i < 60; i++) box(R(w), 66 + R(18), 5 + R(12), 1, i % 3 ? '#f7c07c' : '#54487e')
  for (let i = 0; i < 9; i++) box(202 - i, 66 + i * 2, 9 + i * 2, 1, '#ffe7a3')
  for (let x = 0; x < w; x++) { const t = 88 - 5 * Math.sin(x / 70 + .6) - 2 * Math.sin(x / 13); box(x, t, 1, h, '#33582f'); box(x, t, 1, 2, '#6f8f3c'); if (R(3) === 0) box(x, t + 4 + R(24), 1, 3, '#48763a') }
  for (const [x, y, s] of [[22, 92, 22], [78, 88, 15], [120, 90, 11], [352, 88, 13], [392, 94, 24]]) {
    box(x - s / 9, y - s, s / 4.5, s + 4, '#3a2417')
    for (let i = 0; i < 16; i++) blob(x - s + R(s * 2), y - s - R(Math.round(s * 1.1)), Math.round(s * .42), i < 6 ? '#1f3d22' : i < 12 ? '#2c5a2b' : '#4a7d33')
    for (let i = 0; i < s; i++) { const a = x - s + R(s * 2), b = y - s * 1.7 + R(Math.round(s * 1.2)); box(a, b, 2, 3, '#ffb92e'); box(a, b + 2, 2, 1, '#e8741c') }
  }
  sc = main
}
