import { useEffect, useRef, useState } from 'react';
import { db } from './engine';
/** habillage de Noël actif ? relu chaque seconde : le réglage peut changer */
export function useNoel() { const [on, set] = useState(() => !!window.DB && db().noel()); useEffect(() => { const f = () => set(!!window.DB && db().noel()); f(); const id = setInterval(f, 600); return () => clearInterval(id); }, []); useEffect(() => { document.getElementById('ui')!.toggleAttribute('data-xmas', on); }, [on]); return on; }
/** neige des menus : 90 flocons sur un canvas, sans capter la souris */
export function Snow() {
  const c = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const e = c.current!, g = e.getContext('2d')!; let id = 0, t0 = performance.now(); const fit = () => { e.width = innerWidth; e.height = innerHeight; }; fit(); addEventListener('resize', fit);
    const L = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() ** 3 * 7, v: .03 + Math.random() * .05, p: Math.random() * 7 })); g.lineCap = 'round';
    const f = (now: number) => { id = requestAnimationFrame(f); const dt = Math.min(.05, (now - t0) / 1000); t0 = now; const w = e.width, h = e.height, k = h / 720; g.clearRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#fff';
      for (const o of L) { o.y += o.v * dt * (1 + o.r * .2); if (o.y > 1.03) { o.y = -.03; o.x = Math.random(); } const x = (o.x + Math.sin(now / 2600 + o.p) * .012) * w, y = o.y * h, r = o.r * k; g.globalAlpha = o.r > 3.5 ? .75 : .55; if (o.r < 3.5) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); continue; } g.lineWidth = Math.max(1, r * .16); g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + now / 4000 + o.p, X = Math.cos(a), Y = Math.sin(a); g.moveTo(x, y); g.lineTo(x + X * r, y + Y * r); for (const s of [-.7, .7]) { g.moveTo(x + X * r * .55, y + Y * r * .55); g.lineTo(x + X * r * .55 + Math.cos(a + s) * r * .36, y + Y * r * .55 + Math.sin(a + s) * r * .36); } } g.stroke(); } };
    id = requestAnimationFrame(f); return () => { cancelAnimationFrame(id); removeEventListener('resize', fit); }; }, []);
  return <canvas ref={c} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 h-full w-full" />;
}
/** guirlande lumineuse : deux jeux d'ampoules qui se relaient doucement */
export const Garland = ({ className = '' }: { className?: string }) => <span aria-hidden="true" className={'garl pointer-events-none absolute z-[15] block ' + className}><i /><i /></span>;
