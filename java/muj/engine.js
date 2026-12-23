/* MUJ Life engine: draws the campus, moves people, and gives the story its tools (see `g` near the end). */
{
const $ = s => document.querySelector(s), M = MUJ, map = M.map, S = M.sound
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const store = { get: k => { try { return localStorage[k] } catch {} }, set: (k, v) => { try { localStorage[k] = v } catch {} } }
const cv = $('#view'), c = cv.getContext('2d'), { sx, sy } = M
const SPEED = 5, R = .28, pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) })
let W, H, zoom = 2, now = 0

/* The ground and every building are painted once. */
const GX = map.h * 16, ground = canvas((map.w + map.h) * 16, (map.w + map.h) * 8)
{ const g = ground.getContext('2d'); map.ground(M.painter(g, GX, 0)) }
for (const t of map.things) {
  const pad = t.w + t.d < 4 ? 40 : 20
  t.ox = t.d * 16 + pad; t.oy = t.h + pad
  t.img = canvas((t.w + t.d) * 16 + pad * 2, (t.w + t.d) * 8 + t.h + pad * 2)
  t.paint(M.painter(t.img.getContext('2d'), t.ox, t.oy))
  t.px = sx(t.x, t.y) - t.ox; t.py = sy(t.x, t.y) - t.oy; t.alpha = 1
  // Outline of the block, to know when it hides the player
  t.hull = new Path2D(); const e = t.w * 16, f = t.d * 16
  ;[[0, -t.h], [e, e / 2 - t.h], [e, e / 2], [e - f, (e + f) / 2], [-f, f / 2], [-f, f / 2 - t.h]].forEach(([a, b], i) => i ? t.hull.lineTo(a, b) : t.hull.moveTo(a, b))
}
// A lamp behind a building must not shine through it
for (const t of map.things) t.glow = (t.glow || []).filter(l => !map.things.some(o => o !== t && o.h > 16 && o.w * o.d > 4 && (t.x + t.w <= o.x || t.y + t.d <= o.y) && c.isPointInPath(o.hull, sx(t.x + l.x, t.y + l.y) - sx(o.x, o.y), sy(t.x + l.x, t.y + l.y, l.z || 0) - sy(o.x, o.y))))
const carImg = {}
function carSprite(kind, dir) {
  const k = kind + dir
  if (!carImg[k]) { const i = carImg[k] = canvas(200, 160); map.paintCar?.(M.painter(i.getContext('2d'), 100, 70), kind, dir) }
  return carImg[k]
}

/* Walking: a grid of half tiles for finding a way, exact rectangles for bumping into things. */
const free = (x, y) => x > R && y > R && x < map.w - R && y < map.h - R && !map.solids.some(s => x > s.x - R && x < s.x + s.w + R && y > s.y - R && y < s.y + s.d + R)
const GW = map.w * 2, GH = map.h * 2, open = new Uint8Array(GW * GH)
for (let i = 0; i < GW * GH; i++) open[i] = free((i % GW) / 2 + .25, Math.floor(i / GW) / 2 + .25)
const cell = (x, y) => clamp(Math.floor(y * 2), 0, GH - 1) * GW + clamp(Math.floor(x * 2), 0, GW - 1)
const centre = i => [(i % GW) / 2 + .25, Math.floor(i / GW) / 2 + .25]
function nearestOpen(x, y) { let best = -1, far = 9; for (let i = 0; i < open.length; i++) if (open[i]) { const [a, b] = centre(i), d = Math.hypot(a - x, b - y); if (d < far) { far = d; best = i } } return best }
function clear(a, b, x, y) { const n = Math.ceil(Math.hypot(x - a, y - b) * 5); for (let i = 1; i <= n; i++) if (!free(a + (x - a) * i / n, b + (y - b) * i / n)) return false; return true }
function route(x0, y0, x1, y1) {
  const from = open[cell(x0, y0)] ? cell(x0, y0) : nearestOpen(x0, y0), to = open[cell(x1, y1)] ? cell(x1, y1) : nearestOpen(x1, y1)
  if (from < 0 || to < 0) return []
  const prev = new Int32Array(open.length).fill(-1), q = [to]; prev[to] = to
  for (let k = 0; k < q.length && prev[from] < 0; k++) {
    const i = q[k], x = i % GW
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const n = i + dx + dy * GW
      if (x + dx < 0 || x + dx >= GW || n < 0 || n >= open.length || !open[n] || prev[n] >= 0 || (dx && dy && !(open[i + dx] && open[i + dy * GW]))) continue
      prev[n] = i; q.push(n)
    }
  }
  if (prev[from] < 0) return []
  const all = []; for (let i = from; ; i = prev[i]) { all.push(centre(i)); if (i === to) break }
  const out = []; let at = [x0, y0]
  for (let i = 0; i < all.length;) { let j = Math.min(all.length - 1, i + 24); while (j > i && !clear(...at, ...all[j])) j--; out.push(at = all[j]); i = j + 1 }
  return out
}

/* People */
const player = { me: true, look: 'me', x: map.spawn.x, y: map.spawn.y, dir: 'se', walked: 0, still: true }
let npcs = [], crowd = [], cars = [], birds = [], busy = 0, path = [], talkTo = null, trail = [], pet = null, run = false
const facing = (dx, dy) => { const h = dx - dy, v = dx + dy; return (v < -.05 ? 'n' : 's') + (h < 0 ? 'w' : 'e') }
function walk(a, x, y, dist) { // straight towards (x, y); true on arrival
  const dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy)
  if (d <= dist) { a.x = x; a.y = y; return true }
  a.x += dx / d * dist; a.y += dy / d * dist; a.walked += dist; a.still = false; a.dir = facing(dx, dy); return false
}
const step = a => Math.floor(a.walked * 3) % 4
function addNpc(o) { const n = { dir: 'se', walked: 0, still: true, leg: 0, said: 0, ...o }; npcs = npcs.filter(m => m.id !== n.id || !n.id); npcs.push(n); return n }

/* Input */
const held = new Set(), KEY = { arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd', arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r' }
let stick = null
addEventListener('keydown', e => {
  if (!playing || $('#panel').open) return
  const k = e.key.toLowerCase()
  run = e.shiftKey
  if (!$('#talk').hidden) {
    if ('1234'.includes(k)) $('#options').children[k - 1]?.click()
    else if ((k === ' ' || k === 'enter' || k === 'e') && !e.target.closest?.('#options button')) { e.preventDefault(); if (!e.repeat) advance?.() }
    else if (k === 'arrowdown' || k === 'arrowup') { const b = [...$('#options').children]; b[(b.indexOf(document.activeElement) + (k === 'arrowdown' ? 1 : b.length - 1)) % b.length]?.focus() }
    return
  }
  if (KEY[k]) { held.add(KEY[k]); path = []; talkTo = null; e.preventDefault() }
  else if ((k === ' ' || k === 'e' || k === 'enter') && !e.target.closest?.('button, a')) { e.preventDefault(); if (!e.repeat) interact() }
  else if (k === 'm') showMap()
})
addEventListener('keyup', e => { held.delete(KEY[e.key.toLowerCase()]); run = e.shiftKey })
addEventListener('blur', () => held.clear())
cv.addEventListener('pointerdown', e => {
  if (!playing || busy) return
  const px = e.clientX / zoom + cam.x - W / 2, py = e.clientY / zoom + cam.y - H / 2
  const hit = npcs.find(n => n.lines && Math.abs(sx(n.x, n.y) - px) < 11 && Math.abs(sy(n.x, n.y) - 11 - py) < 17)
  talkTo = hit || null
  const x = hit ? hit.x : (px / 16 + py / 8) / 2, y = hit ? hit.y : (py / 8 - px / 16) / 2
  path = route(player.x, player.y, clamp(x, 0, map.w), clamp(y, 0, map.h))
  if (path.length) tapAt = { x: path.at(-1)[0], y: path.at(-1)[1], t: now }
})
let tapAt = null
{
  const s = $('#stick'), move = e => { const r = s.getBoundingClientRect(), x = e.clientX - r.x - r.width / 2, y = e.clientY - r.y - r.height / 2, d = Math.hypot(x, y) || 1, k = Math.min(33, d); s.firstElementChild.style.translate = `${x / d * k}px ${y / d * k}px`; stick = d > 9 ? [x / d, y / d, d] : null; path = []; talkTo = null }
  s.onpointerdown = e => { s.setPointerCapture(e.pointerId); move(e) }
  s.onpointermove = e => { if (s.hasPointerCapture(e.pointerId)) move(e) }
  s.onpointerup = s.onpointercancel = () => { stick = null; s.firstElementChild.style.translate = '' }
}
const near = () => npcs.filter(n => n.lines?.length && Math.hypot(n.x - player.x, n.y - player.y) < 1.7).sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y))[0]
function interact() {
  const n = near()
  if (!n || busy || course) return
  path = []; n.dir = facing(player.x - n.x, player.y - n.y)
  if (n.dog) S.bark?.()
  g.say(n.look || null, n.name, n.lines[n.said++ % n.lines.length]).catch(() => {})
}
$('#act').onclick = interact

/* One step of the world: dt in seconds */
let playing = false, course = null, target = null, waits = []
const cam = { x: 0, y: 0 }
function update(dt) {
  player.still = true
  if (playing && !busy) {
    let vx = 0, vy = 0
    if (stick) [vx, vy] = stick
    else { vx = held.has('r') - held.has('l'); vy = held.has('d') - held.has('u') }
    const pace = SPEED * (run || stick?.[2] > 48 ? 1.6 : 1) * dt
    if (vx || vy) {
      // Screen direction to tiles, so that "up" walks up the screen
      let dx = vx / 2 + vy, dy = vy - vx / 2; const l = Math.hypot(dx, dy); dx = dx / l * pace; dy = dy / l * pace
      const { x, y } = player
      if (free(x + dx, y)) player.x += dx
      if (free(player.x, y + dy)) player.y += dy
      const went = Math.hypot(player.x - x, player.y - y)
      player.dir = facing(dx, dy); player.still = went < .001; player.walked += went
    } else if (path.length) {
      if (talkTo && Math.hypot(talkTo.x - player.x, talkTo.y - player.y) < 1.3) { path = []; talkTo = null; interact() }
      else if (walk(player, ...path[0], SPEED * 1.25 * dt)) { path.shift(); if (!path.length && talkTo) { talkTo = null; interact() } }
    }
    if (!player.still) { const s = step(player); if (s !== player.last && s % 2 === 0) S.step?.(); player.last = s }
  }
  const t0 = trail.at(-1)
  if (!t0 || Math.hypot(t0[0] - player.x, t0[1] - player.y) > .15) { trail.push([player.x, player.y]); if (trail.length > 60) trail.shift() }
  for (const n of npcs) {
    n.still = true
    if (n === pet) { const p = trail[Math.max(0, trail.length - 9)]; if (p && Math.hypot(player.x - n.x, player.y - n.y) > 1.3) walk(n, ...p, SPEED * (Math.hypot(player.x - n.x, player.y - n.y) > 3 ? 2 : 1.1) * dt) }
    else if (n.walk?.length && !(busy && Math.hypot(n.x - player.x, n.y - player.y) < 2.5)) { const w = n.walk[n.leg % n.walk.length]; if (walk(n, ...w, (n.speed || 1.6) * dt)) n.leg++ }
  }
  for (const p of crowd) {
    p.still = true
    if (p.rest > 0) { p.rest -= dt; continue }
    if (!p.path.length) { p.path = route(p.x, p.y, ...somewhere()); p.rest = 1 + Math.random() * 5 }
    else if (walk(p, ...p.path[0], p.speed * dt)) p.path.shift()
  }
  for (const v of cars) {
    const near = Math.abs(player.x - v.lane) < 1 && (player.y - v.y) * v.dir > 0 && (player.y - v.y) * v.dir < 4
    if (!near) v.y += v.dir * v.speed * dt
    if (v.y > map.h + 4) v.y = -4; if (v.y < -4) v.y = map.h + 4
  }
  for (const b of birds) {
    if (!b.up && Math.hypot(b.x - player.x, b.y - player.y) < 1.8) { b.up = .01; b.vx = (b.x - player.x) * 2; b.vy = (b.y - player.y) * 2 }
    if (b.up) { b.up += dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.up > 3) Object.assign(b, { up: 0, x: b.hx, y: b.hy }) }
  }
  if (course) runCourse(dt)
  waits = waits.filter(w => { const p = w.at; if (Math.hypot(p.x - player.x, p.y - player.y) > Math.max(1.4, p.r || 0)) return true; path = []; w.done(); return false })
  minute += clamp(wanted - minute, -240 * dt, 240 * dt)
  const a = $('#act'), n = playing && !busy && !course && near()
  if (a.hidden === !!n || (n && a.who !== n)) { a.hidden = !n; a.who = n; if (n) a.textContent = n.dog ? `Pet ${n.name}` : `Talk to ${n.name}` }
}
const spots = Object.values(map.places)
function somewhere() { const p = pick(spots); return [p.x + Math.random() * 2 - 1, p.y + Math.random() * 2 - 1] }

/* Sneaking and dodging: points to touch in order, zones and torch light to stay out of */
const RANGE = 4.2, SPREAD = .5
function seen(q) {
  const dx = player.x - q.x, dy = player.y - q.y, d = Math.hypot(dx, dy)
  if (d > RANGE) return false
  const off = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - q.a), Math.cos(Math.atan2(dy, dx) - q.a)))
  if (d > .7 && off > SPREAD) return false
  for (let t = .3; t < d; t += .3) if (map.solids.some(s => (s.w > .8 || s.d > .8) && q.x + dx * t / d > s.x && q.x + dx * t / d < s.x + s.w && q.y + dy * t / d > s.y && q.y + dy * t / d < s.y + s.d)) return false
  return true
}
function runCourse(dt) {
  const k = course
  for (const q of k.guards) {
    const w = q.path[q.leg % q.path.length], want = Math.atan2(w[1] - q.y, w[0] - q.x)
    const turn = Math.atan2(Math.sin(want - q.a), Math.cos(want - q.a))
    q.still = true
    if (Math.abs(turn) > .15) q.a += Math.sign(turn) * Math.min(Math.abs(turn), 3 * dt)
    else if (walk(q, ...w, (q.speed || 1.8) * dt)) q.leg++
    q.dir = facing(Math.cos(q.a), Math.sin(q.a))
  }
  k.safe -= dt
  if (k.safe < 0) {
    const zone = k.zones.find(z => Math.hypot(z.x - player.x, z.y - player.y) < z.r), guard = k.guards.find(seen), bad = zone || guard
    if (bad) {
      if (guard) { k.caught++; S.whistle?.() } else { k.hits++; S.bad?.() }
      g.toast(bad.line || 'Busted.'); path = []; held.clear(); talkTo = null
      player.x = k.back[0]; player.y = k.back[1]; k.safe = 1.2; trail = []
    }
  }
  const p = k.points[k.i]
  if (p && Math.hypot(p[0] - player.x, p[1] - player.y) < 1) { k.back = p; k.i++; S.coin?.(); if (k.i >= k.points.length) { npcs = npcs.filter(n => !n.course); course = null; k.done({ hits: k.hits, caught: k.caught }) } }
}

/* Light of the day: a colour laid over everything, then the lamps on top */
let minute = 527, wanted = 527
const SKY = [[0, [58, 66, 122]], [330, [70, 76, 130]], [400, [255, 214, 178]], [500, [255, 246, 226]], [720, [255, 255, 255]], [960, [255, 246, 220]], [1080, [255, 190, 140]], [1140, [158, 116, 150]], [1200, [78, 80, 140]], [1440, [58, 66, 122]], [1600, [58, 66, 122]]]
function light() { const m = minute % 1440, i = Math.max(1, SKY.findIndex(k => k[0] > m)), [a, p] = SKY[i - 1], [b, q] = SKY[i], t = (m - a) / (b - a); return p.map((v, n) => Math.round(v + (q[n] - v) * t)) }
const glows = {}
function glow(x, y, r, col, k) {
  const id = r + col
  if (!glows[id]) { const i = glows[id] = canvas(r * 2, r * 2), d = i.getContext('2d'), f = d.createRadialGradient(r, r, 0, r, r, r); f.addColorStop(0, col); f.addColorStop(1, col + '00'); d.fillStyle = f; d.fillRect(0, 0, r * 2, r * 2) }
  c.globalAlpha = k; c.drawImage(glows[id], Math.round(x - r), Math.round(y - r))
}

/* Drawing order: a is behind b when it lies west or north of it. Checked only for pairs that overlap on screen. */
function sorted(list) {
  const out = [], seenIt = new Set()
  const behind = (a, b) => (a.x1 <= b.x0 + .001 || a.y1 <= b.y0 + .001) && !(b.x1 <= a.x0 + .001 || b.y1 <= a.y0 + .001)
  const over = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b
  const add = o => { if (seenIt.has(o)) return; seenIt.add(o); for (const q of list) if (!seenIt.has(q) && over(q, o) && behind(q, o)) add(q); out.push(o) }
  list.sort((a, b) => a.x0 + a.y0 - b.x0 - b.y0).forEach(add)
  return out
}
function draw() {
  const left = Math.round(cam.x - W / 2), top = Math.round(cam.y - H / 2)
  c.fillStyle = '#c9a877'; c.fillRect(0, 0, W, H)
  c.drawImage(ground, -left - GX, -top)
  const at = (x, y) => [Math.round(sx(x, y) - left), Math.round(sy(x, y) - top)]
  const ring = (x, y, r, col) => { const [a, b] = at(x, y); c.fillStyle = col; c.beginPath(); c.ellipse(a, b, r * 22.6, r * 11.3, 0, 0, 7); c.fill() }
  if (tapAt && now - tapAt.t < 500) ring(tapAt.x, tapAt.y, .25 + (now - tapAt.t) / 1500, `rgba(255,255,255,${.6 - (now - tapAt.t) / 900})`)
  const mark = course ? course.points[course.i] && { x: course.points[course.i][0], y: course.points[course.i][1] } : target
  if (mark && playing) ring(mark.x, mark.y, .75 + (calm ? 0 : .12 * Math.sin(now / 250)), 'rgba(245,176,65,.55)')
  if (playing) ring(player.x, player.y, .5, 'rgba(255,255,255,.45)')
  const beam = (q, col) => {
    c.fillStyle = col; c.beginPath(); c.moveTo(...at(q.x, q.y))
    for (let i = -6; i <= 6; i++) { const a = q.a + SPREAD * i / 6; let d = RANGE; for (let t = .4; t < RANGE; t += .3) if (map.solids.some(s => (s.w > .8 || s.d > .8) && q.x + Math.cos(a) * t > s.x && q.x + Math.cos(a) * t < s.x + s.w && q.y + Math.sin(a) * t > s.y && q.y + Math.sin(a) * t < s.y + s.d)) { d = t; break } c.lineTo(...at(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d)) }
    c.fill()
  }
  if (course) {
    for (const z of course.zones) ring(z.x, z.y, z.r, 'rgba(255,110,150,.32)')
    for (const q of course.guards) beam(q, 'rgba(255,238,150,.42)')
  }
  const list = [], me = [sx(player.x, player.y), sy(player.x, player.y)]
  for (const t of map.things) {
    const l = t.px, tp = t.py, r = l + t.img.width, b = tp + t.img.height
    if (r < left || l > left + W || b < top || tp > top + H) continue
    const hides = playing && t.h > 16 && (player.x <= t.x || player.y <= t.y) && c.isPointInPath(t.hull, me[0] - sx(t.x, t.y), me[1] - 10 - sy(t.x, t.y))
    t.alpha += ((hides ? .32 : 1) - t.alpha) * .15
    list.push({ x0: t.x, y0: t.y, x1: t.x + t.w, y1: t.y + t.d, l, r, t: tp, b, draw() { c.globalAlpha = t.alpha; c.drawImage(t.img, l - left, tp - top); c.globalAlpha = 1 } })
  }
  const actor = (a, paint, w = 12, h = 30, f = .14) => { const X = sx(a.x, a.y), Y = sy(a.x, a.y); if (X > left - 30 && X < left + W + 30 && Y > top - 10 && Y < top + H + 40) list.push({ x0: a.x - f, y0: a.y - f, x1: a.x + f, y1: a.y + f, l: X - w, r: X + w, t: Y - h, b: Y + 4, draw: () => paint(Math.round(X - left), Math.round(Y - top)) }) }
  for (const a of [...npcs, ...crowd, ...(course?.guards || []), ...(playing ? [player] : [])]) actor(a, (x, y) => {
    if (a.dog) M.drawDog(c, x, y, { dir: a.dir, step: a.still ? Math.floor(now / 200) % 4 : step(a), sit: a.still })
    else if (M.looks[a.look]) M.drawPerson(c, M.looks[a.look], x, y, { dir: a.dir, step: a.still ? 0 : step(a), still: a.still, sit: a.sit, jog: a.me && run, phone: a.phone, torch: a.torch })
    if (a.heart) M.drawHeart(c, x + 6, y - 28 - (calm ? 0 : Math.round(2 * Math.sin(now / 300 + a.x))), 5)
  })
  for (const b of birds) actor(b, (x, y) => M.drawPigeon?.(c, x, y - (b.up ? b.up * 40 : 0), { fly: !!b.up, step: Math.floor(now / 90) % 2 }), 6, 100)
  for (const v of cars) actor({ x: v.lane, y: v.y }, (x, y) => c.drawImage(carSprite(v.kind, v.dir), x - 100, y - 70), 60, 40, .8)
  sorted(list).forEach(o => o.draw())

  const day = light(), dark = 1 - (day[0] + day[1] + day[2]) / 765
  c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgb(${day})`; c.fillRect(0, 0, W, H)
  if (dark > .3) {
    c.globalCompositeOperation = 'lighter'
    const k = Math.min(1, (dark - .3) * 3)
    for (const t of map.things) for (const l of t.glow) { const x = sx(t.x + l.x, t.y + l.y) - left, y = sy(t.x + l.x, t.y + l.y, l.z || 0) - top; if (x > -80 && x < W + 80 && y > -80 && y < H + 80) glow(x, y, l.r || 30, l.c || '#ffcf80', .5 * k) }
    if (playing) glow(...at(player.x, player.y), 46, '#8f7a50', .45 * k)
    for (const q of course?.guards || []) { c.globalAlpha = 1; beam(q, `rgba(190,160,70,${.6 * k})`) }
    c.globalAlpha = 1
  }
  c.globalCompositeOperation = 'source-over'
  if (mark && playing) { // an arrow over the goal, or at the edge of the screen when it is far away
    const [x, y] = at(mark.x, mark.y), hop = calm ? 0 : Math.round(3 * Math.sin(now / 200))
    c.fillStyle = '#f5b041'; c.strokeStyle = '#1a1204'; c.save()
    if (x > 14 && x < W - 14 && y > 40 && y < H - 8) { c.translate(x, y - 40 + hop); c.rotate(Math.PI / 2) }
    else { const a = Math.atan2(y - H / 2, x - W / 2), s = Math.min((W / 2 - 18) / Math.abs(Math.cos(a) || .001), (H / 2 - 58) / Math.abs(Math.sin(a) || .001)); c.translate(W / 2 + Math.cos(a) * s, H / 2 + Math.sin(a) * s); c.rotate(a) }
    c.beginPath(); c.moveTo(9, 0); c.lineTo(-5, -7); c.lineTo(-2, 0); c.lineTo(-5, 7); c.closePath(); c.stroke(); c.fill(); c.restore()
  }
}
function size() { zoom = innerWidth > 1800 ? 3 : 2; W = cv.width = Math.ceil(innerWidth / zoom); H = cv.height = Math.ceil(innerHeight / zoom); c.imageSmoothingEnabled = false }
addEventListener('resize', size); size()
let last = 0, shown = ''
function loop(t) {
  requestAnimationFrame(loop)
  let dt = Math.min(.1, (t - last) / 1000); last = now = t
  for (; dt > 0; dt -= .03) update(Math.min(.03, dt))
  const p = playing ? player : map.places.stairs, tx = sx(p.x, p.y) + (playing || calm ? 0 : Math.sin(t / 9000) * 170), ty = sy(p.x, p.y) - (playing ? 12 : 70), k = calm || Math.hypot(tx - cam.x, ty - cam.y) > 700 ? 1 : .12
  cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k
  const m = Math.floor(minute) % 1440, clock = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
  if (clock !== shown) $('#clock').textContent = shown = clock
  draw()
}

/* Talk box, cards and small games. Everything the story waits for can be cancelled when a day ends. */
const STOP = Symbol('stop')
let typing, dead = true, cancels = new Set(), advance = null
const wait = start => dead ? Promise.reject(STOP) : new Promise((ok, no) => { cancels.add(no); start(v => { cancels.delete(no); ok(v) }) })
const alive = () => { if (dead) throw STOP }
function stats() { const s = g.stats; $('#stats').innerHTML = `<span${s.black >= 6 ? ' class="hot"' : ''}>Dots <b>${s.black}</b>/12</span><span>Snacks <b>${s.snacks}</b></span><span>Att. <b${s.attendance < 75 ? ' class="hot"' : ''}>${s.attendance}%</b></span>` }
function toast(text, kind = '') { const p = document.createElement('p'); p.textContent = text; p.className = kind; $('#toasts').append(p); while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove(); setTimeout(() => p.remove(), 3600) }
function talk(look, name, text, options) {
  return wait(done => {
    busy++; path = []; held.clear(); $('#talk').hidden = false; $('#act').hidden = true
    const f = $('#face'); f.hidden = !M.looks[look]
    if (!f.hidden) { const d = f.getContext('2d'); d.clearRect(0, 0, 24, 24); d.drawImage(M.portrait(M.looks[look], 'normal'), 0, 0) }
    $('#who').textContent = name || ''; $('#options').replaceChildren(); $('#more').hidden = !!options
    let n = calm ? text.length : 0
    const line = $('#line'), finish = v => { clearInterval(timer); advance = null; busy--; $('#talk').hidden = true; S.click?.(); done(v) }
    const full = () => {
      clearInterval(timer); n = text.length; line.textContent = text
      if (options && !$('#options').firstChild) { $('#options').append(...options.map((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.onclick = e => { e.stopPropagation(); finish(i) }; return b })); $('#options').firstChild.focus({ preventScroll: true }) }
    }
    const timer = typing = setInterval(() => { n += 2; line.textContent = text.slice(0, n); if (n % 6 === 0) S.talk?.(look); if (n >= text.length) full() }, 32)
    line.textContent = text.slice(0, n); if (calm) full()
    advance = () => n < text.length ? full() : options ? 0 : finish()
  })
}
$('#talk').onclick = () => advance?.()
const panel = $('#panel')
panel.addEventListener('cancel', e => { if (panel.locked) e.preventDefault() })
panel.addEventListener('close', () => { panel.onleave?.(); panel.onleave = null })
function openPanel(build, { wide, locked = true, onclose } = {}) { busy++; held.clear(); panel.className = wide ? 'wide' : ''; panel.locked = locked; panel.replaceChildren(); build(panel); panel.onleave = () => { busy--; panel.replaceChildren(); onclose?.() }; panel.showModal() }
const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text || '', className: cls || '' })
const go = (text, fn) => { const b = el('button', text, 'go'); b.type = 'button'; b.onclick = fn; return b }
function showMap() {
  if (busy) return
  openPanel(p => {
    const m = el('canvas', '', 'map'), k = 1400 / ground.width; m.width = 1400; m.height = Math.round(ground.height * k) + 60
    const d = m.getContext('2d'); d.translate(0, 60); d.scale(k, k); d.drawImage(ground, 0, 0)
    sorted(map.things.map(t => ({ x0: t.x, y0: t.y, x1: t.x + t.w, y1: t.y + t.d, l: t.px, r: t.px + t.img.width, t: t.py, b: t.py + t.img.height, draw: () => d.drawImage(t.img, t.px + GX, t.py) }))).forEach(o => o.draw())
    const pin = (q, col, r) => { const x = sx(q.x, q.y) + GX, y = sy(q.x, q.y); d.fillStyle = '#111'; d.beginPath(); d.arc(x, y, r + 4, 0, 7); d.fill(); d.fillStyle = col; d.beginPath(); d.arc(x, y, r, 0, 7); d.fill() }
    const used = [], label = (q, text) => { // below its pin, or above when that spot is taken
      d.font = '700 34px Schibsted Grotesk, sans-serif'
      const w = d.measureText(text).width + 16, x = sx(q.x, q.y) + GX - w / 2, y = sy(q.x, q.y), hit = Y => used.some(u => x < u[0] + u[2] && x + w > u[0] && Y < u[1] + 44 && Y + 44 > u[1])
      const Y = [y + 16, y - 60, y + 62].find(v => !hit(v))
      if (Y == null) return
      used.push([x, Y, w]); d.fillStyle = '#111d'; d.fillRect(x, Y, w, 42); d.fillStyle = '#fff'; d.fillText(text, x + 8, Y + 32)
    }
    label(player, 'You')
    if (target?.name) label(target, target.name)
    for (const id of ['girls', 'mess', 'ab1', 'ab2', 'ab3', 'lhc', 'oldmess', 'library', 'joggers', 'stage', 'maggi', 'kumawat']) { const q = map.places[id]; pin(q, '#fff', 8); if (q !== target) label(q, id === 'lhc' ? 'LHC' : q.name) }
    if (target) pin(target, '#f5b041', 20)
    pin(player, '#39d353', 14)
    const pan = el('div', '', 'pan'); pan.append(m)
    p.append(el('h2', 'Campus map'), el('p', 'Green is you. Orange is where you should be.'), pan, go('Back to campus', () => p.close()))
    requestAnimationFrame(() => { pan.scrollLeft = (sx(player.x, player.y) + GX) * k * m.clientWidth / 1400 - pan.clientWidth / 2 })
  }, { wide: true, locked: false })
}
$('#mapBtn').onclick = showMap

/* What the story can use */
const g = {
  player, flags: {}, stats: {}, npc: o => (alive(), addNpc(o)), gone: id => { npcs = npcs.filter(n => n.id !== id) },
  async say(look, name, text) { for (const t of [text].flat()) await talk(look, name, t) },
  ask: (look, name, text, options) => talk(look, name, text, options),
  goal(text, id) { alive(); $('#goal').textContent = text; $('#goal').hidden = !text; target = map.places[id] || null },
  reach: id => wait(done => { const p = map.places[id]; if (!p) return done(); target = p; waits.push({ at: p, done: () => { S.good?.(); target = null; done() } }) }),
  wait: ms => wait(done => setTimeout(done, ms)),
  clock(m) { alive(); wanted = m; if (wanted < minute - 60) minute = m }, toast: t => { alive(); toast(t) },
  dot(n, why) {
    alive(); const was = g.stats.black; g.stats.black = Math.min(12, was + n); stats(); S.dot?.()
    toast(`${n} black dot${n > 1 ? 's' : ''}: ${why}`, 'dot')
    if (was < 6 && g.stats.black >= 6 && g.stats.black < 12) toast('6 dots. Parents informed. Mummy is typing.', 'dot')
    if (g.stats.black >= 12) { finishDay({ title: 'Expelled by lunch', text: 'Twelve black dots. The form has your name spelled wrong, but it still counts.' }); throw STOP }
  },
  white(n, why) { alive(); g.stats.white += n; g.stats.black = Math.max(0, g.stats.black - n); stats(); S.good?.(); toast(`${n} white dot${n > 1 ? 's' : ''}: ${why}`, 'good') },
  snack(name) { alive(); g.stats.snacks++; stats(); S.coin?.(); toast(`Snack: ${name}`, 'good') },
  attend(p) { alive(); g.stats.attendance = p; stats() },
  async mini(name) {
    if (!M.mini[name]) return { win: true, score: 0, text: '' }
    return wait(done => openPanel(p => {
      const box = el('div'); p.append(box); let over = false
      const end = r => { if (over) return; over = true; if (p.open) p.close(); if (r.skipped) toast(r.text); done(r) }
      p.append(go('Skip', () => end({ win: false, score: 0, skipped: true, text: 'Skipped. Very on brand.' })))
      p.lastChild.style.cssText = 'background:none;color:var(--soft);min-height:44px;margin-top:6px;padding:8px 0;font-weight:500'
      M.mini[name](box, { sound: S, calm, look: 'me' }).then(end, () => end({ win: false, score: 0, text: 'The system is down. Try after lunch.' }))
    }))
  },
  follow(id) { pet = npcs.find(n => n.id === id) || null },
  course: ({ points, zones = [], guards = [] }) => wait(done => {
    target = null; path = []
    course = { points, zones, i: 0, hits: 0, caught: 0, safe: 1, back: [player.x, player.y], done, guards: guards.map(q => ({ walked: 0, leg: 1, x: q.path[0][0], y: q.path[0][1], a: 0, torch: true, look: 'warden', ...q })) }
  }),
  move(x, y) { player.x = x; player.y = y; trail = []; if (pet) { pet.x = x + .6; pet.y = y + .4 } },
  card: (title, text) => wait(done => openPanel(p => p.append(el('h2', title), el('p', text), go('Continue', () => p.close())), { onclose: done })),
  music: n => S.music?.(n),
  end: o => { finishDay(o); return Promise.reject(STOP) },
}
function finishDay({ title, text }) {
  dead = true; course = null; pet = null; target = null; waits = []; $('#goal').hidden = true; $('#talk').hidden = true; advance = null
  clearInterval(typing); cancels.forEach(no => no(STOP)); cancels.clear()
  if (panel.open) panel.close()
  busy = 0; S.music?.(null)
  const s = g.stats, had = (store.get('muj') || '').split('|').filter(Boolean)
  if (!had.includes(title)) store.set('muj', [...had, title].join('|'))
  openPanel(p => p.append(el('h2', title), el('p', `${text}\n\nBlack dots: ${s.black}\nWhite dots: ${s.white}\nSnacks: ${s.snacks}\nAttendance: ${s.attendance}%\n\nEndings found: ${new Set([...had, title]).size}`), go('Live another day', () => p.close()), Object.assign(el('a', 'Back to the portfolio'), { href: '../' })), { onclose: start })
}
function start() {
  cancels.forEach(no => no(STOP)); cancels = new Set(); dead = false; course = null; pet = null; waits = []; busy = 0; path = []; trail = []
  g.flags = {}; g.stats = { black: 0, white: 0, snacks: 0, attendance: 75 }; player.x = map.spawn.x; player.y = map.spawn.y; minute = wanted = 527
  npcs = []; (M.ambient || []).forEach(addNpc); stats()
  $('#title').hidden = true; $('#top').hidden = false; $('#stick').hidden = false; playing = true; S.music?.('day')
  M.story(g).catch(e => { if (e !== STOP) { console.error(e); if (!dead) finishDay({ title: 'The server is down', text: 'Something broke, like every portal on result day.' }) } })
}
$('#begin').onclick = start
const showSound = () => { const b = $('#sound'); b.textContent = S.on ? 'Sound on' : 'Sound off'; b.setAttribute('aria-label', S.on ? 'Turn sound off' : 'Turn sound on') }
if (store.get('sound') === 'off') S.set?.(false)
$('#sound').onclick = () => { S.set?.(!S.on); store.set('sound', S.on ? 'on' : 'off'); showSound() }
showSound()
document.addEventListener('visibilitychange', () => { if (playing) S.music?.(document.hidden ? null : minute > 1150 || minute < 330 ? 'night' : 'day') })

const extras = Object.keys(M.looks).filter(k => /^(girl|boy|friend|senior|topper)/.test(k))
for (let i = 0; i < 16; i++) { const p = pick(spots); crowd.push({ look: pick(extras), x: p.x, y: p.y, dir: 'se', walked: 0, still: true, path: [], rest: Math.random() * 4, speed: 1.4 + Math.random() * .8, phone: Math.random() < .4 }) }
for (let i = 0; i < 9; i++) { const x = 52 + Math.random() * 14, y = 37.5 + Math.random() * 4; birds.push({ x, y, hx: x, hy: y, up: 0 }) }
cars = (map.cars || []).map((v, i) => ({ ...v, y: (i * 17) % map.h }))
M.game = g; M.debug = { cam, player, get course() { return course }, get npcs() { return npcs }, get target() { return target }, get busy() { return busy }, free, route, next: () => advance?.() } // for the tests
requestAnimationFrame(loop)
}
