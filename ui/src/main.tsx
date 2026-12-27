import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { RotateCw } from 'lucide-react';
import './styles.css';
import { db, useEv, type Cat, type MatchEnd, type PlayOpts } from './engine';
import { CH, cupLive, cupResult, newMatch, onEvent, onMatch, roll, type ChId } from './progress';
import { t, msg, useLang, act, type Key } from './i18n';
import { Bar, Btn, Logo } from './common';
import { Home, PadHints, Profile } from './menu';
import { CupScreen, Play } from './play';
import { Box, Customize, Garage, Shop } from './garage';
import { Settings } from './settings';
import { Hud } from './hud';
import { Ranked } from './ranked';
import { Garland, Fall, useTheme } from './noel';
function Toasts() { const [l, set] = useState<{ id: number; a: string; b?: string }[]>([]), n = useRef(0); const push = (a: string, b?: string) => { const id = ++n.current; set(x => [...x, { id, a, b }].slice(-3)); setTimeout(() => set(x => x.filter(y => y.id !== id)), 2600); };
  useEv<string>('toast', s => push(msg(s))); useEv<ChId>('challenge', i => push(CH[i][document.documentElement.lang === 'fr' ? 'fr' : 'en'], `${t('done')}, +${CH[i].cr} ${t('credits')}`));
  return <div role="status" className="absolute bottom-[13.5rem] left-0 z-30 grid justify-items-start gap-1.5">{l.map(x => <div key={x.id} className="wipe bg-white px-6 py-2.5 text-ink"><b className="block font-cond text-xl font-extrabold leading-tight">{x.a}</b>{x.b && <span className="block text-sm font-semibold">{x.b}</span>}</div>)}</div>; }
/** écran de lancement d'un match : arène, format et une commande utile */
function Launch({ o }: { o: PlayOpts }) { const art = o.kind === 'solo' ? 'training' : o.kind === 'private' ? 'private' : ({ 1: 'duel', 2: 'doubles', 3: 'standard' } as Record<number, string>)[o.size], tips = ['roll', 'ballcam', 'rear', 'board'], a = tips[new Date().getSeconds() % tips.length];
  return <div className="hit fade absolute inset-0 z-40 bg-ink"><img src={db().art(o.mode === 'classic' ? art : o.mode)} alt="" className="absolute right-0 top-0 h-full w-[62%] object-cover object-[50%_22%]" /><span className="absolute inset-0 bg-[linear-gradient(90deg,#000_38%,#0000_75%)]" /><div className="absolute bottom-16 left-16"><p className="text-xl font-semibold text-yl">{t(o.mode as Key)}</p><h1 className="mt-1 font-cond text-[7rem] font-extrabold leading-[.85]">{o.kind === 'solo' ? t('mTrain') : `${o.size}v${o.size}`}</h1><p className="mt-3 font-cond text-3xl font-extrabold">{t(o.map as Key)}</p><p className="mt-8 flex items-center gap-3 text-mute"><b className="bg-steel px-2.5 py-1 font-cond text-lg font-extrabold leading-none text-white">{db().key(a)}</b>{act(a)}</p></div></div>; }
function App() {
  useLang(); const [load, setLoad] = useState(0), [ready, setReady] = useState(false), [on, setOn] = useState(false), [scr, setScr] = useState(() => sessionStorage.getItem('ui-screen') || 'home'), [cat, setCat] = useState<Cat | undefined>(), [match, setMatch] = useState(false), [lo, setLo] = useState<PlayOpts | null>(null), [left, setLeft] = useState(false), [cine, setCine] = useState(false), last = useRef('play');
  useEffect(() => { let dead = false; const boot = () => { roll(); void db().boot(p => { if (!dead) setLoad(p); }).then(() => { if (dead) return; setReady(true); setOn(db().started()); if (db().urlCode && db().started()) setScr('play'); }); }; if (window.DB) boot(); else addEventListener('db-engine', boot, { once: true }); return () => { dead = true; }; }, []);
  const go = (s: string, c?: Cat) => { setCat(c); if (s !== 'home') last.current = s === 'profile' ? last.current : s === 'ranked' ? 'play' : s; setScr(s); };
  useEffect(() => { try { sessionStorage.setItem('ui-screen', ['play', 'cup', 'ranked'].includes(scr) ? scr : 'home'); } catch { /* idem */ } }, [scr]);
  useEv('started', () => { setOn(true); if (db().urlCode) setScr('play'); }); useEv('enter', () => { newMatch(); setMatch(true); setTimeout(() => setLo(null), 900); }); useEv('hostleft', () => setLeft(true));
  useEv<string>('ev', onEvent); useEv<MatchEnd>('match', m => { onMatch(m); cupResult(m); });
  useEv<boolean>('cine', setCine);
  const launch = (o: PlayOpts) => { try { sessionStorage.setItem('ui-cup', o.opps ? '1' : ''); sessionStorage.setItem('ui-screen', o.opps ? 'cup' : 'home'); } catch { /* idem */ } if (!o.opps) cupLive(false); if (o.kind === 'online') { db().play(o); return; } setLo(o); setTimeout(() => db().play(o), 650); };
  useEffect(() => { const h = (e: KeyboardEvent) => { if (!on || (match && !document.querySelector('#ui [data-nav]'))) return; const k = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.code], el = document.activeElement; if (!k || (el instanceof HTMLInputElement && (el.type !== 'range' || k[0]))) return; e.preventDefault(); db().move(k[0], k[1]); }; addEventListener('keydown', h); return () => removeEventListener('keydown', h); }, [on, match]);
  useEffect(() => { document.getElementById('ui')!.dataset.screen = !ready ? 'loading' : !on ? 'title' : match ? 'match' : scr; if (ready && !on) db().view('title'); }, [ready, on, match, scr]);
  const th = useTheme(), noel = th === 'noel';
  if (!ready) return <div className="hit absolute inset-0 flex flex-col justify-end bg-ink p-16 text-yl"><Logo h="5.55rem" className="self-start" /><div className="mt-10 w-[36rem]"><Bar v={load} className="!h-1.5" /><p className="mt-3 flex justify-between text-sm text-mute"><span>{t('loading')}</span><span className="tabular-nums">{Math.round(load * 100)} %</span></p></div></div>;
  return <>
    {!on && <button className="hit fade absolute inset-0 !text-center" onClick={() => db().start()}><span className="absolute inset-x-0 top-0 h-[60%] bg-[linear-gradient(180deg,#000c,#0000)]" /><span className="absolute inset-x-0 top-[13%] text-yl"><Logo h="9.6rem" className="mx-auto" /></span><span className="absolute inset-x-0 bottom-[11%]"><span className="blink font-cond text-[2.1rem] font-extrabold uppercase [text-shadow:0_0_1rem_#000]">{t('press')}</span></span><span className="absolute inset-x-0 bottom-5 text-sm [text-shadow:0_0_.4rem_#000]">{t('musicBy')} SAY3AM &amp; CXSMPX, « Liar » [NCS Release]</span></button>}
    {on && !match && <>{cine && <button aria-label={t('skip')} onClick={() => db().cineStop()} className="hit absolute inset-0"><span className="absolute right-8 top-6 text-sm font-semibold [text-shadow:0_0_.4rem_#000]">{t('skip')}</span></button>}<main key={scr} data-cine={cine || undefined} className="absolute inset-0">{scr === 'play' ? <Play go={go} launch={launch} /> : scr === 'garage' ? <Garage go={go} /> : scr === 'custom' ? <Customize go={go} start={cat} /> : scr === 'cup' ? <CupScreen go={go} launch={launch} /> : scr === 'shop' ? <Shop go={go} /> : scr === 'box' ? <Box go={go} /> : scr === 'settings' ? <Settings back={() => go('home')} /> : scr === 'profile' ? <Profile go={go} /> : scr === 'ranked' ? <Ranked go={go} /> : <><Home go={go} first={last.current} /><PadHints /></>}</main></>}
    {th !== 'none' && !match && !cine && <Fall key={th} th={th} />}
    {noel && !match && !cine && <><Garland className={!on ? 'inset-x-0 top-0' : scr === 'home' ? 'inset-x-0 top-16' : 'mini inset-x-0 top-0'} /></>}
    {noel && match && !lo && <><Garland className="mini left-0 top-0 w-[24rem]" /><Garland className="mini right-0 top-0 w-[24rem]" /></>}
    {match && <Hud covered={!!lo} />}{on && <Toasts />}{lo && <Launch o={lo} />}
    {left && <div data-nav className="absolute inset-0 z-50 grid place-items-center bg-[#000000cc]"><div className="bg-ink p-10"><p className="mb-6 font-cond text-3xl font-extrabold">{t('hostLeft')}</p><Btn main onClick={() => db().quit()}>{t('toMenu')}</Btn></div></div>}
    <div id="rot" className="hit absolute inset-0 z-50 place-content-center justify-items-center gap-5 bg-ink p-10 text-center text-[1.6rem]"><RotateCw size="3.5rem" className="text-yl" />{t('rotateP')}</div>
  </>;
}
createRoot(document.getElementById('ui')!).render(<App />);
