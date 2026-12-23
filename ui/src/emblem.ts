/* Emblèmes de rang, dessinés par le code. Chaque arête est éclairée selon son angle : la forme suffit, la lumière suit. */
type P = [number, number];
const f = (n: number) => +n.toFixed(1), d = (p: P[]) => 'M' + p.map(q => f(q[0]) + ' ' + f(q[1])).join('L') + 'Z';
const mix = (a: string, b: string, k: number) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
type Pal = [string, string, string, string];   // reflet, clair, moyen, ombre
const tone = (c: Pal, l: number) => (l > .5 ? mix(c[1], c[0], (l - .5) * 2) : l > 0 ? mix(c[2], c[1], l * 2) : mix(c[2], c[3], Math.min(1, -l * 1.15)));
const mir = (h: P[]): P[] => [...h, ...h.filter(p => p[0] !== 60).reverse().map(([x, y]): P => [120 - x, y])];
const mid = (p: P[]): P => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const inset = (p: P[], k: number, c = mid(p)): P[] => p.map(([x, y]) => { const l = Math.hypot(x - c[0], y - c[1]); return [x - (x - c[0]) / l * k, y - (y - c[1]) / l * k]; });
/** biseau : un quadrilatère par arête, clair en haut à gauche, sombre en bas à droite */
const bevel = (o: P[], i: P[], c: Pal, flip = 1) => o.map((a, n) => { const m = (n + 1) % o.length, b = o[m], q = mid(o), x = (a[0] + b[0]) / 2 - q[0], y = (a[1] + b[1]) / 2 - q[1]; let nx = b[1] - a[1], ny = a[0] - b[0]; const l = Math.hypot(nx, ny) || 1; if (nx * x + ny * y < 0) { nx = -nx; ny = -ny; } const s = tone(c, flip * (-nx * .45 - ny * .9) / l); return `<path d="${d([a, b, i[m], i[n]])}" fill="${s}" stroke="${s}" stroke-width=".5"/>`; }).join('');
const ngon = (n: number, r: number, cx: number, cy: number, a0 = -90): P[] => Array.from({ length: n }, (_, i) => { const a = (a0 + i * 360 / n) * Math.PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const line = (p: P[], w: number) => `<path d="${d(p)}" fill="#050506" stroke="#050506" stroke-width="${w}" stroke-linejoin="round"/>`;
/** plume ou éclat : lame pliée en deux, une face claire, une face sombre */
function blade(x: number, y: number, len: number, w: number, deg: number, c: Pal, back = .2) {
  const a = deg * Math.PI / 180, ux = Math.cos(a), uy = -Math.sin(a), at = (l: number, s: number): P => [x + ux * l - uy * s, y + uy * l + ux * s];
  const r = at(0, 0), t = at(len, 0), up = at(len * .62, -w), lo = at(len * (.62 - back), w * .85), one = (g: (p: P) => P) => line([r, up, t, lo].map(g), 4) + `<path d="${d([r, up, t].map(g))}" fill="${g === same ? c[1] : c[0]}"/><path d="${d([r, t, lo].map(g))}" fill="${c[3]}"/><path d="${d([r, at(len * .6, -w * .32), t].map(g))}" fill="${c[2]}"/>`;
  return one(same) + one(([X, Y]) => [120 - X, Y]);
}
const same = (p: P): P => p;
const crown = (pts: P[], c: Pal, gem: string) => { const p = mir(pts), base = Math.max(...p.map(q => q[1])); return line(p, 5) + `<path d="${d(p)}" fill="${c[1]}"/><path d="${d([...pts, [60, base]])}" fill="${c[2]}"/><path d="M${pts[pts.length - 1][0] === 60 ? 40 : 120 - pts[pts.length - 1][0]} ${base - 3.5}H${pts[pts.length - 1][0]}V${base}H${120 - pts[pts.length - 1][0]}Z" fill="${c[3]}"/>` + p.filter((q, i) => q[1] < p[(i + 1) % p.length][1] && q[1] < p[(i + p.length - 1) % p.length][1]).map(q => `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3.4" fill="${gem}" stroke="#050506" stroke-width="1.6"/>`).join(''); };
/** la roue-ballon du logo */
function wheel(cy: number, r: number, c: Pal, spokes: number) {
  const o = ngon(28, r, 60, cy), i = ngon(28, r * .8, 60, cy), hub = ngon(5, r * .33, 60, cy);
  const sp = Array.from({ length: spokes }, (_, k) => { const a = (-90 + k * 360 / spokes) * Math.PI / 180, X = Math.cos(a), Y = Math.sin(a), w = r * .075; return `<path d="${d([[60 + X * r * .2 - Y * w, cy + Y * r * .2 + X * w], [60 + X * r * .84 - Y * w, cy + Y * r * .84 + X * w], [60 + X * r * .84 + Y * w, cy + Y * r * .84 - X * w], [60 + X * r * .2 + Y * w, cy + Y * r * .2 - X * w]])}" fill="${tone(c, -Y * .7 - X * .35)}"/>`; }).join('');
  const pan = spokes === 5 ? Array.from({ length: 5 }, (_, k) => { const a = (-54 + k * 72) * Math.PI / 180, q = (R: number, s: number): P => [60 + Math.cos(a + s) * R * r, cy + Math.sin(a + s) * R * r]; return `<path d="${d([q(.56, 0), q(.7, .3), q(.82, .27), q(.82, -.27), q(.7, -.3)])}" fill="${tone(c, -Math.sin(a) * .7 - Math.cos(a) * .35)}"/>`; }).join('') : '';
  return `<circle cx="60" cy="${cy}" r="${f(r + 2.2)}" fill="#050506"/>` + bevel(o, i, c) + `<circle cx="60" cy="${cy}" r="${f(r * .8)}" fill="#0b0b0d"/>` + sp + pan + line(hub, 2) + bevel(hub, inset(hub, r * .13), c) + `<path d="${d(inset(hub, r * .13))}" fill="${c[0]}"/>`;
}
const BR: Pal = ['#ffd2a1', '#d98b4e', '#a85f2c', '#54290f'], AG: Pal = ['#ffffff', '#cdd5df', '#8f9bab', '#454e5c'], OR: Pal = ['#fff6b8', '#ffd400', '#d99a00', '#7a4a00'], PT: Pal = ['#e6fffb', '#7fe6dc', '#2fa79f', '#0d4f52'], DI: Pal = ['#f0f8ff', '#86c0ff', '#2f73f0', '#122c86'], CH: Pal = ['#f6e2ff', '#c77dff', '#8a35e0', '#3d0f75'], WH: Pal = ['#ffffff', '#fff3c9', '#ffc53d', '#c2410c'];
interface Tier { c: Pal; field: string; half: P[]; edge: number; cy: number; r: number; sp: number; back?: string; front?: string; pip: number }
const T: Tier[] = [
  { c: BR, field: '#2a1509', half: [[60, 17], [92, 28], [103, 60], [92, 92], [60, 103]], edge: 9, cy: 54, r: 22, sp: 3, pip: 88 },
  { c: AG, field: '#1b2029', half: [[60, 12], [74, 18], [100, 18], [100, 62], [88, 88], [60, 109]], edge: 9, cy: 52, r: 23, sp: 5, pip: 86 },
  { c: OR, field: '#241700', half: [[60, 20], [80, 14], [96, 22], [92, 62], [81, 88], [60, 108]], edge: 8, cy: 55, r: 21, sp: 5, pip: 87, back: blade(84, 72, 34, 8, 38, OR) + blade(86, 52, 32, 8, 46, OR) },
  { c: PT, field: '#042427', half: [[60, 8], [84, 24], [94, 50], [84, 84], [60, 112]], edge: 8.5, cy: 52, r: 20, sp: 5, pip: 84, back: blade(80, 84, 32, 7, 12, PT) + blade(84, 68, 36, 8, 28, PT) + blade(84, 48, 36, 8, 46, PT) },
  { c: DI, field: '#081640', half: [[60, 10], [82, 10], [101, 40], [60, 114]], edge: 8.5, cy: 43, r: 19, sp: 5, pip: 76, back: blade(76, 82, 34, 6.5, 6, DI, 0) + blade(84, 66, 34, 7.5, 24, DI, 0) + blade(90, 36, 27, 7, 52, DI, 0) },
  { c: CH, field: '#1d0638', half: [[60, 34], [78, 28], [94, 34], [90, 70], [78, 92], [60, 113]], edge: 7.5, cy: 62, r: 18.5, sp: 5, pip: 90, back: blade(80, 92, 32, 7, -4, CH) + blade(84, 80, 37, 8, 14, CH) + blade(86, 64, 37, 8.5, 32, CH) + blade(86, 48, 34, 8, 50, CH), front: crown([[60, 7], [68, 18], [81, 9], [78, 29]], OR, '#ffffff') },
  { c: OR, field: '#0a0a0b', half: [[60, 36], [76, 30], [93, 38], [88, 72], [76, 94], [60, 117]], edge: 7.5, cy: 63, r: 18.5, sp: 5, pip: 91, back: blade(78, 98, 30, 6.5, -16, WH) + blade(82, 90, 38, 7.5, 2, WH) + blade(84, 78, 39, 8.5, 19, WH) + blade(84, 64, 41, 9, 36, WH) + blade(82, 48, 42, 8.5, 54, WH), front: crown([[60, 1], [67, 14], [78, 4], [82, 16], [91, 13], [84, 32]], OR, '#ff5a1f') },
];
const OFF: Pal = ['#6a6a70', '#4b4b50', '#38383c', '#1d1d20'];
/** tier 0 à 6 (ou null : non classé), div 1 à 3 */
export function emblem(tier: number | null, div = 0) {
  const t = T[tier ?? 1], c = tier === null ? OFF : t.c, o = mir(t.half), i = inset(o, t.edge), pip = (x: number, on: boolean) => { const p: P[] = [[x, t.pip - 5.5], [x + 4.6, t.pip], [x, t.pip + 5.5], [x - 4.6, t.pip]]; return line(p, 2.4) + (on ? bevel(p, inset(p, 2.6), c) + `<path d="${d(inset(p, 2.6))}" fill="${c[0]}"/>` : `<path d="${d(p)}" fill="${mix(t.field, '#ffffff', .16)}"/>`); };
  return (tier === null ? '' : t.back ?? '') + line(o, 6) + bevel(o, i, c) + line(i, 1.6) + `<path d="${d(i)}" fill="${tier === null ? '#131315' : t.field}"/><path d="${d([...i.filter(p => p[0] <= 60)])}" fill="#fff" opacity=".07"/>`
    + wheel(t.cy, t.r, c, t.sp) + (tier === null ? '' : [-1, 0, 1].map(k => pip(60 + k * 11, k + 1 < div)).join('')) + (tier === null ? '' : t.front ?? '');
}
