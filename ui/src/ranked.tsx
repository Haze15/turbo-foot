import { useEffect, useState } from 'react';
import { db } from './engine';
import { t, num } from './i18n';
import { PLACE, progress, rankOf, TIERS, useProgress } from './progress';
import { Bar, Btn, H, Head, Rank, rankName, useBack, useTick } from './common';
import type { Go } from './menu';
export function Ranked({ go }: { go: Go }) {
  const p = useProgress(), [at, setAt] = useState(0), ok = p.ranked >= PLACE, r = rankOf(p.mmr), fr = document.documentElement.lang === 'fr', sec = at ? Math.floor((Date.now() - at) / 1000) : 0; useTick();
  const stop = () => { db().rankedStop(); setAt(0); }, back = () => { if (at) stop(); else go('play'); };
  useBack(back); useEffect(() => { db().view('play'); return () => db().rankedStop(); }, []);
  return <div data-nav className="flex h-full flex-col bg-[#0a0a0b]"><Head title={t('ranked')} back={back} />
    <div className="scr grid min-h-0 flex-1 grid-cols-[1fr_26rem]"><div className="scroll flex min-h-0 flex-col justify-center px-16 pb-10">
      <div className="flex items-center gap-10"><Rank mmr={ok ? p.mmr : null} size={17} /><div className="w-[24rem]"><b className="block font-cond text-[4.6rem] font-extrabold uppercase leading-[.9]">{ok ? rankName(p.mmr) : t('unranked')}</b>
        {ok ? <><p className="mt-3 flex justify-between text-mute"><span>{num(p.mmr)} pts</span>{r.i < 20 && <span>{310 + r.i * 50 - p.mmr} {t('toNext')}</span>}</p><Bar v={r.i < 20 ? (p.mmr - 260 - r.i * 50) / 50 : 1} className="mt-2 !h-2" /></> : <p className="mt-3 text-mute">{PLACE - p.ranked} {t('placement')}</p>}
        <div className="mt-8">{at ? <><p role="status" className="font-cond text-2xl font-extrabold">{t('seeking')} {Math.floor(sec / 60)}:{String(sec % 60).padStart(2, '0')}</p><Btn className="mt-3 w-full" onClick={stop}>{t('cancel')}</Btn></> : <Btn main className="w-full" onClick={() => { setAt(Date.now()); void db().ranked(p.mmr); }}>{t('findMatch')}</Btn>}</div></div></div>
      <p className="mt-10 max-w-[44rem] leading-snug text-[#d0d0d3]">{t('rankedTxt')}</p></div>
      <aside className="scroll min-h-0 bg-ink px-8 py-5"><H>{t('ranks')}</H><ol className="mt-2">{TIERS.map((x, i) => { const on = ok && r.tier === i; return <li key={x[0]} aria-current={on || undefined} className={`flex h-[4.6rem] items-center gap-4 px-3 ${on ? 'bg-steel' : ''}`}><Rank mmr={260 + i * 150 + (on ? r.div - 1 : 2) * 50} size={4.2} /><b className={`flex-1 font-cond text-2xl font-extrabold leading-none ${on ? 'text-yl' : ''}`}>{x[fr ? 0 : 1]}</b><span className="tabular-nums text-sm text-mute">{i ? num(260 + i * 150) : 0} pts</span></li>; }).reverse()}</ol></aside></div></div>;
}
/** adversaire parti avant la fin */
export function RankGone() { const l = progress().last; return <div data-nav className="absolute inset-0 z-50 grid place-items-center bg-[#000000cc]"><div className="w-[30rem] bg-ink p-10"><p className="font-cond text-3xl font-extrabold">{t('oppLeft')}</p>{l ? <RankLine /> : <p className="mt-4 text-mute">{t('voided')}</p>}<Btn main className="mt-6 w-full" onClick={() => db().quit()}>{t('toMenu')}</Btn></div></div>; }
export function RankLine() { const p = useProgress(), l = p.last, ok = p.ranked >= PLACE; if (!l?.ranked) return null; return <div className="mt-5 flex items-center gap-4"><Rank mmr={ok ? p.mmr : null} size={4.5} /><b className="font-cond text-2xl font-extrabold">{ok ? rankName(p.mmr) : `${PLACE - p.ranked} ${t('placement')}`}</b><span className={`ml-auto font-cond text-2xl font-extrabold tabular-nums ${l.mmr >= 0 ? 'text-yl' : 'text-mute'}`}>{l.mmr >= 0 ? '+' : ''}{num(l.mmr)}</span></div>; }
