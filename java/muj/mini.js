/* Six tiny games. Each is MUJ.mini[name](box, api) => Promise<{win, score, text}>.
   One requestAnimationFrame loop drives a game, so it stops by itself when the box leaves the page. */
{
  const CSS = `
.m-root{position:relative;box-sizing:border-box;width:100%;min-height:300px;padding:8px;display:flex;flex-direction:column;gap:6px;background:#14161c;color:#e8e8e8;font:13px/1.3 Schibsted Grotesk,system-ui,sans-serif;border-radius:6px;user-select:none;-webkit-user-select:none}
.m-root *{box-sizing:border-box}
.m-intro{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:14px;text-align:center;padding:0 10px}
.m-intro b{font-size:18px;color:#f5b041}.m-intro p{margin:0;font-size:14px}.m-intro small{color:#a9afbd;font-size:12px}
.m-btn{min-height:48px;padding:0 16px;border:2px solid #f5b041;border-radius:6px;background:#2a2417;color:#f5b041;font:bold 14px/1.2 Schibsted Grotesk,system-ui,sans-serif;cursor:pointer;touch-action:manipulation}
.m-btn:active{background:#f5b041;color:#14161c}
.m-root button:focus-visible{outline:2px solid #fff;outline-offset:1px}
.m-top{display:flex;justify-content:space-between;gap:8px;min-height:34px;align-items:center}
.m-msg{flex:1}.m-num{color:#f5b041;font-weight:bold;white-space:nowrap}
.m-bar{height:8px;background:#2b2f3a;border-radius:4px;overflow:hidden;flex:none}.m-bar i{display:block;height:100%;width:0;background:#f5b041}
.m-cv{display:block;width:100%;image-rendering:pixelated;border-radius:4px;touch-action:none;cursor:pointer}
.m-done{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:8px;text-align:center;padding:16px;background:#14161ceb;border-radius:6px;font-size:14px}
.m-done b{font-size:20px;color:#e5483c}.m-done.m-win b{color:#39d353}
.m-code{text-align:center;font-size:20px;font-weight:bold;color:#14161c;background:#f3ead2;border-radius:3px;padding:5px;letter-spacing:1px}
.m-doors{flex:1;display:grid;grid-template-columns:repeat(var(--n),1fr);gap:6px}
.m-door{position:relative;min-height:80px;padding:7px 2px 0;border:3px solid #4b3423;border-bottom-width:0;border-radius:3px 3px 0 0;background:linear-gradient(#8a5a35,#6d4527);display:flex;justify-content:center;align-items:flex-start;cursor:pointer;touch-action:manipulation}
.m-door span{background:#f3ead2;color:#14161c;font:bold 12px/1 Schibsted Grotesk,system-ui,sans-serif;padding:4px 3px;border-radius:2px}
.m-door::after{content:'';position:absolute;right:9px;top:58%;width:7px;height:7px;border-radius:50%;background:#f5b041}
.m-door.m-no{background:#5a2420}
.m-pops{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.m-pop{height:60px;padding:4px 6px;border:2px dashed #2b2f3a;border-radius:6px;background:none;color:#7f8696;font:12px/1.25 Schibsted Grotesk,system-ui,sans-serif;text-align:left;cursor:pointer;touch-action:manipulation;overflow:hidden}
.m-pop b{display:block}
.m-pop.m-insta{border:2px solid #e0559a;background:#3d1a30;color:#ffd9ea}
.m-pop.m-study{border:2px solid #4aa3df;background:#152c3d;color:#d5ecfa}`

  const el = (tag, cls, text = '', parent) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; if (tag === 'button') e.type = 'button'; parent?.append(e); return e }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
  const rnd = (a, b) => a + Math.random() * (b - a)
  const pick = a => a[Math.floor(Math.random() * a.length)]
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
  const WASD = { w: 'arrowup', a: 'arrowleft', s: 'arrowdown', d: 'arrowright' }

  /* Shell for every game: intro, HUD, input, loop, result, cleanup. play(g) builds the game and returns its frame(dt). */
  const game = (title, how, keys, play) => (box, api = {}) => new Promise(resolve => {
    if (!document.getElementById('m-style')) { const s = el('style', '', CSS, document.head); s.id = 'm-style' }
    box.replaceChildren()
    const root = el('div', 'm-root', '', box), stop = new AbortController()
    let state = 'intro', frame, onKey, result, now = 0, last, seen = false, id
    const on = (target, type, fn, opt = {}) => target.addEventListener(type, fn, { ...opt, signal: stop.signal })
    const finish = r => { state = 'gone'; cancelAnimationFrame(id); stop.abort(); resolve(r) }

    const g = {
      root, on, calm: !!api.calm, look: api.look, held: new Set(),
      sound: name => { try { api.sound?.[name]?.() } catch { /* sound is never worth a crash */ } },
      hud() {
        const top = el('div', 'm-top', '', root), msg = el('div', 'm-msg', '', top), num = el('div', 'm-num', '', top), fill = el('i', '', '', el('div', 'm-bar', '', root))
        msg.setAttribute('role', 'status')
        g.msg = t => { msg.textContent = t }
        g.num = t => { if (num.textContent !== t) num.textContent = t }
        g.bar = (k, col = '#f5b041') => { fill.style.width = clamp(k, 0, 1) * 100 + '%'; fill.style.background = col }
      },
      // drawn at half size, so one canvas pixel is two on the page
      canvas(h) {
        const cv = el('canvas', 'm-cv', '', root)
        cv.width = Math.round((root.clientWidth || 340) / 2) - 8; cv.height = h
        const c = cv.getContext('2d')
        c.imageSmoothingEnabled = false
        return { cv, c, w: cv.width, h, at: e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * h / r.height] } }
      },
      btn(text, fn) { const b = el('button', 'm-btn', text, root); if (fn) on(b, 'click', fn); return b },
      keys(fn) { onKey = fn },
      end(win, score, text) {
        if (state !== 'play') return
        state = 'over'; now = 0; result = { win, score: Math.round(clamp(score, 0, 100)), text }
        const d = el('div', 'm-done' + (win ? ' m-win' : ''), '', root)
        d.setAttribute('role', 'status')
        el('b', '', win ? 'Done!' : 'Oh no.', d); el('div', '', text, d)
        g.sound(win ? 'good' : 'bad')
      },
    }

    const intro = el('div', 'm-intro', '', root)
    el('b', '', title, intro); el('p', '', how, intro); el('small', '', keys, intro)
    const start = el('button', 'm-btn', 'Start', intro)
    on(start, 'click', () => {
      if (state !== 'intro' || now < .3) return // the key press that closed the talk box must not start the game
      g.sound('click'); intro.remove(); state = 'play'; g.hud(); frame = play(g)
    })
    start.focus({ preventScroll: true })

    on(window, 'keydown', e => {
      if (state === 'gone' || e.ctrlKey || e.metaKey || e.altKey) return
      const k = WASD[e.key.toLowerCase()] || e.key.toLowerCase(), arrow = k.startsWith('arrow')
      if (state === 'intro') { if (arrow) e.stopPropagation(); return }
      if (k === 'escape' || k === 'tab') return
      const used = state === 'over' || e.repeat || onKey?.(k) || arrow || k === ' '
      g.held.add(k)
      if (used) { e.preventDefault(); e.stopPropagation() }
    }, { capture: true })
    on(window, 'keyup', e => { const k = e.key.toLowerCase(); g.held.delete(WASD[k] || k) }, { capture: true })
    on(window, 'blur', () => g.held.clear())

    const loop = t => {
      if (root.isConnected) seen = true
      else if (seen) return finish({ win: false, score: 0, text: 'You walked away.' })
      const dt = clamp((t - (last ?? t)) / 1000, 0, .05)
      last = t; now += dt
      if (state === 'play') frame(dt)
      else if (state === 'over' && now > 2) return finish(result)
      id = requestAnimationFrame(loop)
    }
    id = requestAnimationFrame(loop)
  })

  const axis = (g, a, b) => (g.held.has(b) ? 1 : 0) - (g.held.has(a) ? 1 : 0)
  const rect = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)) }
  const FACE = ['..hhhhhhhh..', '.hhhhhhhhhh.', 'hhhhhhhhhhhh', 'hhssssssssh.', 'hssssssssssh', 'hsswksskwssh', 'sssssssssss.', '.ssssnnssss.', '.ssssssssss.', '.sssmmmmsss.', '..ssssssss..', '...ssssss...']
  // the talk box portrait has a flat backdrop; drop it so the head stands in the scene
  const cutout = src => {
    const p = document.createElement('canvas'), c = p.getContext('2d')
    p.width = p.height = 24; c.drawImage(src, 0, 0)
    const img = c.getImageData(0, 0, 24, 24), px = new Uint32Array(img.data.buffer), back = px[0]
    px.forEach((v, i) => { if (v === back) px[i] = 0 })
    c.putImageData(img, 0, 0)
    return p
  }
  const portrait = look => {
    try { const p = MUJ.portrait?.(look ?? MUJ.looks?.me, 'normal'); if (p) return cutout(p) } catch { /* use the plain face */ }
    const p = document.createElement('canvas'), small = document.createElement('canvas')
    p.width = p.height = 24; small.width = small.height = 12
    MUJ.sprite(small.getContext('2d'), FACE, { h: '#2a1c16', s: '#c98d62', w: '#ffffff', k: '#111111', n: '#a86f49', m: '#7d3b32' })
    const c = p.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(small, 0, 0, 24, 24)
    return p
  }

  /* Hold a drifting face inside a frame that never likes it. */
  MUJ.mini.faceid = game('Face ID', 'Keep your face inside the frame until the scan is full. Three scans.', 'Drag your face, or use the arrow keys', g => {
    const { cv, c, w, h, at } = g.canvas(108), face = portrait(g.look), TOTAL = 24
    const no = shuffle(['Face too sleepy. Is it 9 a.m.?', 'Match: 74%. Below 75. Detained.', 'You smiled. Your ID photo never did.', 'This face owes the mess a plate.', 'Haircut detected. Who is this?', 'Face found. Confidence not found.'])
    let left = TOTAL, scan = 0, done = 0, t = 0, push = 2.5, vx = 0, vy = 0, x = w * .22, y = h * .62, fx = w * .6, fy = h * .46, grab, red = 0
    g.msg('Look at the camera. Look normal.')
    g.on(cv, 'pointerdown', e => { grab = at(e); cv.setPointerCapture?.(e.pointerId) })
    g.on(cv, 'pointermove', e => { if (!grab) return; const p = at(e); x += p[0] - grab[0]; y += p[1] - grab[1]; grab = p })
    for (const type of ['pointerup', 'pointercancel']) g.on(cv, type, () => { grab = null })
    return dt => {
      t += dt; left -= dt; red -= dt
      // from the second scan the queue behind you starts pushing
      if (done && (push -= dt) < 0) { push = rnd(1.8, 2.8); const a = rnd(0, 7), f = g.calm ? 25 : 55; vx = Math.cos(a) * f; vy = Math.sin(a) * f }
      vx *= 1 - 3 * dt; vy *= 1 - 3 * dt
      x = clamp(x + (axis(g, 'arrowleft', 'arrowright') * 75 + vx) * dt, 20, w - 20)
      y = clamp(y + (axis(g, 'arrowup', 'arrowdown') * 75 + vy) * dt, 24, h - 24)
      const mx = fx + (done === 2 ? Math.sin(t * 1.1) * 12 : 0), ok = Math.hypot(x - mx, y - fy) < 11
      scan = clamp(scan + (ok ? dt / 1.3 : -dt / 2), 0, 1)
      if (scan >= 1) {
        done++; scan = 0
        if (done === 3) return g.end(true, 60 + left / TOTAL * 60, 'Gate open. It says: "Welcome, Unknown Person 7."')
        g.msg(no[done]); g.sound('bad'); red = .5
        fx = done === 1 ? w * .27 : w * .55; fy = done === 1 ? h * .56 : h * .48
      }
      if (left <= 0) return g.end(false, done * 25, 'Face ID gave up first. The guard opens the gate by hand and sighs.')
      g.num(done + '/3  ' + Math.ceil(left) + 's'); g.bar(scan, '#39d353')

      rect(c, 0, 0, w, h, '#26303a'); rect(c, 0, h - 26, w, 26, '#39434d')
      for (const gx of [.08, .5, .92]) { rect(c, w * gx - 6, h - 44, 12, 44, '#59656f'); rect(c, w * gx - 6, h - 44, 12, 3, '#8d9aa5'); rect(c, w * gx - 2, h - 38, 4, 3, '#e5483c') }
      rect(c, x - 19, y + 20, 38, h, '#e8e8e8'); rect(c, x - 19, y + 28, 38, 4, '#e2762b')
      c.drawImage(face, Math.round(x) - 24, Math.round(y) - 24, 48, 48)
      const col = red > 0 ? '#e5483c' : ok ? '#39d353' : '#f5b041'
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        rect(c, mx + sx * 28 - (sx > 0 ? 10 : 0), fy + sy * 28 - 1, 10, 3, col); rect(c, mx + sx * 28 - 1, fy + sy * 28 - (sy > 0 ? 10 : 0), 3, 10, col)
      }
      if (ok) rect(c, mx - 26, fy - 26 + 52 * scan, 52, 1, '#39d353')
    }
  })

  /* Catch falling paneer, dodge falling lauki. */
  MUJ.mini.paneer = game('Paneer Day', 'Catch 6 white paneer cubes. Dodge the green lauki.', 'Slide your finger, or use left and right', g => {
    const { cv, c, w, h, at } = g.canvas(118), NEED = 6, PW = 32
    const queue = ['p', 'p', ...shuffle([...'pppppppppplllllll'])], total = queue.filter(k => k === 'p').length
    let got = 0, lauki = 0, seen = 0, t = 0, next = .5, x = w / 2, items = [], pop = 0
    const plate = [], follow = e => { x = at(e)[0] }
    g.on(cv, 'pointerdown', follow); g.on(cv, 'pointermove', follow)
    g.msg('One ladle each. Nobody obeys this.')
    const cube = (px, py) => { rect(c, px - 4, py - 4, 8, 8, '#fff6dc'); rect(c, px - 4, py + 2, 8, 2, '#d9a441'); rect(c, px + 3, py - 4, 1, 8, '#e6cf9c') }
    const slice = (px, py) => { rect(c, px - 5, py - 3, 10, 6, '#4f9a3a'); rect(c, px - 3, py - 4, 6, 8, '#4f9a3a'); rect(c, px - 3, py - 2, 6, 4, '#b9e08f') }
    return dt => {
      t += dt
      const lx = w / 2 + Math.sin(t * 1.15) * (w / 2 - 24)
      if (queue.length && (next -= dt) < 0) { next = .8; const k = queue.shift(); if (k === 'p') seen++; items.push({ k, x: lx, y: 38 }) }
      x = clamp(x + axis(g, 'arrowleft', 'arrowright') * 130 * dt, PW / 2, w - PW / 2)
      const py = h - 16
      items = items.filter(i => {
        i.y += 52 * dt
        if (i.y > py - 6 && i.y < py + 5 && Math.abs(i.x - x) < PW / 2 + 3) {
          plate.push({ k: i.k, dx: clamp(i.x - x, -11, 11) }); pop = .15
          if (i.k === 'p') { got++; g.sound('coin'); g.msg(pick(['Paneer!', 'The queue is watching you.', 'Rich student behaviour.', 'More gravy, no eye contact.'])) }
          else { lauki++; g.sound('bad'); g.msg(['', 'Lauki. It looks hopeful.', 'Lauki again. It likes you.', 'Full lauki.'][lauki]) }
          return false
        }
        return i.y < h + 8
      })
      if (lauki >= 3) return g.end(false, got * 8, 'Plate full of lauki. Aunty says it is good for you. She is right, sadly.')
      if (got >= NEED) return g.end(true, 100 - lauki * 15, 'Six cubes of paneer! The boy behind you got gravy and hope.')
      if (!queue.length && !items.length) return g.end(false, got * 10, 'Paneer finished. You got ' + got + '. Today is a gravy day.')
      g.num(got + '/' + NEED); g.bar(1 - seen / total, '#fff6dc')

      rect(c, 0, 0, w, h, '#4d3b2c'); for (let i = 0; i < w; i += 16) rect(c, i, 0, 1, h, '#443324')
      rect(c, 0, h - 12, w, 12, '#8a929b'); rect(c, 0, h - 12, w, 2, '#b7bfc7')
      if (MUJ.drawPerson && MUJ.looks?.aunty) MUJ.drawPerson(c, MUJ.looks.aunty, Math.round(lx) - 12, 27, { dir: 'se', step: 0 })
      else { rect(c, lx - 17, 4, 10, 9, '#a86f49'); rect(c, lx - 18, 2, 12, 4, '#2a1c16'); rect(c, lx - 19, 13, 14, 14, '#c2417c') }
      rect(c, lx - 6, 18, 6, 2, '#a86f49'); rect(c, lx - 1, 17, 2, 14, '#c9d1d8'); rect(c, lx - 8, 30, 16, 5, '#dfe5ea'); rect(c, lx - 6, 35, 12, 2, '#9aa4ad')
      items.forEach(i => (i.k === 'p' ? cube : slice)(i.x, i.y))
      const b = !g.calm && (pop -= dt) > 0 ? 1 : 0
      plate.forEach((i, n) => (i.k === 'p' ? cube : slice)(x + i.dx, py - 3 - (n % 3) * 3 + b))
      rect(c, x - PW / 2, py + b, PW, 4, '#eef2f5'); rect(c, x - PW / 2 + 4, py + 4 + b, PW - 8, 2, '#b7bfc7')
    }
  })

  /* Match a silly room code with its door. */
  const UP = [...'FKMPWXY'], LOW = [...'adehnrt'], DIG = [...'34679'] // no characters that look alike
  const newCode = () => 'AB' + pick(['1', '2', '3']) + '-' + pick(UP) + pick(DIG) + pick(LOW) + pick(DIG) + pick(UP)
  const similar = code => {
    const s = [...code], i = 4 + Math.floor(Math.random() * 5)
    if (Math.random() < .35 && i < 8) [s[i], s[i + 1]] = [s[i + 1], s[i]]
    else s[i] = pick([UP, LOW, DIG].find(set => set.includes(s[i])))
    return s.join('')
  }
  MUJ.mini.room = game('Find the Room', 'Your timetable shows a room code. Open the door with the same code.', 'Tap a door, or press its number, or use arrows and Enter', g => {
    const TOTAL = 26, ROUNDS = 4, code = el('div', 'm-code', '', g.root), doors = el('div', 'm-doors', '', g.root)
    const wrong = shuffle(['Wrong room. You sat through a Law class out of politeness.', 'Broom cupboard. Attendance: one broom.', 'Viva going on. Everybody turned. You ran.', 'This class ended last semester.', 'Seniors. They asked for your intro.'])
    let left = TOTAL, round = 0, target, old, since = 9, swap = 0, list = [], misses = 0
    const open = i => {
      const b = list[i]
      if (!b || b.disabled) return
      if (b.code === target || (b.code === old && since < .8)) {
        if (++round === ROUNDS) return g.end(true, 100 - misses * 12, 'Right room, on time! The board says: class cancelled.')
        g.sound('door'); g.msg(['', 'Found it. The next class is far away.', 'Good. Two floors up now.', 'Last one. It is 9 a.m. again somehow.'][round]); deal()
      } else {
        misses++; left -= 3; b.disabled = true; b.classList.add('m-no'); g.sound('bad'); g.msg(wrong[misses % wrong.length])
        list.find(d => !d.disabled)?.focus({ preventScroll: true })
      }
    }
    const deal = () => {
      const n = round ? 6 : 4, codes = new Set([target = newCode()])
      while (codes.size < n) codes.add(similar(target))
      doors.replaceChildren(); doors.style.setProperty('--n', n / 2)
      list = shuffle([...codes]).map((k, i) => { const b = el('button', 'm-door', '', doors); b.code = k; el('span', '', k, b); b.setAttribute('aria-label', 'Door ' + (i + 1) + ', ' + k); b.onclick = () => open(i); return b })
      list[0].focus({ preventScroll: true })
      code.textContent = target; old = null; swap = round === 2 ? 1.4 : 0
    }
    g.keys(k => {
      if (k >= '1' && k <= '6' && k.length === 1) { open(+k - 1); return true }
      const step = { arrowleft: -1, arrowright: 1, arrowup: -list.length / 2, arrowdown: list.length / 2 }[k]
      if (step) { list[clamp(list.indexOf(document.activeElement) + step, 0, list.length - 1)].focus({ preventScroll: true }); return true }
      return k === ' ' && (open(list.indexOf(document.activeElement)), true)
    })
    g.msg('9:00 a.m. The code is not a Wi-Fi password.')
    deal()
    return dt => {
      left -= dt; since += dt
      if (swap && (swap -= dt) <= 0) { swap = 0; since = 0; old = target; target = pick(list.filter(b => b.code !== old && !b.disabled)).code; code.textContent = target; g.msg('Timetable updated. New room. Of course.'); g.sound('bell') }
      if (left <= 0) return g.end(false, round * 20, 'Attendance taken. You were in the corridor, reading doors.')
      g.num(round + '/' + ROUNDS + '  ' + Math.ceil(left) + 's'); g.bar(left / TOTAL, left < 7 ? '#e5483c' : '#f5b041')
    }
  })

  /* Swat reels, keep study messages, drink coffee before the eyes close. */
  MUJ.mini.library = game('Library, 3 p.m.', 'Swat the pink Instagram pop-ups. Leave the blue study ones. Sip coffee when your eyes close.', 'Tap, or keys 1 to 4 to swat and Space for coffee', g => {
    const { c, w, h } = g.canvas(38), pops = el('div', 'm-pops', '', g.root)
    const insta = ['Dog attends a lecture', 'Just one more reel', 'Maggi in 9 levels', 'Goa plan, part 14', 'Cat fails its viva', 'Rate my hostel room'], study = ['Unit 3 notes, PDF', 'Quiz is on Monday', 'Formula sheet', 'Solved past paper']
    let read = 0, awake = 1, cups = 4, focus = 3, next = 1, spawned = 0, warned = false
    const slots = [0, 1, 2, 3].map(i => { const b = el('button', 'm-pop', '', pops), s = { b, i, kind: null, life: 0 }; g.on(b, 'click', () => swat(s)); return s })
    const set = (s, kind, text = '') => {
      s.kind = kind; s.b.className = 'm-pop' + (kind ? ' m-' + kind : ''); s.b.replaceChildren()
      if (kind) el('b', '', s.i + 1 + ' ' + (kind === 'insta' ? 'Instagram' : 'Study group'), s.b)
      s.b.append(kind ? text : String(s.i + 1))
    }
    const swat = s => {
      if (s.kind === 'insta') { read += 3; g.sound('coin'); g.msg(pick(['Swatted. Strong thumb.', 'Not today, algorithm.', 'The reel will survive.'])) }
      else if (s.kind === 'study') { read = Math.max(0, read - 6); g.sound('bad'); g.msg('That was the notes. You swatted the notes.') }
      if (s.kind) set(s, null)
    }
    const sip = () => {
      if (!cups) return g.msg('Cup is empty. So are you.')
      cups--; awake = 1; warned = false; coffee.textContent = 'Sip coffee (' + cups + ')'; g.sound('click'); g.msg('Awake. Heart is typing.')
    }
    const coffee = g.btn('Sip coffee (4)', sip)
    slots.forEach(s => set(s, null))
    g.keys(k => {
      if (k >= '1' && k <= '4' && k.length === 1) { swat(slots[k - 1]); return true }
      return k === ' ' && (sip(), true)
    })
    g.msg('Read one chapter. Only one.')
    return dt => {
      read += dt * 4.4; awake -= dt / 8
      if ((next -= dt) < 0) {
        next = 1.25
        const free = slots.filter(s => !s.kind)
        if (free.length) { const s = pick(free), kind = spawned++ % 3 === 2 ? 'study' : 'insta'; s.life = 3.2; set(s, kind, pick(kind === 'insta' ? insta : study)) }
      }
      for (const s of slots) if (s.kind && (s.life -= dt) < 0) {
        if (s.kind === 'insta') { focus--; g.sound('bad'); g.msg('You watched the whole reel. Twice.') } else { read += 4; g.sound('good'); g.msg('Useful message. Rare.') }
        set(s, null)
      }
      if (awake < .35 && !warned) { warned = true; g.msg('Eyes closing. Coffee!') }
      g.num('Focus ' + Math.max(0, focus) + '/3'); g.bar(read / 100, '#39d353')

      rect(c, 0, 0, w, h, '#6b4a2f'); rect(c, 0, h - 6, w, 6, '#5a3d26')
      const m = Math.min(Math.round(w / 2), w - 76)
      rect(c, m - 52, 4, 104, 31, '#7a2d2d'); rect(c, m - 50, 3, 49, 29, '#f3ead2'); rect(c, m + 1, 3, 49, 29, '#f3ead2'); rect(c, m - 1, 3, 2, 29, '#cdbf9c')
      for (let i = 0; i < 12; i++) rect(c, m + (i < 6 ? -46 : 5), 7 + i % 6 * 4, i % 6 === 5 ? 24 : 41, 2, read / 100 * 12 > i ? '#39a04a' : '#b9ad90')
      rect(c, m + 60, 14, 12, 13, '#e8e8e8'); rect(c, m + 72, 17, 3, 6, '#e8e8e8'); rect(c, m + 62, 15, 8, 2 + cups * 2, '#5b3318')
      const lid = clamp((.6 - awake) / .6, 0, 1) * h / 2
      rect(c, 0, 0, w, lid, '#1c1412'); rect(c, 0, h - lid, w, lid + 1, '#1c1412')

      if (read >= 100) g.end(true, 55 + focus * 15, 'Chapter finished! You remember the title and one diagram.')
      else if (focus <= 0) g.end(false, read / 2, 'Forty minutes of reels. The book closed itself.')
      else if (awake <= 0) g.end(false, read / 2, 'You slept on page 12. Page 12 is now on your cheek.')
    }
  })

  /* One button balance: hold to lift the phone into the moving signal, then argue with 99%. */
  MUJ.mini.wifi = game('Submit by 11:59', 'Hold to lift the phone, let go to lower it. Stay in the green signal to upload.', 'Hold the button, the picture or Space', g => {
    const { cv, c, w, h } = g.canvas(92), TOTAL = 25, TAPS = 8, Z = 19
    let left = TOTAL, up = 0, y = h * .6, v = 0, t = 0, down = false, taps = 0, stuck = false, lost = 0
    const press = () => {
      if (!stuck) return
      taps++; g.sound('click'); g.msg(pick(['REFRESH.', 'Please.', 'Bhai, please.', 'Come on, router.', 'I will pay attention in class.']))
      if (taps >= TAPS) g.end(true, 60 + left / TOTAL * 120, 'Submitted at 11:58! File name: final_FINAL_v3_real.pdf')
    }
    const hold = e => { if (e.button) return; down = true; press() }
    const button = g.btn('Hold to lift')
    for (const b of [button, cv]) g.on(b, 'pointerdown', hold)
    for (const type of ['pointerup', 'pointercancel']) g.on(window, type, () => { down = false })
    g.on(button, 'contextmenu', e => e.preventDefault())
    g.keys(k => (k === ' ' || k === 'enter' || k === 'arrowup') && (press(), true))
    g.msg('Wi-Fi is a rumour. Find it.')
    return dt => {
      t += dt; left -= dt
      const lift = down || g.held.has(' ') || g.held.has('enter') || g.held.has('arrowup')
      v = clamp(v + (lift ? -130 : 110) * dt, -55, 55); y += v * dt
      if (y < 10 || y > h - 12) { y = clamp(y, 10, h - 12); v = 0 }
      const zy = h / 2 + Math.sin(t * .75) * (h / 2 - Z - 14), off = Math.abs(y - zy), bars = stuck ? 1 : off < Z ? 4 : off < Z + 8 ? 2 : off < Z + 18 ? 1 : 0
      if (!stuck) {
        if (bars === 4) { up += dt / 9.5; lost = 0 } else if ((lost += dt) > 1.2) { lost = -2.5; g.msg(pick(['Signal went to the next hostel.', 'One bar. It is painted on.', 'Connected, no internet. Classic.'])) }
        if (up >= .99) { up = .99; stuck = true; g.sound('bad'); g.msg('Stuck at 99%. Tap fast!'); button.textContent = 'Tap! Tap! Tap!' }
      }
      if (left <= 0) return g.end(false, up * 60, '11:59. Wi-Fi went to sleep at ' + Math.floor(up * 100) + '%. The portal closed with a smile.')
      const s = Math.floor((1 - left / TOTAL) * 180)
      g.num('11:' + (56 + Math.floor(s / 60)) + ':' + String(s % 60).padStart(2, '0')); g.bar(stuck ? taps / TAPS : up, stuck ? '#e5483c' : '#39d353')

      rect(c, 0, 0, w, h, '#1b2036'); rect(c, 6, 8, 34, 30, '#0c1022'); rect(c, 22, 8, 2, 30, '#59607a'); rect(c, 6, 22, 34, 2, '#59607a'); rect(c, 28, 12, 5, 5, '#f3ead2')
      rect(c, 0, h - 8, w, 8, '#33293a')
      const m = Math.round(w / 2)
      if (!stuck) { rect(c, m - 21, zy - Z, 42, Z * 2, bars === 4 ? '#2a8f3f' : '#1f5c33'); rect(c, m - 21, zy - Z, 42, 1, '#39d353'); rect(c, m - 21, zy + Z - 1, 42, 1, '#39d353') }
      const shake = stuck && !g.calm ? Math.round(Math.sin(t * 50)) : 0
      rect(c, m - 3 + shake, y + 9, 6, h, '#c98d62'); rect(c, m - 6 + shake, y + 5, 12, 6, '#c98d62')
      rect(c, m - 6 + shake, y - 10, 12, 19, '#e8e8e8'); rect(c, m - 5 + shake, y - 8, 10, 14, stuck ? '#e5483c' : '#2f6fb5'); rect(c, m - 4 + shake, y + 2, 8 * up, 2, '#ffffff')
      for (let i = 0; i < 4; i++) rect(c, w - 42 + i * 9, 34 - i * 7, 7, 8 + i * 7, i < bars ? (bars === 4 ? '#39d353' : '#f5b041') : '#3a405a')
      rect(c, w - 38, h - 18, 26, 8, '#e8e8e8'); rect(c, w - 35, h - 30, 2, 12, '#e8e8e8'); rect(c, w - 17, h - 30, 2, 12, '#e8e8e8'); rect(c, w - 33, h - 15, 3, 2, bars === 4 ? '#39d353' : '#e5483c')
    }
  })

  /* Two timed taps: masala over the pan, then lid off at two minutes. */
  MUJ.mini.maggi = game('Midnight Maggi', 'Drop the masala when it is over the pan. Then lift the lid at 2:00, in the green zone.', 'Tap the button or the picture, or press Space', g => {
    const { cv, c, w, h } = g.canvas(92), m = Math.round(w / 2), LO = 108, HI = 132, END = 150
    let stage = 'masala', packs = 3, spice = 0, t = 0, clock = 0, fall = null, early = 0, deaf = 0, line = 0
    const lines = [[25, 'Two minutes, says the packet. The packet lies.'], [55, 'Roommate wakes up: "One bite only."'], [85, 'Whole floor can smell it. Hurry.']]
    const sx = () => m + Math.sin(t * 1.9) * (w / 2 - 14)
    const tap = () => {
      if (stage === 'masala') { if (!fall) { fall = { x: sx(), y: 16 }; g.sound('click') } return }
      if (clock >= LO && clock <= HI) return g.end(true, 100 - Math.abs(clock - 120) * 2 - (3 - packs - 1) * 10, 'Perfect Maggi! Four forks appear out of nowhere.')
      if (clock > HI) return g.end(false, 35, 'Too soft. It is a Maggi milkshake now.')
      if (clock < deaf) return // a double tap is one mistake, not two
      deaf = clock + 15
      if (early++) return g.end(false, 20, 'Lifted too early, twice. Crunchy. You eat it anyway.')
      g.sound('bad'); g.msg('Still crunchy! Lid back on. Wait for green.')
    }
    const button = g.btn('Drop masala')
    g.on(button, 'pointerdown', e => { if (!e.button) tap() }) // pointerdown, because a click lands too late for timing
    g.on(cv, 'pointerdown', e => { if (!e.button) tap() })
    g.on(button, 'click', e => { if (!e.detail) tap() }) // screen readers click without a pointer
    g.keys(k => (k === ' ' || k === 'enter') && (tap(), true))
    g.msg('Kettle is banned. This is a "study lamp".')
    return dt => {
      t += dt
      if (stage === 'masala') {
        if (fall && (fall.y += 95 * dt) > 48) {
          packs--
          if (Math.abs(fall.x - m) < 27) { spice = 1; stage = 'cook'; deaf = 15; button.textContent = 'Lift the lid'; g.sound('good'); g.msg('Masala in. Now wait for 2:00.') }
          else { g.sound('bad'); g.msg(packs ? 'The floor is now tasty. ' + packs + ' left.' : '') }
          fall = null
          if (!spice && !packs) return g.end(false, 10, 'No masala left. You made hot string.')
        }
      } else {
        clock += dt * 15
        if (lines[line] && clock > lines[line][0]) g.msg(lines[line++][1])
        if (clock >= END) return g.end(false, 15, 'Burnt. The pan and the noodles are now one family.')
      }
      const s = Math.floor(clock)
      g.num(stage === 'masala' ? 'Packs ' + packs : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')); g.bar(clock / END, clock > HI ? '#e5483c' : clock >= LO ? '#39d353' : '#f5b041')

      rect(c, 0, 0, w, h, '#2b2238'); rect(c, 0, h - 18, w, 18, '#4b3a2c'); rect(c, 0, h - 18, w, 2, '#6b5440')
      rect(c, m - 20, h - 24, 40, 6, '#3a3f4a')
      for (let i = 0; i < 5; i++) { const f = 4 + (g.calm ? 1 : Math.round(Math.sin(t * 11 + i * 2) + 1)); rect(c, m - 17 + i * 8, h - 24 - f, 4, f, '#4aa3df') }
      rect(c, m - 28, 44, 56, 18, '#8f99a3'); rect(c, m - 28, 44, 56, 3, '#c9d1d8'); rect(c, m + 28, 48, 20, 4, '#3a2a20')
      if (stage === 'masala') {
        for (let i = 0; i < 12; i++) rect(c, m - 25 + i * 4, 41 + i % 2 * 2, 4, 3, i % 3 ? '#f3d27a' : '#e2b64d')
        const px = fall ? fall.x : sx(), py = fall ? fall.y : 16
        rect(c, m - 24, 34, 48, 1, '#39d353')
        rect(c, px - 7, py - 9, 14, 17, '#e2b221'); rect(c, px - 7, py - 9, 14, 3, '#c0392b'); rect(c, px - 4, py - 2, 8, 5, '#c0392b')
      } else {
        rect(c, m - 26, 39, 52, 5, '#c9d1d8'); rect(c, m - 4, 35, 8, 4, '#3a2a20')
        for (let i = 0; i < 4; i++) { const k = g.calm ? i / 4 : (t * .6 + i / 4) % 1; rect(c, m - 22 + i * 14, 34 - k * 14, 3, 5, 'rgba(232,232,232,' + (.5 - k * .45) + ')') }
        const bx = 8, bw = w - 16
        rect(c, bx, 6, bw, 11, '#161821'); rect(c, bx + bw * LO / END, 6, bw * (HI - LO) / END, 11, '#39d353'); rect(c, bx + bw * HI / END, 6, bw * (END - HI) / END, 11, '#8f2d26')
        rect(c, bx + bw * clock / END - 1, 3, 3, 17, '#ffffff')
      }
    }
  })
}
