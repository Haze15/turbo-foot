import { useEffect, useState } from 'react';
import { Bell, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { db, useEv } from './engine';
import { t, num, act, useLang, type Key } from './i18n';
import { CH, eventMode, PLACE, progress, readNotes, roll, season, seasonDays, TIER_CR, untilMidnight, useProgress, XP_LVL, XP_TIER, type Note } from './progress';
import { Bar, Cr, H, hms, Logo, Rank, rankName, Stage, useBack, useCr, useTick } from './common';
export type Go = (s: string) => void;
const NAV: [string, Key][] = [['play', 'play'], ['garage', 'garage'], ['custom', 'customize'], ['cup', 'tournaments'], ['shop', 'shop'], ['settings', 'settings']];

function noteText(n: Note) {
  const fr = document.documentElement.lang === 'fr';
  if (n.k === 'ch') { const c = CH[n.v as keyof typeof CH]; return c ? [(fr ? 'Défi terminé : ' : 'Challenge complete: ') + c[fr ? 'fr' : 'en'], `+${c.cr} ${t('credits')}`] : ['', '']; }
  if (n.k === 'lvl') return [(fr ? 'Niveau ' : 'Level ') + n.v, fr ? 'Continue de jouer pour monter encore.' : 'Keep playing to climb further.'];
  if (n.k === 'tier') return [(fr ? 'Palier de saison ' : 'Season tier ') + n.v, `+${TIER_CR} ${t('credits')}`];
  if (n.k === 'rank') return [(fr ? 'Nouveau rang : ' : 'New rank: ') + rankName(260 + +n.v * 50), t('rankTxt')];
  return [t('tWon'), t('tBig')];
}
export function TopBar({ go }: { go: Go }) {
  const p = useProgress(), w = useCr(), [open, setOpen] = useState(false), un = p.notes.filter(n => !n.read).length, lvl = Math.floor(p.xp / XP_LVL) + 1, inL = p.xp % XP_LVL, ranked = p.ranked >= PLACE;
  useEffect(() => { if (open) readNotes(); }, [open]);
  return <header className="relative z-10 flex h-16 shrink-0 items-stretch bg-ink">
    <button onClick={() => go('home')} aria-label={t('toMenu')} className="flex items-center px-12 text-yl hover:text-white"><Logo h="2.6rem" /></button>
    <span className="flex-1" />
    <button onClick={() => go('profile')} className="group flex w-[17rem] items-center gap-4 px-5 transition-colors hover:bg-steel">
      <span className="grid h-10 w-10 shrink-0 place-items-center bg-yl font-cond text-2xl font-extrabold leading-none text-ink" title={t('level')}>{lvl}</span>
      <span className="min-w-0 flex-1"><span className="flex items-baseline justify-between gap-3"><b className="truncate font-cond text-xl font-extrabold leading-none">{db().name() || t('player')}</b><span className="shrink-0 text-xs text-mute">{inL} / {XP_LVL} XP</span></span><Bar v={inL / XP_LVL} className="mt-2" /></span>
    </button>
    <button onClick={() => go('ranked')} className="flex items-center gap-3 px-5 transition-colors hover:bg-steel"><Rank mmr={ranked ? p.mmr : null} /><span className="font-cond text-lg font-extrabold leading-none">{ranked ? rankName(p.mmr) : t('unranked')}{!ranked && <small className="mt-1 block font-text text-xs font-normal text-mute">{PLACE - p.ranked} {t('placement')}</small>}</span></button>
    <button onClick={() => go('shop')} className="flex items-center px-5 font-cond text-xl font-extrabold text-yl transition-colors hover:bg-steel"><Cr n={w.cr} /></button>
    <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`${t('notifs')} (${un})`} className={`relative grid w-16 place-items-center transition-colors ${open ? 'bg-steel' : 'hover:bg-steel'}`}><Bell size="1.35rem" />{un > 0 && <span className="absolute right-3 top-3 grid h-5 min-w-5 place-items-center bg-yl px-1 text-xs font-semibold leading-none text-ink">{un}</span>}</button>
    {open && <div className="scr absolute right-0 top-16 w-[24rem] bg-ink">
      <H className="border-b border-iron px-5 py-4">{t('notifs')}</H>
      <ul className="scroll max-h-[22rem]">{p.notes.length === 0 && <li className="px-5 py-5 text-sm text-mute">{t('noNotif')}</li>}{p.notes.map((n, i) => { const [a, b] = noteText(n); return <li key={i} className="border-b border-steel px-5 py-3.5"><b className="block font-semibold leading-snug">{a}</b><span className="mt-0.5 flex justify-between text-sm text-mute"><span>{b}</span><time>{new Date(n.at).toLocaleDateString(document.documentElement.lang, { day: 'numeric', month: 'short' })}</time></span></li>; })}</ul>
    </div>}
  </header>;
}
interface NewsItem { d: string; fr: [string, string]; en: [string, string]; go: string }
const NEWS: NewsItem[] = [
  { d: '2026-12-24', fr: ['Buts et ralentis', "L'explosion se vit depuis ton fauteuil. Le ralenti montre le buteur, la passe et la vitesse du tir."], en: ['Goals and replays', 'Watch the explosion from your own seat. The replay shows scorer, assist and shot speed.'], go: 'play' },
  { d: '2026-12-27', fr: ['Nouveaux persos, nouveaux karts', 'Les 15 karts et tous les athlètes sont refaits. Balle, sauts, saltos et caméra revus.'], en: ['New athletes, new karts', 'All 15 karts and every athlete rebuilt. Ball, jumps, flips and camera reworked.'], go: 'custom' },
  { d: '2026-12-27', fr: ['Six thèmes au choix', 'Halloween, plage, cerisiers, espace, nouvel an, Noël : dans Réglages, Image.'], en: ['Six themes to pick from', 'Halloween, beach, cherry blossom, space, New Year, Christmas: in Settings, Video.'], go: 'settings' },
  { d: '2026-12-24', fr: ['Garage refait', '8 nouveaux véhicules, 12 nouvelles têtes, 6 jantes, et tous les anciens modèles redessinés.'], en: ['Garage rebuilt', '8 new vehicles, 12 new heads, 6 rims, and every older model redrawn.'], go: 'shop' },
  { d: '2026-12-24', fr: ['28 explosions de but', 'Kraken, train fou, minuit, pop-corn, et les 7 anciennes entièrement refaites.'], en: ['28 goal explosions', 'Kraken, runaway train, midnight, popcorn, and the 7 classics fully remade.'], go: 'box' },
  { d: '2026-12-23', fr: ['Caisses et 16 explosions', 'Trou noir, volcan, dragon, améthyste : la map entière y passe.'], en: ['Crates and 16 explosions', 'Black hole, volcano, dragon, amethyst: the whole map goes with it.'], go: 'box' },
  { d: '2026-12-22', fr: ['Stade reconstruit', 'Tribunes sur deux étages, public animé, écrans géants avec le score du match.'], en: ['Stadium rebuilt', 'Two-tier stands, a live crowd and giant screens showing the match score.'], go: 'play' },
  { d: '2026-12-22', fr: ['Tournois', 'Huit équipes, trois tours, 500 crédits pour le titre.'], en: ['Tournaments', 'Eight teams, three rounds, 500 credits for the title.'], go: 'cup' },
  { d: '2026-12-21', fr: ['Vue de côté', 'Un nouveau mode en deux dimensions, jouable de 1v1 à 3v3.'], en: ['Side view', 'A new two-dimensional mode, playable from 1v1 to 3v3.'], go: 'play' },
  { d: '2026-12-21', fr: ['Turbo personnalisé', "Importe ton image, elle sort du pot d'échappement."], en: ['Custom boost', 'Import an image and it streams out of your exhaust.'], go: 'custom' },
];
function News({ go }: { go: Go }) {
  const fr = useLang() === 'fr', ev = eventMode() as Key, all = [{ d: '', a: `${t('event')}${fr ? ' :' : ':'} ${t(ev)}`, b: t('eventTxt'), go: 'play' }, ...NEWS.map(n => ({ d: n.d, a: n[fr ? 'fr' : 'en'][0], b: n[fr ? 'fr' : 'en'][1], go: n.go }))], [i, set] = useState(0), [hold, setHold] = useState(false), n = all[i];
  useEffect(() => { if (hold) return; const id = setInterval(() => set(x => (x + 1) % all.length), 8000); return () => clearInterval(id); }, [hold, all.length]);
  const st = (k: number) => { setHold(true); set((i + k + all.length) % all.length); };
  return <section className="flex min-w-0 flex-1 flex-col pl-8" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
    <div className="flex items-center justify-between"><H>{t('news')}</H><span className="flex items-center gap-1 text-sm text-mute"><button aria-label="‹" onClick={() => st(-1)} className="grid h-7 w-7 place-items-center hover:text-white"><ChevronLeft size="1.2rem" /></button>{i + 1} / {all.length}<button aria-label="›" onClick={() => st(1)} className="grid h-7 w-7 place-items-center hover:text-white"><ChevronRight size="1.2rem" /></button></span></div>
    <button key={i} onClick={() => go(n.go)} className="fade group mt-2 block flex-1"><b className="block font-cond text-2xl font-extrabold leading-tight group-hover:text-yl">{n.a}</b><span className="mt-1 block text-[.95rem] leading-snug text-[#d0d0d3]">{n.b}</span>{n.d && <time className="mt-1.5 block text-sm text-mute">{new Date(n.d + 'T12:00').toLocaleDateString(document.documentElement.lang, { day: 'numeric', month: 'long' })}</time>}</button>
  </section>;
}
export function Challenges() {
  const p = useProgress(), fr = useLang() === 'fr'; useTick();
  return <><div className="flex items-baseline justify-between"><H>{t('daily')}</H><span className="text-sm tabular-nums text-mute">{t('newIn')} {hms(untilMidnight())}</span></div>
    <ul className="mt-3 grid gap-2.5">{p.ch.map(c => { const d = CH[c.id]; return <li key={c.id}><span className="flex items-baseline justify-between gap-4 text-[.95rem] leading-tight"><span className={c.ok ? 'text-mute' : ''}>{d[fr ? 'fr' : 'en']}</span><span className="shrink-0 tabular-nums text-sm text-mute">{c.ok ? <span className="inline-flex items-center gap-1 text-yl"><Check size=".95rem" strokeWidth={3} />{t('done')}</span> : <>{Math.floor(c.n)} / {d.n}<span className="ml-3 font-semibold text-yl"><Cr n={d.cr} /></span></>}</span></span><Bar v={c.n / d.n} className="mt-1.5" /></li>; })}</ul></>;
}
export function Home({ go, first }: { go: Go; first: string }) {
  const p = useProgress(), s = season(p), tier = Math.floor(s.xp / XP_TIER), left = seasonDays(), [sel, setSel] = useState(first);
  useEffect(() => { roll(); db().view('home'); setTimeout(() => db().focusFirst(), 60); }, []);
  return <div data-nav className="pointer-events-none flex h-full flex-col">
    <TopBarHit><TopBar go={go} /></TopBarHit>
    <div className="relative min-h-0 flex-1">
      <Stage className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-[34rem] bg-[linear-gradient(90deg,#000d_0,#000a_45%,#0000)]" />
      <nav aria-label="Menu" className="scr absolute left-0 top-1/2 -translate-y-1/2 py-4"><ul>{NAV.map(([k, n], i) => { const on = sel === k; return <li key={k}><button onMouseEnter={() => { if (sel !== k) { setSel(k); db().ui('uiOver'); } }} onFocus={() => setSel(k)} onClick={() => go(k)} className={`hit block w-[23rem] py-2 pl-12 font-cond font-extrabold uppercase leading-none transition-[padding,background-color,color] duration-150 ease-ui ${i === 0 ? 'text-[4.6rem]' : 'text-[2.7rem]'} ${on ? 'bg-yl pl-14 text-ink' : 'text-white'}`}>{t(n)}</button></li>; })}</ul></nav>
    </div>
    <footer className="hit scr cap relative flex h-[11.5rem] shrink-0 items-stretch bg-ink px-12 py-5">
      <section className="flex w-[19rem] shrink-0 flex-col pr-8"><div className="flex items-baseline justify-between"><H>{t('season')} {new Date().toLocaleDateString(document.documentElement.lang, { month: 'long' })}</H><span className="text-sm text-mute">{left > 0 ? `${left} ${t('daysLeft')}` : t('lastDay')}</span></div>
        <div className="mt-3 flex items-end justify-between"><b className="font-cond text-[2.6rem] font-extrabold leading-none">{t('tier')} {tier}</b><span className="text-sm text-mute">{s.xp % XP_TIER} / {XP_TIER} XP</span></div><Bar v={(s.xp % XP_TIER) / XP_TIER} className="mt-2" />
        <p className="mt-2.5 flex justify-between text-sm text-mute"><span>{t('nextTier')}</span><span className="font-semibold text-yl"><Cr n={TIER_CR} /></span></p></section>
      <section className="w-[27rem] shrink-0 border-x border-iron px-8" style={{ borderTopWidth: 0, borderBottomWidth: 0 }}><Challenges /></section>
      <News go={go} />
    </footer>
  </div>;
}
export const TopBarHit = ({ children }: { children: React.ReactNode }) => <div className="hit contents [&>*]:pointer-events-auto">{children}</div>;

export function Profile({ go }: { go: Go }) {
  const p = useProgress(), w = useCr(), s = season(p), l = db().learned(), [n, setN] = useState(db().name()), ranked = p.ranked >= PLACE, [, re] = useState(0);
  useBack(() => go('home')); useEffect(() => { db().view('custom'); }, []);
  const Row = ({ a, b }: { a: string; b: string }) => <div className="flex justify-between border-b border-steel py-2.5 text-[.95rem]"><dt className="text-mute">{a}</dt><dd className="font-semibold">{b}</dd></div>;
  return <div data-nav className="flex h-full bg-[linear-gradient(90deg,#000f_0,#000e_62%,#0000)]"><div className="scroll flex h-full w-[52rem] flex-col">
    <div className="flex items-center pl-0"><button onClick={() => go('home')} aria-label={t('back')} className="grid h-16 w-16 place-items-center hover:bg-yl hover:text-ink"><ChevronLeft size="1.8rem" strokeWidth={2.5} /></button><h1 className="pl-6 font-cond text-[2.6rem] font-extrabold uppercase leading-none">{t('profile')}</h1></div>
    <div className="scr grid grid-cols-2 gap-x-12 gap-y-9 py-8 pl-[5.5rem] pr-6">
      <label className="block"><span className="text-sm text-mute">{t('yourName')}</span><input value={n} maxLength={14} placeholder={t('player')} onChange={e => { setN(e.target.value); db().name(e.target.value); }} className="mt-1 w-full !border-b-2 !border-solid !border-line bg-transparent pb-1 font-cond !text-[2rem] font-extrabold leading-tight outline-none focus:!border-yl" style={{ borderWidth: '0 0 2px' }} /></label>
      <div className="flex items-center gap-5"><Rank mmr={ranked ? p.mmr : null} size={6.5} /><div><b className="block font-cond text-3xl font-extrabold leading-none">{ranked ? rankName(p.mmr) : t('unranked')}</b><span className="mt-1.5 block text-sm leading-snug text-mute">{ranked ? t('rankTxt') : `${PLACE - p.ranked} ${t('placement')}`}</span></div></div>
      <section><H>{t('season')}</H><dl className="mt-2"><Row a={t('matches')} b={num(s.m)} /><Row a={t('wins')} b={num(s.w)} /><Row a={t('goals')} b={num(s.g)} /><Row a="XP" b={num(s.xp)} /></dl></section>
      <section><H>{t('career')}</H><dl className="mt-2"><Row a={t('matches')} b={num(w.stats.m)} /><Row a={t('wins')} b={num(w.stats.w)} /><Row a={t('goals')} b={num(w.stats.g)} /><Row a={t('earned')} b={num(w.stats.earned)} /></dl></section>
      <section className="col-span-2"><H>{t('learned')}</H>{l.games === 0 ? <p className="mt-3 text-mute">{t('noData')}</p> : <><dl className="mt-2 grid grid-cols-2 gap-x-12"><Row a={t('lGames')} b={num(l.games)} /><Row a={t('lSide')} b={l.side < 0 ? t('noData') : t((['left', 'mid', 'right'] as Key[])[l.side])} /><Row a={t('lDist')} b={l.dist === null ? t('noData') : l.dist + ' m'} /><Row a={t('lAir')} b={l.air === null ? t('noData') : l.air + ' %'} /></dl><button className="mt-4 text-sm font-semibold underline underline-offset-4 hover:text-yl" onClick={() => { db().forget(); re(x => x + 1); }}>{t('forget')}</button></>}</section>
    </div></div></div>;
}
/** aide manette, seulement quand une manette est utilisée */
export function PadHints({ tabs }: { tabs?: boolean }) { const [on, set] = useState(false); useEffect(() => { const id = setInterval(() => set(!!document.querySelector('#ui .gpfocus')), 300); return () => clearInterval(id); }, []); if (!on) return null;
  const G = ({ i, s }: { i: number[]; s: string }) => <span className="flex items-center gap-1.5">{i.map(k => <span key={k} dangerouslySetInnerHTML={{ __html: db().glyph(k) }} />)}{s}</span>;
  return <div className="fixed bottom-0 right-0 z-20 flex gap-5 bg-ink px-5 py-2.5 text-sm font-semibold"><G i={[0]} s={t('select')} /><G i={[1]} s={t('back')} />{tabs && <G i={[4, 5]} s={t('category')} />}</div>; }
export { act, progress, useEv };
