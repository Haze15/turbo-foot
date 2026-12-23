/* Progression du joueur : tout vient des matchs réellement joués, gardé dans le navigateur. */
import { useSyncExternalStore } from 'react';
import { db, type MatchEnd } from './engine';
export const XP_LVL = 500, XP_TIER = 400, TIER_CR = 100, PLACE = 3;
export type ChId = 'goals3' | 'win2' | 'play3' | 'air8' | 'save3' | 'touch40' | 'reset1' | 'sonic45' | 'event1';
export const CH: Record<ChId, { n: number; cr: number; fr: string; en: string }> = {
  goals3: { n: 3, cr: 120, fr: 'Marque 3 buts', en: 'Score 3 goals' }, win2: { n: 2, cr: 150, fr: 'Gagne 2 matchs', en: 'Win 2 matches' }, play3: { n: 3, cr: 100, fr: 'Termine 3 matchs', en: 'Finish 3 matches' },
  air8: { n: 8, cr: 140, fr: "Touche la balle 8 fois en l'air", en: 'Hit the ball 8 times in the air' }, save3: { n: 3, cr: 150, fr: 'Fais 3 arrêts contre des bots', en: 'Make 3 saves against bots' }, touch40: { n: 40, cr: 80, fr: 'Touche la balle 40 fois', en: 'Touch the ball 40 times' },
  reset1: { n: 1, cr: 250, fr: 'Réussis un flip reset', en: 'Land a flip reset' }, sonic45: { n: 45, cr: 80, fr: 'Roule 45 secondes à pleine vitesse', en: 'Drive 45 seconds at top speed' }, event1: { n: 1, cr: 120, fr: "Gagne un match dans l'événement du jour", en: "Win a match in today's event" },
};
export interface Note { k: 'ch' | 'lvl' | 'tier' | 'rank' | 'cup'; v: string; at: number; read: boolean }
export interface Season { xp: number; m: number; w: number; g: number; paid: number }
export interface Last { xp: number; dbl: boolean; from: number; mmr: number; ranked: boolean; ch: ChId[] }
interface State { xp: number; mmr: number; ranked: number; seasons: Record<string, Season>; day: string; ch: { id: ChId; n: number; ok: boolean }[]; notes: Note[]; last: Last | null; live: number | null }
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const seasonId = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
const seed = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return () => ((h = (h * 48271 + 11) % 2147483647) / 2147483647); };
const VAR = ['heat', 'moon', 'giant', 'crazy', 'side'];
export const eventMode = () => VAR[Math.floor(seed('ev' + today())() * VAR.length)];
export const untilMidnight = () => { const d = new Date(), e = new Date(d); e.setHours(24, 0, 0, 0); return Math.max(0, Math.floor((+e - +d) / 1000)); };
export const seasonDays = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate(); };
const pick = () => { const r = seed('ch' + today()), a = Object.keys(CH) as ChId[], o: ChId[] = []; while (o.length < 3) { const c = a.splice(Math.floor(r() * a.length), 1)[0]; o.push(c); } return o.map(id => ({ id, n: 0, ok: false })); };
const fresh = (): State => ({ xp: 0, mmr: 500, ranked: 0, seasons: {}, day: today(), ch: pick(), notes: [], last: null, live: null });
let S: State = (() => { try { const o = JSON.parse(localStorage.getItem('tf-progress') || ''); if (o && typeof o.xp === 'number' && Array.isArray(o.ch)) return { ...fresh(), ...o }; } catch { /* première visite */ } return fresh(); })();
const subs = new Set<() => void>();
function save(n: State) { S = n; try { localStorage.setItem('tf-progress', JSON.stringify(S)); } catch { /* stockage plein */ } subs.forEach(f => f()); }
export function roll() { if (S.day !== today() || S.ch.some(c => !CH[c.id])) save({ ...S, day: today(), ch: pick() }); }
export const useProgress = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => S);
export const progress = () => S;
export const season = (s: State): Season => s.seasons[seasonId()] ?? { xp: 0, m: 0, w: 0, g: 0, paid: 0 };
const note = (s: State, k: Note['k'], v: string): State => ({ ...s, notes: [{ k, v, at: Date.now(), read: false }, ...s.notes].slice(0, 20) });
export const readNotes = () => { if (S.notes.some(n => !n.read)) save({ ...S, notes: S.notes.map(n => ({ ...n, read: true })) }); };
let cur = { goal: 0, save: 0, air: 0, ch: [] as ChId[] };
export const newMatch = () => { cur = { goal: 0, save: 0, air: 0, ch: [] }; if (S.last) save({ ...S, last: null }); };
function bump(s: State, ids: ChId[], by = 1): State {
  let o = s;
  for (const id of ids) { const c = o.ch.find(x => x.id === id && !x.ok); if (!c) continue; const n = Math.min(CH[id].n, c.n + by), ok = n >= CH[id].n;
    o = { ...o, ch: o.ch.map(x => (x === c ? { ...x, n, ok } : x)) }; if (ok) { db().credit(CH[id].cr); cur.ch.push(id); o = note(o, 'ch', id); dispatchEvent(new CustomEvent('db-challenge', { detail: id })); } }
  return o;
}
export function onEvent(e: string) {
  roll(); if (e === 'goal') { cur.goal++; save(bump(S, ['goals3'])); } else if (e === 'save') { cur.save++; save(bump(S, ['save3'])); } else if (e === 'air') { cur.air++; save(bump(S, ['air8', 'touch40'])); } else if (e === 'touch') save(bump(S, ['touch40'])); else if (e === 'reset') save(bump(S, ['reset1']));
}
export const onSonic = (sec: number) => save(bump(S, ['sonic45'], sec));
export const TIERS = [['Bronze', 'Bronze'], ['Argent', 'Silver'], ['Or', 'Gold'], ['Platine', 'Platinum'], ['Diamant', 'Diamond'], ['Champion', 'Champion'], ['Légende', 'Legend']] as const;
export const rankOf = (mmr: number) => { const i = Math.max(0, Math.min(20, Math.floor((mmr - 260) / 50))); return { tier: Math.floor(i / 3), div: (i % 3) + 1, i }; };
/** Elo : opp = niveau de l'adversaire. Le rang ne bouge qu'en classé. */
function elo(s: State, opp: number, won: boolean): State {
  const before = rankOf(s.mmr).i, d = Math.round((s.ranked < 10 ? 48 : 28) * ((won ? 1 : 0) - 1 / (1 + 10 ** ((opp - s.mmr) / 400)))), o = { ...s, live: null, mmr: Math.max(200, s.mmr + d), ranked: s.ranked + 1 };
  return o.ranked >= PLACE && (rankOf(o.mmr).i !== before || o.ranked === PLACE) ? note(o, 'rank', String(rankOf(o.mmr).i)) : o;
}
/** le match classé est noté dès le début : s'il n'est pas fini, il est perdu au prochain chargement */
export const rankLive = (opp: number | null) => { if (S.live !== opp) save({ ...S, live: opp }); };
export function onMatch(m: MatchEnd) {
  if (m.void) { save({ ...S, live: null, last: null }); return; } if (m.auto) return; roll();
  const dbl = m.mode === eventMode(), xp = (100 + (m.won ? 100 : 0) + cur.goal * 25 + cur.save * 25 + Math.min(10, cur.air) * 5) * (dbl ? 2 : 1), ranked = m.opp !== null;
  let s = m.opp === null ? S : elo(S, m.opp, m.won); const d = s.mmr - S.mmr, lv = Math.floor(s.xp / XP_LVL);
  const se = season(s), nx = se.xp + xp, tiers = Math.floor(nx / XP_TIER); if (tiers > se.paid) { db().credit((tiers - se.paid) * TIER_CR); s = note(s, 'tier', String(tiers)); }
  s = { ...s, xp: s.xp + xp, seasons: { ...s.seasons, [seasonId()]: { xp: nx, m: se.m + 1, w: se.w + (m.won ? 1 : 0), g: se.g + cur.goal, paid: Math.max(se.paid, tiers) } } };
  if (Math.floor(s.xp / XP_LVL) > lv) s = note(s, 'lvl', String(Math.floor(s.xp / XP_LVL) + 1));
  s = bump(s, ['play3', ...(m.won ? (['win2'] as ChId[]) : []), ...(m.won && dbl ? (['event1'] as ChId[]) : [])]);
  save({ ...s, last: { xp, dbl, from: s.xp - xp, mmr: d, ranked, ch: cur.ch } });
}
if (S.live !== null) save(elo(S, S.live, false));   // match classé quitté la dernière fois
/* ----- tournoi : huit équipes, élimination directe ----- */
export interface Game { a: string; b: string; sa: number | null; sb: number | null }
export interface Cup { size: number; round: number; games: Game[][]; live: boolean; end: '' | 'won' | 'lost' }
const TEAMS = ['Leo', 'Hugo', 'Antoine', 'Julien', 'Nathan', 'Malo', 'Tom']; export const ME = '*'; export const CUP_LVL = ['pro', 'legend', 'god'], CUP_WIN = 100, CUP_TITLE = 500;
let C: Cup | null = (() => { try { return JSON.parse(localStorage.getItem('tf-cup') || 'null'); } catch { return null; } })();
const setCup = (c: Cup | null) => { C = c; try { localStorage.setItem('tf-cup', JSON.stringify(c)); } catch { /* idem */ } subs.forEach(f => f()); };
export const useCup = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => C);
export const cup = () => C;
export function newCup(size: number) { const o = [...TEAMS]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } const g = (a: string, b: string): Game => ({ a, b, sa: null, sb: null }); setCup({ size, round: 0, games: [[g(ME, o[0]), g(o[1], o[2]), g(o[3], o[4]), g(o[5], o[6])]], live: false, end: '' }); }
export const dropCup = () => setCup(null);
export const cupLive = (v: boolean) => { if (C) setCup({ ...C, live: v }); };
export const cupFoe = (c: Cup) => c.games[c.round]?.find(g => g.a === ME)?.b ?? '';
export const cupNames = (cap: string, size: number) => [cap, ...TEAMS.filter(x => x !== cap)].slice(0, size);
export function cupResult(m: MatchEnd) {
  if (!C || !C.live) return; const mine = m.sc[m.team], his = m.sc[1 - m.team];
  const done = C.games[C.round].map(g => { if (g.a === ME) return { ...g, sa: mine, sb: his }; const x = Math.floor(Math.random() * 4), y = Math.floor(Math.random() * 4); return { ...g, sa: x === y ? x + 1 : x, sb: y }; });
  const games = [...C.games.slice(0, C.round), done]; if (!m.won) { setCup({ ...C, games, live: false, end: 'lost' }); return; }
  db().credit(CUP_WIN); if (C.round === 2) { db().credit(CUP_TITLE); save(note(S, 'cup', '')); setCup({ ...C, games, live: false, end: 'won' }); return; }
  const win = done.map(g => ((g.sa ?? 0) > (g.sb ?? 0) ? g.a : g.b)), next: Game[] = []; for (let i = 0; i < win.length; i += 2) next.push({ a: win[i], b: win[i + 1], sa: null, sb: null });
  setCup({ ...C, games: [...games, next], round: C.round + 1, live: false });
}
/* ----- tenues enregistrées ----- */
import type { Look } from './engine';
export interface Loads { i: number; l: (Look | null)[] }
let L: Loads = (() => { try { const o = JSON.parse(localStorage.getItem('tf-loadouts') || ''); if (Array.isArray(o.l)) return o; } catch { /* aucune */ } return { i: 0, l: [null, null, null] }; })();
export const useLoads = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => L);
const setL = (n: Loads) => { L = n; try { localStorage.setItem('tf-loadouts', JSON.stringify(n)); } catch { /* idem */ } subs.forEach(f => f()); };
export const syncLoad = () => setL({ ...L, l: L.l.map((x, i) => (i === L.i ? db().look() : x)) });
export function useLoad(i: number) { const cur2 = L.l.map((x, k) => (k === L.i ? db().look() : x)); const tgt = cur2[i] ?? db().look(); cur2[i] = tgt; setL({ i, l: cur2 }); db().setAll(tgt); }
/* ----- vitrine du jour ----- */
export const featuredSeed = () => seed('shop' + today());
export const DISCOUNT = 0.2;
