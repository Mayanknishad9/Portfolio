const $ = s => document.querySelector(s)

/* Theme */
const root = document.documentElement
const labelTheme = () => { $('#theme').textContent = root.dataset.theme === 'dark' ? 'Light' : 'Dark' }
labelTheme()
$('#theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  try { localStorage.theme = root.dataset.theme } catch {}
  labelTheme()
}

/* Human and agent views. The agent view shows llms.txt, so there is one copy of the text. */
let profile
document.querySelectorAll('[data-view]').forEach(b => b.onclick = async () => {
  const agent = b.dataset.view === 'agent'
  document.querySelectorAll('[data-view]').forEach(x => x.setAttribute('aria-pressed', x === b))
  $('#human').hidden = agent
  $('#agent').hidden = !agent
  if (!agent || profile) return
  try {
    const r = await fetch('llms.txt')
    if (!r.ok) throw r.status
    $('#llms').textContent = profile = await r.text()
  } catch { $('#llms').textContent = 'Could not load the text. Open /llms.txt instead.' }
})
$('#copy').onclick = async e => {
  const b = e.currentTarget
  try { await navigator.clipboard.writeText($('#llms').textContent); b.textContent = 'Copied' }
  catch { b.textContent = 'Copy failed' }
  setTimeout(() => { b.textContent = 'Copy text' }, 1600)
}

/* Refresh the pull requests from GitHub. On any failure the list in the HTML stays. */
fetch('https://api.github.com/search/issues?per_page=20&sort=created&q=' + encodeURIComponent('is:pr is:merged author:Mayanknishad9 -user:Mayanknishad9'))
  .then(r => r.ok ? r.json() : Promise.reject(r.status))
  .then(({ total_count, items }) => {
    if (!items.length) return
    // Newest pull request of each repository, so one project does not fill the list.
    const seen = new Set()
    const rows = items.filter(i => !seen.has(i.repository_url) && seen.add(i.repository_url)).slice(0, 6).map(i => {
      const li = document.createElement('li'), a = document.createElement('a')
      const b = document.createElement('b'), s = document.createElement('span'), t = document.createElement('time')
      const merged = new Date(i.closed_at), title = i.title.replace(/^(\[[^\]]*\]|\w+(\([^)]*\))?:)\s*/, '')
      a.href = i.html_url
      b.textContent = i.repository_url.split('/').slice(-2).join('/').replace(/^.*\/(?!docs$)/, '')
      s.textContent = title[0].toUpperCase() + title.slice(1)
      t.dateTime = i.closed_at
      t.textContent = merged.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
      a.append(b, s, t); li.append(a)
      return li
    })
    $('#pr-count').textContent = total_count
    $('#prs').replaceChildren(...rows)
  }).catch(() => {})

/* Lucknow skyline: sky follows the local time, the kite follows the pointer. */
const cv = $('#sky'), ctx = cv.getContext('2d'), PX = 2
const still = document.createElement('canvas'), sc = still.getContext('2d')
let W, H, paused = matchMedia('(prefers-reduced-motion: reduce)').matches, skip = 0, visible = true, stars = []
const hour = () => (Date.now() / 36e5 + 5.5 + skip) % 24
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
  // Bara Imambara
  const ix = W * .7 - 168
  box(ix, g - 24, 116, 24, N); box(ix, g - 26, 116, 1, D)
  for (let i = 0; i < 10; i++) { arch(ix + 8 + i * 11.2, g, 7, 14, i % 3 ? D : L); dome(ix + 8 + i * 11.2, g - 26, 2, N) }
  minaret(ix - 5, g, 6, 52, N, D); minaret(ix + 121, g, 6, 52, N, D)
  // Rumi Darwaza
  const rx = W * .7
  box(rx - 30, g - 34, 60, 34, N); arch(rx, g, 54, 62, N)
  for (let y = 3; y < 28; y += 4) { const half = 27 * Math.sqrt(y / 29.7); box(rx - half - 1, g - 64 + y, 1, 3, N); box(rx + half, g - 64 + y, 1, 3, N) }
  arch(rx, g, 42, 50, D); arch(rx, g, 34, 41, N); arch(rx, g, 15, 24, L)
  box(rx - 13, g - 22, 3, 8, D); box(rx + 10, g - 22, 3, 8, D)
  minaret(rx - 31, g, 5, 40, N, D); minaret(rx + 31, g, 5, 40, N, D)
  box(rx - 4, g - 69, 8, 8, N); box(rx - 1, g - 67, 2, 5, L); dome(rx, g - 69, 4, N)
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
function frame(now) {
  ctx.drawImage(still, 0, 0)
  if (isNight(hour())) for (const [x, y, p] of stars) { ctx.fillStyle = `rgba(255,255,255,${.35 + .45 * Math.abs(Math.sin(now / 1400 + p))})`; ctx.fillRect(x, y, 1, 1) }
  const g = H - 9, t = now / 1000
  if (now > aim.until) { aim.x = W * .4 + Math.sin(t * .5) * W * .07; aim.y = H * .34 + Math.sin(t * .8) * 7 }
  kite.vx = (kite.vx + (aim.x - kite.x) * .02) * .88; kite.vy = (kite.vy + (aim.y - kite.y) * .02) * .88
  kite.x += kite.vx; kite.y += kite.vy
  drawKite({ x: W * .82 + Math.sin(t * .4 + 2) * 9, y: H * .3 + Math.sin(t * .7) * 5 }, '#2fa58b', '#f1e3c0', W * .97, g)
  drawKite(kite, '#e8445a', '#f7c548', W * .3, g)
}
let last = 0
function loop(now) {
  requestAnimationFrame(loop)
  if (paused || !visible || now - last < 32) return
  last = now; frame(now)
}
function tell() {
  const h = hour(), m = Math.floor(h % 1 * 60), H12 = Math.floor(h) % 12 || 12
  $('#clock').textContent = `Lucknow, ${H12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}
function redraw() { paint(); tell(); frame(last) }
function size() {
  const w = Math.round(cv.clientWidth / PX), h = Math.round(cv.clientHeight / PX)
  if (!w || (w === W && h === H)) return
  W = cv.width = w; H = cv.height = h
  stars = Array.from({ length: Math.round(W / 6) }, (_, i) => [(i * 137) % W, (i * 53) % Math.round(H * .55), i])
  kite.x = W * .4; kite.y = H * .34
  redraw()
}
const labelPause = () => { $('#pause').textContent = paused ? 'Play' : 'Pause' }
$('#pause').onclick = () => { paused = !paused; labelPause() }
$('#clock').onclick = () => { skip += 3; redraw() }
$('.banner').addEventListener('pointermove', e => {
  const r = cv.getBoundingClientRect()
  aim.x = (e.clientX - r.left) / PX; aim.y = Math.min((e.clientY - r.top) / PX, H - 22); aim.until = performance.now() + 2500
})
labelPause()
new ResizeObserver(size).observe(cv)
new IntersectionObserver(([e]) => { visible = e.isIntersecting }).observe(cv)
setInterval(redraw, 60000)
size()
requestAnimationFrame(loop)
