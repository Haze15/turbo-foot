import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { db, useEv, type PlayOpts } from './engine';
import { t, msg, type Key } from './i18n';
import { CUP_LVL, CUP_TITLE, CUP_WIN, cupFoe, cupLive, cupNames, dropCup, eventMode, ME, newCup, useCup, type Cup, type Game } from './progress';
import { Btn, Cr, H, Head, Seg, useBack } from './common';
import type { Go } from './menu';
type Fmt = 'm1' | 'm2' | 'm3' | 'priv' | 'train';
const BIG: [Fmt, string, string, Key, Key][] = [['m1', 'duel', '1v1', 'm1', 'd1'], ['m2', 'doubles', '2v2', 'm2', 'd2'], ['m3', 'standard', '3v3', 'm3', 'd3']];
const VARS = ['classic', 'heat', 'moon', 'giant', 'crazy', 'side', 'rand'], MAPS = ['xmas', 'night', 'sunset', 'neon', 'snow', 'desert'], LV = ['normal', 'pro', 'legend', 'god'];
const MAPC: Record<string, string> = { xmas: '#02061a 0,#1f8a5a 40%,#c8202c 58%,#e8f1fb 61%', night: '#000 0 40%,#3a3216 60%,#2f8f3e 61%', sunset: '#1b2a5a 0,#ff8a3d 60%,#4f8f3a 61%', neon: '#05000f 0,#7a1fd0 60%,#0b0b1c 61%', snow: '#6f95c4 0,#fff 60%,#e3ebf1 61%', desert: '#3a76c4 0,#f2c48a 60%,#c99a5b 61%' };
const mem = <V,>(k: string, d: V): V => { try { return { ...d, ...JSON.parse(localStorage.getItem(k) || '{}') }; } catch { return d; } };
export function Play({ go, launch }: { go: Go; launch: (o: PlayOpts) => void }) {
  const [fmt, setFmt] = useState<Fmt | null>(null);
  useEffect(() => { db().view('play'); }, []); useBack(() => (fmt ? setFmt(null) : go('home')));
  if (fmt) return <Setup fmt={fmt} back={() => setFmt(null)} launch={launch} />;
  const Art = ({ art, on, big, name, d, fmt: f }: { art: string; on: () => void; big?: boolean; name: string; d: string; fmt?: string }) => <button onClick={on} className={`cap group relative overflow-hidden bg-coal ${big ? 'h-full' : 'min-h-0 flex-1'}`}>
    <img src={db().art(art)} alt="" className={`absolute inset-0 h-full w-full object-cover ${big ? 'object-[50%_12%]' : ''} transition-transform duration-500 ease-ui group-hover:scale-[1.04]`} />
    <span className={`absolute inset-x-0 bottom-0 block ${big ? 'bg-[linear-gradient(0deg,#000_0,#000c_62%,#0000)] px-5 pb-5 pt-20' : 'bg-[linear-gradient(0deg,#000e_0,#000a_55%,#0000)] px-5 pb-4 pt-10'}`}>{f && <span className="block font-cond text-[4.6rem] font-extrabold leading-[.8]">{f}</span>}<span className={`block font-cond font-extrabold uppercase leading-none ${big ? 'mt-3 text-[2rem]' : 'text-[1.75rem]'}`}>{name}</span><span className="mt-1.5 block text-[.95rem] leading-snug text-[#d6d6d9]">{d}</span></span>
    <span className="absolute inset-x-0 bottom-0 block h-1.5 origin-left scale-x-0 bg-yl transition-transform duration-200 ease-ui group-hover:scale-x-100 group-focus-visible:scale-x-100" /></button>;
  return <div data-nav className="flex h-full flex-col bg-[#0a0a0b]"><Head title={t('chooseMode')} back={() => go('home')}><span className="flex-1" /><Join /></Head>
    <div className="scr grid min-h-0 flex-1 grid-cols-[1fr_1fr_1fr_1.15fr] gap-3 px-16 pb-12 pt-3">{BIG.map(([f, a, l, n, d]) => <Art key={f} big art={a} fmt={l} name={t(n)} d={t(d)} on={() => setFmt(f)} />)}
      <div className="flex min-h-0 flex-col gap-3"><Art art="classic" name={t('ranked')} d={t('dRanked')} on={() => go('ranked')} /><Art art="private" name={t('mPriv')} d={t('dPriv')} on={() => setFmt('priv')} /><Art art="training" name={t('mTrain')} d={t('dTrain')} on={() => setFmt('train')} /><Art art="tournament" name={t('mTour')} d={t('dTour')} on={() => go('cup')} /></div></div></div>;
}
function Join() {
  const [c, set] = useState(db().urlCode), [st, setSt] = useState(''); useEv<string>('status', setSt);
  return <form className="flex items-center gap-3" onSubmit={e => { e.preventDefault(); if (c.length === 5) db().join(c); }}><span role="status" className="text-sm text-yl">{msg(st)}</span><label className="text-sm text-mute" htmlFor="ucode">{t('joinT')}</label><span className="flex"><input id="ucode" value={c} onChange={e => set(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5))} placeholder="·····" autoComplete="off" className="h-10 w-28 !bg-steel text-center font-cond !text-xl font-extrabold tracking-[.2em]" /><Btn sm type="submit" disabled={c.length !== 5}>{t('join')}</Btn></span></form>;
}
function Setup({ fmt, back, launch }: { fmt: Fmt; back: () => void; launch: (o: PlayOpts) => void }) {
  const [o, set] = useState(() => mem('tf-play', { mode: 'classic', map: 'night', lvl: 'pro', vs: 'bots', size: 2 })), [st, setSt] = useState(''), ev = eventMode(), up = (x: Partial<typeof o>) => { const n = { ...o, ...x }; set(n); try { localStorage.setItem('tf-play', JSON.stringify(n)); } catch { /* idem */ } };
  useEv<string>('status', setSt);
  const size = fmt === 'priv' ? o.size : fmt === 'train' ? 1 : +fmt[1], art = { m1: 'duel', m2: 'doubles', m3: 'standard', priv: 'private', train: 'training' }[fmt], title = fmt === 'priv' ? t('mPriv') : fmt === 'train' ? t('mTrain') : `${size}v${size} ${t(fmt)}`, net = fmt.startsWith('m') && o.vs === 'online', lv = !net && fmt !== 'train';
  const base = { mode: o.mode, size, map: o.map, lvl: o.lvl }, start = () => launch({ ...base, kind: fmt === 'priv' ? 'private' : fmt === 'train' ? 'solo' : net ? 'online' : 'bots' });
  return <div data-nav className="flex h-full flex-col bg-[#0a0a0b]"><Head title={title} back={back} />
    <div className="scr grid min-h-0 flex-1 grid-cols-[1fr_24rem]"><div className="scroll min-h-0 px-16 pb-8 pt-3">
      <H className="mb-3">{t('rules')}</H><div role="radiogroup" aria-label={t('rules')} className="grid grid-cols-7 gap-2">{VARS.map(v => { const on = o.mode === v; return <button key={v} role="radio" aria-checked={on} onClick={() => up({ mode: v })} className="group block"><span className="relative block aspect-[4/5] overflow-hidden bg-coal"><img src={db().art(v)} alt="" className={`h-full w-full object-cover transition-opacity ${on ? '' : 'opacity-60 group-hover:opacity-100'}`} />{ev === v && <span className="absolute left-0 top-0 bg-ink px-2 py-1 text-xs font-semibold text-yl">{t('doubleXp')}</span>}{on && <span className="absolute bottom-0 right-0 grid h-7 w-7 place-items-center bg-yl text-ink"><Check size="1.1rem" strokeWidth={3.5} /></span>}</span><span className={`block h-1 ${on ? 'bg-yl' : 'bg-transparent'}`} /><span className={`mt-1.5 block font-cond text-xl font-extrabold leading-none ${on ? 'text-yl' : ''}`}>{t(v as Key)}</span></button>; })}</div>
      <p className="mt-2.5 text-[.95rem] text-[#d0d0d3]">{t((o.mode + 'D') as Key)}</p>
      <H className="mb-3 mt-7">{t('arena')}</H><div role="radiogroup" aria-label={t('arena')} className="grid grid-cols-3 gap-2">{MAPS.map(v => { const on = o.map === v; return <button key={v} role="radio" aria-checked={on} onClick={() => up({ map: v })} className={`flex h-12 items-center gap-3 pr-3 transition-colors ${on ? 'bg-yl text-ink' : 'bg-steel hover:bg-iron'}`}><i className="h-full w-12 shrink-0" style={{ background: `linear-gradient(180deg,${MAPC[v]})` }} /><span className="font-cond text-lg font-extrabold leading-none">{t(v as Key)}</span></button>; })}</div>
      <div className="mt-7 grid grid-cols-2 gap-8">{fmt.startsWith('m') && <div><H className="mb-3">{t('opponents')}</H><Seg label={t('opponents')} v={o.vs} on={v => up({ vs: v })} opts={[['bots', t('bots')], ['online', t('online')]]} />{net && <p className="mt-2 text-sm text-mute">{t('onlineTxt')}</p>}</div>}
        {fmt === 'priv' && <div><H className="mb-3">{t('format')}</H><Seg label={t('format')} v={o.size} on={v => up({ size: v })} opts={[[1, '1v1'], [2, '2v2'], [3, '3v3']]} /></div>}
        {lv && <div><H className="mb-3">{t('botLvl')}</H><Seg label={t('botLvl')} v={o.lvl} on={v => up({ lvl: v })} opts={LV.map(l => [l, t(l as Key)])} /></div>}</div></div>
      <aside className="relative flex flex-col justify-end overflow-hidden bg-coal"><img src={db().art(fmt[0] === 'm' ? art : art + '+')} alt="" className="absolute inset-0 h-full w-full object-cover" /><span className="absolute inset-x-0 bottom-0 h-72 bg-[linear-gradient(0deg,#000_20%,#0000)]" />
        <div className="relative p-6"><p role="status" className="mb-3 min-h-6 text-sm font-semibold text-yl">{msg(st)}</p><Btn main onClick={start} className="w-full">{fmt === 'priv' ? t('createPriv') : fmt === 'train' ? t('startTrain') : net ? t('findMatch') : t('startMatch')}</Btn>{lv && fmt !== 'priv' && <Btn sm className="mt-2 w-full" onClick={() => launch({ ...base, kind: 'spec' })}>{t('spectate')}</Btn>}</div></aside></div></div>;
}
/* ----- tournoi ----- */
const nameOf = (n: string) => (n === ME ? db().name() || t('you') : n);
function Tie({ g, live }: { g?: Game; live?: boolean }) {
  const Row = ({ n, s, w }: { n?: string; s: number | null | undefined; w: boolean }) => <span className={`flex h-9 items-center justify-between px-3 font-cond text-lg font-extrabold leading-none ${n === ME ? 'bg-yl text-ink' : w ? 'bg-iron text-white' : 'bg-steel ' + (s === null || s === undefined ? 'text-white' : 'text-mute')}`}><span className="truncate">{n ? nameOf(n) : ''}</span><span className="tabular-nums">{s ?? ''}</span></span>;
  return <span className={`grid gap-px ${live ? 'outline outline-2 outline-offset-4 outline-yl' : ''}`} style={live ? { outlineStyle: 'solid' } : undefined}><Row n={g?.a} s={g?.sa} w={(g?.sa ?? 0) > (g?.sb ?? 0)} /><Row n={g?.b} s={g?.sb} w={(g?.sb ?? 0) > (g?.sa ?? 0)} /></span>;
}
export function CupScreen({ go, launch }: { go: Go; launch: (o: PlayOpts) => void }) {
  const c = useCup(), [size, setSize] = useState(2); useBack(() => go('home'));
  const play = (k: Cup) => { cupLive(true); const foe = cupFoe(k), opps = cupNames(foe, k.size); launch({ kind: 'bots', mode: 'classic', size: k.size, map: ['sunset', 'neon', 'night'][k.round], lvl: CUP_LVL[k.round], opps, mates: ['Leo', 'Hugo', 'Antoine', 'Julien', 'Nathan', 'Malo', 'Tom'].filter(x => !opps.includes(x)).slice(0, k.size - 1) }); };
  return <div data-nav className="relative flex h-full flex-col bg-[#0a0a0b]"><Head title={t('tBig')} back={() => go('home')} />
    <div className="scr grid min-h-0 flex-1 grid-cols-[1fr_24rem]">
      <div className="flex min-h-0 flex-col px-16 pb-10 pt-3">{c ? <div className="grid flex-1 grid-cols-3 gap-12">{(['qf', 'sf', 'f'] as Key[]).map((k, r) => <section key={k} className="flex flex-col"><H className={r === c.round && !c.end ? 'text-yl' : ''}>{t(k)}</H><span className="mt-1 text-sm text-mute">{t(CUP_LVL[r] as Key)}</span><div className="flex flex-1 flex-col justify-around py-4">{Array.from({ length: 4 >> r }, (_, i) => <Tie key={i} g={c.games[r]?.[i]} live={!c.end && r === c.round && c.games[r]?.[i]?.a === ME} />)}</div></section>)}</div>
        : <div className="max-w-[38rem]"><p className="text-xl leading-snug">{t('dTour')} {t('tTxt')}</p><H className="mb-3 mt-9">{t('format')}</H><div className="max-w-sm"><Seg label={t('format')} v={size} on={setSize} opts={[[1, '1v1'], [2, '2v2'], [3, '3v3']]} /></div><H className="mb-2 mt-9">{t('prize')}</H><p className="font-cond text-2xl font-extrabold"><Cr n={CUP_WIN} className="text-yl" /> {t('perWin')}, <Cr n={CUP_TITLE} className="text-yl" /> {t('title')}</p></div>}</div>
      <aside className="relative flex flex-col justify-end overflow-hidden bg-coal"><img src={db().art('tournament+')} alt="" className="absolute inset-0 h-full w-full object-cover" /><span className="absolute inset-x-0 bottom-0 h-80 bg-[linear-gradient(0deg,#000_30%,#0000)]" />
        <div className="relative p-6">{!c && <Btn main className="w-full" onClick={() => newCup(size)}>{t('tStart')}</Btn>}
          {c && !c.end && <><p className="mb-1 text-sm text-mute">{t('opponent')}</p><p className="mb-4 font-cond text-4xl font-extrabold leading-none">{cupNames(cupFoe(c), c.size).join(', ')}</p><Btn main className="w-full" onClick={() => play(c)}>{t('tPlay')}</Btn><Btn sm className="mt-2 w-full" onClick={dropCup}>{t('tQuit')}</Btn></>}
          {c && c.end && <><p className={`mb-4 font-cond text-4xl font-extrabold leading-none ${c.end === 'won' ? 'text-yl' : ''}`}>{t(c.end === 'won' ? 'tWon' : 'tLost')}</p><Btn main className="w-full" onClick={dropCup}>{t('tNew')}</Btn></>}</div></aside></div></div>;
}
