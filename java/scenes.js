/* Pixel scenes on the project cards. Uses the drawing helpers in home.js, which draw on `sc`. */
const PW = 184, PH = 92
function scene(id, still, moving) {
  const cv = $(id), base = document.createElement('canvas'), c = cv.getContext('2d')
  cv.width = base.width = PW; cv.height = base.height = PH
  const on = (ctx, draw) => { const main = sc; sc = ctx; draw(); sc = main }
  const draw = t => { c.drawImage(base, 0, 0); on(c, () => moving(t)) }
  on(base.getContext('2d'), still)
  draw(9) // a full picture straight away, and the only one with reduced motion
  if (!MOTION) return
  let seen = false
  new IntersectionObserver(([e]) => { seen = e.isIntersecting }).observe(cv)
  setInterval(() => { if (seen && !document.hidden) draw(performance.now() / 1000) }, 100)
}
const ball = (x, y, r, c) => { for (let i = -r; i <= r; i++) { const k = Math.round(Math.sqrt(r * r - i * i)); box(x - k, y + i, k * 2 + 1, 1, c) } }
// Dithered blend of two colours; `at` says how far along each pixel is, 0 to 1.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
function blend(h, a, b, at) {
  const A = rgb(a), B = rgb(b)
  for (let y = 0; y < h; y++) for (let x = 0; x < PW; x++) box(x, y, 1, 1, css(mix(A, B, Math.min(1, Math.max(0, Math.floor(at(x, y) * 7 + BAYER[(y % 4) * 4 + x % 4] / 16) / 7)))))
}

/* School Air Alert: a smoggy school day. Children wait at the windows, the playground is empty, the warning light is on. */
scene('#school', () => {
  const g = 74, wall = '#efd9ae', shade = '#d3b67f', red = '#9c3f2e', dark = '#6f2a20'
  blend(g, 'b98262', 'ecc797', (x, y) => y / g)
  ball(34, 20, 8, '#f9e3b4')
  for (const [x, w, h] of [[0, 14, 26], [16, 9, 34], [27, 13, 22], [150, 12, 30], [164, 9, 21], [174, 10, 36]]) box(x, g - h, w, h, '#b08a72')
  box(44, g - 34, 92, 34, wall); box(44, g - 34, 92, 2, red); box(44, g - 18, 92, 2, red); box(42, g - 37, 96, 3, dark)
  box(78, g - 46, 24, 46, wall); box(76, g - 48, 28, 3, dark); for (let i = 0; i < 7; i++) box(78 + i * 2, g - 49 - i, 24 - i * 4, 1, red)
  ball(90, g - 38, 4, dark); ball(90, g - 38, 3, '#fff7e0'); box(90, g - 40, 1, 3, dark); box(90, g - 38, 2, 1, dark)
  const kids = ['#2d1a12', '#1f130e', '#3a2015']
  ;[48, 58, 68, 106, 116, 126].forEach((x, i) => [g - 30, g - 14].forEach((y, j) => {
    box(x - 1, y - 1, 8, 10, dark); box(x, y, 6, 8, '#ffd778')
    if ((i + j) % 3 !== 2) { box(x + 1, y + 3, 4, 2, kids[i % 3]); box(x + 1, y + 5, 4, 2, '#b97a4f'); box(x + 1, y + 7, 4, 1, '#f6f6f0') }
    box(x, y + 8, 6, 1, shade)
  }))
  box(83, g - 26, 14, 4, red); box(85, g - 14, 10, 14, dark); box(86, g - 13, 4, 13, '#8c4a2c'); box(91, g - 13, 3, 13, '#8c4a2c')
  box(0, g, PW, PH - g, '#b78d57'); box(0, g, PW, 1, '#8f6a3d'); box(84, g + 1, 12, PH - g, '#cda673')
  // Empty playground: swings, a slide and a forgotten football
  box(8, g - 10, 1, 17, '#3d5a80'); box(30, g - 10, 1, 17, '#3d5a80'); box(8, g - 11, 23, 1, '#3d5a80')
  for (const x of [13, 22]) { box(x, g - 10, 1, 11, '#6b6b6b'); box(x + 3, g - 10, 1, 11, '#6b6b6b'); box(x - 1, g + 1, 6, 1, '#c8452f') }
  box(170, g - 8, 1, 15, '#3d5a80'); box(174, g - 8, 1, 15, '#3d5a80'); box(170, g - 9, 5, 1, '#3d5a80'); for (let i = 0; i < 14; i++) box(169 - i, g - 8 + i, 3, 2, '#e8a92e')
  ball(57, g + 10, 2, '#f4f4f4'); box(57, g + 10, 1, 1, '#222')
  box(143, g - 46, 1, 52, '#6b6b6b')
  box(116, g + 1, 1, 9, '#5a3a22'); box(127, g + 1, 1, 9, '#5a3a22'); box(112, g - 8, 20, 11, dark); box(113, g - 7, 18, 9, '#d6362b')
  box(121, g - 6, 2, 4, '#fff'); box(121, g - 1, 2, 2, '#fff')
}, t => {
  const g = 74
  for (let x = 0; x < 13; x++) { const y = g - 46 + Math.round(Math.sin(t * 4 - x * .7) * x / 9); box(144 + x, y, 1, 2, '#f28c28'); box(144 + x, y + 2, 1, 2, '#fff'); box(144 + x, y + 4, 1, 2, '#2f8f3a') }
  box(89, g - 60, 3, 3, Math.floor(t * 2) % 2 ? '#ff4b3a' : '#7d1d15')
  if (Math.floor(t * 2) % 2) { sc.globalAlpha = .25; ball(90, g - 59, 5, '#ff4b3a'); sc.globalAlpha = 1 }
  // Smog rolling past
  sc.globalAlpha = .3
  for (let i = 0; i < 9; i++) { const w = 46 + i * 13 % 34, x = (i * 67 + t * (3 + i % 3)) % (PW + 90) - 90; box(x, 12 + i * 8, w, 3, '#e3c4a0'); box(x + 7, 10 + i * 8, w - 18, 2, '#e3c4a0'); box(x + 12, 15 + i * 8, w - 20, 1, '#e3c4a0') }
  sc.globalAlpha = 1
})

/* AirCast: past readings (white), then the 72-hour forecast (green), over a landmark from each of the seven cities. */
const NOW = 96, level = x => 31 - 9 * Math.sin(x / 9.5) - 5 * Math.sin(x / 4.1 + 1) + x * .035
scene('#forecast', () => {
  const g = 82, f = '#17303c', l = '#ffc65c'
  blend(g, '0c1f2b', '2f7d78', (x, y) => y / g * .8 + (x > NOW ? .12 : 0))
  for (let y = 10; y < 56; y += 11) for (let x = 0; x < PW; x += 4) box(x, y, 1, 1, '#3b6f74')
  // Delhi, India Gate
  box(4, g - 21, 18, 21, f); box(3, g - 23, 20, 2, f); box(7, g - 26, 12, 3, f); arch(13, g, 8, 14, '#24505a')
  // Lucknow, Rumi Darwaza
  arch(38, g, 22, 24, f); arch(38, g, 15, 17, '#24505a'); arch(38, g, 6, 9, l); dome(38, g - 23, 2, f)
  // Jaipur, Hawa Mahal
  for (let i = 0; i < 5; i++) box(53 + i * 2, g - 10 - i * 4, 25 - i * 4, 4, f); box(53, g - 8, 25, 8, f)
  for (let r = 0; r < 4; r++) for (let x = 56 + r * 2; x < 76 - r * 2; x += 4) box(x, g - 6 - r * 4, 2, 2, l)
  // Kolkata, Howrah Bridge
  box(82, g - 6, 27, 1, f); for (const x of [88, 102]) box(x, g - 21, 2, 21, f)
  for (let i = 0; i < 13; i++) { const d = Math.abs(i - 6) / 6; box(89 + i, g - 21 + (1 - d * d) * 6, 1, 2, f) } for (let i = 0; i < 7; i++) { box(88 - i, g - 20 + i * 2, 1, 2, f); box(103 + i, g - 20 + i * 2, 1, 2, f) }
  for (let x = 90; x < 102; x += 3) box(x, g - 16, 1, 10, f)
  // Hyderabad, Charminar
  box(115, g - 15, 17, 15, f); arch(123.5, g, 9, 10, '#24505a'); for (const x of [115, 132]) { box(x - 1, g - 24, 3, 24, f); dome(x + .5, g - 23, 2, f) } box(118, g - 18, 11, 3, f)
  // Chennai, temple gopuram
  for (let i = 0; i < 8; i++) box(139 + i, g - 5 - i * 3, 18 - i * 2, 3, f); box(138, g - 4, 20, 4, f); box(147, g - 5, 3, 5, l); for (const x of [146, 148, 150]) box(x, g - 28, 1, 2, f)
  // Bengaluru, Vidhana Soudha
  box(162, g - 11, 22, 11, f); box(168, g - 15, 12, 4, f); dome(174, g - 14, 4, f); for (let x = 164; x < 184; x += 4) box(x, g - 8, 2, 6, l)
  box(0, g, PW, PH - g, '#0c1a21'); box(0, g, PW, 1, '#2f6a68')
  for (let y = 3; y < g; y += 4) box(NOW, y, 1, 2, '#e8f0ee')
  for (let x = 4; x < NOW; x++) { const a = level(x), b = level(x + 1); box(x, Math.min(a, b), 1, Math.abs(a - b) + 2, '#f2f5f4') }
}, t => {
  // The forecast draws itself, holds, and starts again.
  const end = NOW + Math.min(1, t % 9 / 3.5 || 1) * 82, hold = MOTION ? end : NOW + 82
  for (let x = NOW + 1; x < hold; x++) {
    const a = level(x), b = level(x + 1), s = 1 + (x - NOW) * .09
    sc.globalAlpha = .22; box(x, a - s, 1, s * 2 + 2, '#5df0a0'); sc.globalAlpha = 1
    box(x, Math.min(a, b), 1, Math.abs(a - b) + 2, '#46e08a')
  }
  ball(hold, level(hold) + 1, 2, '#fff'); ball(hold, level(hold) + 1, 1, '#46e08a')
})
