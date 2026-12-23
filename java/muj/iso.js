/* Isometric painter. x runs east, y runs south, z is height in pixels. The camera looks from the south-east,
   so every box shows its top, its south wall and its east wall. One tile is 32 by 16 pixels. */
window.MUJ = { mini: {} }
MUJ.sx = (x, y) => (x - y) * 16
MUJ.sy = (x, y, z = 0) => (x + y) * 8 - z
MUJ.shade = (hex, k) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.substr(i, 2), 16) * k))).toString(16).padStart(2, '0')).join('')
MUJ.sprite = (c, rows, ink, x = 0, y = 0) => rows.forEach((r, j) => [...r].forEach((k, i) => { if (ink[k]) { c.fillStyle = ink[k]; c.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1) } }))
/* A painter on 2D context c, with tile (0, 0) at height 0 drawn at pixel (ox, oy). Colours are #rrggbb. */
MUJ.painter = (c, ox, oy) => {
  const X = (x, y) => Math.round(ox + MUJ.sx(x, y)), Y = (x, y, z) => Math.round(oy + MUJ.sy(x, y, z))
  const quad = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fill() }
  const p = {
    c, X, Y,
    // flat ground or roof rectangle, w tiles east and d tiles south
    flat(x, y, z, w, d, col) { quad([[X(x, y), Y(x, y, z)], [X(x + w, y), Y(x + w, y, z)], [X(x + w, y + d), Y(x + w, y + d, z)], [X(x, y + d), Y(x, y + d, z)]], col) },
    // rectangle on a wall facing south: starts at tile x on the line y, w tiles long, from height z up h pixels
    south(x, y, z, w, h, col) { quad([[X(x, y), Y(x, y, z)], [X(x + w, y), Y(x + w, y, z)], [X(x + w, y), Y(x + w, y, z + h)], [X(x, y), Y(x, y, z + h)]], col) },
    // rectangle on a wall facing east: starts at tile y on the line x, d tiles long
    east(x, y, z, d, h, col) { quad([[X(x, y), Y(x, y, z)], [X(x, y + d), Y(x, y + d, z)], [X(x, y + d), Y(x, y + d, z + h)], [X(x, y), Y(x, y, z + h)]], col) },
    // solid box; walls are shaded from col, the roof can have its own colour
    box(x, y, z, w, d, h, col, roof = MUJ.shade(col, 1.12)) { p.south(x, y + d, z, w, h, col); p.east(x + w, y, z, d, h, MUJ.shade(col, .78)); p.flat(x, y, z + h, w, d, roof) },
    // round shapes, centre at tile (x, y), r in pixels
    drum(x, y, z, r, h, col) { const a = X(x, y), b = Y(x, y, z); for (let i = -r; i <= r; i++) { const e = Math.sqrt(r * r - i * i) / 2; c.fillStyle = MUJ.shade(col, 1.05 - .35 * (i + r) / (2 * r)); c.fillRect(a + i, Math.round(b - h - e), 1, Math.round(h + 2 * e)) } },
    dome(x, y, z, r, col, tall = 1.1) { const a = X(x, y), b = Y(x, y, z), h = Math.round(r * tall); for (let j = 0; j <= h; j++) { const w = r * Math.sqrt(1 - (j / h) ** 2); for (let i = -Math.floor(w); i <= w; i++) { c.fillStyle = MUJ.shade(col, 1.25 - .55 * (i + r) / (2 * r)); c.fillRect(a + i, b - j, 1, 1) } } },
    px(x, y, z, w, h, col, dx = 0, dy = 0) { c.fillStyle = col; c.fillRect(X(x, y) + dx, Y(x, y, z) + dy, w, h) },
  }
  return p
}
