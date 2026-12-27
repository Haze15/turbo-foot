import { useEffect, useRef, useState } from 'react';
import { db } from './engine';
/** thème choisi dans les réglages, relu souvent : il peut changer pendant qu'on regarde le menu */
export function useTheme() { const [th, set] = useState(() => (window.DB ? db().theme() : 'none')); useEffect(() => { const f = () => set(window.DB ? db().theme() : 'none'); f(); const id = setInterval(f, 300); return () => clearInterval(id); }, []); useEffect(() => { const e = document.getElementById('ui')!; e.toggleAttribute('data-xmas', th === 'noel'); e.dataset.theme = th; }, [th]); return th; }
type P = { x: number; y: number; r: number; v: number; p: number; i: number };
type G = CanvasRenderingContext2D;
/** ce qui tombe (ou monte) dans les menus : dessin d'une pièce de rayon r, déjà centrée ; v = sens et vitesse */
const PIECE: Record<string, { n: number; v: number; d: (g: G, o: P, r: number, t: number) => void }> = {
  noel: { n: 90, v: 1, d: (g, o, r, t) => { g.strokeStyle = g.fillStyle = '#fff'; g.globalAlpha = .7; if (o.r < 3.5) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); return; } g.lineWidth = Math.max(1, r * .16); g.rotate(t / 4 + o.p); g.beginPath(); for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.moveTo(0, 0); g.lineTo(r, 0); g.moveTo(r * .55, 0); g.lineTo(r * .84, r * .24); g.moveTo(r * .55, 0); g.lineTo(r * .84, -r * .24); } g.stroke(); } },
  halloween: { n: 34, v: .8, d: (g, o, r, t) => { r = r * 1.7 + 5; if (o.i % 3) { g.rotate(t * .9 + o.p); g.globalAlpha = .75; g.fillStyle = ['#ff7a14', '#c84a10', '#ffb02e'][o.i % 3]; g.beginPath(); g.ellipse(0, 0, r * .75, r * .36, 0, 0, 7); g.fill(); return; } const f = Math.sin(t * 11 + o.p) * r * .5; g.globalAlpha = .9; g.fillStyle = '#6a3ab8'; g.beginPath(); g.moveTo(0, r * .3); g.quadraticCurveTo(r * .5, -f * .4, r * 1.7, -r * .5 + f); g.quadraticCurveTo(r * 1.1, r * .3 + f * .3, r * .5, r * .3); g.lineTo(0, r * .7); g.lineTo(-r * .5, r * .3); g.quadraticCurveTo(-r * 1.1, r * .3 + f * .3, -r * 1.7, -r * .5 + f); g.quadraticCurveTo(-r * .5, -f * .4, 0, r * .3); g.fill(); } },
  ete: { n: 34, v: -.8, d: (g, o, r) => { r = r * 2.2 + 5; g.globalAlpha = .55; g.strokeStyle = '#bff0ff'; g.lineWidth = Math.max(1.2, r * .09); g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.globalAlpha = .1; g.fillStyle = '#8fe0ff'; g.fill(); g.globalAlpha = .85; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-r * .4, -r * .42, r * .22, r * .13, -.7, 0, 7); g.fill(); } },
  sakura: { n: 60, v: .8, d: (g, o, r, t) => { r = r * 1.2 + 3.5; g.rotate(o.p + Math.sin(t * 1.3 + o.p) * 1.2); g.scale(1, .45 + .5 * Math.abs(Math.sin(t * .9 + o.p))); g.globalAlpha = .85; g.fillStyle = o.i % 3 ? '#ffb0d2' : '#ffd9e9'; g.beginPath(); g.moveTo(0, r); g.bezierCurveTo(r * 1.1, r * .3, r * .8, -r, r * .16, -r * .8); g.lineTo(0, -r * .55); g.lineTo(-r * .16, -r * .8); g.bezierCurveTo(-r * .8, -r, -r * 1.1, r * .3, 0, r); g.fill(); } },
  espace: { n: 110, v: .12, d: (g, o, r, t) => { g.globalAlpha = .45 + .35 * Math.sin(t * .8 + o.p * 3); g.fillStyle = ['#fff', '#a8d8ff', '#d8b8ff'][o.i % 3]; r = r * .45 + .6; if (r < 2.4) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); return; } g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * .35 : r * 2; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); } },
  fete: { n: 80, v: 1.2, d: (g, o, r, t) => { r = r * .8 + 3; g.rotate(o.p + t * .8); g.scale(1, Math.cos(t * 3 + o.p)); g.globalAlpha = .9; g.fillStyle = ['#ffd400', '#fff', '#ff4a7a', '#2ac8e8', '#9a5aff'][o.i % 5]; g.fillRect(-r, -r * .5, r * 2, r); } },
};
export function Fall({ th }: { th: string }) {
  const c = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const K = PIECE[th]; if (!K || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const e = c.current!, g = e.getContext('2d')!; let id = 0, t0 = performance.now(); const fit = () => { e.width = innerWidth; e.height = innerHeight; }; fit(); addEventListener('resize', fit);
    const L: P[] = Array.from({ length: K.n }, (_, i) => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() ** 3 * 7, v: .03 + Math.random() * .05, p: Math.random() * 7, i }));
    const f = (now: number) => { id = requestAnimationFrame(f); const dt = Math.min(.05, (now - t0) / 1000); t0 = now; const w = e.width, h = e.height, k = h / 720; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = 'round';
      for (const o of L) { o.y += o.v * dt * (1 + o.r * .2) * K.v; if (o.y > 1.05 || o.y < -.05) { o.y = K.v > 0 ? -.04 : 1.04; o.x = Math.random(); } g.setTransform(1, 0, 0, 1, (o.x + Math.sin(now / 2600 + o.p) * .012) * w, o.y * h); K.d(g, o, o.r * k, now / 1000); } };
    id = requestAnimationFrame(f); return () => { cancelAnimationFrame(id); removeEventListener('resize', fit); }; }, [th]);
  return <canvas ref={c} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 h-full w-full" />;
}
/** guirlande lumineuse : deux jeux d'ampoules qui se relaient doucement */
export const Garland = ({ className = '' }: { className?: string }) => <span aria-hidden="true" className={'garl pointer-events-none absolute z-[15] block ' + className}><i /><i /></span>;
