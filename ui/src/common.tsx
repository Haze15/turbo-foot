import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { db, RAR_COL, useEv, type Cat, type Rarity } from './engine';
import { t, num, type Key } from './i18n';
import { rankOf, TIERS } from './progress';
import { emblem } from './emblem';

/** emblème (la roue du fauteuil est un ballon) + nom, tracés à la main */
const LOGO = (id: string) => `<mask id="mdbl" maskUnits="userSpaceOnUse" x="-20" y="-30" width="220" height="190"><rect x="-20" y="-30" width="220" height="190" fill="#fff"/><circle cx="48" cy="98" r="53" fill="#000"/><path d="M92 22L62 18L30 34L37 48L66 36L84 40Z" fill="#000" stroke="#000" stroke-width="12"/><path d="M117 2L138 2L147 11L147 20L132 20L132 29L117 29L108 20L108 11Z" fill="#000" stroke="#000" stroke-width="12"/></mask><mask id="wdbl" maskUnits="userSpaceOnUse" x="-20" y="-30" width="220" height="190"><circle cx="48" cy="98" r="46" fill="#fff"/><path d="M48.0 82.0L63.2 93.1L57.4 110.9L38.6 110.9L32.8 93.1ZM48.0 70.0L59.3 67.0L61.3 61.4A39 39 0 0 0 34.7 61.4L36.7 67.0ZM74.6 89.3L81.0 99.2L87.0 99.4A39 39 0 0 0 78.7 74.0L74.0 77.7ZM64.5 120.7L57.1 129.7L58.7 135.5A39 39 0 0 0 80.3 119.8L75.4 116.5ZM31.5 120.7L20.6 116.5L15.7 119.8A39 39 0 0 0 37.3 135.5L38.9 129.7ZM21.4 89.3L22.0 77.7L17.3 74.0A39 39 0 0 0 9.0 99.4L15.0 99.2Z" fill="#000"/><path d="M48.0 84.0L48.0 68.0M61.3 93.7L76.5 88.7M56.2 109.3L65.6 122.3M39.8 109.3L30.4 122.3M34.7 93.7L19.5 88.7" stroke="#000" stroke-width="4.5"/><path d="M92 22L62 18L30 34L37 48L66 36L84 40Z" fill="#000" stroke="#000" stroke-width="12"/></mask><g fill="currentColor"><g mask="url(#mdbl)"><path d="M48 70L84 26L98 22L120 34L120 46L100 72Z"/><path d="M60 62L128 62L151 124L166 124L166 140L139 140L114 84L60 84Z"/></g><path d="M117 2L138 2L147 11L147 20L132 20L132 29L117 29L108 20L108 11ZM92 22L62 18L30 34L37 48L66 36L84 40Z"/><circle cx="48" cy="98" r="46" mask="url(#wdbl)"/></g><g transform="translate(200 40) skewX(-10)"><g fill="currentColor" fill-rule="evenodd"><path transform="translate(0 0)" d="M0 0L60 0L84 24L84 76L60 100L0 100ZM28 26L49 26L56 33L56 67L49 74L28 74Z"/><path transform="translate(92 0)" d="M0 0L28 0L28 100L0 100Z"/><path transform="translate(128 0)" d="M20 0L80 0L80 26L28 26L28 38L62 38L82 58L82 80L62 100L0 100L0 74L54 74L54 62L20 62L0 42L0 20Z"/><path transform="translate(218 0)" d="M0 0L62 0L81 19L81 40L72 49L84 61L84 80L64 100L0 100ZM28 24L53 24L53 39L28 39ZM28 61L56 61L56 76L28 76Z"/><path transform="translate(310 0)" d="M24 0L62 0L86 24L86 100L58 100L58 78L28 78L28 100L0 100L0 24ZM35 26L51 26L58 33L58 54L28 54L28 33Z"/><path transform="translate(404 0)" d="M0 0L28 0L28 74L70 74L70 100L0 100Z"/><path transform="translate(482 0)" d="M0 0L28 0L28 74L70 74L70 100L0 100Z"/><path transform="translate(560 0)" d="M0 0L76 0L76 25L28 25L28 38L68 38L68 62L28 62L28 75L76 75L76 100L0 100Z"/><path transform="translate(644 0)" d="M0 0L60 0L84 24L84 76L60 100L0 100ZM28 26L49 26L56 33L56 67L49 74L28 74Z"/></g></g>`.replace(/(id="|url\(#)([mw])dbl/g, `$1$2${id}`);
const HAT = '<g class="nhat"><path d="M106 6C104-14 92-30 72-32 84-40 122-40 146 0z" fill="#d8152f"/><path d="M118-6C112-22 100-32 84-34 106-38 130-24 146 0z" fill="#a80d22"/><path d="M100 10Q98 0 108 0L144-6Q154-6 154 2T146 10L110 16Q102 17 100 10z" fill="#fff"/><circle cx="70" cy="-28" r="9" fill="#fff"/></g>';
export const Logo = ({ h, className = '' }: { h: string; className?: string }) => {
  const id = useId().replace(/\W/g, '');
  return <svg viewBox="0 0 930 146" role="img" aria-label="Disballed" className={className} style={{ height: h, overflow: 'visible' }} dangerouslySetInnerHTML={{ __html: LOGO(id) + HAT }} />;
};
/** main = l'action de l'écran (une seule par écran), sinon contour */
export function Btn({ main, sm, className = '', children, ...p }: { main?: boolean; sm?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...p} className={`inline-flex items-center justify-center gap-2.5 whitespace-nowrap font-cond font-extrabold uppercase leading-none transition-colors duration-100 active:translate-y-px disabled:bg-iron disabled:text-mute ${sm ? 'h-10 px-4 text-lg' : 'h-14 px-7 text-2xl'} ${main ? 'bg-yl text-ink hover:bg-white' : 'bg-steel text-white hover:bg-white hover:text-ink'} ${className}`}>{children}</button>;
}
export const H = ({ children, className = '' }: { children: ReactNode; className?: string }) => <h2 className={'font-cond text-xl font-extrabold uppercase leading-none ' + className}>{children}</h2>;
export const Bar = ({ v, className = '' }: { v: number; className?: string }) => <span className={'block h-1 bg-iron ' + className}><span className="block h-full bg-yl transition-[width] duration-700 ease-ui" style={{ width: Math.min(100, Math.max(0, v * 100)) + '%' }} /></span>;
/** titre d'écran avec retour, toujours au même endroit */
export function Head({ title, back, children }: { title: string; back: () => void; children?: ReactNode }) {
  return <header className="flex h-16 shrink-0 items-center gap-6 pr-12">
    <button onClick={back} aria-label={t('back')} className="grid h-16 w-16 place-items-center bg-ink text-white transition-colors hover:bg-yl hover:text-ink"><ArrowLeft size="1.6rem" strokeWidth={2.5} /></button>
    <h1 className="font-cond text-[2.6rem] font-extrabold uppercase leading-none">{title}</h1>{children}
  </header>;
}
/** emblème de rang ; null = non classé */
export function Rank({ mmr, size = 2.75 }: { mmr: number | null; size?: number }) {
  const r = mmr === null ? null : rankOf(mmr);
  return <svg viewBox="-6 -6 132 132" className="shrink-0" style={{ width: size + 'rem', height: size + 'rem' }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: emblem(r && r.tier, r ? r.div : 0) }} />;
}
export const rankName = (mmr: number) => { const r = rankOf(mmr); return TIERS[r.tier][document.documentElement.lang === 'fr' ? 0 : 1] + ' ' + 'I'.repeat(r.div); };
/** rareté : couleur + nombre de traits, lisible sans distinguer les couleurs */
export function Rare({ r, label }: { r: Rarity; label?: boolean }) {
  return <span className="inline-flex items-center gap-1.5" title={t(('r' + r) as Key)}><span className="inline-flex gap-0.5">{[0, 1, 2, 3].map(i => <i key={i} className="block h-1 w-2.5" style={{ background: i <= r ? RAR_COL[r] : '#3d3d40' }} />)}</span>{label && <span className="text-[.8rem] font-semibold" style={{ color: RAR_COL[r] }}>{t(('r' + r) as Key)}</span>}</span>;
}
export function Thumb({ cat, v, className = '' }: { cat: Cat; v: string; className?: string }) {
  const [src, set] = useState('');
  useEffect(() => { let on = true; if (cat === 'paint') return; if (v === 'custom') { set(db().customTurbo() ?? ''); return; } db().thumb(cat, v).then(s => on && set(s)); return () => { on = false; }; }, [cat, v]);
  if (cat === 'paint') return <span className={'block ' + className} style={{ background: db().paint(v) }} />;
  return <span className={'block overflow-hidden bg-[#262629] ' + className}>{src && <img src={src} alt="" className={'fade h-full w-full ' + (v === 'custom' ? 'object-contain p-2' : 'object-cover')} />}</span>;
}
/** zone vide au-dessus de la scène 3D : glisser fait tourner le fauteuil */
export function Stage({ className = '' }: { className?: string }) {
  const x = useRef<number | null>(null);
  return <div className={'hit cursor-grab touch-none active:cursor-grabbing ' + className} aria-hidden="true" onPointerDown={e => { x.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={e => { if (x.current !== null) { db().drag((e.clientX - x.current) * .009); x.current = e.clientX; } }} onPointerUp={() => { x.current = null; }} onPointerCancel={() => { x.current = null; }} />;
}
/** choix exclusif : segments collés */
export function Seg<V extends string | number>({ opts, v, on, label }: { opts: [V, string][]; v: V; on: (v: V) => void; label: string }) {
  return <div role="radiogroup" aria-label={label} className="flex gap-px">{opts.map(([k, n]) => <button key={k} role="radio" aria-checked={k === v} onClick={() => on(k)} className={`h-11 flex-1 whitespace-nowrap px-4 text-center font-cond text-lg font-extrabold leading-none transition-colors ${k === v ? 'bg-yl text-ink' : 'bg-steel text-white hover:bg-iron'}`}>{n}</button>)}</div>;
}
export function useCr() { const [w, set] = useState(() => db().wallet()); useEffect(() => { const id = setInterval(() => set(o => { const n = db().wallet(); return JSON.stringify(n) === JSON.stringify(o) ? o : n; }), 200); return () => clearInterval(id); }, []); return w; }
export const Cr = ({ n, className = '' }: { n: number; className?: string }) => <span className={'inline-flex items-center gap-1.5 ' + className}><i className="block h-[.62em] w-[.62em] rounded-full border-[.16em] border-current" style={{ borderStyle: 'solid', borderColor: 'currentColor' }} />{num(n)}</span>;
export function useTick(ms = 1000) { const [, s] = useState(0); useEffect(() => { const id = setInterval(() => s(n => n + 1), ms); return () => clearInterval(id); }, [ms]); }
export const hms = (s: number) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0')).join(':');
export function useBack(fn: () => void) { const r = useRef(fn); r.current = fn; useEv('back', () => { if (!db().cineStop()) r.current(); }); useEffect(() => { const h = (e: KeyboardEvent) => { if (e.code === 'Escape' && !e.defaultPrevented && !db().cineStop()) r.current(); }; addEventListener('keydown', h); return () => removeEventListener('keydown', h); }, []); }
