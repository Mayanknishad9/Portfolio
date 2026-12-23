window.MUJ = {}
MUJ.shade = (hex, k) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.substr(i, 2), 16) * k))).toString(16).padStart(2, '0')).join('')
MUJ.sprite = (c, rows, ink, x = 0, y = 0) => rows.forEach((r, j) => [...r].forEach((k, i) => { if (ink[k]) { c.fillStyle = ink[k]; c.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1) } }))
/* People, dog, pigeon, heart and talk box faces. Every pose is drawn once from rectangles, gets a dark outline and is kept.
   Only the two right-facing sides ('se' front, 'ne' back) are drawn; 'sw' and 'nw' are mirrored. */
{
  const DARK = '#231c28', S = MUJ.shade
  // extras beside the contract fields: stripe, kurta (long top), scarf, apron, tash, beard, bun, shorts, mic, torch, collar, grey (hair streak)
  const looks = MUJ.looks = {
    me: { hair: '#2a1f24', skin: '#c98d5f', top: '#f6f3ea', legs: '#3f6397', shoe: '#e8e8e8', stripe: '#f08a24' },
    friend: { hair: '#17151c', skin: '#a86d44', top: '#2fa37a', legs: '#4a4652', shoe: '#f0c040', bag: '#d9483b' },
    senior: { hair: '#3a2a22', skin: '#bd8152', top: '#5b3f8c', legs: '#2f3340', shoe: '#b9b3c4', beard: 1 },
    topper: { hair: '#1f1a20', skin: '#d6a074', top: '#8fc3ea', legs: '#7a5a3c', shoe: '#40302a', specs: 1, bag: '#3b5a2f', collar: '#ffffff' },
    girl1: { hair: '#2b1a1c', skin: '#d29a6c', top: '#e0567f', legs: '#f2ead8', shoe: '#a8442f', long: 1, kurta: 1, scarf: '#ffd166' },
    girl2: { hair: '#5a3320', skin: '#c08457', top: '#f4d35e', legs: '#4a73a8', shoe: '#ffffff', long: 1, bag: '#8a4fa0' },
    girl3: { hair: '#1b1820', skin: '#a8704a', top: '#3aa6a0', legs: '#26304a', shoe: '#e8e0d0', bun: 1, specs: 1 },
    girl4: { hair: '#33201f', skin: '#dcaa7f', top: '#b9a1e6', legs: '#5c4a6e', shoe: '#f3a6b8', long: 1, stripe: '#ffffff' },
    boy1: { hair: '#1d1a20', skin: '#b97c4e', top: '#d8432f', legs: '#5b6b86', shoe: '#f2f2f2', stripe: '#ffd9a0' },
    boy2: { hair: '#4a2f1d', skin: '#cf9668', top: '#4c8fd6', legs: '#8a7a5a', shoe: '#3cc06a', shorts: 1 },
    boy3: { hair: '#19171c', skin: '#94603c', top: '#f39c34', legs: '#36404f', shoe: '#dcdcdc', cap: '#3657a8' },
    boy4: { hair: '#2b2226', skin: '#c48a5e', top: '#33394d', legs: '#33394d', shoe: '#8a4a2a', collar: '#ffffff', stripe: '#b8323a' },
    guard: { hair: '#1f1b20', skin: '#a56c43', top: '#4a78c4', legs: '#263a66', shoe: '#1b1b22', cap: '#263a66', tash: 1, collar: '#ffd54a' },
    warden: { hair: '#4b4650', skin: '#bf8659', top: '#8c5a3c', legs: '#4b4038', shoe: '#2c2422', specs: 1, tash: 1, torch: 1, grey: 1 },
    aunty: { hair: '#2a2024', skin: '#b37a4e', top: '#3f9a58', legs: '#2f7a48', shoe: '#7a4a30', bun: 1, kurta: 1, scarf: '#f06a4a', apron: '#fff6e0' },
    chaiwala: { hair: '#2a2326', skin: '#9c663f', top: '#efe6cf', legs: '#8f8a80', shoe: '#6a4630', tash: 1, scarf: '#d8432f' },
    singer: { hair: '#141218', skin: '#c88f63', top: '#c22f6b', legs: '#1f1c2a', shoe: '#f5b041', long: 1, mic: 1, collar: '#f5b041' },
  }
  const lookOf = l => (typeof l === 'string' ? looks[l] : l) || looks.boy1
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })

  // draw(R) fills rectangles R(colour, x, y, w, h) on a w by h sheet; the result has a 1px dark outline, mirrored if asked
  const inked = (w, h, flip, draw) => {
    const a = canvas(w, h), b = canvas(w, h), out = canvas(w, h), g = a.getContext('2d'), m = b.getContext('2d'), o = out.getContext('2d')
    if (flip) { g.translate(w, 0); g.scale(-1, 1) }
    draw((col, x, y, dx = 1, dy = 1) => { g.fillStyle = col; g.fillRect(x, y, dx, dy) })
    m.drawImage(a, 0, 0); m.globalCompositeOperation = 'source-in'; m.fillStyle = DARK; m.fillRect(0, 0, w, h)
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) o.drawImage(b, i, j)
    o.drawImage(a, 0, 0)
    return out
  }
  const shadow = (c, x, y, r) => { c.fillStyle = 'rgba(30,20,40,.24)'; c.fillRect(x - r + 2, y - 2, 2 * r - 4, 1); c.fillRect(x - r, y - 1, 2 * r, 2); c.fillRect(x - r + 2, y + 1, 2 * r - 4, 1) }

  // Body box is x 7..16, y 4..23 on a 24 by 26 sheet, so with the outline a person is 12 by 22
  const W = 24, H = 26
  const body = (l, back, step, o) => rect => {
    const stride = !o.sit && step % 2, bob = o.sit ? 3 : stride ? (o.jog ? -1 : 1) : 0
    const R = (col, x, y, w, h) => rect(col, x + 7, y + 4 + bob, w, h), F = (col, x, y, w, h) => rect(col, x + 7, y + 4, w, h)
    const near = l.legs, far = S(l.legs, .72), bare = l.shorts, topD = S(l.top, .78), hairL = S(l.hair, 1.5)
    const leg = (col, x, y, up) => { // hip at x, foot shifted by up; shorts show the shin
      F(col, x, y, 3, 19 - up - y); if (bare) F(S(l.skin, col === far ? .8 : 1), x, 17 - up, 3, 2)
      F(col === far ? S(l.shoe, .8) : l.shoe, x, 19 - up, 3 + (back ? 0 : 1), 1)
    }
    // legs
    if (o.sit) {
      if (back) { F(near, 1, 16, 8, 3); F(l.shoe, 7, 19, 3, 1) }
      else { F(far, 4, 15, 6, 2); F(near, 2, 16, 7, 2); F(far, 8, 17, 2, 2); F(near, 5, 17, 3, 2); F(l.shoe, 5, 19, 3, 1); F(S(l.shoe, .8), 8, 19, 2, 1) }
    } else if (o.still) { leg(far, 5, 13, 0); leg(near, 2, 13, 0) }
    else if (stride) {
      const [front, rear] = step === 1 ? [near, far] : [far, near], k = o.jog ? 2 : 1
      F(near, 2, 14, 6, 2)
      leg(rear, 0, 15, back ? 0 : k); leg(front, 6, 15, back ? k : 0)
    } else { leg(far, 5, 13, step ? 0 : 2); leg(near, 2, 13, step ? 2 : 0) }
    // arms swing against the legs; the far arm goes behind the body
    const sw = o.still || o.sit ? 0 : step === 1 ? 1 : step === 3 ? -1 : 0
    const arm = (x, d, col) => { R(col, x, 8, 2, 4); if (o.jog) R(l.skin, x + 1, 11 + d, 3, 2); else { R(col, x + d, 11, 2, 1); R(l.skin, x + d, 12, 2, 2) } }
    const holds = o.phone || o.torch || l.torch || l.mic
    if (!holds) arm(8, sw, topD)
    // torso
    R(l.top, 2, 8, 6, 6); R(topD, 2, 13, 6, 1)
    if (l.kurta && !o.sit) { R(l.top, 1, 13, 8, 3); R(topD, 1, 16, 8, 1) }
    if (l.stripe) R(l.stripe, 2, 10, 6, 2)
    if (l.apron && !back) R(l.apron, 3, 10, 5, o.sit ? 4 : 6)
    if (l.collar && !back) { R(l.collar, 4, 8, 3, 1); R(l.collar, 5, 9) }
    if (l.scarf) { R(l.scarf, 2, 8, 6, 1); if (!back) R(l.scarf, 3, 9, 2, 4) }
    if (l.bag) {
      if (back) { R(l.bag, 2, 8, 6, 6); R(S(l.bag, 1.3), 3, 9, 4, 1); R(S(l.bag, .7), 3, 11, 4, 2) }
      else { R(l.bag, 3, 8, 1, 5); R(l.bag, 7, 8, 1, 5) }
    }
    arm(0, -sw, topD)
    if (holds) {
      R(topD, 8, 8, 2, 2)
      if (l.mic && !o.phone) { if (!back) { R(l.skin, 8, 8, 2, 2); R('#d8d8e0', 9, 6, 2, 2) } }
      else if (o.phone) { R(l.skin, 8, 10, 2, 2); if (!back) { R('#30343f', 7, 9, 3, 4); R('#9fe8ff', 7, 9, 2, 3) } }
      else { R(l.skin, 8, 10, 2, 2); R('#4a4a55', 10, 10, 2, 2); R(o.torch ? '#fff2a0' : '#c9b870', 12, 9, 1, 4) }
    }
    // head
    const dy = o.phone && !back ? 1 : 0, Q = (col, x, y, w, h) => R(col, x, y + dy, w, h)
    if (l.bun) { Q(l.hair, 0, 0, 4, 3); Q(hairL, 1, 0, 2, 1) }
    Q(l.hair, 2, 0, 6, 1); Q(l.hair, 1, 1, 8, 5)
    if (back) {
      Q(l.skin, 3, 7, 4, 1); Q(l.hair, 2, 6, 6, 1); Q(l.skin, 8, 4, 1, 2); Q(hairL, 3, 1, 4, 1)
      if (l.long) { Q(l.hair, 1, 5, 7, 6); Q(hairL, 3, 4, 1, 5) }
    } else {
      Q(l.skin, 3, 3, 6, 5); Q(l.hair, 1, 5, 1, 1); Q(l.skin, 2, 5, 1, 2); Q(l.hair, 3, 3, 3, 1); Q(hairL, 3, 1, 4, 1)
      if (l.long) { Q(l.hair, 0, 3, 2, 8); Q(l.hair, 2, 4, 1, 5) }
      if (l.beard) { Q(l.hair, 3, 6, 6, 2); Q(l.skin, 6, 6, 1, 1) }
      if (l.specs) { Q('#3a3440', 4, 4, 5, 2); Q('#e6f6ff', 5, 5); Q('#e6f6ff', 7, 5) }
      else { const e = l.tash ? 1 : 2; Q('#1b1620', 5, 4, 1, e); Q('#1b1620', 7, 4, 1, e) } // a moustache needs a gap below the eyes
      if (l.tash) Q(l.hair, 5, 6, 4, 1); else if (!l.beard) Q(S(l.skin, .72), 6, 7, 2, 1)
    }
    if (l.grey) Q('#a8a3ad', 1, 3, 1, 3)
    if (l.cap) { Q(l.cap, 2, -1, 6, 1); Q(l.cap, 1, 0, 8, 3); Q(S(l.cap, 1.4), 4, 1, 2, 1); if (!back) Q(S(l.cap, .6), 5, 3, 5, 1) }
  }

  const kept = new WeakMap()
  MUJ.drawPerson = (c, look, x, y, o = {}) => {
    const l = lookOf(look), dir = o.dir || 'se', left = dir[1] === 'w', back = dir[0] === 'n', step = o.still || o.sit ? 0 : (o.step | 0) & 3
    x = Math.round(x); y = Math.round(y)
    if (!kept.has(l)) kept.set(l, new Map())
    const all = kept.get(l), key = [dir, step, !!o.still, !!o.jog, !!o.sit, !!o.phone, !!o.torch].join()
    if (!all.has(key)) all.set(key, inked(W, H, left, body(l, back, step, o)))
    shadow(c, x, y, 7)
    if (o.torch) { // a short beam; the engine may add a longer one
      const s = left ? -1 : 1, v = back ? -1 : 1, a = x + s * 8, b = y - 11
      c.fillStyle = 'rgba(255,236,140,.3)'
      c.beginPath(); c.moveTo(a, b); c.lineTo(a + s * 20, b + v * 5 - 3); c.lineTo(a + s * 13, b + v * 11 + 3); c.closePath(); c.fill()
    }
    c.drawImage(all.get(key), x - W / 2, y - H + 2)
  }

  // Campus dog, 18 by 13 on its sheet, feet on the last row
  const dogKept = {}, FUR = '#a9683a', FUR2 = '#83492a', CREAM = '#f0d3a4'
  const dog = (back, step, sit) => R => {
    const wag = step % 2, y = sit ? 1 : 0, leg = (x, up, col) => { R(col, x, 11, 2, 3 - up); R(CREAM, x, 13 - up, 2, 1) }
    if (sit) { R(FUR, 5, 7, 7, 5); R(FUR, 4, 10, 8, 4); R(FUR2, 4, 11, 3, 3); R(FUR, 10, 10, 2, 4); R(CREAM, 10, 13, 3, 1); R(CREAM, 5, 13, 3, 1) }
    else { leg(5, wag, FUR2); leg(12, 1 - wag, FUR2); R(FUR, 4, 7, 10, 5); R(CREAM, 6, 11, 6, 1); leg(4, 1 - wag, FUR); leg(11, wag, FUR) }
    // wagging tail: high curl, then low and out
    if (sit) { R(FUR, 2, wag ? 11 : 12, 3, 1); R(CREAM, 1, wag ? 9 : 11, 1, 2) } else if (wag) { R(FUR, 3, 4, 2, 4); R(CREAM, 2, 3, 2, 2) } else { R(FUR, 2, 6, 3, 2); R(CREAM, 1, 4, 2, 2) }
    R(FUR, 11, 2 + y, 6, 6); R(FUR2, 11, 1 + y, 2, 4); R(FUR2, 15, 1 + y, 2, back ? 4 : 2)
    if (back) R(FUR2, 13, 3 + y, 2, 3)
    else { R(CREAM, 14, 5 + y, 5, 3); R('#1b1620', 18, 5 + y, 1, 1); R('#1b1620', 14, 4 + y, 1, 1); R('#e8738a', 16, 8 + y, 1, 1) }
    R('#d8432f', 11, 8 + y, 4, 1)
  }
  MUJ.drawDog = (c, x, y, { dir = 'se', step = 0, sit = false } = {}) => {
    const wag = step & 1, key = dir + wag + !!sit
    x = Math.round(x); y = Math.round(y)
    shadow(c, x, y, 9)
    c.drawImage(dogKept[key] ||= inked(20, 16, dir[1] === 'w', dog(dir[0] === 'n', wag, sit)), x - 10, y - 14)
  }

  // Centre at (x, y); size is the rough width in pixels
  const BIG = ['.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], SMALL = ['r.r', 'rrr', '.r.'], RED = { r: '#f0476a', w: '#ffd0da' }
  MUJ.drawHeart = (c, x, y, size = 7) => {
    if (size < 5) return MUJ.sprite(c, SMALL, RED, x - 1, y - 1)
    const k = Math.max(1, Math.round(size / 7))
    c.save(); c.translate(Math.round(x - 3.5 * k), Math.round(y - 3 * k)); c.scale(k, k); MUJ.sprite(c, BIG, RED); c.restore()
  }

  const BIRD = [['.....dd.', '.....dop', 'gggggv..', 'wggggg..', '..gggg..', '...o.o..'], ['........', 'gggg.dd.', 'wggggdop', '.ggggv..', '..ggg...', '..o.o...'], ['.ww.....', '.wgg.dd.', '..gggdop', 'ggggg...', '...gg...', '........']]
  const birdKept = {}, BINK = { d: '#5b6478', o: '#ee7a5a', p: '#e8d8b0', g: '#98a2b6', w: '#e6eaf2', v: '#4fa58c' }
  // Optional {dir, step, fly}: odd steps peck, fly opens the wings
  MUJ.drawPigeon = (c, x, y, { dir = 'se', step = 0, fly = false } = {}) => {
    const n = fly ? (step & 1) * 2 : step & 1
    c.drawImage(birdKept[n + dir] ||= inked(10, 8, dir[1] === 'w', R => BIRD[n].forEach((r, j) => [...r].forEach((k, i) => BINK[k] && R(BINK[k], i + 1, j + 1)))), Math.round(x) - 5, Math.round(y) - 7)
  }

  // Talk box face, a new canvas each time so two places on the page can hold one
  MUJ.portrait = (look, mood = 'normal') => {
    const out = canvas(24, 24), c = out.getContext('2d'), isDog = look === 'dog', l = lookOf(look), ink = '#1b1620'
    c.fillStyle = { angry: '#7a3b3b', happy: '#4a6b4f', shock: '#4a5a86', sleepy: '#3d3a5c' }[mood] || '#4b5563'; c.fillRect(0, 0, 24, 24)
    c.drawImage(inked(24, 24, false, R => {
      if (isDog) {
        R(FUR, 6, 19, 12, 5); R('#d8432f', 7, 19, 10, 2); R(FUR, 5, 5, 14, 14); R(FUR2, 3, 4, 4, 9); R(FUR2, 17, 4, 4, 9); R(CREAM, 8, 12, 8, 7); R(ink, 10, 12, 4, 2)
        return
      }
      const D = S(l.skin, .8), hi = S(l.hair, 1.5)
      if (l.long) { R(l.hair, 3, 5, 18, 16) }
      if (l.bun) R(l.hair, 8, 0, 8, 4)
      R(l.top, 3, 20, 18, 4); R(l.top, 1, 22, 22, 2); R(D, 9, 18, 6, 3)
      if (l.stripe) R(l.stripe, 3, 22, 18, 1)
      if (l.collar) { R(l.collar, 7, 20, 3, 2); R(l.collar, 14, 20, 3, 2) }
      if (l.bag) { R(l.bag, 5, 20, 2, 4); R(l.bag, 17, 20, 2, 4) }
      if (l.scarf) R(l.scarf, 6, 20, 12, 2)
      if (l.apron) R(l.apron, 8, 22, 8, 2)
      R(l.skin, 5, 5, 14, 13); R(l.skin, 7, 18, 10, 1); R(D, 4, 10, 1, 4); R(D, 19, 10, 1, 4)
      R(l.hair, 6, 2, 12, 2); R(l.hair, 5, 3, 14, 4); R(l.hair, 5, 6, 2, 4); R(l.hair, 17, 6, 2, 4); R(l.hair, 7, 7, 5, 1); R(hi, 8, 3, 6, 1)
      if (l.grey) { R('#a8a3ad', 5, 7, 2, 4); R('#a8a3ad', 17, 7, 2, 4) }
      if (l.beard) { R(l.hair, 5, 14, 14, 4); R(l.hair, 7, 18, 10, 1); R(l.skin, 9, 14, 6, 3) }
      if (l.cap) { R(l.cap, 6, 1, 12, 2); R(l.cap, 4, 3, 16, 3); R(S(l.cap, .6), 4, 6, 16, 1); R(S(l.cap, 1.5), 11, 3, 2, 2) }
    }), 0, 0)
    const R = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h) }
    const eyes = isDog ? [7, 15] : [8, 14], ey = isDog ? 8 : 10
    for (const [i, x] of eyes.entries()) {
      if (l.specs && !isDog) { R('#3a3440', x - 1, ey - 1, 4, 5); R('#e6f6ff', x, ey, 2, 3) }
      if (mood === 'sleepy') { R(l.specs && !isDog ? '#e6f6ff' : S(isDog ? FUR : l.skin, .8), x, ey, 2, 1); R(ink, x, ey + 1, 2, 1) }
      else if (mood === 'happy') { R(ink, x, ey, 2, 1); R(ink, x - (i ? 0 : 1) + (i ? 2 : 0), ey + 1); R(ink, x + (i ? -1 : 2), ey + 1) }
      else if (mood === 'shock') { R('#ffffff', x - (l.specs ? 0 : 1), ey - (l.specs ? 0 : 1), l.specs ? 2 : 3, l.specs ? 3 : 4); R(ink, x, ey + 1, 1, 1) }
      else if (l.specs && !isDog) R(ink, x + 1, ey, 1, 2)
      else { R(ink, x, ey, 2, 3); R('#ffffff', x, ey) }
      if (mood === 'angry') { R(ink, x + (i ? 1 : -1), ey - 2, 2, 1); R(ink, x + (i ? -1 : 1), ey - 1, 2, 1) }
      else if (mood !== 'sleepy' && !isDog && !l.cap) R(l.hair, x, ey - (mood === 'shock' ? 3 : 2), 2, 1)
    }
    if (l.specs && !isDog) R('#3a3440', 11, ey, 2, 1)
    if (l.tash && !isDog) R(l.hair, 8, 14, 8, 1)
    const my = isDog ? 15 : 15, lip = '#7a2f35'
    if (mood === 'happy') { R(lip, 9, my, 6, 1); R('#ffffff', 10, my, 4, 1); R(lip, 10, my + 1, 4, 1); if (isDog) R('#e8738a', 11, my + 1, 2, 3) }
    else if (mood === 'shock') R(lip, 11, my, 2, 3)
    else if (mood === 'angry') { R(lip, 10, my, 4, 1); R(lip, 9, my + 1); R(lip, 14, my + 1) }
    else if (mood === 'sleepy') { R(lip, 11, my, 2, 2); R('#ffffff', 19, 1, 4, 1); R('#ffffff', 21, 2); R('#ffffff', 20, 3); R('#ffffff', 19, 4, 4, 1) }
    else { R(lip, 10, my + 1, 4, 1); R(lip, 14, my) }
    return out
  }
}
