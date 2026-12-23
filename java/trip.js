/* Lucknow Run: the stops on the way from Charbagh to LuLu Mall. Each has its hour, its food and a landmark drawn on `sc`.
   draw(x, g, N, D, L): x is the middle, g the ground, then wall, shadow and light colours for that hour. */
const LETTERS = { L: ['#..', '#..', '#..', '#..', '###'], U: ['#.#', '#.#', '#.#', '#.#', '###'], M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'], A: ['###', '#.#', '###', '#.#', '#.#'] }
function sign(text, x, y, c) { for (const k of text) { if (k !== ' ') sprite(sc, LETTERS[k], { '#': c }, x, y); x += k === ' ' ? 3 : LETTERS[k][0].length + 1 } }

const STOPS = [
  { name: 'Charbagh Station', food: 'chai', h: 7.5, w: 190, draw(x, g) {
    const R = '#b5493a', C = '#f3e6cf', K = '#6d2a24'
    box(x - 90, g - 28, 180, 28, R); box(x - 90, g - 30, 180, 2, C); box(x - 90, g - 14, 180, 1, C)
    for (let i = -8; i <= 8; i++) if (i) { arch(x + i * 10.5, g, 7, 11, C); arch(x + i * 10.5, g, 5, 9, K); arch(x + i * 10.5, g - 17, 4, 7, C) }
    for (const i of [-86, -58, -30, 30, 58, 86]) { box(x + i - 5, g - 40, 10, 40, R); box(x + i - 6, g - 40, 12, 2, C); arch(x + i, g - 22, 5, 12, C); dome(x + i, g - 40, 5, C) }
    box(x - 15, g - 46, 30, 46, R); box(x - 16, g - 47, 32, 2, C); arch(x, g, 18, 28, C); arch(x, g, 14, 24, K); dome(x, g - 47, 11, C)
    for (const i of [-14, 14]) dome(x + i, g - 47, 3, C)
  } },
  { name: 'Rumi Darwaza', food: 'kebab', h: 10, w: 100, draw: rumi },
  { name: 'Hazratganj', food: 'basket chaat', h: 14, w: 190, draw(x, g) {
    const C = '#ecdcb8', S = '#c3a878', K = '#5d4a38', R = '#b2584a'
    for (const [a, w, h] of [[-90, 58, 40], [-32, 64, 50], [32, 58, 40]]) {
      box(x + a, g - h, w, h, C); box(x + a, g - h, 1, h, S); box(x + a - 1, g - h - 2, w + 2, 3, S); box(x + a, g - 20, w, 1, S)
      for (let i = 6; i < w; i += 10) { arch(x + a + i, g, 8, 13, K); box(x + a + i - 2, g - h + 7, 4, 8, K); box(x + a + i - 3, g - h + 15, 6, 1, S) }
      box(x + a + 2, g - 18, w - 4, 4, '#1c1c1f'); for (let i = 6; i < w - 8; i += 3) box(x + a + i, g - 17 + i % 2, 2, 1, '#f5f5f0')
    }
    box(x - 11, g - 60, 22, 10, C); box(x - 12, g - 61, 24, 2, S); dome(x, g - 61, 7, R)
    for (const i of [-62, -4, 60]) { box(x + i, g - 26, 1, 26, '#1c1c1f'); box(x + i - 3, g - 26, 7, 1, '#1c1c1f'); box(x + i - 4, g - 25, 3, 3, '#fff3c4'); box(x + i + 2, g - 25, 3, 3, '#fff3c4') }
  } },
  { name: 'Ambedkar Park', food: 'mango', h: 16.8, w: 200, draw(x, g) {
    const P = '#d99a7c', Q = '#a9674f', K = '#6b3d33'
    box(x - 46, g - 8, 92, 8, Q); box(x - 38, g - 14, 76, 6, P); box(x - 26, g - 34, 52, 20, P)
    for (let i = -20; i <= 20; i += 8) { arch(x + i, g - 14, 5, 15, K) }
    box(x - 28, g - 36, 56, 2, Q); dome(x, g - 36, 20, P); for (const i of [-24, 24]) dome(x + i, g - 36, 5, P)
    const E = ['..eeeeeee....', '.eeeeeeeeeee.', 'eeeeeeeeeekee', 'eeeeeeeeeeeee', 'eeeeeeeeewwee', 'eeeeeeeee..ee', 'ee.ee.eee..ee', 'ee.ee.eee...e', 'ee.ee.eee....']
    for (const i of [-94, -72, 54, 76]) { box(x + i - 2, g - 7, 18, 7, Q); sprite(sc, E, { e: '#e3b096', k: K, w: '#fff6e6' }, Math.round(x + i), g - 16) }
  } },
  { name: 'Ekana Stadium', food: 'kulfi', h: 18.4, w: 200, draw(x, g) {
    const C = '#d8d5e4', S = '#8d87a8', K = '#3b3357', F = '#fff6cf'
    for (const i of [-82, 82]) { box(x + i - 1, g - 66, 2, 66, S); box(x + i - 7, g - 74, 14, 9, S); for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) box(x + i - 6 + b * 3.2, g - 73 + a * 3, 2, 2, F) }
    for (let y = 0; y < 34; y++) { const half = 64 + y * .55; box(x - half, g - y, half * 2, 1, y > 29 ? C : y % 9 === 8 ? S : y > 20 ? '#5b7fc7' : C) }
    for (let i = -58; i <= 58; i += 8) box(x + i, g - 17, 4, 8, K)
    for (let i = -80; i <= 80; i += 5) box(x + i, g - 39, 1, 6, S)
    box(x - 84, g - 41, 168, 3, C); arch(x, g, 14, 12, K)
  } },
  { name: 'LuLu Mall', food: 'biryani', h: 20.5, w: 210, draw(x, g) {
    const C = '#e9e6df', S = '#a7a3b5', G = '#2f6f9a', Y = '#ffd980'
    box(x - 98, g - 30, 196, 30, C); box(x - 98, g - 32, 196, 2, S)
    for (let i = -92; i < 90; i += 9) if (Math.abs(i + 3) > 34) { box(x + i, g - 25, 7, 9, G); box(x + i + 1, g - 24, 5, 3, Y); box(x + i, g - 11, 7, 11, Y) }
    for (let i = -34; i <= 34; i++) { const h = 58 - i * i / 90; box(x + i, g - h, 1, h, i % 7 ? G : C); box(x + i, g - h - 3, 1, 3, C) }
    for (let y = 9; y < 36; y += 6) for (let i = -31; i < 32; i += 7) if ((i + y) % 4) box(x + i, g - y, 4, 3, Y)
    box(x - 23, g - 47, 46, 9, '#b3262e'); sign('LULU MALL', x - 19, g - 45, '#fff')
    box(x - 9, g - 9, 18, 9, '#fff1c2')
    for (const i of [-88, -52, 52, 88]) { box(x + i, g - 17, 1, 17, '#7a5230'); sprite(sc, ['.gg.gg.', 'ggggggg', 'g.ggg.g', 'g..g..g'], { g: '#3f9a4a' }, x + i - 3, g - 20) }
  } },
]

const FOOD_INK = { c: '#b5653a', t: '#8a4b25', w: '#ffffff', k: '#6b3a1f', b: '#8f4a24', g: '#5fae3c', y: '#ffc62e', o: '#f28c28', r: '#e2483d', p: '#f6d8a8', s: '#d8d8e0' }
const FOOD_EDGE = Object.fromEntries(Object.keys(FOOD_INK).map(k => [k, '#1b120d'])) // dark edge, so food shows on any wall
const FOOD = {
  'chai': ['..w.w..', '.w.w...', 'ccccccc', 'cpppppc', '.ccccc.', '.ccccc.', '..ccc..'],
  'kebab': ['......ss', '.bbb.s..', 'bkbbb...', 'bbbkbr..', 'gbbbrr..', '.ggg....'],
  'basket chaat': ['..r.g.y.', '.wwrwwg.', 'pwwwwwwp', 'pkpkpkpk', '.kpkpkp.', '..pppp..'],
  'mango': ['...g..', '..kgg.', '.yyyy.', 'yyyyoo', 'yyyooo', '.yooo.', '..oo..'],
  'kulfi': ['.ppp.', 'ppgpp', 'pgppp', 'pppgp', 'ppppp', '..k..', '..k..'],
  'biryani': ['..o.g...', '.yywoyy.', 'ywyyowyy', 'ssssssss', '.ssssss.', '..ssss..'],
}
