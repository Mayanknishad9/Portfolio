/* The campus in 3D, raised from the real outlines in map.js. Metres: x east, y north; three.js gets (x, height, -y). */
{
  const T = THREE, M = window.MAP, X0 = -345, Y0 = -395, W = 645, H = 795, K = 3
  const scene = new T.Scene(), rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(75)
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })
  const tex = (c, repeat) => { const t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.colorSpace = T.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping; return t }
  const inside = (x, y, p) => { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) k = !k; return k }
  const segDist = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return [Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t), t] }
  const mid = p => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]

  /* The subway: down the stairs on the hostel side, under the road, up on the campus side */
  const SUB = [[-86, -110], [-97, -88], [-61, -71], [-53, -88]], DEEP = 5
  const STAIRS = [ // walkable flights: top edge a-b, bottom edge c-d, height at the top
    { a: [152, -160], b: [201, -143], c: [159, -186], d: [213, -167], h: 3.2 },
  ]
  const ground = (x, y) => {
    const a = segDist(x, y, SUB[0], SUB[1]), b = segDist(x, y, SUB[1], SUB[2]), c = segDist(x, y, SUB[2], SUB[3])
    if (b[0] < 4.1) return -DEEP
    if (a[0] < 4.1) return -DEEP * a[1]
    if (c[0] < 4.1) return -DEEP * (1 - c[1])
    for (const s of STAIRS) if (inside(x, y, [s.a, s.b, s.d, s.c])) { const t = segDist(x, y, mid([s.c, s.d]), mid([s.a, s.b]))[1]; return s.h * t }
    return 0
  }

  /* What can be walked on, one cell per metre */
  const solid = new Uint8Array(W * H), owner = new Uint8Array(W * H), path = new Uint8Array(W * H)
  const each = (x0, y0, x1, y1, f) => { for (let j = Math.max(0, Math.floor(y0 - Y0)); j <= Math.min(H - 1, y1 - Y0); j++) for (let i = Math.max(0, Math.floor(x0 - X0)); i <= Math.min(W - 1, x1 - X0); i++) f(i + X0 + .5, j + Y0 + .5, j * W + i) }
  const box = p => [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))]
  const stroke = (p, r, f) => { for (let i = 1; i < p.length; i++) { const b = box([p[i - 1], p[i]]); each(b[0] - r, b[1] - r, b[2] + r, b[3] + r, (x, y, k) => { if (segDist(x, y, p[i - 1], p[i])[0] < r) f(k) }) } }
  M.b.forEach((b, n) => { const q = box(b.p); each(...q, (x, y, k) => { if (inside(x, y, b.p)) { solid[k] = 1; owner[k] = n + 1 } }) })
  { const s = solid.slice(); for (let k = W; k < s.length - W; k++) if (s[k]) solid[k - 1] = solid[k + 1] = solid[k - W] = solid[k + W] = 1 }
  for (const p of M.paths) stroke(p.p, p.k === 'svc' ? 4.5 : 3, k => { path[k] = 1 })
  for (const r of M.road) stroke(r, 8.5, k => { solid[k] = 1 })
  stroke(SUB, 5.8, k => { solid[k] = 1 })
  stroke([[-83.8, -114.4], ...SUB, [-50.9, -92.5]], 3.8, k => { solid[k] = 0 })
  each(X0, Y0, X0 + W, Y0 + H, (x, y, k) => { if (x < X0 + 6 || x > X0 + W - 6 || y < Y0 + 6 || y > Y0 + H - 6) solid[k] = 1 })
  const cell = (x, y) => { const i = Math.floor(x - X0), j = Math.floor(y - Y0); return i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i }
  const free = (x, y) => { const k = cell(x, y); return k >= 0 && !solid[k] }

  /* Ground: one big pixel painting of the real paths, courts and roads */
  const gc = canvas(W * K, H * K), g = gc.getContext('2d')
  g.setTransform(K, 0, 0, -K, -X0 * K, (Y0 + H) * K)
  g.fillStyle = '#8fbf57'; g.fillRect(X0, Y0, W, H)
  for (let i = 0; i < 9000; i++) { g.fillStyle = ['#86b650', '#99c862', '#7fae4c', '#a3cd6c'][i % 4]; g.fillRect(X0 + rnd() * W, Y0 + rnd() * H, 1 + rnd() * 3, .4 + rnd()) }
  const poly = (p, fill, line, w) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); if (fill) { g.closePath(); g.fillStyle = fill; g.fill() } if (line) { g.strokeStyle = line; g.lineWidth = w; g.stroke() } }
  g.lineJoin = g.lineCap = 'round'
  const NBC = [[-168, 210], [-94, 184], [-98, 150], [-66, 140], [-88, 18], [-102, 14], [-142, 100], [-158, 150]]
  poly(NBC, '#d9b98a'); poly([[-60, -40], [-32, -58], [-58, -112], [-82, -92]], '#b9b3a6')
  poly([[-41, 21], [53, 56.5], [99, -61.5], [5, -97]].map((q, i, a) => { const m = mid(a); return [m[0] + (q[0] - m[0]) * 1.12, m[1] + (q[1] - m[1]) * 1.12] }), '#d8c7a4')
  poly([[128, 82], [222.5, 115], [267, 5], [172.5, -27.5]].map((q, i, a) => { const m = mid(a); return [m[0] + (q[0] - m[0]) * 1.1, m[1] + (q[1] - m[1]) * 1.1] }), '#d8c7a4')
  poly([[-20, 10], [46, 34], [76, -46], [10, -70]], '#7db04a'); poly([[156, 66], [206, 84], [235, 16], [188, 0]], '#7db04a')
  for (const p of M.paths) poly(p.p, null, '#a89878', p.k === 'svc' ? 9.6 : 6.4)
  for (const p of M.paths) if (p.k !== 'jog') poly(p.p, null, p.k === 'svc' ? '#c9c2b2' : '#e3cfa6', p.k === 'svc' ? 8 : 5)
  for (const p of M.paths) if (p.k === 'jog') poly(p.p, null, '#d8674a', 5.4)
  for (const p of M.paths) if (p.k === 'jog') { g.setLineDash([3, 3]); poly(p.p, null, '#ffe9d8', .4); g.setLineDash([]) }
  for (const p of [[[-77, -128], [-86, -110]], [[-53, -88], [-48, -98]]]) poly(p, null, '#e3cfa6', 8)
  poly([[118, -72], [150, -61], [158, -83], [126, -94]], '#c9684f'); for (const [x, y] of [[132, -80], [138, -77.6], [144, -75.4]]) { g.fillStyle = '#f0c674'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill() }
  g.fillStyle = '#dcb58c'; g.beginPath(); g.ellipse(192, -203, 19, 25, .3, 0, 7); g.fill(); g.strokeStyle = '#c0644c'; g.lineWidth = 2; for (const r of [.4, .75, 1]) { g.beginPath(); g.ellipse(192, -203, 18 * r, 24 * r, .3, 0, 7); g.stroke() }
  const COURT = { cricket: '#7cbc4e', soccer: '#5fae4a', basketball: '#3f7fc4', tennis: '#2f9a72', badminton: '#3aa06a', volleyball: '#d8a05a', american_football: '#55a84a', pool: '#3cc4e0' }
  for (const p of M.pitch) { poly(p.p, COURT[p.k] || '#6cb04c', '#f6f3ea', .7); if (p.k === 'cricket') { const m = mid(p.p); g.fillStyle = '#d8bd84'; g.fillRect(m[0] - 2, m[1] - 11, 4, 22) } else if (p.p.length === 4) { const a = mid([p.p[0], p.p[1]]), b = mid([p.p[2], p.p[3]]), c1 = mid([p.p[1], p.p[2]]), c2 = mid([p.p[3], p.p[0]]); Math.hypot(a[0] - b[0], a[1] - b[1]) > Math.hypot(c1[0] - c2[0], c1[1] - c2[1]) ? poly([c1, c2], null, '#f6f3ea', .5) : poly([a, b], null, '#f6f3ea', .5) } }
  for (const r of M.road) { poly(r, null, '#cbb48c', 22); poly(r, null, '#4b4b55', 15) }
  for (const r of M.road) { poly(r, null, '#e9b94c', 1); g.setLineDash([4, 5]); for (const s of [-1, 1]) poly(r.map(q => [q[0] + s * 3.6, q[1] + s * 1.6]), null, '#e8e8e8', .4); g.setLineDash([]) }
  const gt = tex(gc); gt.magFilter = T.NearestFilter; gt.minFilter = T.LinearMipmapLinearFilter; gt.anisotropy = 4

  const offset = (p, r) => p.map((q, i) => { // one side of a line, with proper corners
    const d = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
    const u = i ? d(p[i - 1], q) : d(q, p[1]), v = i < p.length - 1 ? d(q, p[i + 1]) : u, n = [-(u[1] + v[1]), u[0] + v[0]], k = r / (1 + u[0] * v[0] + u[1] * v[1])
    return [q[0] + n[0] * k, q[1] + n[1] * k]
  })
  const L = offset(SUB, 4), R = offset(SUB, -4), hole = [...L, ...R.slice().reverse()]
  const flat = (pts, holes, mat, y = 0) => {
    const s = new T.Shape(pts.map(q => new T.Vector2(...q))); if (holes) s.holes.push(new T.Path(holes.map(q => new T.Vector2(...q))))
    const geo = new T.ShapeGeometry(s), q = geo.attributes.position, uv = geo.attributes.uv
    for (let i = 0; i < q.count; i++) { const x = q.getX(i), v = q.getY(i); uv.setXY(i, (x - X0) / W, (v - Y0) / H); q.setXYZ(i, x, y, -v) }
    geo.computeVertexNormals(); const m = new T.Mesh(geo, mat); m.receiveShadow = true; scene.add(m); return m
  }
  const groundMat = new T.MeshLambertMaterial({ map: gt })
  flat([[X0, Y0], [X0 + W, Y0], [X0 + W, Y0 + H], [X0, Y0 + H]], hole, groundMat)
  const lid = flat([L[1], L[2], R[2], R[1]], null, new T.MeshLambertMaterial({ map: gt, transparent: true }))
  const far = new T.Mesh(new T.PlaneGeometry(4000, 4000), new T.MeshLambertMaterial({ color: '#b99f6b' })); far.rotation.x = -Math.PI / 2; far.position.y = -DEEP - 1; scene.add(far)

  /* Coloured triangles for everything that needs no texture */
  const soup = () => { const P = [], C = [], col = new T.Color(); const tri = (a, b, c) => { for (const q of [a, b, c]) { P.push(q[0], q[2], -q[1]); C.push(col.r, col.g, col.b) } }
    return { color: c => col.set(c), tri, quad: (a, b, c, d) => { tri(a, b, c); tri(a, c, d) },
      prism(p, z0, z1, side, top) { if (T.ShapeUtils.area(p.map(q => new T.Vector2(...q))) < 0) p = p.slice().reverse(); col.set(side); p.forEach((a, i) => { const b = p[(i + 1) % p.length]; this.quad([...a, z0], [...b, z0], [...b, z1], [...a, z1]) }); col.set(top || side); const v = p.map(q => new T.Vector2(...q)); for (const [a, b, c] of T.ShapeUtils.triangulateShape(v, [])) tri([...p[a], z1], [...p[b], z1], [...p[c], z1]) },
      mesh(mat) { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(C, 3)); geo.computeVertexNormals(); const m = new T.Mesh(geo, mat || new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); m.castShadow = m.receiveShadow = true; scene.add(m); return m } } }

  { // tunnel walls, floor, steps and rails
    const s = soup(); s.color('#d9cdb4')
    for (const side of [L, R]) for (let i = 0; i < 3; i++) { const z = k => k === 1 || k === 2 ? -DEEP : 0; s.color(i === 1 ? '#c9e0e6' : '#d9cdb4'); s.quad([...side[i], -DEEP], [...side[i + 1], -DEEP], [...side[i + 1], 0], [...side[i], 0]); if (i !== 1) { s.color('#c0392b'); s.quad([...side[i], 1], [...side[i + 1], 1], [...side[i + 1], 1.25], [...side[i], 1.25]); s.color('#8b8b92'); for (let t = 0; t <= 1; t += .125) { const x = side[i][0] + (side[i + 1][0] - side[i][0]) * t, y = side[i][1] + (side[i + 1][1] - side[i][1]) * t; s.quad([x, y, 0], [x + .2, y, 0], [x + .2, y, 1.1], [x, y, 1.1]) } } }
    s.color('#e9e2d2'); s.quad([...L[1], -DEEP], [...L[2], -DEEP], [...R[2], -DEEP], [...R[1], -DEEP])
    for (const [a, b, c, d] of [[L[0], R[0], L[1], R[1]], [L[3], R[3], L[2], R[2]]]) for (let i = 0; i < 14; i++) { const at = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], z = -DEEP * (i + 1) / 14, t = i / 14, u = (i + 1) / 14; s.color(i % 2 ? '#bdb5a4' : '#d2cab8'); s.quad([...at(a, c, t), z], [...at(b, d, t), z], [...at(b, d, u), z], [...at(a, c, u), z]) }
    s.mesh()
  }

  /* Facades, one tile is four bays wide and as tall as the building */
  const facade = (floors, paint) => { const c = canvas(64, floors * 14), d = c.getContext('2d'); for (let f = 0; f < floors; f++) for (let b = 0; b < 4; b++) paint((col, x, y, w, h) => { d.fillStyle = col; d.fillRect(b * 16 + x, (floors - 1 - f) * 14 + y, w, h) }, b, f, f === floors - 1); return tex(c, true) }
  const win = (r, x, y, w, h, frame, glass) => { r(frame, x - 1, y - 1, w + 2, h + 2); r(glass, x, y, w, h); r('#ffffff55', x, y, 1, h) }
  const LOOK = {
    hostel: { floors: 5, roof: '#c9bda6', cap: ['#e8963a', '#d9532f', '#efc04a'], tex: [['#d9532f', '#e8963a', '#efc04a', '#e8963a'], ['#efc04a', '#d9532f', '#e8963a', '#d9532f'], ['#e8963a', '#efc04a', '#d9532f', '#efc04a']].map(set => facade(5, (r, b, f) => { r(set[b], 0, 0, 16, 14); r('#00000018', 0, 13, 16, 1); win(r, 5, 3, 6, 7, '#fff3d8', (b + f) % 3 ? '#3d5a73' : '#f7d774'); if (f && (b + f) % 2) r('#fff3d8', 3, 11, 10, 1) })) },
    ab: { floors: 3, roof: '#d8cfbd', cap: ['#b8432f'], tex: [facade(3, (r, b, f, top) => { r('#f0dfbb', 0, 0, 16, 14); r('#c9694a', 0, 12, 16, 2); if (!f) { r('#8b4a35', 3, 5, 10, 9); r('#8b4a35', 5, 3, 6, 2); r('#4a3a3a', 4, 6, 8, 8); r('#4a3a3a', 6, 4, 4, 2) } else { win(r, 4, 3, 8, 7, '#fff7e2', '#4f8391'); r('#fff7e2', 8, 3, 1, 7) } if (top) r('#c9694a', 0, 0, 16, 1) })] },
    lhc: { floors: 3, roof: '#e0d8c6', cap: ['#b8432f'], tex: [facade(3, (r, b, f) => { r('#e7b650', 0, 0, 16, 14); r('#fff0c9', 0, 13, 16, 1); if (!f) { r('#7a4a2f', 2, 3, 12, 11); r('#3c2f35', 3, 4, 10, 10) } else for (let i = 2; i < 14; i += 4) win(r, i, 3, 2, 7, '#fff0c9', '#3f6070') })] },
    dome: { floors: 3, roof: '#e6dcc4', cap: ['#fff6e0'], tex: [facade(3, (r, b, f) => { r('#f7ecd2', 0, 0, 16, 14); win(r, 5, f ? 2 : 4, 7, f ? 10 : 10, '#e0cfa8', '#3f8f98'); r('#fffaf0', 0, 0, 3, 14); r('#d6c49c', 3, 0, 1, 14) })] },
    mess: { floors: 2, roof: '#d9ccb4', cap: ['#a83c2a'], tex: [facade(2, (r, b, f) => { r('#e8d2a4', 0, 0, 16, 14); if (f) win(r, 3, 3, 10, 6, '#fff7e2', '#50777f'); else { r('#6b4636', 2, 2, 12, 12); r('#ffd98a', 4, 5, 8, 5) } r('#a83c2a', 0, 13, 16, 1) })] },
    know: { floors: 4, roof: '#f1f1f1', cap: ['#ffffff'], tex: [facade(4, r => { r('#f7f7f7', 0, 0, 16, 14); r('#2f3b48', 0, 3, 16, 7); r('#5f7f92', 1, 4, 6, 3) })] },
    flat: { floors: 4, roof: '#c9bfae', cap: ['#f0e2c2'], tex: [facade(4, (r, b) => { r(b % 2 ? '#efd9ae' : '#e2c08c', 0, 0, 16, 14); win(r, 5, 3, 6, 7, '#fffaf0', '#56707f') })] },
    plain: { floors: 2, roof: '#a9c0cc', cap: ['#8ea6b2'], tex: [facade(2, r => { r('#d5dadd', 0, 0, 16, 14); win(r, 4, 4, 8, 4, '#b7c0c4', '#5f7480') })] },
    pool: { floors: 1, roof: '#e8d7b0', cap: ['#ffffff'], tex: [facade(1, r => r('#e8d7b0', 0, 0, 16, 14))] },
  }
  const buildings = M.b.map((b, n) => {
    const k = LOOK[b.s], ccw = T.ShapeUtils.area(b.p.map(q => new T.Vector2(...q))) > 0 ? b.p : b.p.slice().reverse(), P = [], U = [], v = n % k.tex.length, h = (b.s === 'plain' && Math.abs(T.ShapeUtils.area(b.p.map(q => new T.Vector2(...q)))) < 150 ? 3.4 : b.h) + n % 5 * .02
    ccw.forEach((a, i) => { const q = ccw[(i + 1) % ccw.length], u = Math.max(1, Math.round(Math.hypot(q[0] - a[0], q[1] - a[1]) / 4)) / 4; P.push(a[0], 0, -a[1], q[0], 0, -q[1], q[0], h, -q[1], a[0], 0, -a[1], q[0], h, -q[1], a[0], h, -a[1]); U.push(0, 0, u, 0, u, 1, 0, 0, u, 1, 0, 1) })
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geo.computeVertexNormals()
    const wall = new T.Mesh(geo, new T.MeshLambertMaterial({ map: k.tex[v] })); wall.castShadow = wall.receiveShadow = true; scene.add(wall)
    const s = soup(), cap = k.cap[v % k.cap.length]; s.prism(ccw, h - .3, h, cap, k.roof); s.color(cap)
    ccw.forEach((a, i) => { const q = ccw[(i + 1) % ccw.length]; s.quad([...a, h], [...q, h], [...q, h + .9], [...a, h + .9]) })
    const c = mid(ccw)
    if (b.s === 'hostel') for (let i = 0; i < 12; i++) { const q = ccw[i * 7 % ccw.length], x = q[0] + (c[0] - q[0]) * (.2 + i % 3 * .1), y = q[1] + (c[1] - q[1]) * (.2 + i % 4 * .08); if (inside(x, y, ccw) && inside(x + 2, y + 2, ccw) && inside(x - 1, y - 1, ccw)) s.prism([[x, y], [x + 1.8, y], [x + 1.8, y + 1.8], [x, y + 1.8]], h, h + (i % 4 ? 1.6 : 2.6), i % 4 ? '#2c2c34' : '#e8e2d4') }
    if (['ab', 'dome', 'hostel', 'lhc'].includes(b.s)) { const q = box(ccw); for (let x = q[0]; x < q[2]; x += 5.4) for (let y = q[1]; y < q[3]; y += 3.6) { const at = (u, w) => [c[0] + (x - c[0]) * .9397 - (y - c[1]) * .342 + u * .94 - w * .342, c[1] + (x - c[0]) * .342 + (y - c[1]) * .9397 + u * .342 + w * .94]; if ((b.s !== 'hostel' || (x * 7 + y | 0) % 3 === 0) && (b.s !== 'dome' || Math.hypot(x - 173, y + 127) > 26) && [[-1.6, -1.6], [6, -1.6], [6, 4], [-1.6, 4]].every(o => inside(...at(...o), ccw))) { s.color('#2f4f8f'); s.quad([...at(0, 0), h + .5], [...at(4.6, 0), h + .5], [...at(4.6, 2.7), h + 1.1], [...at(0, 2.7), h + 1.1]) } } }
    const top = s.mesh(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))
    return { ...b, h, p: ccw, wall, top, mid: c, fade: 1 }
  })
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), S3 = new T.Vector3(), UP = new T.Vector3(0, 1, 0)
  const crowd = (geo, mat, list, shadow = true) => { const m = new T.InstancedMesh(geo, mat, list.length); list.forEach((q, i) => { M4.compose(V.set(q[0], q[2], -q[1]), Q.setFromAxisAngle(UP, q[4] || 0), S3.setScalar(q[3] || 1)); m.setMatrixAt(i, M4); if (q[5]) m.setColorAt(i, new T.Color(q[5])) }); m.castShadow = shadow; m.receiveShadow = true; scene.add(m); return m }

  { // the dome block: drum, golden dome, columns, the wide red steps
    const s = soup(), G = new T.Group(), add = (geo, col, y, x = 0, z = 0, o = {}) => { const m = new T.Mesh(geo, new T.MeshLambertMaterial({ color: col, ...o })); m.position.set(x, y, z); m.castShadow = true; G.add(m); return m }
    add(new T.CylinderGeometry(15, 15, 5, 40), '#fff3d6', 13); add(new T.CylinderGeometry(10, 10, 6, 32), '#f7e6be', 18); add(new T.CylinderGeometry(11, 11, .8, 32), '#fffaf0', 21.4)
    for (let i = 0; i < 20; i++) add(new T.CylinderGeometry(.55, .55, 5.4, 8), '#fffaf0', 18, Math.cos(i * .314) * 10.6, Math.sin(i * .314) * 10.6)
    const dome = add(new T.SphereGeometry(10.2, 32, 16, 0, 7, 0, Math.PI / 2), '#f2b01e', 21.8, 0, 0, { emissive: '#7a4a00' }); dome.scale.y = 1.12
    for (let i = 0; i < 12; i++) { const r = add(new T.TorusGeometry(10.25, .16, 4, 20, Math.PI / 2), '#ffd76a', 21.8); r.rotation.y = i * Math.PI / 6; r.scale.y = 1.12 }
    add(new T.CylinderGeometry(1.4, 1.6, 2, 12), '#fff3d6', 34); add(new T.SphereGeometry(1.3, 12, 8), '#f2b01e', 35.6); add(new T.ConeGeometry(.35, 3.4, 6), '#ffd76a', 37.6)
    G.position.set(173, 0, 127); scene.add(G)
    for (const f of STAIRS) { const at = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; for (let i = 0; i < 16; i++) { const t = i / 16, u = (i + 1) / 16, z = f.h * u, a = at(f.c, f.a, t), b = at(f.d, f.b, t), c = at(f.d, f.b, u), d = at(f.c, f.a, u); s.prism([a, b, c, d], 0, z, '#8f3323', i % 2 ? '#c4523a' : '#b5452f') } }
    const front = [[171, -162], [195, -154]]; for (let i = 0; i < 7; i++) { const x = front[0][0] + 24 * i / 6, y = front[0][1] + 8 * i / 6 - 2; add(new T.CylinderGeometry(.8, .9, 10, 10), '#fffaf0', 8, x - 173, -(y + 127)) }
    s.prism([[169, -166], [197, -157], [196, -152], [168, -161]], 13, 14.4, '#fff3d6', '#f0dfb8'); s.color('#fffaf0'); s.quad([169, -166, 14.4], [197, -157, 14.4], [183, -161.5, 19], [183, -161.5, 19])
    // grand staircase below the Old Mess terrace
    const south = [[106, -29], [151, -10]]; for (let i = 0; i < 10; i++) { const [a, b] = south, o = i * 1.2; s.prism([[a[0] + o * .37, a[1] - o], [b[0] + o * .37, b[1] - o], [b[0] + (o + 1.2) * .37, b[1] - o - 1.2], [a[0] + (o + 1.2) * .37, a[1] - o - 1.2]], 0, 5 * (1 - i / 10), '#a4452f', i % 2 ? '#c4523a' : '#d2694c') }
    // food stalls: BABA, and the NBC ground
    const STALL = ['#e0453a', '#f0a530', '#3aa66a', '#3a7fd0', '#c24a90', '#f0c040']
    const stall = (x, y, i) => { s.prism([[x - 3, y - 2], [x + 3, y - 2], [x + 3, y + 2], [x - 3, y + 2]], 0, 3, '#f3e6cc', '#e8dcc0'); for (let k = 0; k < 6; k++) { s.color(k % 2 ? '#fffaf0' : STALL[i % 6]); s.quad([x - 3.4 + k * 1.13, y - 2, 3.6], [x - 2.27 + k * 1.13, y - 2, 3.6], [x - 2.27 + k * 1.13, y - 4.2, 2.5], [x - 3.4 + k * 1.13, y - 4.2, 2.5]) } s.prism([[x - 3, y - 2.1], [x + 3, y - 2.1], [x + 3, y - 1.9], [x - 3, y - 1.9]], 3, 4.4, STALL[i % 6]); each(x - 3.6, y - 3, x + 3.6, y + 2.6, (a, b, k) => { solid[k] = 1 }) }
    ;[[-112, 34], [-120, 48], [-128, 62], [-136, 96], [-128, 128], [-116, 150], [-140, 165], [-120, 172]].forEach((q, i) => stall(...q, i))
    for (let i = 0; i < 46; i++) { // tables under umbrellas
      const x = -160 + rnd() * 62, y = 88 + rnd() * 100, k = cell(x, y); if (!inside(x, y, NBC) || solid[k] || path[k]) continue
      for (let a = 0; a < 8; a++) { const p = q => [x + Math.cos(q * .785) * 2, y + Math.sin(q * .785) * 2, 2.9]; s.color(a % 2 ? '#fffaf0' : STALL[i % 6]); s.tri(p(a), p(a + 1), [x, y, 3.9]) } s.prism([[x - .12, y - .12], [x + .12, y - .12], [x + .12, y + .12], [x - .12, y + .12]], 0, 3, '#7a7a82'); s.prism([[x - .8, y - .8], [x + .8, y - .8], [x + .8, y + .8], [x - .8, y + .8]], 1, 1.15, '#a8744a') }
    // parking sheds with solar roofs, west and south of AB1
    for (const [x, y] of [[-68, -20], [-63, -30], [-58, -40], [-53, -50], [28, -152], [32, -163], [36, -174], [40, -185], [44, -196]]) { const at = (u, v) => [x + u * .94 - v * .342, y + u * .342 + v * .94]; s.prism([at(-12, -3), at(12, -3), at(12, 3), at(-12, 3)], 3, 3.3, '#8fa6b4', '#5f86b8'); for (const u of [-11, 0, 11]) s.prism([at(u, -.2), at(u + .4, -.2), at(u + .4, .2), at(u, .2)], 0, 3, '#7a7a82') }
    // gates and the letters outside
    for (const [x, y, c] of [[-20, -124, '#c4523a'], [194, -232, '#f2b01e']]) { s.prism([[x - 6, y - 1], [x - 4, y - 1], [x - 4, y + 1], [x - 6, y + 1]], 0, 6, '#fff3d6'); s.prism([[x + 6, y - 1], [x + 8, y - 1], [x + 8, y + 1], [x + 6, y + 1]], 0, 6, '#fff3d6'); s.prism([[x - 6.4, y - .7], [x + 8.4, y - .7], [x + 8.4, y + .7], [x - 6.4, y + .7]], 6, 7.6, c) }
    s.mesh()
  }

  { // name boards, standing on the roofs and beside the open places
    const board = (text, x, y, z, big = 1) => { big *= .72
      const c = canvas(8, 8), d = c.getContext('2d'), F = '900 44px "Schibsted Grotesk", system-ui, sans-serif'; d.font = F; c.width = Math.ceil(d.measureText(text).width) + 44; c.height = 64
      d.font = F; d.fillStyle = '#141317'; d.fillRect(0, 0, c.width, 64); d.fillStyle = '#ffb52e'; d.fillRect(0, 58, c.width, 6); d.fillStyle = '#fff'; d.textBaseline = 'middle'; d.textAlign = 'center'; d.fillText(text, c.width / 2, 31)
      const t = tex(c); const m = new T.Mesh(new T.PlaneGeometry(c.width / 64 * 4 * big, 4 * big), new T.MeshBasicMaterial({ map: t })); m.position.set(x, z + 2.4 * big, -y); m.rotation.x = -.6; scene.add(m)
    }
    for (const b of buildings) if (b.n && b.s !== 'plain' && b.n !== 'AB1' && b.n !== 'AB2') { // the board goes on the south edge, where the camera sees it
      const s = b.p.reduce((a, q) => q[1] < a[1] ? q : a), x = s[0] + (b.mid[0] - s[0]) * .5, y = s[1] + (b.mid[1] - s[1]) * .35; board(b.n, x, y, b.h, b.s === 'hostel' ? 1 : 1.35) }
    board('AB1', 44, -80, 13, 1.35); board('AB2', 216, -14, 13, 1.35); board('Joggers Park', -86, -297, 5, 1.2); board('BABA', -111, 40, 5); board('NBC', -124, 112, 5); board('Subway', -98, -100, 1.6, .8); board('Subway', -44, -82, 1.6, .8); board('I \u2665 Manipal', 53, -112, .4, 1.1)
  }

  { // trees: along the paths, in the courtyards and out on the edges
    const round = [], cone = [], trunk = [], bush = [], hue = ['#4f9a3a', '#5fae45', '#3f8a3a', '#79b84a', '#2f7a44']
    const ok = (x, y, r) => { for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { const k = cell(x + a, y + b); if (k < 0 || solid[k] || path[k]) return false } return ![0, 1, 2].some(i => segDist(x, y, SUB[i], SUB[i + 1])[0] < 9) && !M.pitch.some(p => inside(x, y, p.p)) && !STAIRS.some(s => inside(x, y, [s.a, s.b, s.d, s.c])) && Math.hypot(x - 192, y + 203) > 27 && !inside(x, y, [[112, -68], [152, -54], [164, -86], [122, -100]]) }
    const plant = (x, y) => { const s = .75 + rnd() * .55; trunk.push([x, y, 1.2 * s, s]); (rnd() < .24 ? cone : round).push([x, y, (3.6 + rnd()) * s, s, rnd() * 6, hue[Math.floor(rnd() * 5)]]) }
    for (const p of M.paths) for (let i = 1; i < p.p.length; i++) { const a = p.p[i - 1], b = p.p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 5; t < l; t += 11) for (const o of [-1, 1]) { const w = (p.k === 'svc' ? 6.6 : 5.2) * o, x = a[0] + (b[0] - a[0]) * t / l - (b[1] - a[1]) / l * w, y = a[1] + (b[1] - a[1]) * t / l + (b[0] - a[0]) / l * w; if (rnd() < .5 && ok(x, y, 1.6)) plant(x, y); else if (rnd() < .4 && ok(x, y, 1)) bush.push([x, y, .5, .7 + rnd() * .6, 0, ['#4f9a3a', '#e0567f', '#f4d35e', '#ffffff'][Math.floor(rnd() * 4)]]) } }
    for (let i = 0; i < 900; i++) { const x = X0 + rnd() * W, y = Y0 + rnd() * H; if (ok(x, y, 3)) plant(x, y) }
    for (let i = 0; i < 60; i++) { const x = -135 + rnd() * 100, y = -322 + rnd() * 52; if (ok(x, y, 2)) plant(x, y) }
    const mat = () => new T.MeshLambertMaterial({ flatShading: true })
    crowd(new T.CylinderGeometry(.28, .4, 2.6, 5), new T.MeshLambertMaterial({ color: '#7a5236' }), trunk, false)
    crowd(new T.IcosahedronGeometry(2.1, 0), mat(), round); crowd(new T.ConeGeometry(1.7, 5, 6), mat(), cone); crowd(new T.IcosahedronGeometry(.9, 0), mat(), bush, false)
  }

  /* Shortest walk to a place: distance from the goal for every cell, kept a metre off the walls */
  const wide = solid.slice(); for (let k = W; k < solid.length - W; k++) if (solid[k]) wide[k - 1] = wide[k + 1] = wide[k - W] = wide[k + W] = 1
  stroke([[-83.8, -114.4], ...SUB, [-50.9, -92.5]], 2.6, k => { wide[k] = 0 })
  const near = (x, y) => { for (let r = 0; r < 40; r++) for (let a = 0; a < 6.28; a += r ? 1 / r : 7) { const p = [x + Math.cos(a) * r, y + Math.sin(a) * r], k = cell(...p); if (k >= 0 && !wide[k]) return p } return [x, y] }
  const clear = (x, y, u, v) => { const n = Math.ceil(Math.hypot(u - x, v - y) * 2); for (let i = 1; i <= n; i++) if (!free(x + (u - x) * i / n, y + (v - y) * i / n)) return false; return true }
  const reach = (x, y) => { for (let r = 0; r < 7; r += .5) for (let a = 0; a < 6.28; a += r ? .5 / r : 7) { const u = x + Math.cos(a) * r, v = y + Math.sin(a) * r, k = cell(u, v); if (k >= 0 && !wide[k] && clear(x, y, u, v)) return [u, v] } return near(x, y) } // the nearest open spot on this side of the wall
  const N8 = [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1]
  function field(x, y) {
    const d = new Int32Array(W * H).fill(1e9), start = cell(...near(x, y)), buckets = [[start]]; d[start] = 0
    for (let c = 0; c < buckets.length; c++) for (const k of buckets[c] || []) { if (d[k] !== c) continue; for (let i = 0; i < 8; i++) { const q = k + N8[i]; if (wide[q] || (i > 3 && (wide[k + N8[i] - (N8[i] > 0 ? W : -W)] ?? 1))) continue; const e = c + (i < 4 ? 5 : 7) + (path[q] ? 0 : 2); if (e < d[q]) { d[q] = e; (buckets[e] ||= []).push(q) } } }
    return d
  }
  const down = (d, k) => { let b = k; for (const n of N8) if (d[k + n] < d[b]) b = k + n; return b }, at = k => [k % W + X0 + .5, Math.floor(k / W) + Y0 + .5]
  function route(d, x, y) {
    let k = cell(...reach(x, y)); const out = []
    if (d[k] >= 1e9) return out
    while (d[k] > 0) { const b = down(d, k); if (b === k) break; k = b; out.push(at(k)) }
    for (let r = 0; r < 3; r++) for (let i = 2; i < out.length - 2; i++) out[i] = [(out[i - 2][0] + out[i][0] * 2 + out[i + 2][0]) / 4, (out[i - 2][1] + out[i][1] * 2 + out[i + 2][1]) / 4]
    return out
  }

  window.WORLD = { scene, ground, free, near, reach, clear, field, route, down, at, cell, owner, path, solid, buildings, lid, groundMat, X0, Y0, W, H, segDist, SUB, map: gc, canvas, tex, rnd }
}
