/* The campus: ground, buildings, trees, places and cars. Sizes in tiles, heights in pixels, everything stays inside its footprint
   so that the canvas the engine makes for a thing never clips it. */
{
  const { shade } = MUJ
  const ORANGE = '#e8702a', MUSTARD = '#dfa325', BRICK = '#b63c36', TAN = '#c4843c', CREAM = '#efe4cd', WHITE = '#fbf3e2'
  // the same "random" number for the same tile, so the campus looks the same on every visit
  const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s) }
  const pick = (list, a, b) => list[Math.floor(rnd(a, b) * list.length)]

  // ---------- drawing helpers ----------
  // pixel letters 5 high, one base 36 digit per row; 3 wide, only M, N and W are wider
  const FONT = { A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: 'hrlhh', N: '9ddb9', O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: 'hhlrh', X: '55255', Y: '55222', Z: '71247', 0: '75557', 1: '26227', 2: '61247', 3: '61216', 4: '55711', 7: '71122', ' ': '00000' }
  // letters stay upright and step down along a south wall, which keeps them sharp; x is the middle of the word
  const text = (p, x, y, z, str, col, s = 1) => {
    const wide = ch => ({ M: 5, W: 5, N: 4 })[ch] || 3, mid = p.X(x, y), base = p.Y(x, y, z) - 5 * s
    let a = mid - Math.round(([...str].reduce((n, ch) => n + wide(ch) + 1, -1)) * s / 2)
    p.c.fillStyle = col
    for (const ch of str) {
      const n = wide(ch), b = base + Math.round((a + n * s / 2 - mid) / 2);
      [...FONT[ch]].forEach((row, j) => { for (let i = 0; i < n; i++) if (parseInt(row, 36) & (1 << (n - 1 - i))) p.c.fillRect(a + i * s, b + j * s, s, s) })
      a += (n + 1) * s
    }
  }
  // one drawing function for both visible walls: (along, height, length, tall, colour)
  const southWall = (p, x, y) => (u, z, l, h, col) => p.south(x + u, y, z, l, h, col)
  const eastWall = (p, x, y) => (u, z, l, h, col) => p.east(x, y + u, z, l, h, shade(col, .8))
  const poly = (p, pts, col) => { p.c.fillStyle = col; p.c.beginPath(); pts.forEach(([x, y, z]) => p.c.lineTo(p.X(x, y), p.Y(x, y, z))); p.c.closePath(); p.c.fill() }
  // tilted plane: height z0 at its north edge, z1 at its south edge
  const slope = (p, x, y, w, d, z0, z1, col) => poly(p, [[x, y, z0], [x + w, y, z0], [x + w, y + d, z1], [x, y + d, z1]], col)
  const awning = (p, x, y, w, d, z0, z1, a, b, step = .5) => {
    poly(p, [[x + w, y, z0], [x + w, y + d, z1], [x + w, y, z1]], shade(a, .6))
    for (let i = 0; i * step < w - .01; i++) {
      const col = i % 2 ? b : a, l = Math.min(step, w - i * step)
      slope(p, x + i * step, y, l, d, z0, z1, col)
      p.south(x + i * step, y + d, z1 - 2, l, 2, shade(col, .85))
    }
  }
  const tiles = (p, x, y, w, d, z0, z1, col = '#a8402f') => {
    poly(p, [[x + w, y, z0], [x + w, y + d, z1], [x + w, y, z1]], shade(col, .6))
    slope(p, x, y, w, d, z0, z1, col)
    for (let u = .25; u < w; u += .5) slope(p, x + u, y, .12, d, z0, z1, shade(col, .82))
    p.south(x, y + d, z1 - 2, w, 2, shade(col, 1.25))
  }
  const win = (f, u, z, w = .5, h = 8, glass = '#34434f') => {
    f(u, z, w, h, WHITE); f(u + .1, z + 1, w - .2, h - 2, glass); f(u + .1, z + h - 4, (w - .2) / 2, 2, '#7d9aab')
    f(u - .1, z + h, w + .2, 2, '#ffffff'); f(u - .1, z + h - 1, w + .2, 1, '#a89a86')
  }
  const arch = (f, u, z, w, h, col) => { f(u, z, w, h - 3, col); f(u + w * .1, z + h - 3, w * .8, 1, col); f(u + w * .2, z + h - 2, w * .6, 1, col); f(u + w * .35, z + h - 1, w * .3, 1, col) }
  // white stone lattice
  const jaali = (f, u, z, w, h, round, hole = '#8d8069') => {
    (round ? arch : (g, ...a) => g(...a))(f, u, z, w, h, '#f7f0e0')
    for (let j = 2; j < h - 2; j += 2) for (let a = .1 + (j % 4 ? .07 : 0); a < w - .1; a += .16) f(u + a, z + j, .07, 1, hole)
  }
  const slots = (f, len, z) => { for (let u = .2; u < len - .15; u += .42) f(u, z, .16, 4, '#fffaf0') }
  const roof = (p, x, y, z, w, d, col) => { p.flat(x, y, z, w, d, shade(col, 1.15)); p.flat(x + .2, y + .2, z, w - .4, d - .4, '#b7aa97'); p.flat(x + .2, y + .2, z, w - .4, .18, '#8f8474'); p.flat(x + .2, y + .2, z, .18, d - .4, '#998d7c') }
  const tank = (p, x, y, z) => { p.drum(x, y, z, 5, 7, '#2f3338'); p.drum(x, y, z + 7, 3, 1, '#4b5157') }
  const solar = (p, x, y, z, n, m) => { for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = x + i * 1.05, b = y + j * 1.3; p.flat(a + .1, b + .3, z, 1, .8, '#8f8474'); slope(p, a, b, 1, .8, z + 7, z + 1, '#2b4a7d'); slope(p, a + .47, b, .06, .8, z + 7, z + 1, '#6f93c4'); slope(p, a, b + .37, 1, .06, z + 4, z + 3.6, '#6f93c4') } }
  const blob = (c, x, y, r, col) => { c.fillStyle = col; for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); c.fillRect(x - w, y + j, w * 2 + 1, 1) } }

  const GREENS = [['#2c6432', '#418a3c', '#6fb04f'], ['#3a6d2a', '#5a9636', '#8dbf52'], ['#24594a', '#357d58', '#5fa873']]
  const paintTree = (p, u, v, kind, x, y) => {
    const c = p.c, a = p.X(u, v), b = p.Y(u, v, 0), [lo, mid, hi] = GREENS[kind % 3]
    if (kind === 3) {   // ashoka: a tall narrow cone
      c.fillStyle = '#6a4a33'; c.fillRect(a - 1, b - 8, 3, 8)
      for (let j = 0; j < 38; j++) { const w = Math.round(2 + (j / 38) * 6 + (j % 5) * .5); c.fillStyle = lo; c.fillRect(a - w, b - 44 + j, w * 2 + 1, 1); c.fillStyle = j % 5 > 2 ? hi : mid; c.fillRect(a - w + 1, b - 44 + j, w, 1) }
      return
    }
    c.fillStyle = '#6a4a33'; c.fillRect(a - 1, b - 18, 3, 18); c.fillStyle = '#8a6546'; c.fillRect(a - 1, b - 18, 1, 18)
    const s = Math.floor(rnd(y, x) * 3), blobs = [[-6, -20, 8], [6, -21, 8], [0, -26, 10], [-3, -32 - s, 7], [5, -30, 7]]
    blobs.forEach(([i, j, r]) => blob(c, a + i, b + j, r, lo)); blobs.forEach(([i, j, r]) => blob(c, a + i - 1, b + j - 2, r - 2, mid)); blobs.forEach(([i, j, r]) => blob(c, a + i - 3, b + j - 4, r - 5, hi))
    for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? hi : lo; c.fillRect(a - 10 + Math.floor(rnd(i, x) * 20), b - 34 + Math.floor(rnd(y, i) * 18), 2, 1) }
  }

  // ---------- things ----------
  const things = [], solids = []
  const thing = (id, x, y, w, d, h, paint, more) => { const t = { id, x, y, w, d, h, paint, ...more }; things.push(t); return t }
  // a building fills its whole footprint
  const block = (...a) => { const t = thing(...a); t.big = true; solids.push({ x: t.x, y: t.y, w: t.w, d: t.d }); return t }
  // a small thing blocks only s tiles around its middle
  const small = (s, ...a) => { const t = thing(...a); solids.push({ x: t.x + t.w / 2 - s / 2, y: t.y + t.d / 2 - s / 2, w: s, d: s }); return t }

  const hostel = (id, x, y, w, d, h, cols) => {
    const n = cols.length, sw = w / n
    block(id, x, y, w, d, h + 14, p => {
      cols.forEach((col, i) => {
        const a = i * sw, hh = h - [4, 0, 7][i % 3], last = i === n - 1, S = southWall(p, a, d), E = eastWall(p, w, 0)
        p.box(a, 0, 0, sw, d, hh, col); roof(p, a, 0, hh, sw, d, col)
        S(0, hh - 1, sw, 1, shade(col, 1.25)); slots(S, sw, hh - 7)
        S(0, 0, sw, 3, '#7d4436')
        const each = Math.max(1, Math.floor(sw / 1.1)), gap = sw / each
        for (let z = 6, k = 0; z + 17 < hh; z += 12, k++) {
          for (let j = 0; j < each; j++) {
            const u = gap * (j + .5) - .25
            if (!k && Math.abs(a + u + .25 - w / 2) < 1.1) continue
            win(S, u, z, .5, 8, rnd(k + i * 9 + x, j + y) > .86 ? '#e9b24a' : undefined)
            // washing on the window bars
            if (rnd(k * 3 + i + y, j + x) > .84) S(u + .08, z - 3, .3, 3, pick(['#4a8fd0', '#f4f4f4', '#e0567a', '#3f9e6d'], k + i, j))
          }
        }
        if (last) {
          // colour patches turn the corner too
          for (let v = 0, m = 1; v < d; v += d / 3, m++) {
            const c2 = cols[(i + m) % n]
            p.east(w, v, 0, d / 3, hh, shade(c2, .78))
            E(v, hh - 1, d / 3, 1, shade(c2, 1.25)); E(v, 0, d / 3, 3, '#7d4436')
          }
          slots(E, d, hh - 7)
          for (let z = 6; z + 17 < hh; z += 12) for (let v = .45; v < d - .5; v += d / 6) win(E, v, z)
        }
      })
      solar(p, w - sw + .35, d * .45, h - [4, 0, 7][(n - 1) % 3], Math.floor((sw - .4) / 1.05), 2)
      tank(p, w * .3, d * .4, h - 3); tank(p, w * .3 + 1, d * .4, h - 3)
      p.box(w * .5, d * .3, h - 3, 1.6, 1.6, 9, cols[0])
      const S = southWall(p, w / 2, d)
      arch(S, -.85, 0, 1.7, 17, WHITE); arch(S, -.62, 0, 1.24, 14, '#4a2f28'); S(-.04, 0, .08, 11, '#8a5a44')
      S(-.75, 18, 1.5, 9, '#fffaf0'); text(p, w / 2, d, 20, id.toUpperCase(), '#8b2f28')
    }, { glow: [{ x: w / 2, y: d, z: 16, r: 26, c: '#ffc76b' }, { x: w * .2, y: d, z: h * .5, r: 16, c: '#ffd68a' }, { x: w * .8, y: d, z: h * .65, r: 16, c: '#ffd68a' }] })
  }
  hostel('g1', 4, 5, 10, 6, 78, [MUSTARD, BRICK, MUSTARD, ORANGE])
  hostel('g2', 18, 5, 10, 6, 70, [BRICK, MUSTARD, TAN, MUSTARD])
  hostel('g3', 4, 15, 10, 7, 74, [ORANGE, MUSTARD, BRICK, MUSTARD])
  hostel('g4', 18, 15, 9, 7, 80, [MUSTARD, ORANGE, MUSTARD])
  hostel('b1', 4, 37, 9, 7, 78, [MUSTARD, ORANGE, BRICK])
  hostel('b2', 17, 37, 9, 7, 72, [ORANGE, MUSTARD, ORANGE])
  hostel('b7', 4, 49, 9, 7, 80, [BRICK, ORANGE, MUSTARD])

  // food outlets: the south row is lower, because the queue stands behind it on the avenue
  const shop = (id, x, y, name, wall, a, b, low) => {
    const h = low ? 13 : 17
    block(id, x, y, 5, 2, h + 12, p => {
      const S = southWall(p, 0, 1.45)
      p.box(0, 0, 0, 5, 1.45, h, wall); roof(p, 0, 0, h, 5, 1.45, wall)
      win(eastWall(p, 5, 0), .45, 5, .5, 6)
      S(.3, 3, 4.4, h - 6, '#3c2620'); S(.4, h - 6, 4.2, 2, '#ffd98a')
      for (let i = 0; i < 11; i++) S(.5 + i * .37, 5, .18, 2 + rnd(i, x) * 3, pick(['#e8703a', '#f1c84b', '#7cc36a', '#e9e1d0', '#c94f4f'], i, x))
      p.box(.2, 1.45, 0, 4.6, .2, 5, '#e6d5b8')
      awning(p, .05, 1.45, 4.9, .5, h, h - 5, a, b)
      p.box(.6, 1.15, h, 3.8, .22, 9, shade(a, .62)); text(p, 2.5, 1.37, h + 2, name, '#fff6dc')
    }, { glow: [{ x: 1.4, y: 1.6, z: 8, r: 22, c: '#ffbe5c' }, { x: 3.6, y: 1.6, z: 8, r: 22, c: '#ffbe5c' }] })
  }
  shop('dialog', 4, 25, 'DIALOG', '#d98a52', '#c0392b', '#f7ead0')
  shop('tandoor', 10, 25, 'TANDOOR', '#c9713d', '#d9822b', '#fbe6b8')
  shop('chinatown', 16, 25, 'CHINATOWN', '#c4483a', '#a81f24', '#f0c040')
  shop('nescafe', 22, 25, 'NESCAFE', '#d8c3a5', '#b3202a', '#ffffff')
  shop('zaika', 4, 33, 'ZAIKA', '#dca23a', '#2f8f5b', '#f6ecd2', 1)
  shop('taste', 10, 33, 'TASTE', '#d8743c', '#e07b28', '#ffffff', 1)
  shop('maggi', 16, 33, 'MAGGI', '#e0b03a', '#d62f2a', '#f8d33c', 1)
  shop('dev', 22, 33, 'DEV SWEETS', '#d79bb0', '#b93f74', '#fde6ef', 1)

  block('mess', 29, 17, 5, 8, 42, p => {
    const S = southWall(p, 0, 7.4), E = eastWall(p, 5, 0)
    p.box(0, 0, 0, 5, 7.4, 34, '#c9583c'); roof(p, 0, 0, 34, 5, 7.4, '#c9583c')
    slots(S, 5, 28); slots(E, 7.4, 28)
    E(0, 15, 7.4, 1, WHITE); S(0, 15, 5, 1, WHITE)
    for (let v = .5; v < 6.9; v += 1.15) { arch(E, v, 0, .8, 12, '#4b2c26'); E(v, 6, .8, 1, '#ffd98a'); win(E, v + .1, 18, .6, 7) }
    for (const u of [.35, 3.65]) { S(u, 4, 1, 8, WHITE); S(u + .1, 5, .8, 6, '#ffcf73'); win(S, u + .2, 18, .6, 7) }
    arch(S, 1.75, 0, 1.5, 13, WHITE); arch(S, 1.9, 0, 1.2, 11, '#4b2c26')
    awning(p, 1.4, 7.4, 2.2, .5, 17, 13, '#2f7f5f', '#f3ead2', .37)
    S(1.55, 18, 1.9, 9, '#fff6dc'); text(p, 2.5, 7.4, 20, 'MESS', '#8b2f28')
    // kitchen chimneys
    p.box(1, 1.4, 34, .5, .5, 7, '#9a9a96'); p.box(3.2, 3, 34, .5, .5, 6, '#9a9a96')
  }, { glow: [{ x: 2.5, y: 7.6, z: 10, r: 26, c: '#ffbe5c' }, { x: 5, y: 3, z: 8, r: 22, c: '#ffbe5c' }] })

  block('laundry', 29, 38, 4, 4, 36, p => {
    const S = southWall(p, 0, 3.7)
    p.box(0, 0, 0, 4, 3.7, 24, '#7fb4c9'); roof(p, 0, 0, 24, 4, 3.7, '#7fb4c9')
    S(0, 0, 4, 2, '#4b7486')
    for (const u of [.2, .95]) { S(u, 2, .6, 10, '#f4f7f8'); S(u + .12, 4, .36, 5, '#33505e'); S(u + .18, 7, .12, 1, '#bfe6f5') }
    S(1.8, 0, .8, 13, '#f4f7f8'); S(1.9, 0, .6, 12, '#34505c'); win(S, 3, 5, .7, 7)
    S(.5, 15, 3, 8, '#ffffff'); text(p, 2, 3.7, 16, 'LAUNDRY', '#23607a')
    for (let v = .5; v < 3.2; v += 1) win(eastWall(p, 4, 0), v, 8, .55, 8)
    // washing line on the roof
    p.px(.5, 1.6, 34, 1, 10, '#6a6a6a'); p.px(3.5, 1.6, 34, 1, 10, '#6a6a6a')
    for (let i = 0; i < 7; i++) p.south(.6 + i * .42, 1.6, 27 + i % 2, .3, 6 - i % 2, ['#e0567a', '#ffffff', '#f1c84b', '#4a8fd0', '#ffffff', '#e8702a', '#3f9e6d'][i])
  }, { glow: [{ x: 2.2, y: 3.8, z: 10, r: 22, c: '#cfeaff' }] })

  block('kumawat', 29, 48, 4, 3, 28, p => {
    const S = southWall(p, 0, 2.2)
    p.box(0, 0, 0, 4, 2.2, 18, '#a9b9a0'); p.flat(.15, .15, 18, 3.7, 1.9, '#8c8f8a')
    for (let u = .3; u < 3.8; u += .4) p.flat(u, .15, 18, .12, 1.9, '#747873')
    S(.3, 3, 1.5, 9, '#33291f'); S(.4, 9, 1.3, 2, '#ffd98a'); S(2.1, 0, 1.6, 12, '#7f8791')
    for (let z = 2; z < 12; z += 2) S(2.1, z, 1.6, 1, '#656c75')   // shutter, half the time closed
    awning(p, .1, 2.2, 3.8, .65, 16, 11, '#2f6fb0', '#4a8fd0', .95)
    p.box(.5, 1.9, 18, 3, .2, 9, '#f1c84b'); text(p, 2, 2.1, 20, 'KUMAWAT', '#8b2f28')
    p.box(2.5, 2.4, 0, .5, .45, 6, '#e2e2de')
  }, { glow: [{ x: 1, y: 2.4, z: 8, r: 20, c: '#ffbe5c' }] })

  // Lecture Hall Complex: the entrance sits east of the middle, because the stage covers the middle
  block('lhc', 46, 3, 22, 5, 62, p => {
    const Y = '#d29a20', S = southWall(p, 0, 4.1)
    // drawn from west to east, so that each lower part stands in front of the taller one before it
    const part = (a, b, n) => {
      p.box(a, 0, 0, b - a, 4.1, 45, Y); roof(p, a, 0, 45, b - a, 4.1, Y); S(a, 44, b - a, 1, '#efc65a'); slots(southWall(p, a, 4.1), b - a, 39)
      for (let i = 0, g = (b - a) / n; i < n; i++) for (let k = 0; k < 3; k++) for (const [z, h] of [[19, 8], [30, 7]]) jaali(S, a + g * (i + .5) - .81 + k * .58, z, .46, h)
    }
    part(0, 3.9, 2)
    // stair tower
    p.box(3.9, .4, 0, 1.5, 3.8, 52, Y); roof(p, 3.9, .4, 52, 1.5, 3.8, Y); for (const z of [22, 32, 41]) p.south(4.3, 4.2, z, .7, 5, '#f7f0e0')
    part(5.4, 13.6, 4); solar(p, 6, 1, 45, 7, 2)
    // centre with three tall lattice arches
    p.box(13.6, .3, 0, 5.8, 3.9, 53, Y); roof(p, 13.6, .3, 53, 5.8, 3.9, Y); slots(southWall(p, 13.6, 4.2), 5.8, 47)
    for (let k = 0; k < 3; k++) jaali(southWall(p, 0, 4.2), 14.35 + k * 1.55, 29, 1.15, 17, true)
    for (const x of [14.4, 18.4]) { p.drum(x, 2.2, 53, 5, 2, '#f4efe2'); p.dome(x, 2.2, 55, 4, '#f4efe2', 1.2) }
    p.box(19.4, 0, 0, 1.3, 4.1, 45, Y); roof(p, 19.4, 0, 45, 1.3, 4.1, Y)
    // arcade with the red tiled roof
    const A = southWall(p, 0, 4.75)
    p.box(0, 4.1, 0, 22, .65, 13, Y); A(0, 0, 22, 2, '#4a3a2c')
    for (let u = .25; u < 21.4; u += 1.05) { arch(A, u, 1, .8, 11, '#5b3a22'); A(u, 1, .8, 2, '#8a5a33') }
    tiles(p, 0, 4.1, 22, .85, 19, 13)
    // entrance
    const e = 13.9, G = southWall(p, e, 5)
    p.box(e, 4.1, 0, 5.2, .9, 29, '#dba62c', '#e9bd52'); G(0, 28, 5.2, 1, '#f3d27a'); G(0, 0, 5.2, 2, '#4a3a2c')
    for (let k = 0; k < 3; k++) { arch(G, .4 + k * 1.55, 0, 1.3, 17, '#f0c55c'); arch(G, .5 + k * 1.55, 0, 1.1, 15, '#4f2f1f'); G(.6 + k * 1.55, 1, .9, 5, '#a86a35') }
    text(p, e + 2.6, 5, 18, 'LHC', '#3a2413', 2)
    // brick red end
    const E = eastWall(p, 22, 0)
    p.box(20.7, 0, 0, 1.3, 4.3, 50, '#a63a30'); roof(p, 20.7, 0, 50, 1.3, 4.3, '#a63a30')
    for (const z of [6, 20, 33]) { jaali(southWall(p, 20.7, 4.3), .35, z, .6, 9, true); for (let v = .5; v < 4; v += 1.2) jaali(E, v, z, .7, 9, true) }
    E(0, 45, 4.3, 2, WHITE); p.south(20.7, 4.3, 45, 1.3, 2, WHITE)
  }, { glow: [{ x: 16.5, y: 5, z: 10, r: 34, c: '#ffc46a' }, { x: 6, y: 5, z: 8, r: 24, c: '#ffc46a' }, { x: 10, y: 5, z: 8, r: 24, c: '#ffc46a' }, { x: 2, y: 5, z: 8, r: 24, c: '#ffc46a' }] })

  block('stage', 54, 10, 6, 2, 40, p => {
    p.box(0, 0, 0, 6, 2, 7, '#3a3346', '#57496b')
    for (let u = .1; u < 6; u += .4) p.south(u, 2, 1, .2, 5, '#4d4360')
    p.box(.5, .15, 7, 5, .15, 20, '#5a2a82'); p.south(.65, .3, 9, 4.7, 16, '#7b3aa8')
    for (let i = 0; i < 9; i++) p.south(.75 + i * .52, .3, 9, .26, 3 + rnd(i, 4) * 5, pick(['#f5b041', '#e5487c', '#46c7e8'], i, 2))
    text(p, 3, .3, 17, 'ONEIROS', '#ffe9a8')
    for (const x of [.2, 5.8]) { p.px(x, .3, 38, 2, 31, '#a9adb5', -1); for (let z = 10; z < 38; z += 4) p.px(x, .3, z, 2, 1, '#6d717a', -1) }
    p.south(.2, .3, 35, 5.6, 3, '#a9adb5')
    for (let i = 0; i < 7; i++) p.px(.6 + i * .8, .3, 35, 3, 3, ['#ff5d73', '#ffd34d', '#5de0ff', '#8dff7a'][i % 4])
    // light beams on the smoke
    p.c.globalAlpha = .22; [[1.4, '#ff5d73'], [3, '#ffd34d'], [4.6, '#5de0ff']].forEach(([x, col]) => poly(p, [[x, .3, 34], [x - .7, 1.5, 7], [x + .7, 1.5, 7]], col)); p.c.globalAlpha = 1
    for (const x of [.2, 5.2]) { p.box(x, 1.2, 7, .6, .5, 11, '#22222a'); p.south(x + .12, 1.7, 9, .36, 3, '#5a5a66'); p.south(x + .12, 1.7, 13, .36, 3, '#5a5a66') }
    p.px(3, 1.3, 16, 1, 9, '#d7d7de'); p.px(3, 1.3, 18, 3, 2, '#22222a', -1)
  }, { glow: [{ x: 1.4, y: .4, z: 34, r: 26, c: '#ff5d73' }, { x: 3, y: .4, z: 34, r: 30, c: '#ffd34d' }, { x: 4.6, y: .4, z: 34, r: 26, c: '#5de0ff' }, { x: 3, y: 1.5, z: 8, r: 34, c: '#b46bff' }] })
  const stall = (x, y, a) => block('stall', x, y, 1.6, 1.2, 20, p => {
    p.box(.1, .2, 0, 1.4, .7, 7, '#c79a62'); for (const u of [.12, 1.45]) p.px(u, .85, 16, 1, 10, '#77604a')
    awning(p, .05, .1, 1.5, 1, 18, 13, a, '#fff6e2', .3)
  }, { glow: [{ x: .8, y: .9, z: 9, r: 16, c: '#ffbe5c' }] })
  stall(51.6, 10.4, '#d9822b'); stall(61.2, 10.4, '#2f8f5b'); stall(63.6, 10.4, '#b93f74')

  // ordinary academic wall: rows of windows between piers
  const rows = (f, len, h, first, col) => {
    for (let u = 0; u < len - .1; u += 1) f(u, 0, .16, h - 6, col)
    for (let z = first; z + 14 < h; z += 13) for (let u = .32; u < len - .6; u += 1) { f(u, z, .56, 8, WHITE); f(u + .06, z + 1, .44, 6, '#3f7f8c'); f(u + .06, z + 5, .2, 2, '#9fd0d6') }
  }
  block('ab1', 43, 23, 8, 12, 66, p => {
    const C = '#e6cfa4', T = '#b5533a', S = southWall(p, 0, 11.5), E = eastWall(p, 7.6, 0)
    p.box(0, 0, 0, 7.6, 11.5, 52, C); roof(p, 0, 0, 52, 7.6, 11.5, C)
    rows(S, 7.6, 52, 19, '#d3b482'); rows(E, 11.5, 52, 19, '#d3b482')
    for (const f of [S, E]) { const l = f === S ? 7.6 : 11.5; f(0, 45, l, 7, T); slots(f, l, 46); f(0, 14, l, 2, T); f(0, 0, l, 3, '#8a6a4d') }
    // cafeteria along the ground floor, east side
    for (let v = .5; v < 11; v += 1.35) { arch(E, v, 0, 1.05, 12, '#6a3524'); E(v + .1, 5, .85, 3, '#ffd07a') }
    for (const u of [.4, 5.7]) jaali(S, u, 3, 1.4, 10, true)
    p.box(2.4, 11.5, 0, 2.8, .45, 20, T); const D = southWall(p, 2.4, 11.95)
    arch(D, .7, 0, 1.4, 12, WHITE); arch(D, .85, 0, 1.1, 10, '#3f2a22'); text(p, 3.8, 11.95, 13, 'AB1', '#fff6dc')
    solar(p, .8, .8, 52, 6, 2); p.box(2.2, 4, 52, 2.6, 2.6, 9, T); tank(p, 6.4, 5.5, 52); tank(p, 6.4, 4.5, 52); solar(p, .8, 7.6, 52, 6, 2)
  }, { glow: [{ x: 3.8, y: 12, z: 10, r: 24, c: '#ffd08a' }, { x: 7.6, y: 4, z: 7, r: 26, c: '#ffbe5c' }, { x: 7.6, y: 8, z: 7, r: 26, c: '#ffbe5c' }] })

  block('oldmess', 55, 23, 7, 10, 38, p => {
    const C = '#e2b65a', S = southWall(p, .3, 9.4), E = eastWall(p, 6.7, 0)
    p.box(.3, .3, 0, 6.4, 9.1, 21, C)
    for (let u = .4; u < 6; u += 1.15) if (u < 2 || u > 3.8) { arch(S, u, 2, .8, 13, WHITE); arch(S, u + .1, 3, .6, 11, '#5a3a26') }
    for (let v = .7; v < 9; v += 1.15) { arch(E, v, 2, .8, 13, WHITE); arch(E, v + .1, 3, .6, 11, '#5a3a26'); E(v + .1, 6, .6, 2, '#ffd07a') }
    // hipped tile roof
    const T = '#ad4634', a = [2.6, 3, 37], b = [4.4, 3, 37], c = [4.4, 7, 37], d = [2.6, 7, 37]
    poly(p, [[0, 0, 21], [7, 0, 21], b, a], shade(T, .9)); poly(p, [[0, 0, 21], a, d, [0, 9.9, 21]], shade(T, .95))
    poly(p, [[7, 0, 21], [7, 9.9, 21], c, b], shade(T, .72)); poly(p, [[0, 9.9, 21], [7, 9.9, 21], c, d], T); poly(p, [a, b, c, d], shade(T, 1.2))
    for (let u = .5; u < 7; u += .6) poly(p, [[u, 9.9, 21], [u + .12, 9.9, 21], [2.6 + u * .257 + .05, 7, 37], [2.6 + u * .257, 7, 37]], shade(T, .85))
    for (let v = .5; v < 9.8; v += .6) poly(p, [[7, v, 21], [7, v + .12, 21], [4.4, 3 + v * .404 + .05, 37], [4.4, 3 + v * .404, 37]], shade(T, .6))
    p.south(0, 9.9, 19, 7, 2, '#7c2f24'); p.east(7, 0, 19, 9.9, 2, '#5f231b')
    arch(S, 2.45, 0, 1.4, 13, '#4b2c26'); p.box(1.4, 9.7, 17, 4.2, .2, 9, '#fff6dc'); text(p, 3.5, 9.9, 19, 'OLD MESS', '#8b2f28')
  }, { glow: [{ x: 3.5, y: 9.9, z: 8, r: 26, c: '#ffbe5c' }, { x: 7, y: 5, z: 8, r: 24, c: '#ffbe5c' }] })

  block('ab2', 66, 23, 11, 12, 60, p => {
    const C = '#dcc7a6', T = '#a8503c', h = 52, t = 2.4, W = 11, D = 11.5
    const wing = (x, y, w, d) => { p.box(x, y, 0, w, d, h, C); roof(p, x, y, h, w, d, C) }
    const top = (f, l) => { f(0, h - 7, l, 7, T); slots(f, l, h - 6) }
    wing(0, 0, W, t); rows(southWall(p, t, t), W - 2 * t, h, 6, '#c9ae84'); top(southWall(p, 0, t), W)
    wing(0, t, t, D - 2 * t); rows(eastWall(p, t, t), D - 2 * t, h, 6, '#c9ae84'); top(eastWall(p, t, t), D - 2 * t)
    p.flat(t, t, 0, W - 2 * t, D - 2 * t, '#6fa650')
    for (const [x, y, k] of [[3.6, 3.6, 0], [6.6, 3.4, 1], [3.6, 6.2, 2]]) paintTree(p, x, y, k, x, y)
    wing(W - t, t, t, D - 2 * t); wing(0, D - t, W, t); solar(p, .8, .5, h, 9, 1); solar(p, 1, D - 1.7, h, 8, 1)
    const S = southWall(p, 0, D), E = eastWall(p, W, 0)
    rows(S, W, h, 19, '#c9ae84'); rows(E, D, h, 19, '#c9ae84'); top(S, W); top(E, D)
    for (const [f, l] of [[S, W], [E, D]]) { f(0, 14, l, 2, T); f(0, 0, l, 3, '#8a6a4d'); for (let u = .4; u < l - .8; u += 1.2) if (f === E || u < 3.4 || u > 6.6) jaali(f, u, 3, .85, 10, true) }
    p.box(3.9, D, 0, 3.2, .45, 22, T); const G = southWall(p, 3.9, D + .45)
    arch(G, .75, 0, 1.7, 13, WHITE); arch(G, .9, 0, 1.4, 11, '#6fa650'); G(.9, 0, 1.4, 3, '#cdbb98'); text(p, 5.5, D + .45, 15, 'AB2', '#fff6dc')
  }, { glow: [{ x: 5.5, y: 12, z: 10, r: 26, c: '#ffd08a' }, { x: 5.5, y: 5, z: 40, r: 40, c: '#ffd08a' }] })

  block('ab3', 71, 39, 7, 8, 62, p => {
    const G = '#a3a5a4', T = '#9e3b30', S = southWall(p, .2, 7.4), E = eastWall(p, 6.8, .2)
    p.box(.2, .2, 0, 6.6, 7.2, 42, G)
    for (const [f, l] of [[S, 6.6], [E, 7.2]]) {
      f(0, 0, l, 2, '#6d6f70'); f(0, 27, l, 2, '#d8d5cc'); f(0, 29, l, 9, '#5b3a22'); f(0, 30, l, 6, '#f0a548')   // warm lit top gallery
      for (let u = 0; u < l; u += .82) f(u, 29, .18, 9, '#d8d5cc')
      for (let u = .3; u < l - .8; u += 1.35) if (f === E || u < 1.6 || u > 4.2) jaali(f, u, 6, .9, 17, false, '#6f6a5e')
      // creepers hanging from the ledge
      for (let u = .1; u < l - .3; u += .3) if (rnd(u * 7, l) > .42) { const n = 4 + rnd(u * 3, l) * 13; f(u, 28 - n, .26, n, pick(['#3f7f3a', '#5a9c45', '#2f6b35'], u * 9, 1)) }
    }
    // the blue and the red courtyard show through the doors
    S(1.75, 0, 3.1, 25, '#d8d5cc')
    arch(S, 1.95, 0, 1.25, 16, '#1f5fb5'); arch(S, 2.15, 0, .85, 12, '#0f3a78'); arch(S, 3.4, 0, 1.25, 16, '#c0392b'); arch(S, 3.6, 0, .85, 12, '#7c1f1a')
    S(2.5, 4, .15, 4, '#e8c45a'); S(3.95, 4, .15, 4, '#e8c45a'); text(p, 3.5, 7.4, 18, 'AB3', '#8b2f28')
    // two red roofs, the small one on top
    const hip = (m, z, k, rise) => {
      const x1 = 7 - m, y1 = 7.8 - m
      poly(p, [[m, m, z], [x1, m, z], [x1 - k, m + k, z + rise], [m + k, m + k, z + rise]], T); poly(p, [[m, m, z], [m + k, m + k, z + rise], [m + k, y1 - k, z + rise], [m, y1, z]], T)
      poly(p, [[x1, m, z], [x1, y1, z], [x1 - k, y1 - k, z + rise], [x1 - k, m + k, z + rise]], shade(T, .72)); poly(p, [[m, y1, z], [x1, y1, z], [x1 - k, y1 - k, z + rise], [m + k, y1 - k, z + rise]], T)
      for (let u = m + .4; u < x1 - .2; u += .5) { const q = m + k + (u - m) * (x1 - m - 2 * k) / (x1 - m); poly(p, [[u, y1, z], [u + .1, y1, z], [q + .08, y1 - k, z + rise], [q, y1 - k, z + rise]], shade(T, .82)) }
      p.south(m, y1, z - 2, x1 - m, 2, shade(T, 1.25)); p.east(x1, m, z - 2, y1 - m, 2, shade(T, .9))
      p.flat(m + k, m + k, z + rise, x1 - m - 2 * k, y1 - m - 2 * k, '#8d8f8e')
    }
    hip(0, 42, 1.3, 7); p.box(2, 2, 49, 3, 3.8, 5, '#e0ddd2'); hip(1.7, 54, 1.2, 6)
  }, { glow: [{ x: 3.4, y: 7.4, z: 32, r: 30, c: '#ffb14d' }, { x: 6.8, y: 4, z: 32, r: 30, c: '#ffb14d' }, { x: 2.8, y: 7.4, z: 6, r: 16, c: '#6fa8ff' }, { x: 4.2, y: 7.4, z: 6, r: 16, c: '#ff8a6b' }] })

  // ---------- the dome building ----------
  const column = (p, x, y, z, h, wide = 3) => {
    p.px(x, y, z + h, wide, h, '#fffaf0', -1); p.px(x, y, z + h, 1, h, '#cdbb9b', wide - 2)
    p.px(x, y, z + h, wide + 2, 2, '#fffdf6', -2); p.px(x, y, z + 2, wide + 2, 2, '#dccbab', -2)
  }
  block('dome', 49, 44, 22, 5, 136, p => {
    const L = 21.8, TEAL = '#2f8a94', E = eastWall(p, L, 0)
    p.box(0, 0, 0, L, 5, 7, '#cdb48c', '#e2d2b2')
    const pane = (f, u, z, h, w = .56) => { f(u, z, w, h, WHITE); f(u + .08, z + 1, w - .16, h - 2, TEAL); f(u + .08, z + h - 4, w / 3, 2, '#9ad6d8') }
    const wing = o => {
      const W = southWall(p, o, 4), F = southWall(p, o, 4.85), l = 6
      p.box(o, 0, 7, l, 4, 33, CREAM); roof(p, o, 0, 40, l, 4, CREAM); solar(p, o + .5, .8, 40, 5, 2); W(0, 7, l, 33, '#e4d4b6')
      for (let k = 0; k < 6; k++) { pane(W, k + .24, 10, 10); pane(W, k + .24, 23, 9) }
      for (let k = 0; k <= 6; k++) column(p, o + .15 + k * .95, 4.7, 7, 27, 4)
      p.box(o, 4, 34, l, .85, 6, CREAM, '#fff6e2'); F(0, 34, l, 1, '#c5ad84'); F(0, 39, l, 1, '#ffffff')
      for (let u = .1; u < l; u += .35) F(u, 41, .16, 3, '#f7ecd4'); F(0, 44, l, 1, '#fffaf0')
    }
    wing(0)
    // centre block and portico, as wide as the grand stairs
    const a = 6, w = 10, P = southWall(p, a, 4.1)
    p.box(a, .1, 0, w, 4, 54, CREAM); P(0, 12, w, 42, '#dcc9a6')
    for (let k = 0; k < 9; k++) { const u = .5 + k * 1.03; arch(P, u, 12, .76, 18, WHITE); arch(P, u + .1, 12, .56, 16, k === 4 ? '#5a3324' : TEAL); pane(P, u + .1, 33, 9) }
    p.box(a, 4.1, 0, w, .9, 12, '#a5523f', '#c98a6e')
    for (let k = 0; k < 10; k++) column(p, a + .35 + k * 1.033, 4.75, 12, 33, 5)
    p.box(a, 4.1, 45, w, .9, 9, CREAM, '#fff3da'); p.south(a, 5, 45, w, 1, '#c5ad84'); p.south(a, 5, 53, w, 1, '#ffffff'); text(p, a + w / 2, 5, 47, 'LIBRARY', '#8a5a33')
    p.flat(a + .3, .4, 54, w - .6, 4.2, '#d8c8a8')
    // high windows on the side above the wing roof, then the wing itself in front
    for (let v = .5; v < 3.6; v += .9) pane(eastWall(p, a + w, 0), v, 43, 7)
    wing(a + w - .2); for (let v = .3; v < 3.6; v += .9) { pane(E, v, 11, 10); pane(E, v, 24, 9) }
    // drum with columns
    const x = 11, y = 2.4, r = 31
    p.drum(x, y, 54, 34, 5, '#e9dabb'); p.drum(x, y, 59, 32, 1, '#fff3da'); p.drum(x, y, 60, r - 3, 22, '#c9b48e')
    const ring = (f, n, o = .5) => { for (let k = 0; k < n - o * 2 + 1; k++) { const t = -Math.PI / 2 + Math.PI * (k + o) / n; f(Math.round(Math.sin(t) * (r - 1)), Math.round(Math.cos(t) * (r - 1) / 2), t) } }
    ring((i, j) => { p.px(x, y, 80, 4, 15, TEAL, i - 2, j - 2); p.px(x, y, 82, 4, 2, '#1d5f69', i - 2, j - 2) }, 13, 1)
    ring((i, j) => { p.px(x, y, 82, 3, 22, '#fffaf0', i - 1, j); p.px(x, y, 82, 1, 22, '#c5b18b', i + 1, j) }, 13)
    p.drum(x, y, 81, r + 2, 4, '#f3e6ca'); p.drum(x, y, 85, r, 1, '#fff8e6')
    // golden ribbed dome: a rib is a line of equal longitude
    const R = 30, tall = 33, gold = '#dca026', X0 = p.X(x, y), Y0 = p.Y(x, y, 86)
    p.drum(x, y, 86, R, 1, shade(gold, 1.15)); p.dome(x, y, 87, R, gold, tall / R)
    for (let k = -5; k <= 5; k++) for (let j = 0; j < tall - 1; j++) {
      const q = Math.sqrt(1 - (j / tall) ** 2), t = k * Math.PI / 11.6
      p.c.fillStyle = k < 0 ? '#ffe08a' : k < 3 ? '#f0bd4a' : '#a86f14'
      p.c.fillRect(Math.round(X0 + Math.sin(t) * R * q), Math.round(Y0 - 1 - j + Math.cos(t) * R * q * .42 * (1 - j / tall)), 1, 1)
    }
    p.drum(x, y, 117, 6, 3, '#f3e6ca'); p.dome(x, y, 121, 5, gold, 1); p.px(x, y, 136, 1, 11, '#ffd766'); p.px(x, y, 131, 3, 3, '#ffd766', -1)
  }, { glow: [{ x: 11, y: 2.4, z: 95, r: 56, c: '#ffcf5e' }, { x: 11, y: 5, z: 26, r: 46, c: '#ffdca0' }, { x: 7.5, y: 5, z: 24, r: 30, c: '#ffdca0' }, { x: 14.5, y: 5, z: 24, r: 30, c: '#ffdca0' }, { x: 2.5, y: 5, z: 20, r: 30, c: '#ffdca0' }, { x: 19.5, y: 5, z: 20, r: 30, c: '#ffdca0' }] })

  block('amphi', 43, 47, 5, 5, 12, p => {
    // a bowl: the seats step down from the north and west edges to the south-east corner
    for (let i = 0; i < 5; i++) { const h = 11 - i * 2.5, col = i % 2 ? '#bf7f5e' : '#d9a67e'; p.box(i, i, 0, 5 - i, 1, h, col); p.box(i, i, 0, 1, 5 - i, h, col) }
  })
  // the gate is only decoration: it never opens for students
  block('vip', 58, 57, 4, 1, 34, p => {
    for (const x of [0, 3.3]) { p.box(x, .15, 0, .7, .7, 26, MUSTARD); p.south(x, .85, 0, .7, 3, '#7d4436'); jaali(southWall(p, x, .85), .15, 7, .4, 11, true); p.dome(x + .35, .5, 27, 5, '#dca026', 1.1) }
    for (let u = .75; u < 3.3; u += .22) p.south(u, .5, 0, .07, 16, '#33302f')
    p.south(.7, .5, 3, 2.6, 1, '#33302f'); p.south(.7, .5, 13, 2.6, 1, '#d8a93a')
    p.box(.7, .3, 17, 2.6, .4, 9, BRICK); text(p, 2, .7, 19, 'VIP', '#ffe9a8')
  }, { glow: [{ x: .4, y: .9, z: 26, r: 18, c: '#ffd08a' }, { x: 3.7, y: .9, z: 26, r: 18, c: '#ffd08a' }] })

  // ---------- small things ----------
  const tree = (x, y, kind = Math.floor(rnd(x, y) * 4)) => small(.3, 'tree', x, y, 1, 1, 48, p => paintTree(p, .5, .5, kind, x, y))
  const lamp = (x, y) => small(.2, 'lamp', x, y, .7, .7, 36, p => {
    const a = p.X(.35, .35), b = p.Y(.35, .35, 0), c = p.c
    c.fillStyle = '#7b7f86'; c.fillRect(a, b - 27, 2, 27); c.fillStyle = '#b9bdc4'; c.fillRect(a, b - 27, 1, 27); c.fillStyle = '#5c6067'; c.fillRect(a - 1, b - 2, 4, 2)
    c.fillStyle = '#ffe9a8'; c.fillRect(a - 2, b - 30, 6, 3); c.fillStyle = '#ffffff'; c.fillRect(a - 5, b - 32, 12, 2); c.fillRect(a - 3, b - 33, 8, 1)
  }, { glow: [{ x: .35, y: .35, z: 29, r: 30, c: '#ffd98a' }] })
  const flowers = (x, y, white) => small(.6, 'flowers', x, y, 1, 1, 20, p => {
    const c = p.c, a = p.X(.5, .5), b = p.Y(.5, .5, 0)
    ;[[-6, -4, 5], [6, -4, 5], [0, -7, 7], [-2, -11, 5]].forEach(([i, j, r]) => { blob(c, a + i, b + j, r, '#2f6b35'); blob(c, a + i - 1, b + j - 1, r - 2, '#4a8f41') })
    for (let i = 0; i < 34; i++) { const u = rnd(i, x + y) * 2 - 1, v = rnd(x - y, i); c.fillStyle = white ? pick(['#ffffff', '#fff3f7', '#f3dfe8'], i, 1) : pick(['#e83e8c', '#ff6fb0', '#c9267a'], i, 1); c.fillRect(Math.round(a + u * 10 * (1 - v * .5)), Math.round(b - 1 - v * 14), 2, 2) }
  })
  const bench = (x, y) => { const t = thing('bench', x, y, 1.4, .6, 11, p => {
    for (const u of [.1, 1.15]) p.box(u, .1, 0, .15, .4, 4, '#e6dcc8')
    p.box(0, .1, 6, 1.4, .08, 4, '#a84832'); p.box(0, .1, 4, 1.4, .42, 2, '#b9553b', '#d0714f'); p.flat(0, .3, 6, 1.4, .06, '#8f3d2a')
  }); solids.push({ x, y: y + .1, w: 1.4, d: .4 }) }
  const goal = (x, west) => { thing('goal', x, 14.4, .6, 2.4, 18, p => {
    const back = west ? .05 : .55, front = west ? .55 : .05
    p.c.globalAlpha = .4; p.east(back, 0, 0, 2.4, 13, '#ffffff'); p.flat(.05, 0, 13, .5, 2.4, '#ffffff'); p.c.globalAlpha = 1
    p.px(front, .02, 15, 2, 15, '#ffffff'); p.px(front, 2.38, 15, 2, 15, '#ffffff'); p.east(front, 0, 14, 2.4, 2, '#ffffff')
  }); solids.push({ x, y: 14.4, w: .6, d: .15 }, { x, y: 16.65, w: .6, d: .15 }, { x: x + (west ? 0 : .45), y: 14.4, w: .15, d: 2.4 }) }
  const hoop = (x, west) => small(.3, 'hoop', x, 52.4, 1, 1.2, 38, p => {
    const k = west ? 1 : -1
    p.px(.5, .6, 24, 2, 24, '#3a4350')
    p.east(.5 + k * .2, .1, 20, 1, 13, '#ffffff'); p.east(.5 + k * .2, .4, 22, .4, 5, '#e0452f'); p.east(.5 + k * .2, .47, 23, .26, 3, '#ffffff')
    p.px(.5 + k * .35, .6, 22, 7, 2, '#ff6a2b', -3); p.px(.5 + k * .35, .6, 20, 5, 3, '#f1f1f1', -2)
  })

  goal(46.7, true); goal(66.7, false); hoop(16.2, true); hoop(25.8, false)
  for (const x of [4, 10, 16, 22, 28]) tree(x, 27.95)
  for (const x of [2.4, 7.4, 13.4, 19.4, 25.4, 31.4]) lamp(x, 28.1)
  for (const x of [5.2, 11.2, 17.2, 23.2]) flowers(x + 3.6, 27.95, x % 4 < 2)
  for (const x of [3.4, 9.4, 15.4, 21.4, 27.4]) flowers(x, 31.1, x % 4 < 2)
  for (const x of [5.6, 11.6, 17.6, 23.6, 30.6]) lamp(x, 31.2)
  for (const x of [7.4, 13.4, 19.4, 25.4]) bench(x, 31.3)
  // between the hostels
  for (const x of [4.6, 8, 11.6, 19, 22, 25.4]) { tree(x, 2.6); tree(x, 23.3) }
  for (const [x, y] of [[4.4, 45.3], [11.6, 45.3], [17.4, 45.3], [24.6, 45.3], [4.6, 57.6], [11.4, 57.6], [28.6, 55.6], [31.6, 55.6], [29.4, 44.8], [32, 44.8]]) tree(x, y)
  for (const y of [5, 11, 17, 23, 36, 41, 46, 52, 57]) tree(1.4, y, 3)
  for (const y of [3, 7, 11, 36, 40, 45, 52, 56]) tree(34.6, y)
  for (const [x, y] of [[14.2, 9], [17, 6], [14.2, 18], [17, 15.4], [13.6, 38.5], [16, 41.5], [13.6, 50.5], [27.4, 38], [27.6, 50], [22, 46]]) lamp(x, y)
  for (const [x, y, w] of [[5.4, 11.3], [11, 11.3, 1], [19.4, 11.3, 1], [25, 11.3], [6, 44.3], [10.2, 44.3, 1], [18.6, 44.3, 1], [23, 44.3], [5.4, 56.2, 1], [10.4, 56.2], [29.2, 13], [31.4, 13, 1]]) flowers(x, y, w)
  bench(9.6, 13); bench(20, 13); bench(20.4, 47.6); bench(23, 47.6)
  // campus side
  for (const x of [48, 52, 56, 60, 64]) tree(x, 19.5)
  for (const y of [2, 6, 10, 14, 18]) tree(43.2, y)
  for (const [x, y] of [[45, 9], [50, 21.5], [58, 21.5], [66, 21.5], [52.7, 26], [52.7, 32], [63.7, 26], [63.7, 32], [47, 38], [53.6, 38], [66, 38], [54.2, 54.6], [65.2, 54.6], [57, 55], [62.4, 55]]) lamp(x, y)
  for (const [x, y] of [[45, 40.6], [49, 38], [51.4, 40.6], [67.6, 38], [67.6, 41], [49.6, 50.6], [52.4, 50.6], [50.4, 54], [66.4, 50.6], [69, 50.6], [67.4, 54], [72.4, 52], [75.4, 53.4], [72.6, 56], [77, 56.4], [45.4, 55.6], [78.4, 36.6], [78.4, 28]]) tree(x, y)
  for (const [x, y, w] of [[52.4, 36.4], [55.8, 36.4, 1], [63, 36.4], [53.6, 50, 1], [65.4, 50], [53.6, 52.2], [65.4, 52.2, 1], [52.4, 29, 1], [63.4, 29], [72.6, 36, 1], [78.6, 45]]) flowers(x, y, w)
  bench(56.6, 39); bench(61.6, 39); bench(50.6, 56.4); bench(67.6, 56.4)
  // Joggers Park: trees around the path, benches beside it
  for (const [x, y] of [[70.2, 8.4], [73, 8.2], [76, 8.6], [77.9, 11], [70.2, 12], [73.8, 11.2], [77.8, 15], [70.2, 16], [74.4, 15.4], [77.6, 18.8], [74, 19.6]]) tree(x, y)
  bench(75.6, 12.4); bench(71.6, 14.6); bench(75.4, 17.6); flowers(72, 10); flowers(76.4, 20, 1); lamp(72.4, 17.8); lamp(75, 10)

  // underpass: a guard cabin and flap barrier cabinets on both sides, the middle stays open
  block('cabin', 34, 27.4, 1.3, 1.2, 28, p => {
    p.box(.05, .05, 0, 1.2, 1.1, 20, '#2f5fa8'); p.south(.2, 1.15, 8, .9, 8, '#cfe8f2'); p.east(1.25, .25, 8, .7, 8, '#9cc3d3'); p.box(0, 0, 20, 1.3, 1.2, 2, '#f3ead2')
    p.south(.12, 1.2, 22, 1.06, 7, '#ffffff'); text(p, .65, 1.2, 23, 'GHS', '#2f5fa8')
  }, { glow: [{ x: .7, y: 1.2, z: 12, r: 18, c: '#d7ecff' }] })
  for (const x of [34.6, 40.9]) for (const [y, k] of [[28.72, 1], [31, 0]]) block('flap', x, y, .8, .28, 13, p => {
    p.box(0, 0, 0, .8, .28, 9, '#c9ced4'); p.south(.1, .28, 6, .25, 2, k ? '#39d353' : '#e5483c'); p.box(.5, .08, 9, .16, .12, 4, '#22262b')
  })

  // everything between the fences is road; the underpass y 29..31 is the only way across
  solids.push({ x: 35.8, y: 0, w: 5.4, d: 29 }, { x: 35.8, y: 31, w: 5.4, d: 29 })
  solids.push({ x: 35.4, y: 28.8, w: .4, d: .2 }, { x: 35.4, y: 31, w: .4, d: .2 })
  solids.push({ x: 0, y: 0, w: 80, d: .4 }, { x: 0, y: 0, w: .4, d: 60 }, { x: 0, y: 59.6, w: 80, d: .4 }, { x: 79.6, y: 0, w: .4, d: 60 })

  // ---------- ground ----------
  const STONE = ['#cfc3b2', '#c6b7a4', '#d6c9b6', '#bcae9f', '#c99c86', '#b98472'], LIGHT = ['#e2d3b6', '#dccbab', '#e6d9be'], GRASS = '#86b552'
  const pave = (p, x, y, w, d, cols, band) => {
    p.flat(x, y, 0, w, d, cols[0])
    for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) p.flat(x + i, y + j, 0, Math.min(1, w - i), Math.min(1, d - j), pick(cols, x + i, y + j))
    if (band) for (let i = 0; i < w; i += 4) p.flat(x + i, y, 0, .14, d, band)
    p.flat(x, y, 0, w, .1, '#8f8172'); p.flat(x, y, 0, .1, d, '#8f8172')
  }
  const lawn = (p, x, y, w, d, col = GRASS) => {
    p.flat(x - .08, y - .08, 0, w + .16, d + .16, '#d9cdb6'); p.flat(x, y, 0, w, d, col)
    for (let i = 0; i < w * d * 5; i++) p.px(x + .1 + rnd(i, x) * (w - .2), y + .1 + rnd(y, i) * (d - .2), 0, 2, 1, shade(col, i % 3 ? .9 : 1.14))
  }
  // outline of a rectangle, for court markings
  const line = (p, x, y, w, d, col = '#ffffff', t = .09) => { p.flat(x, y, 0, w, t, col); p.flat(x, y + d - t, 0, w, t, col); p.flat(x, y, 0, t, d, col); p.flat(x + w - t, y, 0, t, d, col) }
  const oval = (p, x, y, r, col, fill) => { const c = p.c; c.beginPath(); c.ellipse(p.X(x, y), p.Y(x, y, 0), r * 22.6, r * 11.3, 0, 0, 7); if (fill) { c.fillStyle = col; c.fill() } else { c.strokeStyle = col; c.lineWidth = 1.5; c.stroke() } }

  const ground = p => {
    p.flat(0, 0, 0, 80, 60, '#dcbf8f')
    for (let i = 0; i < 2600; i++) p.px(rnd(i, 1) * 79.8, rnd(2, i) * 59.8, 0, 2, 1, i % 2 ? '#cfae7b' : '#e8d0a4')
    // hostel side
    lawn(p, 1, 1.6, 33.4, 22.8); lawn(p, 1, 35.6, 33.4, 23.4)
    pave(p, 14.4, 1.6, 3.2, 23.4, STONE, 0); pave(p, 2.6, 12, 26, 2.4, STONE, '#6e6a68'); pave(p, 27.9, 1.6, 1, 25.4, STONE); pave(p, 2.6, 22.2, 26.3, 1, STONE); pave(p, 28, 25, 7.4, 2, STONE)
    pave(p, 1, 35, 34.4, 1.6, STONE, '#6e6a68'); pave(p, 13.2, 36.6, 3.6, 22.4, STONE); pave(p, 2.6, 46.4, 32, 1.8, STONE, '#6e6a68'); pave(p, 26.6, 36.6, 2.2, 22.4, STONE); pave(p, 29, 42, 5, 1.6, STONE); pave(p, 28.8, 51, 5, 2, STONE)
    pave(p, 7.2, 44, 2.6, 2.4, LIGHT); pave(p, 20.2, 44, 2.6, 2.4, LIGHT); pave(p, 7.2, 56, 2.6, 2.6, LIGHT); pave(p, 7.6, 11, 2.8, 1, LIGHT); pave(p, 21.6, 11, 2.8, 1, LIGHT)
    // avenue
    pave(p, .8, 27, 34.6, 6, STONE, '#6e6a68'); pave(p, .8, 29, 34.6, 2, ['#b8b2ab', '#afa9a3', '#c1bbb3'])
    p.flat(.8, 28.95, 0, 34.6, .1, '#f3ead8'); p.flat(.8, 31, 0, 34.6, .1, '#f3ead8')
    for (let x = 2; x < 33; x += 6) { lawn(p, x, 27.95, x > 27 ? 4 : 5.4, .95); lawn(p, x, 31.15, 5.4, .95) }
    // basketball courts
    p.flat(16, 49, 0, 11, 8, '#3b56b0'); p.flat(16.7, 49.7, 0, 9.6, 6.6, '#d77f92')
    for (const x of [16.7, 23.9]) p.flat(x, 51.6, 0, 2.4, 2.8, '#52b08c')
    oval(p, 21.5, 53, 1, '#52b08c', true); oval(p, 21.5, 53, 1, '#ffffff'); p.flat(21.45, 49.7, 0, .09, 6.6, '#ffffff')
    line(p, 16.7, 49.7, 9.6, 6.6); line(p, 16.7, 51.6, 2.4, 2.8); line(p, 23.9, 51.6, 2.4, 2.8)

    pave(p, 28, 33, 7.4, 2, STONE)

    // campus side
    lawn(p, 41.6, 1.6, 37.4, 57.2, '#8fba58')
    pave(p, 41.4, 1.6, 1.6, 57.4, STONE); pave(p, 44.4, 8, 25, 2, LIGHT, '#c08a6a'); pave(p, 41.4, 20.6, 37.6, 2.4, STONE, '#6e6a68')
    pave(p, 51, 23, 4, 13, LIGHT); pave(p, 62, 23, 4, 13, LIGHT); pave(p, 41.4, 35, 37.6, 1.2, STONE)
    for (const [x, y] of [[52, 25], [52, 30.6], [63, 25], [63, 30.6]]) lawn(p, x, y, 2, 3.6)
    // plaza: cream slabs with red diamonds
    pave(p, 42, 36, 29, 8, LIGHT, '#c9a27e')
    for (let x = 44; x < 71; x += 4) for (const y of [38, 42]) p.flat(x - .45, y - .45, 0, .9, .9, '#b9604a')
    oval(p, 60, 40.6, 2.1, '#b9604a', true); oval(p, 60, 40.6, 1.75, '#ecdfc4', true); oval(p, 60, 40.6, 1, '#dca026', true); oval(p, 60, 40.6, .7, '#ecdfc4', true)
    // south of the dome building
    pave(p, 48, 44, 1, 9, LIGHT); pave(p, 71, 47, 8, 2, STONE); pave(p, 78, 36, 1, 12, STONE); pave(p, 43, 52.6, 36, 1.2, STONE); pave(p, 55, 52.6, 10, 6.4, LIGHT, '#c08a6a'); pave(p, 43, 58.2, 36, .9, STONE)
    // football ground
    for (let i = 0; i < 11; i++) p.flat(46 + i * 2, 10, 0, 2, 9, i % 2 ? '#74ad45' : '#82ba4f')
    line(p, 46.8, 12.3, 20.4, 6.5); p.flat(56.95, 12.3, 0, .09, 6.5, '#ffffff'); oval(p, 57, 15.6, 1.2, '#ffffff'); line(p, 46.8, 13.8, 2.2, 3.6); line(p, 65, 13.8, 2.2, 3.6)
    // Joggers Park
    lawn(p, 70, 8, 9, 13, '#77b04a')
    const c = p.c, way = [[71, 21], [71.2, 19.4], [73.8, 18.4], [76.4, 17], [75.2, 14.6], [72.6, 14], [71.8, 12.2], [73.6, 10.2], [76.4, 10.2], [77.2, 12.8], [74.4, 18.8]]
    for (const [wide, col] of [[17, '#b98a5c'], [13, '#dfb988']]) {
      c.strokeStyle = col; c.lineWidth = wide; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(p.X(...way[0]), p.Y(...way[0], 0))
      for (let i = 1; i < way.length - 1; i++) { const [a, b] = way[i], [d, e] = way[i + 1], m = [(a + d) / 2, (b + e) / 2]; c.quadraticCurveTo(p.X(a, b), p.Y(a, b, 0), p.X(...m), p.Y(...m, 0)) }
      c.stroke()
    }

    // road
    p.flat(35.6, 0, 0, 5.8, 60, '#c9beb0'); p.flat(36, 0, 0, 5, 60, '#5b5d63')
    for (let i = 0; i < 700; i++) p.px(36.1 + rnd(i, 7) * 4.7, rnd(8, i) * 59.8, 0, 2, 1, i % 2 ? '#53555b' : '#666870')
    for (let y = .5; y < 60; y += 2) p.flat(38.44, y, 0, .12, 1.1, '#f3ead8')
    p.flat(36.2, 0, 0, .08, 60, '#e8c45a'); p.flat(40.72, 0, 0, .08, 60, '#e8c45a')
    // the underpass is drawn see-through below the road, with a ramp at each end
    p.c.globalAlpha = .55; p.flat(36, 29, 0, 5, 2, '#a99c8c'); p.c.globalAlpha = 1
    for (let x = 36; x < 41; x += .5) for (const y of [28.95, 30.97]) p.flat(x, y, 0, .28, .08, '#ffd98a')
    for (let i = 0; i < 8; i++) { p.flat(35.2 + i * .1, 29, 0, .1, 2, shade('#cfc3b2', 1 - i * .045)); p.flat(41 + i * .15, 29, 0, .15, 2, shade('#cfc3b2', .68 + i * .045)) }
    for (const [x, w] of [[35.4, .6], [41, 1]]) for (const y of [28.85, 31]) p.box(x, y, 0, w, .15, 5, '#e6b93c')
    // fence on both sides, open at the underpass
    for (const x of [35.8, 41.1]) for (const [y0, y1] of [[0, 28.8], [31.2, 60]]) {
      p.east(x, y0, 0, y1 - y0, 3, '#b3a892'); p.east(x, y0, 8, y1 - y0, 1, '#3f5a49')
      for (let y = y0; y < y1; y += .4) p.px(x, y, 9, 1, 7, '#3f5a49')
    }
    // boundary wall at the back, hedge at the front
    p.box(0, 0, 0, 35.6, .3, 9, '#d9a04a'); p.box(41.4, 0, 0, 38.6, .3, 9, '#d9a04a'); p.box(0, 0, 0, .3, 60, 9, '#d9a04a')
    for (const [x, y, w, d] of [[.3, 59.4, 35.2, .5], [41.5, 59.4, 38.4, .5], [79.4, .4, .5, 59]]) p.box(x, y, 0, w, d, 5, '#4a8a3c')

    // soft shadows: light comes from the south-west
    const shadow = 'rgba(50,35,70,.18)'
    things.forEach(t => {
      if (t.big) { const l = Math.min(1.6, t.h / 40); poly(p, [[t.x + t.w, t.y + t.d, 0], [t.x + t.w + l, t.y + t.d - l * .5, 0], [t.x + t.w + l, t.y - l * .5, 0], [t.x + t.w, t.y, 0]], shadow) }
      else if (t.id !== 'goal') oval(p, t.x + t.w / 2 + .1, t.y + t.d / 2, t.id === 'lamp' ? .15 : .45, shadow, true)
    })
    // grand stairs: they really rise to the portico, so the building stands on top of them
    for (let i = 0; i < 8; i++) { p.box(55, 49, i * 1.5, 10, 4 - i * .5, 1.5, '#8d3f30', '#b9614a'); p.flat(55, 52.9 - i * .5, i * 1.5 + 1.5, 10, .1, '#dc9176') }
  }

  // ---------- places ----------
  const places = {}
  for (const [id, name, x, y, r = 1.1] of [
    ['room', 'Your room, B1', 8.5, 44.7], ['mess', 'GHS Mess', 31.5, 25.7], ['laundry', 'Laundry', 31.2, 42.7], ['gateGhs', 'Underpass, GHS side', 34, 30], ['gateMuj', 'Underpass, campus side', 42, 30],
    ['ab1', 'AB1', 46.8, 35.7], ['ab2', 'AB2', 71.5, 35.6], ['ab3', 'AB3', 74.5, 47.7], ['lhc', 'Lecture Hall Complex', 62.5, 8.8], ['oldmess', 'Old Mess', 58.5, 33.7], ['library', 'Library', 60, 42, 1.4], ['stairs', 'Grand Stairs', 60, 51.4, 1.6],
    ['joggers', 'Joggers Park', 71, 20, 1.3], ['stage', 'Oneiros Stage', 57, 13, 1.4], ['court', 'Basketball Court', 21.5, 53, 1.6], ['amphi', 'Amphitheatre', 45.5, 52.9], ['vip', 'VIP Gate', 60, 58.7],
    ['dialog', 'Dialog', 6.5, 27.5], ['tandoor', 'Tandoor', 12.5, 27.5], ['chinatown', 'Chinatown', 18.5, 27.5], ['nescafe', 'Nescafe', 24.5, 27.5],
    ['zaika', 'Zaika', 6.5, 32.5], ['taste', 'Taste of India', 12.5, 32.5], ['maggi', 'Maggi Point', 18.5, 32.5], ['dev', 'Dev Sweets', 24.5, 32.5],
    ['kumawat', 'Kumawat', 31, 51.7], ['girls', 'Girls\' side', 16, 23, 1.4],
  ]) places[id] = { name, x, y, r }

  // ---------- road traffic: (0, 0) is the middle of the car, dir 1 drives south ----------
  const paintCar = (p, kind, dir) => {
    const lights = dir > 0 ? '#fff3b0' : '#e5483c'
    const wheels = (w, d) => { for (const y of [-d / 2 + .25, d / 2 - .6]) p.east(w / 2, y, 0, .36, 4, '#1d1e21') }
    p.flat(-.7, kind === 'bus' ? -1.9 : -1, 0, 1.5, kind === 'bus' ? 3.8 : 2, 'rgba(30,20,40,.25)')
    if (kind === 'bus') {
      p.box(-.65, -1.8, 2, 1.3, 3.6, 21, '#f2efe6', '#ffffff'); wheels(1.3, 3.6)
      p.east(.65, -1.8, 6, 3.6, 3, '#d9742a'); for (let y = -1.65; y < 1.5; y += .56) p.east(.65, y, 12, .44, 7, '#3f5f70')
      p.south(-.65, 1.8, 6, 1.3, 3, '#e8702a'); p.south(-.55, 1.8, 11, 1.1, 8, '#4f7486'); p.south(-.58, 1.8, 3, .25, 2, lights); p.south(.33, 1.8, 3, .25, 2, lights); text(p, 0, 1.8, 7 - 1, 'MUJ', '#ffffff')
    } else if (kind === 'auto') {
      p.box(-.42, -.7, 2, .84, 1.4, 6, '#2f8f4e'); wheels(.84, 1.4)
      p.south(-.36, .7, 8, .72, 6, dir > 0 ? '#9cc7d3' : '#26282b'); p.east(.42, -.55, 8, 1.1, 6, '#26282b'); p.east(.42, -.05, 8, .1, 6, '#f1c232')
      p.box(-.42, -.7, 14, .84, 1.4, 3, '#f1c232'); p.south(-.12, .7, 4, .24, 2, lights)
    } else {
      p.box(-.5, -.95, 2, 1, 1.9, 6, '#c9463d'); wheels(1, 1.9)
      p.box(-.42, -.55, 8, .84, 1.05, 5, '#8fb4c2', '#d8574d'); p.east(.42, -.05, 8, .08, 5, '#c9463d')
      p.south(-.44, .95, 4, .2, 2, lights); p.south(.24, .95, 4, .2, 2, lights)
    }
  }

  MUJ.map = {
    w: 80, h: 60, spawn: { x: 8.5, y: 45.6 }, places, solids, ground, things, paintCar,
    cars: [{ kind: 'auto', lane: 37.3, dir: 1, speed: 3.4 }, { kind: 'bus', lane: 39.7, dir: -1, speed: 2.6 }, { kind: 'car', lane: 37.3, dir: 1, speed: 4.4 }, { kind: 'auto', lane: 39.7, dir: -1, speed: 3.2 }, { kind: 'car', lane: 39.7, dir: -1, speed: 4.2 }],
  }
}
