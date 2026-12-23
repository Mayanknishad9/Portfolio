/* MUJ Rush: get there before the clock, slip past people without touching them, keep the beat alive */
{
  const $ = q => document.querySelector(q), T = THREE, w = WORLD, { scene, ground, free, near } = w, B = window.BEAT
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches
  const store = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } }
  const pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v))
  const dex = new Set((store.get('muj-met') || '').split(',').filter(Boolean)), rival = Math.min(999999, parseInt(new URLSearchParams(location.search).get('beat')) || 0)
  let best = +store.get('muj-best') || 0

  const cv = $('#view'), R = new T.WebGLRenderer({ canvas: cv, antialias: !touch, powerPreference: 'high-performance' })
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap
  const cam = new T.PerspectiveCamera(40, 1, 2, 1600), hemi = new T.HemisphereLight('#ffffff', '#b99f7a', 2), sun = new T.DirectionalLight('#fff0d0', 2.6)
  scene.add(hemi, sun, sun.target); scene.background = new T.Color('#9fd6f0'); scene.fog = new T.Fog('#9fd6f0', 150, 420)
  sun.castShadow = true; sun.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 260 }); sun.shadow.normalBias = .6; sun.shadow.bias = -.0006
  let sharp = 1, slow = 0
  function size() { R.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.5 : 2) * sharp); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix() }
  addEventListener('resize', size); size()

  /* People are pixel drawings standing up in the 3D world. Every outfit gets one sheet: 4 directions across, poses down */
  const DIRS = ['se', 'sw', 'ne', 'nw'], CW = 32, CH = 32, sheets = new Map(), mats = []
  function sheet(look) {
    const key = JSON.stringify(look)
    if (sheets.has(key)) return sheets.get(key)
    const c = w.canvas(CW * 4, CH * 11), d = c.getContext('2d')
    DIRS.forEach((dir, x) => { for (let r = 0; r < 11; r++) { const X = x * CW + 16, Y = r * CH + 28
      if (look === 'dog') MUJ.drawDog(d, X, Y, { dir, step: r % 4 })
      else if (look === 'penguin') { const f = dir[1] === 'e' ? 1 : -1, b = r % 2; const P = (col, a, y, q, h) => { d.fillStyle = col; d.fillRect(X + (f > 0 ? a : -a - q), Y - y, q, h) }; P('#1c222c', -5, 17 - b, 10, 15); P('#1c222c', -4, 19 - b, 8, 3); if (dir[0] === 's') { P('#ffffff', -1, 13 - b, 5, 11); P('#f5f5f5', 0, 17 - b, 3, 3); P('#1c222c', 1, 16 - b, 1, 1) } P('#f39c34', 4, 15 - b, 3, 2); P('#f39c34', -3 + b, 2, 3, 2); P('#f39c34', 2 - b, 2, 3, 2) }
      else MUJ.drawPerson(d, look, X, Y, r < 4 ? { dir, step: r } : r < 8 ? { dir, step: r - 4, jog: true } : r === 8 ? { dir, step: 0, still: true } : r === 9 ? { dir, step: 0, sit: true, still: true } : { dir, step: 0, still: true, phone: true })
    } })
    const t = w.tex(c); t.generateMipmaps = false; t.minFilter = T.NearestFilter
    const m = new T.MeshBasicMaterial({ map: t, alphaTest: .5, side: T.DoubleSide, fog: true }); m.deep = m.clone(); m.deep.transparent = true; m.deep.depthTest = false; mats.push(m, m.deep); sheets.set(key, m); return m
  }
  const blobMat = new T.MeshBasicMaterial({ color: '#1a1420', transparent: true, opacity: .28, depthWrite: false }), blobGeo = new T.CircleGeometry(1, 16); blobGeo.rotateX(-Math.PI / 2)
  const TALL = 5.4
  function body(look) {
    const geo = new T.PlaneGeometry(TALL, TALL); geo.translate(0, TALL * .375, 0)
    const m = new T.Mesh(geo, sheet(look)), o = new T.Mesh(blobGeo, blobMat); m.rotation.x = -.5; scene.add(m, o)
    return { m, o, mat: m.material, uv: geo.attributes.uv, col: -1, row: -1 }
  }
  function pose(b, dir, row) { const col = DIRS.indexOf(dir); if (b.col === col && b.row === row) return; b.col = col; b.row = row; const u = col / 4, v = 1 - (row + 1) / 11, e = .001; b.uv.setXY(0, u + e, v + 1 / 11 - e); b.uv.setXY(1, u + .25 - e, v + 1 / 11 - e); b.uv.setXY(2, u + e, v + e); b.uv.setXY(3, u + .25 - e, v + e); b.uv.needsUpdate = true }
  let under = false
  const put = (b, x, y, hop = 0) => { const h = ground(x, y), deep = under && h < -.8; b.m.material = deep ? b.mat.deep : b.mat; b.m.renderOrder = deep ? 5 : 0; b.m.position.set(x, h + .1 + hop, -y); b.o.position.set(x, h + .12, -y); b.o.scale.setScalar(1.1 - Math.min(.5, hop * .15)) }
  const gone = b => { scene.remove(b.m, b.o); b.m.geometry.dispose() }
  const facing = (x, y) => (y > .01 ? 'n' : 's') + (x >= 0 ? 'e' : 'w')

  /* Coins show the way; the ring marks the door */
  const coinGeo = new T.CylinderGeometry(.62, .62, .16, 12); coinGeo.rotateX(Math.PI / 2)
  const coinMesh = new T.InstancedMesh(coinGeo, new T.MeshLambertMaterial({ color: '#ffc928', emissive: '#8a5a00' }), 200); coinMesh.frustumCulled = false; scene.add(coinMesh)
  const beam = new T.Mesh(new T.CylinderGeometry(4.5, 4.5, 60, 24, 1, true), new T.MeshBasicMaterial({ color: '#ffb52e', transparent: true, opacity: .3, side: T.DoubleSide, depthWrite: false, fog: false })), ring = new T.Mesh(new T.RingGeometry(4, 5.2, 32), new T.MeshBasicMaterial({ color: '#ffb52e', side: T.DoubleSide, fog: false })); ring.rotation.x = -Math.PI / 2; scene.add(beam, ring)
  const bits = [], bitMesh = new T.InstancedMesh(new T.BoxGeometry(.5, .5, .12), new T.MeshBasicMaterial(), 160); bitMesh.frustumCulled = false; scene.add(bitMesh)
  { const c = new T.Color(); for (let i = 0; i < 160; i++) bitMesh.setColorAt(i, c.set(['#ffb52e', '#ff5a7a', '#39d353', '#4cc3ff', '#ffffff'][i % 5])) }
  const burst = (x, y, n) => { for (let i = 0; i < (calm ? n / 3 : n); i++) { if (bits.length > 159) bits.shift(); bits.push({ x, y, z: ground(x, y) + 2, a: Math.random() * 6.3, s: 4 + Math.random() * 9, v: 8 + Math.random() * 10, t: 0 }) } }

  const me = { x: -77, y: -128, vx: 0, vy: 0, b: body('me'), dir: 'se', walk: 0, turn: 0 }
  let npcs = [], coins = [], state = 'title', time = 0, score = 0, shown = 0, combo = 0, top = 0, hold = 0, trips = 0, goal = null, goalKey = 'ab1', dist = null, left = 0, boost = 0, hero = 0, stun = 0, shake = 0, run = 0, coinRun = 0, met = [], warned = false, nextWarden = 0, dog = null, clock = 0, seen = new Set()

  /* Words over the world */
  const pool = [...Array(7)].map(() => { const e = document.createElement('p'); e.className = 'say'; e.hidden = true; $('#words').append(e); return { e, t: 0 } }), v3 = new T.Vector3()
  function word(text, x, y, kind = '', follow) { const p = pool.reduce((a, b) => b.t < a.t ? b : a); p.e.textContent = text; p.e.className = 'say ' + kind; p.t = kind === 'pop' ? .9 : 1.5; Object.assign(p, { x, y, follow, life: p.t, up: kind === 'pop' ? 5 : 6.4 }); p.e.hidden = false; p.e.style.animation = 'none'; void p.e.offsetWidth; p.e.style.animation = '' }
  let bannerT = 0
  const banner = (text, small = '') => { const b = $('#banner'); b.innerHTML = ''; b.append(Object.assign(document.createElement('b'), { textContent: text }), Object.assign(document.createElement('span'), { textContent: small })); b.classList.toggle('long', text.length > 24); b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; bannerT = 1.7 }

  /* Trips */
  function setGoal(key) {
    goalKey = key; goal = PLACES[key]; const p = goal.pos ||= near(...goal.at); dist = goal.dist ||= w.field(...p)
    const path = w.route(dist, me.x, me.y); let l = 0; coins = []; let last = [me.x, me.y], since = 0, who = 0
    for (const q of path) { const d = Math.hypot(q[0] - last[0], q[1] - last[1]); l += d; since += d; who += d
      if (since > 4.4 && l > 7 && coins.length < 190) { coins.push({ x: q[0], y: q[1] }); since = 0 }
      const gap = Math.max(9, 15 - trips * .7)
      if (who > gap && l > 16) { who = 0; const a = Math.atan2(q[1] - last[1], q[0] - last[0]) + Math.PI / 2, o = (Math.random() < .5 ? -1 : 1) * (1.9 + Math.random() * 1.9); add(null, q[0] + Math.cos(a) * o, q[1] + Math.sin(a) * o) }
      last = q }
    left = l; return l
  }
  function nextTrip() {
    const keys = Object.keys(PLACES).filter(k => k !== goalKey && !seen.has(k)).map(k => [k, Math.hypot(PLACES[k].at[0] - me.x, PLACES[k].at[1] - me.y)]).filter(q => q[1] > 70 && q[1] < 190 + trips * 25)
    if (!keys.length) { seen.clear(); seen.add(goalKey); return nextTrip.again ? 'ab1' : (nextTrip.again = 1, setTimeout(() => nextTrip.again = 0), nextTrip()) }
    return pick(keys)[0]
  }
  function arrive() {
    const got = 200 + Math.round(combo * 20); trips++; score += got; seen.add(goalKey)
    burst(goal.pos[0], goal.pos[1], 60); B.fx('win'); B.say('present'); word('+' + got, me.x, me.y, 'pop')
    const l = setGoal(nextTrip()), bonus = Math.round((l / 15.5 + 4) * Math.max(.4, 1 - trips * .075)); time = Math.min(60, time + bonus)
    banner(pick(goal.why), `+${bonus} seconds`); if (trips % 2 === 1) nextWarden = 3
    clock += .12
  }

  function add(kind, x, y, extra = {}) {
    if (!free(x, y)) return
    const c = kind || (() => { const total = CAST.reduce((s, q) => s + q.odds, 0); let r = Math.random() * total; return CAST.find(q => (r -= q.odds) < 0) || CAST[0] })()
    const a = Math.random() * 6.3, n = { c, x, y, a, b: body(c.id === 'dog' ? 'dog' : c.id === 'penguin' ? 'penguin' : c.look), t: Math.random() * 9, go: c.sit || Math.random() < .45 ? 0 : c.run ? 6 : 1.6 + Math.random() * 1.5, cool: 0, hop: 0, ...extra }
    if (c.id === 'penguin') { n.a = Math.PI / 2; n.go = 1.5 }
    if (c.pair) n.mate = body(c.pair)
    npcs.push(n); return n
  }
  function ambient() {
    if (npcs.length > (touch ? 34 : 48)) return
    const a = Math.random() * 6.3, r = 46 + Math.random() * 30, x = me.x + Math.cos(a) * r, y = me.y + Math.sin(a) * r, k = w.cell(x, y)
    const park = x > -140 && x < -30 && y > -322 && y < -268
    if (k >= 0 && (w.path[k] || park)) add(park && Math.random() < .5 ? CAST.find(c => c.id === 'couple') : null, x, y)
  }

  function pass(n) {
    const c = n.c; n.cool = 5; n.hop = 1; combo++; top = Math.max(top, combo); hold = 4.2
    const pts = 10 * Math.min(combo, 25) + (c.pts || 0); score += pts
    B.level(Math.min(8, Math.ceil(combo / 1.5))); B.hit(combo)
    if (!met.includes(c.id)) { met.push(c.id); if (!dex.has(c.id)) { dex.add(c.id); store.set('muj-met', [...dex]); fresh.push(c.name) } }
    word(c.line, n.x, n.y, '', n); word(c.note || '+' + pts, me.x, me.y, 'pop')
    if (c.time) time = Math.min(60, time + c.time)
    if (c.boost) { boost = c.boost; B.fx('boost') }
    if (c.id === 'penguin') { B.fx('sad'); shake = 0 } else if (c.id === 'dog') { B.fx('bark'); if (dog && dog !== n) dog.pal = 0; dog = n; n.pal = 9 } else B.say(c.id)
    if (combo === 5) { B.say('c1'); banner('Ek number!') } else if (combo === 9) { B.say('c2'); banner('Gazab!') } else if (combo >= 14 && combo % 14 === 0) { hero = 7; B.hero(true); B.say('hero'); banner('MAIN CHARACTER MODE', 'Nobody can stop you'); burst(me.x, me.y, 80) } else if (combo % 20 === 0) { B.say('c3'); banner('Aag laga di!') }
  }
  function drop() { if (combo > 3) word('Beat dropped', me.x, me.y, 'bad'); combo = 0; coinRun = 0; B.level(0) }
  function bump(n) {
    n.cool = 3
    if (hero > 0) { n.fly = 1; burst(n.x, n.y, 14); B.fx('whoosh'); score += 50; combo++; hold = 4.2; word('+50', n.x, n.y, 'pop'); return }
    B.fx('bump'); B.say('dekh'); word(n.c.id === 'penguin' ? '...' : 'Dekh ke chal, bhai!', n.x, n.y, 'bad', n); word('-2s', me.x, me.y, 'bad pop'); time -= 2; stun = .45; shake = 1
    const d = Math.hypot(me.x - n.x, me.y - n.y) || 1; me.vx = (me.x - n.x) / d * 11; me.vy = (me.y - n.y) / d * 11; drop()
  }

  /* One step of the world */
  const held = new Set(), stick = { x: 0, y: 0, on: false }, KEY = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }
  let fresh = [], bot = null
  function update(dt) {
    let ix = held.has('r') - held.has('l'), iy = held.has('u') - held.has('d')
    if (stick.on) { ix = stick.x; iy = stick.y }
    if (bot) [ix, iy] = bot()
    const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l }
    if (l > .2 && state === 'play') { // a light pull toward the coin you are already running at
      let near = null, n = 13; for (const q of coins) if (!q.got) { const dx = q.x - me.x, dy = q.y - me.y, d = Math.hypot(dx, dy); if (d < n && d > 1 && (dx * ix + dy * iy) / d > .72 * Math.hypot(ix, iy)) { n = d; near = [dx / d, dy / d] } }
      if (near) { const v = Math.hypot(ix, iy); ix += near[0] * .5; iy += near[1] * .5; const k = v / Math.hypot(ix, iy); ix *= k; iy *= k }
    }
    if ((me.turn -= dt) > 0 && l > .2 && state === 'play') { // up against a wall: go round it the way the coins go
      let k = w.cell(...w.reach(me.x, me.y)), q = w.at(k); for (let i = 0; i < 7; i++) { k = w.down(dist, k); const p = w.at(k); if (w.clear(me.x, me.y, ...p)) q = p }
      const dx = q[0] - me.x, dy = q[1] - me.y, d = Math.hypot(dx, dy) || 1; if (dx * ix + dy * iy > -.7 * d) { ix = dx / d; iy = dy / d }
    }
    const max = (hero > 0 ? 23 : boost > 0 ? 20.5 : 15 + Math.min(3, combo * .2)), grip = stun > 0 ? 2 : 9
    if (stun > 0) { stun -= dt; ix = iy = 0 }
    me.vx += (ix * max - me.vx) * Math.min(1, grip * dt); me.vy += (iy * max - me.vy) * Math.min(1, grip * dt)
    if (me.vx || me.vy) { // glide along whatever is in the way instead of snagging on it
      const v = Math.hypot(me.vx, me.vy)
      if (!free(me.x + me.vx * dt * 2, me.y + me.vy * dt * 2)) me.turn = .25
      const a = Math.atan2(me.vy, me.vx)
      let ok = false; for (const t of [0, .35, -.35, .7, -.7, 1.05, -1.05, 1.4, -1.4]) { const k = Math.cos(t), x = me.x + Math.cos(a + t) * v * k * dt, y = me.y + Math.sin(a + t) * v * k * dt; if (free(x, y)) { me.x = x; me.y = y; ok = true; if (t) { me.vx = Math.cos(a + t) * v * (.4 + k * .6); me.vy = Math.sin(a + t) * v * (.4 + k * .6) } break } }
      if (!ok) { me.vx *= -.2; me.vy *= -.2 }
    }
    const sp = Math.hypot(me.vx, me.vy); me.walk += sp * dt; if (sp > 1) { if (Math.abs(me.vx) > .6) me.ew = me.vx > 0 ? 'e' : 'w'; me.dir = (me.vy > 1 ? 'n' : 's') + (me.ew || 'e') }

    if (state === 'play') {
      time -= dt; run += dt; boost -= dt; if (hero > 0 && (hero -= dt) <= 0) { hero = 0; B.hero(false) }
      if (combo && (hold -= dt) <= 0) drop()
      if (time < 10 && !warned) { warned = true; B.say('ten') } if (time > 12) warned = false
      const s = Math.ceil(time); if (time < 6 && s !== update.s) { update.s = s; B.fx('tick') }
      for (const q of coins) if (!q.got && Math.hypot(q.x - me.x, q.y - me.y) < 2.6) { q.got = true; coinRun++; score += 5; if (combo) hold = Math.max(hold, 2.2); B.coin(coinRun) }
      if (Math.hypot(goal.pos[0] - me.x, goal.pos[1] - me.y) < 5.5) arrive()
      if (nextWarden > 0 && (nextWarden -= dt) <= 0) { const ahead = coins.filter(q => !q.got)[9]; if (ahead) add(CAST.find(c => c.id === 'warden'), ahead.x + 3, ahead.y + 3, { go: 0, cool: 1 }) }
      if (time <= 0) return finish()
    }
    if (Math.random() < dt * 14) ambient()
    for (const n of npcs) {
      n.cool -= dt; n.t += dt; n.hop = Math.max(0, n.hop - dt * 1.6)
      const dx = me.x - n.x, dy = me.y - n.y, d = Math.hypot(dx, dy)
      if (n.fly) { n.fly += dt * 26; n.x -= dx / (d || 1) * dt * 20; n.y -= dy / (d || 1) * dt * 20; if (n.fly > 34) n.dead = true; continue }
      let vx = Math.cos(n.a) * n.go, vy = Math.sin(n.a) * n.go
      if (n.pal > 0) { n.pal -= dt; const k = d > 4 ? Math.min(19, d * 3) : 0; vx = dx / (d || 1) * k; vy = dy / (d || 1) * k }
      if (n.c.id === 'warden' && state === 'play') {
        if (!n.chase && !n.done && d < 21) { n.chase = 5; B.fx('warden'); B.say('id'); word(n.c.line, n.x, n.y, 'bad', n); banner('Warden!', 'Run') }
        if (n.chase > 0) { n.chase -= dt; vx = dx / (d || 1) * 13.4; vy = dy / (d || 1) * 13.4
          if (d < 2 && hero <= 0) { n.chase = 0; n.done = 1; time -= 5; shake = 1; stun = .6; B.fx('bump'); word('Name and room number. -5s', me.x, me.y, 'bad'); drop() }
          else if (n.chase <= 0) { n.done = 1; score += 250; combo += 2; hold = 4; word('Bach gaye! +250', me.x, me.y, 'pop'); B.fx('win'); B.say('kahan'); if (!dex.has('warden')) { dex.add('warden'); store.set('muj-met', [...dex]); fresh.push(n.c.name) } } }
      } else if (state === 'play' && !(n.pal > 0)) {
        if (n.cool <= 0 && d < 1.5 && !n.c.sit) bump(n); else if (n.cool <= 0 && n.c.sit && d < 1.3) bump(n)
        else if (n.cool <= 0 && d < 4.8 && sp > 6 && (d > (n.d || 99) || d < 2.6)) pass(n)
        n.d = d
      }
      if (vx || vy) { const X = n.x + vx * dt, Y = n.y + vy * dt; if (free(X, Y) || n.c.id === 'penguin' && w.cell(X, Y) >= 0) { n.x = X; n.y = Y } else if (n.chase || n.pal) { if (free(X, n.y)) n.x = X; else if (free(n.x, Y)) n.y = Y } else n.a += 2 + Math.random() }
      n.vx = vx; n.vy = vy; if (d > 95) n.dead = true
    }
    npcs = npcs.filter(n => { if (n.dead) { gone(n.b); n.mate && gone(n.mate); if (dog === n) dog = null } return !n.dead })
  }

  /* Drawing */
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), P3 = new T.Vector3(), S3 = new T.Vector3(1, 1, 1), look = new T.Vector3(me.x, 0, -me.y), Y = new T.Vector3(0, 1, 0), sky = new T.Color(), DAY = new T.Color('#9fd6f0'), DUSK = new T.Color('#f0a878'), NIGHT = new T.Color('#262a52'), tint = new T.Color()
  function draw(now, dt) {
    const beat = calm ? 0 : Math.max(0, 1 - B.beat() * 2.2) * (combo ? .3 + Math.min(1, combo / 10) * .7 : .12), sp = Math.hypot(me.vx, me.vy)
    put(me.b, me.x, me.y, hero > 0 ? .5 + beat : 0); pose(me.b, me.dir, sp > 1 ? 4 + Math.floor(me.walk / 1.7) % 4 : 8); me.b.m.rotation.z = stun > 0 ? Math.sin(now / 40) * .3 : 0
    for (const n of npcs) {
      const hop = (n.fly || 0) + Math.sin(Math.min(1, n.hop) * Math.PI) * 1.6 + beat * .9, dir = n.vx || n.vy ? facing(n.vx, n.vy) : n.c.id === 'penguin' ? 'nw' : facing(me.x - n.x, Math.min(0, me.y - n.y)), moving = n.vx || n.vy
      put(n.b, n.x, n.y, hop); pose(n.b, dir, moving ? (n.go > 4 || n.chase > 0 || n.pal > 0 ? 4 : 0) + Math.floor(n.t * 7) % 4 : n.c.sit ? 9 : n.c.phone ? 10 : n.c.id === 'dog' ? Math.floor(n.t * 4) % 4 : 8)
      n.b.m.rotation.z = n.fly ? n.fly * .3 : 0; if (n.mate) { put(n.mate, n.x + 2, n.y + .3, hop); pose(n.mate, 'sw', 9) }
    }
    const spin = now / 260, playing = state === 'play'
    let k = 0; if (playing) for (const q of coins) if (!q.got) { M4.compose(P3.set(q.x, ground(q.x, q.y) + 1.5 + Math.sin(spin * 1.6 + k) * .25, -q.y), Q.setFromAxisAngle(Y, spin + k * .3), S3.setScalar(1)); coinMesh.setMatrixAt(k++, M4) } coinMesh.count = k; coinMesh.instanceMatrix.needsUpdate = true
    for (let i = bits.length; i--;) { const b = bits[i]; b.t += dt; if (b.t > 1.4) { bits.splice(i, 1); continue } b.v -= 26 * dt; b.z = Math.max(.2, b.z + b.v * dt); b.x += Math.cos(b.a) * b.s * dt; b.y += Math.sin(b.a) * b.s * dt } bits.forEach((b, i) => { M4.compose(P3.set(b.x, b.z, -b.y), Q.setFromAxisAngle(Y, b.t * 9 + i), S3.setScalar(1.4 - b.t)); bitMesh.setMatrixAt(i, M4) }); bitMesh.count = bits.length; bitMesh.instanceMatrix.needsUpdate = true
    beam.visible = ring.visible = playing; if (playing) { beam.position.set(goal.pos[0], 30, -goal.pos[1]); ring.position.set(goal.pos[0], ground(...goal.pos) + .2, -goal.pos[1]); ring.scale.setScalar(1 + beat * .3); beam.material.opacity = .22 + beat * .2 }

    const tall = innerHeight > innerWidth, z = state === 'title' ? 88 : (tall ? 68 : 47) + sp * .5 - beat * .7, px = state === 'title' ? 178 + Math.sin(now / 5000) * 10 : me.x + me.vx * .42, py = state === 'title' ? -142 : me.y + me.vy * (tall ? .5 : .36)
    const ease = state === 'title' ? 1 : 1 - Math.exp(-7 * dt), h = state === 'title' ? 8 : ground(me.x, me.y) + 1; look.x += (px - look.x) * ease; look.z += (-py - look.z) * ease; look.y += (h - look.y) * ease; shake = Math.max(0, shake - dt * 2.6)
    const j = calm ? 0 : shake * 1.2, a = state === 'title' ? .5 : .92; cam.position.set(look.x + (Math.random() - .5) * j, look.y + Math.sin(a) * z, look.z + Math.cos(a) * z + (Math.random() - .5) * j); cam.lookAt(look)
    sun.position.set(look.x - 45, 95, look.z + 40); sun.target.position.copy(look)
    // whatever stands between the camera and the runner turns to glass
    const block = new Set(); if (state !== 'title') for (let t = 1; t < 26; t++) { const y = me.y - t, x = me.x + (look.x - me.x) * t / 40, o = w.owner[w.cell(x, y)]; if (o && w.buildings[o - 1].h + 1 > ground(me.x, me.y) + 1 + t * 1.31) block.add(o - 1) }
    w.buildings.forEach((b, i) => { const want = block.has(i) ? .16 : 1; if (Math.abs(b.fade - want) < .01) return; b.fade += (want - b.fade) * Math.min(1, dt * 9); if (want === 1 && b.fade > .97) b.fade = 1; for (const m of [b.wall, b.top]) { const was = m.material.transparent; m.material.transparent = b.fade < 1; m.material.opacity = b.fade; m.material.depthWrite = b.fade > .6; if (was !== m.material.transparent) m.material.needsUpdate = true } })
    under = ground(me.x, me.y) < -.8 && state !== 'title'; w.lid.material.opacity += ((under ? .1 : 1) - w.lid.material.opacity) * Math.min(1, dt * 10); w.lid.material.depthWrite = w.lid.material.opacity > .7
    const c = state === 'title' ? .06 : clamp(clock, 0, 1), d1 = clamp(c * 2, 0, 1), d2 = clamp(c * 2 - 1, 0, 1); sky.copy(DAY).lerp(DUSK, d1).lerp(NIGHT, d2); scene.background.copy(sky); scene.fog.color.copy(sky); hemi.intensity = 2 - d2 * .45; hemi.color.set('#ffffff').lerp(tint.set('#8f9cff'), d2 * .8); sun.intensity = 2.6 - d2 * 1.7; sun.color.set('#fff0d0').lerp(tint.set('#ff9a5a'), d1 * (1 - d2) * .7).lerp(tint.set('#8fa4ff'), d2)
    tint.setRGB(1 - d2 * .25, 1 - d2 * .25, 1); for (const m of mats) m.color.copy(tint)
    R.render(scene, cam)

    for (const p of pool) if (p.t > 0) { p.t -= dt; const s = p.follow && !p.follow.dead ? p.follow : p; v3.set(s.x, ground(s.x, s.y) + p.up + (p.life - p.t) * 1.6, -s.y).project(cam); if (p.t <= 0 || v3.z > 1) { p.e.hidden = true; p.t = 0 } else { const half = p.e.offsetWidth / 2 + 8; p.e.style.translate = `${clamp((v3.x + 1) / 2 * innerWidth, half, innerWidth - half)}px ${Math.max(130, (1 - v3.y) / 2 * innerHeight)}px` } }
    if (bannerT > 0 && (bannerT -= dt) <= 0) $('#banner').hidden = true
    if (playing) hud(beat)
  }
  const H = {}, set = (id, v) => { if (H[id] !== v) { H[id] = v; $(id).textContent = v } }
  function hud(beat) {
    shown += (score - shown) * .2; if (score - shown < 1) shown = score
    set('#score', Math.round(shown).toLocaleString('en-IN')); set('#time', Math.max(0, time).toFixed(time < 10 ? 1 : 0)); $('#clock').classList.toggle('hot', time < 10); $('#bar').style.scale = `${clamp(time / 60, 0, 1)} 1`
    set('#combo b', 'x' + combo); $('#combo').hidden = combo < 2; $('#combo').style.scale = 1 + beat * .18 + Math.min(.5, combo * .02); $('#fuse').style.scale = `${clamp(hold / 4.2, 0, 1)} 1`; document.body.classList.toggle('hero', hero > 0)
    const d = dist[w.cell(...near(me.x, me.y))]; set('#where', goal.name); set('#far', (d < 1e9 ? Math.round(d / 5) : '') + ' m')
    v3.set(goal.pos[0], 2, -goal.pos[1]).project(cam); const off = Math.abs(v3.x) > .92 || Math.abs(v3.y) > .86, next = coins.find(q => !q.got) , a = $('#arrow'); a.hidden = !off; if (off) { const t = next && Math.hypot(next.x - me.x, next.y - me.y) < 60 ? [next.x, next.y] : goal.pos; a.style.rotate = Math.atan2(-(t[1] - me.y), t[0] - me.x) + 'rad' }
  }

  /* Start, end and everything around */
  function start() {
    B.unlock(); npcs.forEach(n => { gone(n.b); n.mate && gone(n.mate) }); npcs = []; dog = null; fresh = []; met = []; seen = new Set(['b1'])
    Object.assign(me, { x: -77, y: -128, vx: 0, vy: 0 }); [me.x, me.y] = near(me.x, me.y); look.set(me.x, 0, -me.y)
    score = shown = combo = top = trips = coinRun = 0; time = 30; run = boost = hero = stun = clock = nextWarden = 0; warned = false; state = 'play'; setGoal('ab1')
    for (const q of ['#title', '#over']) $(q).hidden = true; $('#hud').hidden = false; B.hero(false); B.play('run'); B.level(0); B.say('start'); B.fx('go'); banner('9 AM class. AB1. Bhaag!', rival ? `Beat ${rival.toLocaleString('en-IN')}` : 'Take the subway'); cv.focus()
  }
  const rank = () => RANKS.filter(r => score >= r[0]).at(-1)
  function finish() {
    state = 'over'; time = 0; held.clear(); stick.on = false; $('#stick').hidden = true; B.hero(false); B.level(0); B.play(null); const isBest = score > best, r = rank(); if (isBest) { best = score; store.set('muj-best', best) }
    document.body.classList.remove('hero'); $('#hud').hidden = true; B.fx(isBest ? 'win' : 'lose'); B.say(isBest ? 'best' : 'over')
    $('#rank').textContent = r[1]; $('#joke').textContent = r[2]; $('#final').textContent = score.toLocaleString('en-IN')
    const nextR = RANKS.find(q => q[0] > score); $('#near').textContent = rival && score <= rival ? `${(rival - score + 1).toLocaleString('en-IN')} more to beat your friend` : rival ? 'You beat your friend. Send it back.' : isBest ? 'New best' : nextR && nextR[0] - score < best - score ? `${(nextR[0] - score).toLocaleString('en-IN')} more for "${nextR[1]}"` : `Best ${best.toLocaleString('en-IN')}`
    $('#facts').textContent = `${trips} places reached, best streak x${top}`
    const row = $('#dex'); row.replaceChildren(...CAST.map(c => { const e = document.createElement('i'), has = dex.has(c.id); e.title = has ? c.name : 'Not met yet'; if (has) { const q = w.canvas(24, 24), d = q.getContext('2d'); if (c.id === 'penguin') { d.drawImage(sheet('penguin').map.image, 4, 8, 24, 24, 0, 0, 24, 24) } else { const f = MUJ.portrait(c.id === 'dog' ? 'dog' : c.look); d.drawImage(f, 0, 0, 24, 24) } e.append(q) } else e.textContent = '?'; if (has && fresh.includes(c.name)) e.className = 'new'; return e }))
    $('#met').textContent = `Campus people met: ${dex.size}/${CAST.length}` + (fresh.length ? `. New: ${fresh.slice(0, 3).join(', ')}` : '')
    $('#over').hidden = false; finish.at = performance.now(); $('#again').focus({ preventScroll: true })
  }
  $('#share').onclick = async () => {
    const url = location.origin + location.pathname + '?beat=' + score, text = `I scored ${score.toLocaleString('en-IN')} in MUJ Rush. Rank: ${rank()[1]}. Beat me:`
    try { if (navigator.share && touch) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(`${text} ${url}`); $('#share').textContent = 'Copied' ; setTimeout(() => { $('#share').textContent = 'Challenge a friend' }, 1600) } } catch {}
  }
  $('#begin').onclick = start; $('#again').onclick = () => { if (performance.now() - finish.at > 450) start() }
  const mute = () => { const b = $('#sound'); b.textContent = B.on ? 'Sound on' : 'Sound off'; b.setAttribute('aria-pressed', B.on) }
  $('#sound').onclick = e => { B.set(!B.on); store.set('sound', B.on ? 'on' : 'off'); mute(); e.currentTarget.blur() }; if (store.get('sound') === 'off') B.set(false); mute()

  addEventListener('keydown', e => { if (KEY[e.code]) { held.add(KEY[e.code]); if (state === 'play') e.preventDefault() } else if (e.code === 'KeyR' && state !== 'title') start(); else if ((e.code === 'Space' || e.code === 'Enter') && state !== 'play' && !e.target.closest?.('button,a')) { e.preventDefault(); if (state === 'title' || performance.now() - finish.at > 450) start() } else if (e.code === 'Escape' && state === 'play') time = 0 })
  addEventListener('keyup', e => held.delete(KEY[e.code])); addEventListener('blur', () => { held.clear(); stick.on = false })
  cv.addEventListener('pointerdown', e => { if (state !== 'play') return; cv.setPointerCapture(e.pointerId); stick.on = true; stick.id = e.pointerId; if (e.pointerType === 'mouse') { aim(e); return } stick.ox = e.clientX; stick.oy = e.clientY; stick.x = stick.y = 0; const s = $('#stick'); s.hidden = false; s.style.translate = `${e.clientX - 55}px ${e.clientY - 55}px`; s.firstChild.style.translate = '0 0' })
  const aim = e => { v3.set(me.x, ground(me.x, me.y) + 1, -me.y).project(cam); const x = e.clientX - (v3.x + 1) / 2 * innerWidth, y = (1 - v3.y) / 2 * innerHeight - e.clientY, l = Math.hypot(x, y) || 1; stick.x = x / l; stick.y = y / l }
  cv.addEventListener('pointermove', e => { if (!stick.on || e.pointerId !== stick.id) return; if (e.pointerType === 'mouse') return aim(e); let x = e.clientX - stick.ox, y = e.clientY - stick.oy; const l = Math.hypot(x, y), m = 44; if (l > m) { stick.ox += x - x / l * m; stick.oy += y - y / l * m; x *= m / l; y *= m / l; $('#stick').style.translate = `${stick.ox - 55}px ${stick.oy - 55}px` } $('#stick').firstChild.style.translate = `${x}px ${y}px`; const f = Math.min(1, Math.hypot(x, y) / 16), k = Math.hypot(x, y) || 1; stick.x = x / k * f; stick.y = -y / k * f })
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, e => { if (e.pointerId === stick.id) { stick.on = false; $('#stick').hidden = true } })

  if (best) $('#record').textContent = `Your best: ${best.toLocaleString('en-IN')}`
  if (rival) $('#record').textContent = `A friend scored ${rival.toLocaleString('en-IN')}. Your turn.`
  let last = 0, bank = 0
  function frame(now) { requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; slow = Math.max(0, slow + (dt > .029 ? 1 : -1)); if (slow > 90 && sharp > .5) { slow = 0; sharp -= .2; size() } if (state === 'play') for (bank = Math.min(.1, bank + dt); bank >= 1 / 60; bank -= 1 / 60) { update(1 / 60); if (state !== 'play') break } draw(now, dt) }
  requestAnimationFrame(frame)
  window.RUSH = { me, start, finish, R, get s() { return { state, time, score, combo, top, trips, hero, goalKey, npcs: npcs.length, tri: R.info.render.triangles, calls: R.info.render.calls } }, set time(v) { time = v }, set clock(v) { clock = v }, set combo(v) { combo = v; hold = 4 }, set bot(f) { bot = f }, get coins() { return coins }, get npcs() { return npcs }, get goal() { return goal }, add, route: () => w.route(dist, me.x, me.y), update } // for tests
}
