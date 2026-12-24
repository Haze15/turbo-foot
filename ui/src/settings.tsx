import { useEffect, useState } from 'react';
import { db, useEv, type Cfg } from './engine';
import { t, act, useLang, setLang, type Key } from './i18n';
import { Btn, Head, Seg, useBack } from './common';
import { PadHints } from './menu';
const TABS = ['audio', 'camera', 'video', 'controls', 'language'] as const;
const pct = (v: number) => Math.round(v * 100) + ' %';
const SL: Record<string, [keyof Cfg, number, number, number, (v: number) => string][]> = { audio: [['sfx', 0, 1.6, .05, pct], ['crowd', 0, 1.6, .05, pct], ['music', 0, 1.6, .05, pct]], camera: [['dist', 6, 14, .5, v => v + ' m'], ['height', 2, 6, .2, v => v.toFixed(1) + ' m'], ['fov', 60, 100, 1, v => v + '°']] };
export function SettingsBody({ tab }: { tab: string }) {
  const [c, set] = useState(db().cfg), lang = useLang(), [b, setB] = useState(db().actions), [wait, setWait] = useState('');
  const up = (k: keyof Cfg, v: number | string | boolean) => { db().setCfg(k, v); set(db().cfg()); };
  useEv('binds', () => { setB(db().actions()); setWait(''); });
  const Row = ({ n, children, d }: { n: string; children: React.ReactNode; d?: string }) => <div className="grid grid-cols-[15rem_1fr] items-center gap-6 border-b border-steel py-3.5" style={{ borderBottomWidth: 1 }}><span><span className="block font-semibold">{n}</span>{d && <span className="mt-0.5 block text-sm leading-snug text-mute">{d}</span>}</span><span className="block">{children}</span></div>;
  return <div className="max-w-[46rem]">
    {(SL[tab] ?? []).map(([k, a, z, st, f]) => { const v = c[k] as number; return <div key={k} className="grid grid-cols-[15rem_1fr_4.5rem] items-center gap-6 border-b border-steel py-3.5" style={{ borderBottomWidth: 1 }}><label htmlFor={'s' + k} className="font-semibold">{t(k as Key)}</label><input id={'s' + k} type="range" min={a} max={z} step={st} value={v} style={{ '--v': ((v - a) / (z - a)) * 100 + '%' } as React.CSSProperties} onChange={e => up(k, +e.target.value)} /><output className="text-right font-cond text-xl font-extrabold tabular-nums text-yl">{f(v)}</output></div>; })}
    {tab === 'camera' && <Row n={t('shake')}><Seg label={t('shake')} v={c.shake ? 1 : 0} on={v => up('shake', !!v)} opts={[[1, t('on')], [0, t('off')]]} /></Row>}
    {tab === 'video' && <Row n={t('scare')} d={t('scareTxt')}><Seg label={t('scare')} v={c.scare ? 1 : 0} on={v => up('scare', !!v)} opts={[[1, t('on')], [0, t('off')]]} /></Row>}
    {tab === 'video' && <Row n={t('xmasT')} d={t('xmasD')}><Seg label={t('xmasT')} v={c.xmas} on={v => up('xmas', v)} opts={[['auto', t('xmasA')], ['on', t('on')], ['off', t('off')]]} /></Row>}
    {tab === 'video' && <Row n={t('quality')} d={t('qTxt')}><Seg label={t('quality')} v={c.quality} on={v => up('quality', v)} opts={[['auto', t('qAuto')], ['high', t('qHigh')], ['low', t('qLow')]]} /></Row>}
    {tab === 'language' && <Row n={t('language')}><Seg label={t('language')} v={lang} on={setLang} opts={[['fr', 'Français'], ['en', 'English']]} /></Row>}
    {tab === 'controls' && <><p className="mb-4 text-mute">{t('bindTip')}</p><table className="w-full border-collapse"><thead><tr className="text-left text-sm text-mute"><th className="pb-2 font-semibold">{t('action')}</th><th className="w-56 pb-2 font-semibold">{t('keyboard')}</th><th className="w-56 pb-2 font-semibold">{t('pad')}</th></tr></thead><tbody>{b.filter(x => db().admin() || !x.a.startsWith('m')).map(x => <tr key={x.a}><td className="border-t border-steel font-semibold" style={{ borderTopWidth: 1 }}>{act(x.a)}</td>{(['k', 'g'] as const).map(d => { const id = x.a + d, w = wait === id; return <td key={d} className="border-t border-steel py-1 pr-2" style={{ borderTopWidth: 1 }}><button disabled={d === 'g' && x.pad === -2} onClick={() => { setWait(id); db().bind(x.a, d); }} className={`flex h-10 w-full items-center gap-2 px-3 font-cond text-lg font-extrabold leading-none ${w ? 'bg-yl text-ink' : 'bg-steel enabled:hover:bg-iron'}`}>{w ? t(d === 'k' ? 'pressKey' : 'pressBtn') : d === 'k' ? x.keys.length ? x.keys.map((k, i) => <span key={i} className={i ? 'text-mute' : ''}>{k}</span>) : <span className="text-mute">{t('none')}</span> : x.glyph ? <><span dangerouslySetInnerHTML={{ __html: x.glyph }} />{x.pad === -2 && <span className="text-mute">{t('stick')}</span>}</> : <span className="text-mute">{t('none')}</span>}</button></td>; })}</tr>)}</tbody></table></>}
    {tab !== 'language' && <Btn sm className="mt-6" onClick={() => { if (tab === 'controls') db().resetBinds(); else { db().resetCfg(); set(db().cfg()); } }}>{t('reset')}</Btn>}
  </div>;
}
export function Settings({ back }: { back: () => void }) {
  const [tab, set] = useState<string>('audio'); useBack(back); useEffect(() => { db().view('custom'); }, []); useEv<number>('tab', d => set(TABS[(TABS.indexOf(tab as 'audio') + d + TABS.length) % TABS.length])); useLang();
  return <div data-nav className="flex h-full flex-col bg-[#000000f2]"><Head title={t('settings')} back={back} /><div className="scr flex min-h-0 flex-1"><nav className="w-[17rem] shrink-0 pl-16 pt-4"><div role="tablist" aria-orientation="vertical">{TABS.map(k => <button key={k} role="tab" aria-selected={k === tab} onClick={() => set(k)} className={`block h-[3.35rem] w-full px-4 font-cond text-[1.6rem] font-extrabold leading-none transition-colors ${k === tab ? 'bg-yl text-ink' : 'hover:bg-steel'}`}>{t(k)}</button>)}</div></nav><div key={tab} className="fade scroll min-h-0 flex-1 px-16 pb-10 pt-4"><SettingsBody tab={tab} /></div></div><PadHints tabs /></div>;
}
