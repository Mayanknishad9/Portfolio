/* My Journey: a small jump and run game in the banner. First the landmarks behind each level, then the levels, then the rules.
   draw(x, g, N, D, L): x is the middle, g the ground, then wall, shadow and light colours for that hour. */
const LETTERS = { L: ['#..', '#..', '#..', '#..', '###'], U: ['#.#', '#.#', '#.#', '#.#', '###'], M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'], A: ['###', '#.#', '###', '#.#', '#.#'], S: ['###', '#..', '###', '..#', '###'], P: ['###', '#.#', '###', '#..', '#..'], C: ['###', '#..', '#..', '#..', '###'], E: ['###', '#..', '##.', '#..', '###'], X: ['#.#', '#.#', '.#.', '#.#', '#.#'], I: ['#', '#', '#', '#', '#'], J: ['..#', '..#', '..#', '#.#', '###'] }
function sign(text, x, y, c) { for (const k of text) { if (k !== ' ') sprite(sc, LETTERS[k], { '#': c }, x, y); x += k === ' ' ? 3 : LETTERS[k][0].length + 1 } }

const STOPS = [
  { name: 'Charbagh Station', w: 190, draw(x, g) {
    const R = '#b5493a', C = '#f3e6cf', K = '#6d2a24'
    box(x - 90, g - 28, 180, 28, R); box(x - 90, g - 30, 180, 2, C); box(x - 90, g - 14, 180, 1, C)
    for (let i = -8; i <= 8; i++) if (i) { arch(x + i * 10.5, g, 7, 11, C); arch(x + i * 10.5, g, 5, 9, K); arch(x + i * 10.5, g - 17, 4, 7, C) }
    for (const i of [-86, -58, -30, 30, 58, 86]) { box(x + i - 5, g - 40, 10, 40, R); box(x + i - 6, g - 40, 12, 2, C); arch(x + i, g - 22, 5, 12, C); dome(x + i, g - 40, 5, C) }
    box(x - 15, g - 46, 30, 46, R); box(x - 16, g - 47, 32, 2, C); arch(x, g, 18, 28, C); arch(x, g, 14, 24, K); dome(x, g - 47, 11, C)
    for (const i of [-14, 14]) dome(x + i, g - 47, 3, C)
  } },
  { name: 'Rumi Darwaza', w: 100, draw: rumi },
  { name: 'Hazratganj', w: 190, draw(x, g) {
    const C = '#ecdcb8', S = '#c3a878', K = '#5d4a38', R = '#b2584a'
    for (const [a, w, h] of [[-90, 58, 40], [-32, 64, 50], [32, 58, 40]]) {
      box(x + a, g - h, w, h, C); box(x + a, g - h, 1, h, S); box(x + a - 1, g - h - 2, w + 2, 3, S); box(x + a, g - 20, w, 1, S)
      for (let i = 6; i < w; i += 10) { arch(x + a + i, g, 8, 13, K); box(x + a + i - 2, g - h + 7, 4, 8, K); box(x + a + i - 3, g - h + 15, 6, 1, S) }
      box(x + a + 2, g - 18, w - 4, 4, '#1c1c1f'); for (let i = 6; i < w - 8; i += 3) box(x + a + i, g - 17 + i % 2, 2, 1, '#f5f5f0')
    }
    box(x - 11, g - 60, 22, 10, C); box(x - 12, g - 61, 24, 2, S); dome(x, g - 61, 7, R)
    for (const i of [-62, -4, 60]) { box(x + i, g - 26, 1, 26, '#1c1c1f'); box(x + i - 3, g - 26, 7, 1, '#1c1c1f'); box(x + i - 4, g - 25, 3, 3, '#fff3c4'); box(x + i + 2, g - 25, 3, 3, '#fff3c4') }
  } },
  { name: 'Ambedkar Park', w: 200, draw(x, g) {
    const P = '#d99a7c', Q = '#a9674f', K = '#6b3d33'
    box(x - 46, g - 8, 92, 8, Q); box(x - 38, g - 14, 76, 6, P); box(x - 26, g - 34, 52, 20, P)
    for (let i = -20; i <= 20; i += 8) { arch(x + i, g - 14, 5, 15, K) }
    box(x - 28, g - 36, 56, 2, Q); dome(x, g - 36, 20, P); for (const i of [-24, 24]) dome(x + i, g - 36, 5, P)
    const E = ['..eeeeeee....', '.eeeeeeeeeee.', 'eeeeeeeeeekee', 'eeeeeeeeeeeee', 'eeeeeeeeewwee', 'eeeeeeeee..ee', 'ee.ee.eee..ee', 'ee.ee.eee...e', 'ee.ee.eee....']
    for (const i of [-94, -72, 54, 76]) { box(x + i - 2, g - 7, 18, 7, Q); sprite(sc, E, { e: '#e3b096', k: K, w: '#fff6e6' }, Math.round(x + i), g - 16) }
  } },
  { name: 'Ekana Stadium', w: 200, draw(x, g) {
    const C = '#d8d5e4', S = '#8d87a8', K = '#3b3357', F = '#fff6cf'
    for (const i of [-82, 82]) { box(x + i - 1, g - 66, 2, 66, S); box(x + i - 7, g - 74, 14, 9, S); for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) box(x + i - 6 + b * 3.2, g - 73 + a * 3, 2, 2, F) }
    for (let y = 0; y < 34; y++) { const half = 64 + y * .55; box(x - half, g - y, half * 2, 1, y > 29 ? C : y % 9 === 8 ? S : y > 20 ? '#5b7fc7' : C) }
    for (let i = -58; i <= 58; i += 8) box(x + i, g - 17, 4, 8, K)
    for (let i = -80; i <= 80; i += 5) box(x + i, g - 39, 1, 6, S)
    box(x - 84, g - 41, 168, 3, C); arch(x, g, 14, 12, K)
  } },
  { name: 'LuLu Mall', w: 210, draw(x, g) {
    const C = '#e9e6df', S = '#a7a3b5', G = '#2f6f9a', Y = '#ffd980'
    box(x - 98, g - 30, 196, 30, C); box(x - 98, g - 32, 196, 2, S)
    for (let i = -92; i < 90; i += 9) if (Math.abs(i + 3) > 34) { box(x + i, g - 25, 7, 9, G); box(x + i + 1, g - 24, 5, 3, Y); box(x + i, g - 11, 7, 11, Y) }
    for (let i = -34; i <= 34; i++) { const h = 58 - i * i / 90; box(x + i, g - h, 1, h, i % 7 ? G : C); box(x + i, g - h - 3, 1, 3, C) }
    for (let y = 9; y < 36; y += 6) for (let i = -31; i < 32; i += 7) if ((i + y) % 4) box(x + i, g - y, 4, 3, Y)
    box(x - 23, g - 47, 46, 9, '#b3262e'); sign('LULU MALL', x - 19, g - 45, '#fff')
    box(x - 9, g - 9, 18, 9, '#fff1c2')
    for (const i of [-88, -52, 52, 88]) { box(x + i, g - 17, 1, 17, '#7a5230'); sprite(sc, ['.gg.gg.', 'ggggggg', 'g.ggg.g', 'g..g..g'], { g: '#3f9a4a' }, x + i - 3, g - 20) }
  } },
  { name: 'Data centre', w: 200, draw(x, g) {
    const C = '#59607c', S = '#363c55', K = '#20243a'
    box(x - 92, g - 34, 184, 34, C); box(x - 94, g - 37, 188, 3, S); box(x - 92, g - 8, 184, 1, S)
    for (let i = -86; i < 84; i += 14) { box(x + i, g - 28, 9, 24, K); for (let y = 0; y < 5; y++) { box(x + i + 1, g - 26 + y * 4, 5, 1, '#6d7696'); box(x + i + 7, g - 26 + y * 4, 1, 1, (i + y) % 3 ? '#66e08a' : '#ffb347') } }
    for (const i of [-72, -44, 44, 72]) { box(x + i - 8, g - 44, 16, 7, S); box(x + i - 6, g - 42, 12, 3, K) }
    box(x - 22, g - 53, 44, 11, K); sign('SPACEXAI', x - 15, g - 50, '#fff')
  } },
  { name: 'Launch tower', w: 120, draw(x, g) {
    const C = '#8a90a8', S = '#4b5068'
    for (let y = 0; y < 92; y += 8) { box(x - 9, g - y - 8, 18, 1, S); for (let i = 0; i < 8; i++) { box(x - 8 + i * 2, g - y - i, 2, 1, S); box(x + 6 - i * 2, g - y - i, 2, 1, S) } }
    box(x - 10, g - 94, 2, 94, C); box(x + 8, g - 94, 2, 94, C); box(x - 12, g - 96, 24, 3, C); box(x, g - 104, 1, 8, C); box(x - 1, g - 106, 3, 2, '#ff5a4d')
    box(x - 40, g - 62, 32, 3, C); box(x - 40, g - 72, 30, 2, S); box(x - 40, g - 72, 2, 12, S)
    for (const i of [34, 50]) { box(x + i - 6, g - 20, 13, 20, C); for (let k = 0; k < 4; k++) box(x + i - 5 + k, g - 21 - k, 11 - k * 2, 1, C); box(x + i - 6, g - 12, 13, 2, S) }
  } },
  { name: 'Hawa Mahal', w: 190, draw(x, g) {
    const P = '#d9775f', S = '#b0553f', C = '#fbe6d2', K = '#6b2f28'
    ;[[86, 22], [86, 18], [66, 16], [44, 14], [24, 13]].reduce((y, [half, h], n) => {
      box(x - half, y - h, half * 2, h, P); box(x - half - 1, y - h, half * 2 + 2, 1, C); box(x - half, y - 1, half * 2, 1, S)
      for (let i = -half + 7; i <= half - 6; i += 12) { // a bay window with its own little dome
        if (!n) { arch(x + i, y, 8, 14, C); arch(x + i, y, 6, 12, K); continue }
        box(x + i - 4, y - h + 3, 9, h - 4, S); box(x + i - 3, y - h + 4, 7, h - 6, C); box(x + i - 2, y - h + 5, 2, h - 8, K); box(x + i + 1, y - h + 5, 2, h - 8, K)
        dome(x + i + .5, y - h + 3, 3, C)
      }
      return y - h
    }, g)
    for (const i of [-18, 0, 18]) dome(x + i, g - 83, i ? 4 : 6, P)
  } },
  { name: 'Amber Fort', w: 210, draw(x, g) {
    const C = '#e6bd78', S = '#b98a4b', K = '#6a4526', R = '#8c6a4a', G = '#6f7f45'
    for (let i = -104; i < 104; i++) { const h = 30 * Math.cos(i / 74) + 3 * Math.sin(i / 7) + 4; box(x + i, g - h, 1, h, R); if (i % 5 === 0) box(x + i, g - h + 4 + (i * i) % 9, 3, 2, G) }
    const wall = (a, b, w, h) => { box(x + a, g - b - h, w, h, C); box(x + a, g - b - 1, w, 1, S); for (let i = 0; i < w - 1; i += 4) box(x + a + i, g - b - h - 2, 2, 2, C) }
    wall(-78, 18, 156, 18); wall(-54, 34, 108, 18); wall(-24, 50, 48, 14)
    for (let i = -70; i <= 70; i += 10) if (Math.abs(i) > 9) arch(x + i, g - 21, 4, 8, K)
    for (let i = -46; i <= 46; i += 9) arch(x + i, g - 37, 5, 10, K)
    for (let i = -16; i <= 16; i += 8) arch(x + i, g - 51, 4, 9, K)
    for (const [i, b] of [[-78, 36], [78, 36], [-54, 52], [54, 52], [-24, 64], [24, 64]]) { box(x + i - 5, g - b - 6, 10, 24, C); box(x + i - 6, g - b - 7, 12, 2, S); dome(x + i, g - b - 7, 5, C) }
    arch(x, g - 18, 15, 17, S); arch(x, g - 18, 11, 14, K)
  } },
  { name: 'Manipal dome block', w: 200, draw(x, g) {
    const C = '#f3e8cb', S = '#cdb98d', K = '#3f8f98', Y = '#f2b01e', R = '#b5493a'
    for (const a of [-94, 30]) {
      box(x + a, g - 40, 64, 40, C); box(x + a - 1, g - 42, 66, 2, S)
      for (let y = 0; y < 3; y++) for (let i = 4; i < 60; i += 10) { box(x + a + i, g - 37 + y * 13, 6, 8, K); box(x + a + i, g - 37 + y * 13, 6, 1, '#d8f0ee') }
    }
    box(x - 32, g - 46, 64, 46, C); box(x - 34, g - 48, 68, 3, S)
    for (let i = -27; i <= 27; i += 9) { box(x + i - 1, g - 38, 3, 31, '#fffaf0'); box(x + i + 3, g - 36, 5, 29, i < 27 ? K : C) }
    box(x - 20, g - 55, 40, 8, C); for (let i = -17; i < 18; i += 6) box(x + i, g - 53, 3, 5, K)
    for (let y = 0; y < 21; y++) { const h = 20 * Math.sqrt(1 - (y / 21) ** 2); box(x - h, g - 56 - y, h * 2, 1, Y); box(x - h * .55, g - 56 - y, 2, 1, '#ffe08a') }
    box(x, g - 82, 1, 6, S); box(x - 8, g - 47, 15, 9, R); sign('MUJ', x - 7, g - 45, '#fff')
    for (let i = 0; i < 4; i++) box(x - 34 - i * 3, g - 8 + i * 2, 68 + i * 6, 2, i % 2 ? '#8f3a2f' : R)
  } },
  { name: 'Hostels', w: 190, draw(x, g) {
    const A = ['#d9532f', '#e8963a', '#efc04a']
    for (const [a, floors, n] of [[-90, 5, 0], [-28, 6, 1], [34, 5, 2]]) {
      const h = floors * 11
      box(x + a, g - h, 56, h, '#efe3cb'); box(x + a - 1, g - h - 2, 58, 2, '#a9977a'); box(x + a + 6, g - h - 8, 9, 6, '#2c2c34')
      for (let y = 0; y < floors; y++) for (let i = 0; i < 4; i++) {
        const u = x + a + 1 + i * 14, v = g - h + y * 11
        box(u, v, 13, 10, A[(i + y + n) % 3]); box(u + 4, v + 2, 5, 6, (i * 5 + y * 3 + n) % 4 ? '#ffe39a' : '#3d5a73')
        if ((i + y) % 2) { box(u + 1, v + 7, 11, 1, '#fff3d8'); for (let k = 0; k < 11; k += 3) box(u + 1 + k, v + 7, 1, 3, '#fff3d8') }
        if ((i * 7 + y * 5 + n) % 6 === 1) { box(u + 2, v + 6, 3, 3, '#4d8fd6'); box(u + 7, v + 6, 3, 2, '#e8445a') } // washing
      }
    }
  } },
]

const FOOD_INK = { c: '#b5653a', t: '#8a4b25', w: '#ffffff', k: '#6b3a1f', b: '#8f4a24', g: '#5fae3c', y: '#ffc62e', o: '#f28c28', r: '#e2483d', p: '#f6d8a8', s: '#d8d8e0' }
const FOOD = {
  'chai': ['..w.w..', '.w.w...', 'ccccccc', 'cpppppc', '.ccccc.', '.ccccc.', '..ccc..'],
  'kebab': ['......ss', '.bbb.s..', 'bkbbb...', 'bbbkbr..', 'gbbbrr..', '.ggg....'],
  'basket chaat': ['..r.g.y.', '.wwrwwg.', 'pwwwwwwp', 'pkpkpkpk', '.kpkpkp.', '..pppp..'],
  'mango': ['...g..', '..kgg.', '.yyyy.', 'yyyyoo', 'yyyooo', '.yooo.', '..oo..'],
  'kulfi': ['.ppp.', 'ppgpp', 'pgppp', 'pppgp', 'ppppp', '..k..', '..k..'],
  'chip': ['.y.y.y.', 'ggggggg', 'yg...gy', 'gg.w.gg', 'yg...gy', 'ggggggg', '.y.y.y.'],
  'pyaaz kachori': ['..bbbb..', '.bccccb.', 'bccpcccb', 'bcccckcb', '.bccccb.', '..bbbb..'],
  'ghewar': ['..rgw..', '.oyoyo.', 'oyoyoyo', 'yo...oy', 'oyoyoyo', '.yoyoy.'],
  'maggi': ['..w..w..', '.w..w...', '.yoyoyy.', 'yyogyoyy', 'rrrrrrrr', '.rwwwwr.', '..rrrr..'],
  'cold coffee': ['....r..', '...r...', '.wwwww.', '.wpwpw.', '.ccccc.', '.tcctc.', '..ttt..'],
  'biryani': ['..o.g...', '.yywoyy.', 'ywyyowyy', 'ssssssss', '.ssssss.', '..ssss..'],
}

/* Levels, in tiles of T pixels. gaps [x, width], decks [x, height, width], blocks [x, kind, how many high], foes [x, height, kind, tiles it walks]. */
const T = 10
const LEVELS = [
  { name: 'Charbagh', tip: 'Hold jump in the air to glide on your kite', h: 7.5, back: [0, 1], food: ['chai', 'kebab'], ink: ['#5fae3c', '#6b4327', '#4a2c18', '#b5493a', '#f3e6cf'], len: 98, tea: 48, exit: 'auto',
    gaps: [[25, 3], [43, 4], [70, 5]], decks: [[13, 3, 4], [32, 3, 4], [37, 5, 4], [58, 3, 5], [80, 3, 4]],
    blocks: [[20, 'crate', 1], [54, 'crate', 2], [64, 'cow', 1], [86, 'crate', 1]], foes: [[15, 0, 'monkey', 4], [34, 0, 'monkey', 6], [59, 0, 'monkey', 3], [79, 0, 'monkey', 3]] },
  { name: 'Hazratganj', tip: 'Bounce off the autos', h: 17.2, back: [2, 3], food: ['basket chaat', 'mango'], ink: ['#8d8a92', '#4d4954', '#35323c', '#e2574c', '#f4ecd8'], len: 112, tea: 56, exit: 'metro',
    gaps: [[30, 4], [50, 5], [75, 6], [94, 4]], decks: [[14, 3, 5], [21, 6, 4], [38, 3, 4], [64, 3, 4], [69, 6, 4], [86, 3, 5]],
    blocks: [[11, 'cow', 1], [36, 'crate', 1], [45, 'crate', 2], [62, 'cow', 1], [84, 'crate', 2], [101, 'crate', 1]], foes: [[24, 0, 'auto', 10], [42, 0, 'auto', 4], [71, 0, 'auto', 6], [32, 4, 'pigeon', 8], [91, 0, 'auto', 4]] },
  { name: 'LuLu Mall', tip: 'Rooftops now. Glide far, mind the pigeons', h: 20.5, back: [4, 5], food: ['kulfi', 'biryani'], ink: ['#c9c4d6', '#5a5470', '#3f3a54', '#2f6f9a', '#ffd980'], len: 116, tea: 60, exit: 'plane',
    gaps: [[16, 6], [29, 10], [48, 7], [68, 12], [90, 8]], decks: [[23, 3, 4], [32, 3, 3], [49, 4, 4], [72, 3, 4], [77, 6, 4], [92, 4, 4]],
    blocks: [[12, 'crate', 1], [44, 'crate', 2], [64, 'crate', 1], [86, 'crate', 2], [104, 'crate', 1]], foes: [[27, 0, 'monkey', 4], [44, 5, 'pigeon', 9], [60, 4, 'pigeon', 6], [84, 0, 'monkey', 4], [99, 3, 'pigeon', 9], [102, 0, 'monkey', 3]] },
  { name: 'Jaipur', tip: 'The Pink City. Bounce off the camels', h: 8.6, back: [8, 9], food: ['pyaaz kachori', 'ghewar'], ink: ['#e3b27a', '#a8604a', '#7f4335', '#d9775f', '#fbe6d2'], len: 118, tea: 57, exit: 'bus',
    gaps: [[18, 4], [34, 8], [51, 5], [72, 9], [93, 6]], decks: [[11, 3, 4], [26, 3, 4], [36, 4, 4], [62, 3, 4], [67, 6, 4], [75, 3, 4], [84, 3, 5], [100, 3, 4]],
    blocks: [[9, 'cow', 1], [31, 'crate', 2], [48, 'crate', 1], [65, 'crate', 2], [90, 'crate', 1], [107, 'crate', 1]], foes: [[28, 0, 'camel', 5], [44, 5, 'pigeon', 8], [69, 0, 'camel', 2], [66, 5, 'pigeon', 5], [87, 0, 'camel', 5], [98, 4, 'pigeon', 7], [105, 0, 'monkey', 4]] },
  { name: 'Manipal University Jaipur', tip: 'Squash the 8 am alarms, dodge the assignments', h: 17.3, back: [10, 11], food: ['maggi', 'cold coffee'], ink: ['#7fae4a', '#8a5a3c', '#5f3c2a', '#e8963a', '#fff3d8'], len: 120, tea: 67, exit: 'plane',
    gaps: [[20, 5], [38, 6], [55, 10], [76, 5], [97, 9]], decks: [[12, 3, 4], [28, 3, 4], [33, 6, 4], [46, 3, 4], [58, 3, 4], [69, 3, 5], [84, 3, 4], [89, 6, 4], [100, 4, 4]],
    blocks: [[17, 'crate', 1], [36, 'crate', 2], [52, 'crate', 1], [74, 'crate', 1], [94, 'crate', 2]], foes: [[15, 0, 'alarm', 5], [34, 0, 'alarm', 7], [43, 5, 'paper', 8], [50, 0, 'alarm', 4], [72, 0, 'alarm', 2], [82, 4, 'paper', 7], [92, 0, 'alarm', 6], [105, 5, 'paper', 8]] },
  { name: 'SpacexAI', tip: 'Squash the bugs, dodge the flames, catch the rocket', h: 5.6, back: [6, 7], food: ['chip'], ink: ['#aab0c4', '#4a5068', '#343950', '#ffb347', '#2a2e42'], len: 122, tea: 62, exit: 'rocket',
    gaps: [[22, 5], [40, 8], [57, 4], [78, 11], [99, 6]], decks: [[12, 3, 4], [30, 3, 4], [35, 6, 4], [42, 3, 3], [69, 3, 5], [80, 3, 3], [85, 5, 3], [100, 4, 4]],
    blocks: [[18, 'crate', 1], [53, 'crate', 2], [75, 'crate', 1], [95, 'crate', 2]], foes: [[15, 0, 'bug', 6], [16, 0, 'fire', 0], [36, 0, 'bug', 7], [32, 0, 'fire', 0], [51, 0, 'fire', 0], [73, 0, 'bug', 6], [66, 0, 'fire', 0], [72, 3, 'bug', 3], [92, 0, 'fire', 0], [110, 0, 'bug', 4], [107, 0, 'fire', 0]] },
]

const HERO = { k: '#24160f', s: '#c98a5b', w: '#f4efe2', o: '#f28c28', b: '#2f4a7a' }
const TORSO = ['...kkkk..', '..kkkkkk.', '..kksskk.', '..ssssks.', '...ssss..', '..wwwww..', '.swowwws.', '.swowwws.', '..wwwww..', '..wwwww..']
const LEGS = [['..bb.bb..', '.bb...bb.', '.k.....k.'], ['...bbb...', '...bb....', '...kk....'], ['..bb.bb..', '..bb.bb..', '..kk.kk..']]
const BLOCK = {
  crate: { w: 10, h: 10, ink: { d: '#7a4a1e', l: '#c98f4a', b: '#7a4a1e' }, rows: ['dddddddddd', 'dllllllllb', 'dlddddddlb', 'dllllllllb', 'dllllllllb', 'dlddddddlb', 'dllllllllb', 'dllllllllb', 'dlddddddlb', 'dddddddddd'] },
  cow: { w: 20, h: 12, ink: { w: '#f1ece2', b: '#8b5a3a', k: '#2a1d17', p: '#e5a3a0' }, rows: ['................k..k', '................wwww', '.wwwwbbbwwwwwbbwwkwk', 'wwwwbbbbbwwwwbbbwwww', 'w.wwbbbbwwwwwwbb.ppp', 'w.wwwbbwwwbbwwww....', 'k.wwwwwwwbbbbwww....', '..wwwwwwwwbbwwww....', '..wwpp....wwww......', '..ww.w....ww.w......', '..ww.w....ww.w......', '..kk.k....kk.k......'] },
}
const FOES = { // speed, size and the two drawings of each; every one is drawn facing left
  monkey: { v: .45, w: 11, h: 9, ink: { b: '#7b5b41', s: '#d9ab84', k: '#1d1410' }, rows: [['..bbb....b.', '.bsssb....b', '.kskbb....b', '.ssssbbbbb.', '..ssbbbbbb.', '...bbbbbbb.', '...bb..bbb.', '...bb...bb.', '..ss...ss..'], ['..bbb...b..', '.bsssb...b.', '.kskbb...b.', '.ssssbbbbb.', '..ssbbbbbb.', '...bbbbbbb.', '...bbbbbb..', '....bbbb...', '....ssss...']] },
  auto: { v: 1, w: 22, h: 15, bounce: true, ink: { y: '#f5c02c', g: '#2e8b4d', k: '#1c1c1f', w: '#bfe3f2', l: '#fff3c4' }, rows: [['....yyyyyyyyyyyyyy....', '...yyyyyyyyyyyyyyyy...', '...ww.k.....k.....k...', '..www.k.....k.....k...', '..ww..k.....k.....k...', '.www..k.....k.....k...', '.ggggggggggggggggggg..', 'gggggggggggggggggggg..', 'lgggggggggggggggggggg.', 'lgggggggggggggggggggg.', 'gggggggggggggggggggggg', '.kkkkgggggggggkkkkkgg.', '.kwwk.........kwwwk...', '.kwwk.........kwwwk...', '..kk...........kkk....']] },
  pigeon: { v: .7, w: 11, h: 8, flies: true, ink: { g: '#8f95a8', d: '#5c6178', o: '#f28c28', k: '#15151c' }, rows: [['.....dd....', '.....ddd...', '.gg..ddd...', 'okggggddgg.', '.gggggggggg', '...ggggg...', '...........', '...........'], ['...........', '...........', '.gg........', 'okgggggggg.', '.ggggdddggg', '...ggddd...', '.....ddd...', '.....dd....']] },
  bug: { v: .55, w: 11, h: 8, ink: { r: '#e2483d', k: '#1b1016', w: '#fff' }, rows: [['.k..k......', '..kk.rrrr..', '.kkkrrkrrr.', 'kwkkrrrrkrr', 'kkkkrkrrrrr', '.kkkrrrrkr.', '..k.k.k.k..', '.k..k.k..k.'], ['k..k.......', '.kkk.rrrr..', '.kkkrrkrrr.', 'kwkkrrrrkrr', 'kkkkrkrrrrr', '.kkkrrrrkr.', '..k.k.k.k..', '..k..k.k...']] },
  camel: { v: .5, w: 21, h: 17, bounce: true, ink: { c: '#d9a566', d: '#a8743d', k: '#2a1a10', r: '#c4304a', y: '#ffd23f' }, rows: [['.c.c.................', '.cccc......cc........', 'ckcccc....cccc.......', 'cccccc...rrrrrr......', '...ccc..ryryryryr....', '...ccc.ccrrrrrrrcc...', '...cccccryryryryrccc.', '...cccccrrrrrrrrrcccd', '....cccccyccycyccccd.', '.....ccccccccccccccd.', '......cccccccccccc.d.', '......cc.dd...cc.dd..', '......cc..dd..cc..dd.', '.....cc...dd.cc...dd.', '.....cc...dd.cc...dd.', '.....cc...dd.cc...dd.', '.....kk...kk.kk...kk.'], ['.c.c.................', '.cccc......cc........', 'ckcccc....cccc.......', 'cccccc...rrrrrr......', '...ccc..ryryryryr....', '...ccc.ccrrrrrrrcc...', '...cccccryryryryrccc.', '...cccccrrrrrrrrrcccd', '....cccccyccycyccccd.', '.....ccccccccccccccd.', '......cccccccccccc.d.', '.......ccdd....ccdd..', '.......ccdd....ccdd..', '.......ccdd....ccdd..', '.......ccdd....ccdd..', '.......ccdd....ccdd..', '.......kkkk....kkkk..']] },
  alarm: { v: .6, w: 11, h: 12, ink: { r: '#e2483d', w: '#fff8e6', k: '#1d1410', y: '#ffc62e' }, rows: [['yy.......yy', 'yyy.rrr.yyy', '..rrwwwrr..', '.rwwwkwwwr.', '.rwwwkwwwr.', 'rwwwwkwwwwr', 'rwwwwkkkwwr', '.rwwwwwwwr.', '.rwwwwwwwr.', '..rrwwwrr..', '..k.rrr.k..', '.kk.....kk.'], ['.yy.....yy.', '.yy.rrr.yy.', '..rrwwwrr..', '.rwwwkwwwr.', '.rwwwkwwwr.', 'rwwwwkwwwwr', 'rwwwwkkkwwr', '.rwwwwwwwr.', '.rwwwwwwwr.', '..rrwwwrr..', '...krrrk...', '...kk.kk...']] },
  paper: { v: .75, w: 11, h: 9, flies: true, ink: { w: '#fbfaf4', g: '#9aa0b4', r: '#e2483d' }, rows: [['..wwwwwwww.', '..wrrrwwww.', '..wwwwwwww.', '.wwggggggw.', '.wwwwwwwww.', '.wggggggww.', 'wwwwwwwww..', 'wwggggwww..', 'wwwwwwwww..'], ['...........', '.wwwwwwwww.', '.wrrrwwwww.', 'wwwwwwwwwww', 'wwgggggggww', 'wwwwwwwwwww', '.wggggggww.', '.wwwwwwwww.', '...........']] },
  fire: { v: 0, w: 8, h: 24, ink: {}, rows: [] },
}

const pics = {}
/* A drawing kept as a small canvas, so a screen full of them stays cheap. `edge` adds a dark outline. */
function pic(key, w, h, draw) {
  if (pics[key]) return pics[key]
  const c = pics[key] = document.createElement('canvas'), main = sc
  c.width = w; c.height = h; sc = c.getContext('2d'); draw(); sc = main
  return c
}
const rowsPic = (key, rows, ink, flip) => pic(key + (flip ? '<' : ''), rows[0].length, rows.length, () => sprite(sc, flip ? rows.map(r => [...r].reverse().join('')) : rows, ink))
const foodPic = f => pic(f, FOOD[f][0].length + 2, FOOD[f].length + 2, () => {
  const edge = Object.fromEntries(Object.keys(FOOD_INK).map(k => [k, '#1b120d']))
  for (const [i, j] of [[0, 1], [2, 1], [1, 0], [1, 2]]) sprite(sc, FOOD[f], edge, i, j)
  sprite(sc, FOOD[f], FOOD_INK, 1, 1)
})
/* What waits at the end of each level: size, how it leaves, and its drawing. */
const RIDES = {
  auto: { w: 22, h: 15, vx: 1.6, vy: 0, draw: () => sprite(sc, FOES.auto.rows[0].map(r => [...r].reverse().join('')), FOES.auto.ink) },
  metro: { w: 62, h: 24, vx: 2.4, vy: 0, draw() {
    box(0, 2, 60, 18, '#dfe3ea'); box(60, 6, 2, 14, '#dfe3ea'); box(0, 0, 60, 2, '#8d93a6'); box(0, 13, 62, 3, '#d9342b')
    for (const x of [3, 17, 31, 45]) { box(x, 5, 6, 6, '#24364f'); box(x + 7, 5, 5, 14, '#b9bfcc') }
    box(56, 5, 5, 6, '#24364f'); box(0, 20, 60, 2, '#3a3e4c'); for (const x of [6, 14, 42, 50]) box(x, 21, 5, 3, '#1c1c1f')
  } },
  bus: { w: 52, h: 25, vx: 1.9, vy: 0, draw() {
    box(1, 2, 50, 19, '#d9532f'); box(2, 0, 47, 2, '#f3e6cf'); box(1, 13, 50, 2, '#ffd23f'); box(46, 4, 5, 8, '#24364f'); box(50, 16, 2, 2, '#fff3c4')
    for (let x = 4; x < 36; x += 8) box(x, 4, 6, 7, '#24364f'); box(37, 4, 7, 17, '#24364f'); box(40, 4, 1, 17, '#d9532f')
    for (const x of [8, 40]) { box(x, 19, 6, 6, '#1c1c1f'); box(x + 2, 21, 2, 2, '#b4bacb') }
  } },
  plane: { w: 66, h: 28, vx: 2.6, vy: .9, draw() {
    box(6, 10, 50, 10, '#f3f4f8'); box(56, 11, 5, 8, '#f3f4f8'); box(61, 13, 3, 5, '#f3f4f8'); box(6, 18, 52, 2, '#b9bfcc'); box(57, 12, 4, 3, '#24364f')
    for (let i = 0; i < 10; i++) box(2 + i * .6, i, 9, 1, '#f28c28')
    for (let x = 16; x < 54; x += 4) box(x, 13, 2, 2, '#24364f')
    for (let i = 0; i < 6; i++) box(24 - i * 2, 18 + i, 14, 1, '#8d93a6'); box(28, 22, 8, 3, '#5c6178')
    box(14, 20, 1, 5, '#5c6178'); box(52, 20, 1, 5, '#5c6178'); for (const x of [13, 51]) box(x, 25, 3, 3, '#1c1c1f')
  } },
  rocket: { w: 24, h: 74, vx: 0, vy: 1, draw() {
    for (let y = 0; y < 14; y++) { const k = 5 * Math.sqrt(y / 13) + .5; box(12 - k, y, k * 2, 1, '#eef0f6') }
    box(6, 14, 12, 52, '#eef0f6'); box(15, 14, 3, 52, '#b4bacb'); box(6, 30, 12, 2, '#24283a'); box(6, 48, 12, 2, '#24283a')
    box(10, 18, 4, 4, '#24364f'); box(11, 35, 2, 9, '#f28c28')
    for (let y = 0; y < 14; y++) { const k = y * .45; box(6 - k, 54 + y, k, 1, '#f28c28'); box(18, 54 + y, k, 1, '#c76a17') }
    box(8, 66, 3, 4, '#3a3e4c'); box(13, 66, 3, 4, '#3a3e4c')
  } },
}

let best = +store.get('journey') || 0, backs = []
const keys = { left: false, right: false, jump: false }
const letGo = () => { keys.left = keys.right = keys.jump = false }
const pad = n => String(Math.floor(n)).padStart(5, '0')
const over = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y

function world(n) {
  const L = LEVELS[n], solids = [], food = []
  let from = -4
  for (const [x, w] of [...L.gaps, [L.len, 0]]) { solids.push({ x: from * T, y: -90, w: (x - from) * T, h: 90, kind: 'ground' }); from = x + w }
  for (const [x, y, w] of L.decks) solids.push({ x: x * T, y: y * T - 5, w: w * T, h: 5, kind: 'deck', thin: true })
  for (const [x, kind, high] of L.blocks) for (let i = 0; i < high; i++) solids.push({ x: x * T, y: i * T, w: BLOCK[kind].w, h: BLOCK[kind].h, kind })
  const snack = (x, y) => food.push({ x, y, w: 8, h: 7, kind: L.food[food.length % L.food.length] })
  for (const [x, y, w] of L.decks) for (let i = 0; i < w; i += 1.5) snack((x + i) * T + 2, y * T + 5)
  for (const [x, w] of L.gaps) for (const t of [.15, .5, .85]) snack((x + w * t) * T - 4, 24 + (t === .5 ? 10 : 0))
  const foes = L.foes.map(([x, y, kind, range], i) => ({ kind, x: x * T, y: y * T, y0: y * T, w: FOES[kind].w, h: FOES[kind].h, a: (x - range) * T, b: x * T, dir: -1, t: i * 47 }))
  const ride = RIDES[L.exit]
  return { n, L, solids, food, foes, ride, exit: { x: (L.len - 3) * T - ride.w, y: 0 }, all: food.length }
}
const born = x => ({ x, y: 0, w: 7, h: 13, vx: 0, v: 0, ground: true, face: 1, walk: 0 })
function enter(n, score = 0, lives = 3) {
  game = { ...world(n), state: 'play', score, lives, me: born(20), home: 20, tea: false, cam: 0, tick: 0, want: 0, late: 0, safe: 0, bits: [], got: 0 }
  sceneFor(); toast(LEVELS[n].name, LEVELS[n].tip); $('#card').hidden = true
  ;[392, 523, 659].forEach((f, i) => beep(f, i * .08, .1))
}
function sceneFor() { // each landmark once, on its own canvas
  if (!W) return
  const main = sc, L = game.L, [, , , wall, dark] = palette(L.h)
  backs = L.back.map(i => {
    const s = STOPS[i], c = document.createElement('canvas')
    c.width = s.w; c.height = H; sc = c.getContext('2d')
    s.draw(s.w / 2, H - 9, css(wall), css(dark), isNight(L.h) ? '#f7b955' : css(dark))
    return c
  })
  sc = main
  old.width = W; old.height = H; old.getContext('2d').drawImage(still, 0, 0)
  fade = MOTION ? 1 : 0; paint()
}
let toastEnd
function toast(title, text) {
  $('#place b').textContent = title; $('#place span').textContent = text; $('#place').hidden = false
  if (MOTION) Motion.animate('#place', { opacity: [0, 1], x: [-12, 0] }, { duration: .35 })
  clearTimeout(toastEnd); toastEnd = setTimeout(() => { $('#place').hidden = true }, 4500)
}
function card(title, tip, start) { $('#card b').textContent = title; $('#tip').textContent = tip; $('#start').textContent = start; $('#card').hidden = false; $('#place').hidden = true }
function openGame(yes) {
  letGo(); $('#banner').classList.toggle('playing', yes); $('#hud').hidden = !yes; $('#place').hidden = true
  $$('.seg, .tools, .dots, .games').forEach(x => { x.hidden = yes })
  if (yes) {
    game = { ...world(0), state: 'title', score: 0, lives: 3, me: born(20), cam: 0, tick: 0, bits: [], safe: 0, wait: 0 }
    size(); sceneFor(); card('MY JOURNEY', 'Six levels: Lucknow, Jaipur, Manipal and SpacexAI.', matchMedia('(pointer: coarse)').matches ? 'Use the buttons below. Tap to start' : 'Arrows or A and D to run, space to jump. Press space or click to start')
    $('#quit').focus({ preventScroll: true }); if (!MOTION) requestAnimationFrame(loop)
  } else { game = null; size(); paint(); $('#play').focus({ preventScroll: true }); if (!MOTION) frame(0) }
}
function press() {
  if (!game) return
  if (game.state === 'play') { keys.jump = true; game.want = 7 }
  else if (game.state !== 'leave' && performance.now() > game.wait) enter(game.state === 'over' ? game.n : 0)
}
function record() { if (game.score <= best) return false; best = Math.floor(game.score); store.set('journey', best); return true }
function end(state, title, tip, start) { game.state = state; game.wait = performance.now() + 700; letGo(); const top = record(); card(title, `${tip} ${game.score} points${top ? ', a new best' : ''}.`, start) }
function burst(x, y, c, n = 7) { for (let i = 0; i < n; i++) game.bits.push({ x, y, vx: (Math.random() - .5) * 2.4, v: 1 + Math.random() * 2, c, t: 26 }) }
function hurt() {
  const G = game
  if (G.safe || G.state !== 'play') return
  G.lives--; G.state = 'fall'; G.tick = 0; G.me.v = 3.4; beep(300, 0, .3, .07, 'sawtooth', 90)
}

function step() {
  const G = game, m = G.me
  G.tick++
  for (const b of G.bits) { b.x += b.vx; b.y += b.v; b.v -= .2; b.t-- }
  G.bits = G.bits.filter(b => b.t > 0)
  if (G.state === 'fall') { // tumble, then back to the last tea stall
    m.v -= .22; m.y += m.v
    if (G.tick < 55) return
    if (!G.lives) return end('over', 'GAME OVER', `You got as far as ${G.L.name}.`, 'Press space or tap to try this level again')
    G.me = born(G.home); G.safe = 90; G.state = 'play'; letGo(); return
  }
  if (G.state === 'leave') {
    const s = Math.min(1, G.tick / 60); G.exit.x += G.ride.vx * s * 1.6; G.exit.y += G.ride.vy * s * (G.L.exit === 'rocket' ? 1.8 : 1)
    if (G.L.exit === 'rocket' && G.tick % 2) G.bits.push({ x: G.exit.x + 8 + Math.random() * 8, y: G.exit.y, vx: (Math.random() - .5) * 1.6, v: -1, c: ['#fff3c4', '#ffb347', '#f2662c', '#b4bacb'][G.tick % 4], t: 30 })
    if (G.tick < 120) return
    if (LEVELS[G.n + 1]) enter(G.n + 1, G.score, G.lives)
    else end('won', 'YOU MADE IT TO SPACEXAI', 'From Charbagh to orbit.', 'Press space or tap to play again')
    return
  }
  if (G.state !== 'play') return
  if (G.safe) G.safe--
  if (G.want) G.want--
  // Run
  const push = keys.right - keys.left
  m.vx = push ? Math.max(-1.75, Math.min(1.75, m.vx + push * .13)) : Math.abs(m.vx) < .14 ? 0 : m.vx - Math.sign(m.vx) * .14
  if (push) m.face = push
  m.walk += Math.abs(m.vx)
  m.x = Math.max(0, Math.min(G.L.len * T - 8, m.x + m.vx))
  for (const s of G.solids) if (!s.thin && over(m, s)) { m.x = m.x + m.w / 2 < s.x + s.w / 2 ? s.x - m.w : s.x + s.w; m.vx = 0 }
  // Jump: a press just before landing or just after an edge still counts, and letting go early makes a short hop
  G.late = m.ground ? 6 : Math.max(0, G.late - 1)
  if (G.want && G.late) { m.v = 4; G.want = G.late = 0; beep(420, 0, .12, .04, 'square', 640) }
  if (m.v > 1.6 && !keys.jump && !m.flung) m.v = 1.6
  m.v -= .22
  m.kite = keys.jump && m.v < -.75 && !m.ground
  m.v = Math.max(m.kite ? -.75 : -5, m.v)
  const was = m.y
  m.y += m.v; m.ground = false
  for (const s of G.solids) {
    if (m.x >= s.x + s.w || m.x + m.w <= s.x) continue
    const top = s.y + s.h
    if (m.v <= 0 && was >= top - .01 && m.y <= top) { m.y = top; m.v = 0; m.ground = true; m.flung = m.kite = false }
    else if (!s.thin && m.v > 0 && over(m, s)) { m.y = s.y - m.h; m.v = 0 }
  }
  if (m.y < -30) { m.y = -30; G.safe = 0; return hurt() }
  // Food and tea
  for (const f of G.food) if (!f.gone && over(m, f)) { f.gone = true; G.got++; G.score += 50; beep(784, 0, .07); beep(1047, .06, .09); burst(f.x + 4, f.y + 4, '#ffd23f', 4) }
  if (!G.tea && m.x > G.L.tea * T) { G.tea = true; G.home = G.L.tea * T; G.score += 100; toast('Chai break', 'You start from here if you fall'); beep(659, 0, .1); beep(880, .1, .14) }
  // Everyone else
  for (const f of G.foes) {
    f.t++
    if (f.kind === 'fire') { if (f.t % 150 > 90 && m.x + m.w > f.x + 1 && m.x < f.x + 7 && m.y < f.h - 3) hurt(); continue }
    f.x += f.dir * FOES[f.kind].v
    if (f.x < f.a) f.dir = 1; else if (f.x > f.b) f.dir = -1
    if (FOES[f.kind].flies) f.y = f.y0 + Math.sin(f.t / 22) * 9
    if (f.gone || !over(m, f)) continue
    if (m.v < 0 && was >= f.y + f.h - 5) { // landed on top
      m.y = f.y + f.h; m.flung = !!FOES[f.kind].bounce; m.v = m.flung ? 5.1 : keys.jump ? 4 : 2.8; m.kite = false
      if (m.flung) { beep(300, 0, .09, .05); beep(380, .09, .12, .05); if (!f.hit) { f.hit = true; G.score += 100 } }
      else { f.gone = true; G.score += 100; burst(f.x + 5, f.y + 4, FOES[f.kind].ink.r || '#d8d8e0'); beep(220, 0, .1, .06, 'square', 110) }
    } else hurt()
  }
  if (G.state === 'play' && m.x + m.w > G.exit.x + 8 && m.y < G.ride.h) {
    const time = Math.max(0, 60 - Math.floor(G.tick / 60)) * 10
    G.score += time; G.state = 'leave'; G.tick = 0; toast('All aboard', `${G.got} of ${G.all} snacks, +${time} for time`)
    ;[523, 659, 784, 1047].forEach((f, i) => beep(f, i * .09, .14))
  }
}

function play() {
  const G = game, m = G.me, g = H - 9, [top, mid, low, deck, trim] = G.L.ink, all = G.L.len * T
  const X = x => Math.round(x - cam), Y = (y, h) => Math.round(g - y - h), put = (p, x, y) => ctx.drawImage(p, X(x), Y(y, p.height))
  G.cam += (Math.max(0, Math.min(all - W, m.x - W * .38 + m.face * 14)) - G.cam) * .12
  const cam = Math.round(G.cam)
  backs.forEach((b, i) => ctx.drawImage(b, Math.round(W * .5 + i * Math.max(230, W * .62) - cam * .32 - b.width / 2), 0))
  ctx.fillStyle = `rgba(8,10,28,${$('#card').hidden ? .22 : .62})`; ctx.fillRect(0, 0, W, H)
  const fill = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h) }
  for (const s of G.solids) {
    const x = X(s.x)
    if (x > W || x + s.w < 0) continue
    if (s.kind === 'ground') { fill(x, g, s.w, H - g, mid); fill(x, g, s.w, 2, top); for (let i = 5; i < s.w - 3; i += 16) fill(x + i, g + 5, 3, 1, low); fill(x, g + 2, 1, H, low); fill(x + s.w - 1, g + 2, 1, H, low) }
    else if (s.kind === 'deck') { fill(x, Y(s.y, 5), s.w, 5, deck); fill(x, Y(s.y, 5), s.w, 1, trim); for (let i = 2; i < s.w; i += 8) fill(x + i, Y(s.y, 3), 4, 2, trim) }
    else put(rowsPic(s.kind, BLOCK[s.kind].rows, BLOCK[s.kind].ink), s.x, s.y)
  }
  for (let i = 0; i < G.L.gaps.length; i++) fill(X(G.L.gaps[i][0] * T), g, G.L.gaps[i][1] * T, H - g, '#0a0c18')
  // Tea stall
  const tx = X(G.L.tea * T), ty = g - 22
  fill(tx + 1, ty + 4, 1, 18, '#7a4a1e'); fill(tx + 22, ty + 4, 1, 18, '#7a4a1e'); for (let i = 0; i < 24; i += 4) fill(tx + i, ty, 4, 5, i % 8 ? '#f4ecd8' : G.tea ? '#2fa58b' : '#e2483d')
  fill(tx + 2, ty + 14, 20, 8, '#a8692f'); fill(tx + 2, ty + 14, 20, 1, '#d99a55'); fill(tx + 5, ty + 9, 6, 5, '#b4bacb'); fill(tx + 11, ty + 10, 2, 1, '#b4bacb'); fill(tx + 15, ty + 11, 2, 3, '#c98a5b')
  if (G.tea && G.tick % 40 < 20) fill(tx + 8, ty + 6, 1, 2, '#ffffffaa'); else if (G.tea) fill(tx + 7, ty + 7, 1, 2, '#ffffffaa')
  for (const f of G.food) if (!f.gone) put(foodPic(f.kind), f.x - 1, f.y - 1 + Math.round(Math.sin((G.tick + f.x) / 14)))
  for (const f of G.foes) {
    if (f.gone) continue
    if (f.kind === 'fire') {
      const t = f.t % 150, x = X(f.x)
      fill(x - 1, g - 2, 10, 2, '#24283a')
      if (t > 90) for (let i = 0; i < f.h; i += 2) { const w = Math.max(2, 8 - Math.floor(i / 4) + (f.t + i) % 3 - 1); fill(x + 4 - w / 2, g - 4 - i, w, 2, i < 8 ? '#fff3c4' : i < 16 ? '#ffb347' : '#f2662c') }
      else if (t > 60) fill(x + 3, g - 4 - f.t % 3, 2, 2, '#ffb347') // spark: it is about to fire
      continue
    }
    const a = FOES[f.kind], k = Math.floor(f.t / 9) % a.rows.length
    put(rowsPic(f.kind + k, a.rows[k], a.ink, f.dir > 0), f.x, f.y)
  }
  put(pic(G.L.exit + '!', G.ride.w, G.ride.h, G.ride.draw), G.exit.x, G.exit.y)
  if (G.state === 'play' && G.tick % 40 < 26) { const ax = X(G.exit.x + G.ride.w / 2), ay = Y(G.ride.h + 5, 6); for (let i = 0; i < 4; i++) fill(ax - 3 + i, ay + i, 7 - i * 2, 1, '#ffd23f') }
  for (const b of G.bits) fill(X(b.x), Y(b.y, 2), 2, 2, b.c)
  if (!['leave', 'won'].includes(G.state) && !(G.safe % 8 > 3)) {
    const back = m.face < 0, leg = !m.ground ? 0 : m.vx ? Math.floor(m.walk / 7) % 2 : 2
    if (m.kite) {
      const kx = X(m.x + 3), ky = Y(m.y, 13) - 13
      for (let i = -6; i <= 6; i++) { const w = 7 - Math.abs(i); fill(kx - w, ky + i, w * 2 + 1, 1, i < 0 ? '#e8445a' : '#f7c548') }
      fill(kx, ky + 7, 1, 8, '#ffffffbb')
    }
    put(rowsPic('hero', TORSO, HERO, back), m.x - 1, m.y + 3); put(rowsPic('legs' + leg, LEGS[leg], HERO, back), m.x - 1, m.y)
  }
  const line = `${'♥'.repeat(G.lives)}${'·'.repeat(3 - G.lives)}  ${pad(G.score)}  HI ${pad(best)}`
  if ($('#score').textContent !== line) $('#score').textContent = line
}

$('#play').onclick = () => openGame(true)
$('#quit').onclick = e => { e.stopPropagation(); openGame(false) }
const KEY = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'jump', KeyW: 'jump', Space: 'jump' }
addEventListener('keydown', e => {
  if (!game || e.ctrlKey || e.metaKey || e.altKey) return
  if (e.key === 'Escape') return openGame(false)
  const k = KEY[e.code]
  if (!k) return
  e.preventDefault()
  if (e.repeat) return
  if (k === 'jump') press(); else keys[k] = true
})
addEventListener('keyup', e => { const k = game && KEY[e.code]; if (k) { e.preventDefault(); keys[k] = false } })
addEventListener('blur', letGo)
/* Touch: the left half of the bottom bar steers by where the thumb is, anywhere else jumps. */
const steer = $('#steer'), point = e => { const r = steer.getBoundingClientRect(), right = e.clientX > r.left + r.width / 2; keys.right = right; keys.left = !right }
steer.onpointerdown = e => { e.stopPropagation(); if (game.state !== 'play') return press(); steer.setPointerCapture(e.pointerId); point(e) }
steer.onpointermove = e => { if (steer.hasPointerCapture(e.pointerId)) point(e) }
steer.onpointerup = steer.onpointercancel = () => { keys.left = keys.right = false }
$('#banner').addEventListener('pointerdown', e => { if (game && !e.target.closest('button')) { e.preventDefault(); press() } })
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (!steer.contains(e.target)) keys.jump = false })
