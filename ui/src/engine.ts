import { useEffect, useRef, useState } from 'react';
export type Cat = 'paint' | 'body' | 'frame' | 'pattern' | 'wheel' | 'head' | 'boost' | 'goal';
export type Look = Record<Cat, string>;
export interface Item { v: string; name: string; price: number; own: boolean; r: Rarity }
export interface Player { id: string; name: string; team: number; me: boolean; bot: boolean; goals: number; out: boolean; hc: string }
export interface Goal { n: string; team: 0 | 1; kmh: number; m: number; h: number; as: string; fl: string; og: boolean }
export interface Snap { on: boolean; host: boolean; sc: [number, number]; tm: number; ot: boolean; msg: string; over: boolean; scorer: string; team: number; spec: boolean; size: number; mode: string; map: string; goal: Goal | null; skipped: boolean; paused: boolean; replay: boolean; board: boolean; ai: boolean; voice: boolean; code: string; solo: boolean; pub: boolean; waiting: boolean; rk: '' | 'on' | 'gone'; opp: number; players: Player[]; hc: { k: string; right: boolean; pre: boolean; on: boolean; inv: boolean } | null;}
export interface Cfg { sfx: number; crowd: number; music: number; dist: number; height: number; fov: number; shake: boolean; scare: boolean; theme: string; quality: string }
export interface MatchEnd { won: boolean; opp: number | null; void?: boolean; sc: [number, number]; team: number; mode: string; size: number; lvl: string; online: boolean; auto: boolean; ot: boolean }
export interface PlayOpts { kind: 'online' | 'bots' | 'private' | 'solo' | 'spec'; mode: string; size: number; map: string; lvl: string; opps?: string[]; mates?: string[] }
export interface Bind { a: string; keys: string[]; pad: number; glyph: string }
interface Engine {
  toggleAI(): void; boot(f: (p: number) => void): Promise<void>; start(): void; started(): boolean; art(k: string): string; cats: Cat[]; options(c: Cat): Item[]; paint(v: string): string;
  look(): Look; setLook(c: Cat, v: string): void; setAll(l: Look): void; tryOn(c: Cat | null, v?: string): void; thumb(c: Cat, v: string): Promise<string>; customTurbo(): string | null; importTurbo(): void; team(t?: number): number;
  view(v: string, flame?: boolean): void; drag(d: number): void; testGoal(k?: string): void; cineStop(): boolean; box(): { cr: number; odds: number[]; back: number[]; pity: number; n: number; left: number }; openBox(): Drop | null; boxClose(): void; wallet(): { cr: number; box: number; stats: { m: number; w: number; g: number; earned: number } }; credit(n: number): void; buy(c: Cat, v: string, p: number): boolean; name(n?: string): string;
  theme(): string; cfg(): Cfg; setCfg(k: string, v: number | string | boolean): void; resetCfg(): void; actions(): Bind[]; key(a: string): string; glyph(i: number): string; admin(): boolean; bind(a: string, d: 'k' | 'g'): void; resetBinds(): void;
  play(o: PlayOpts): void; ranked(mmr: number): Promise<void>; rankedStop(): void; join(c: string): void; urlCode: string; snap(): Snap; boost(): number; sonic(): boolean; repl(): { x: number; y: number; k: number } | null; move(x: number, y: number): void; resume(): void; pause(): void; quit(): void; again(): void; voice(): void; link(): string;
  learned(): { games: number; side: number; dist: number | null; air: number | null; style: string }; forget(): void; ui(k: string): void; focusFirst(): void;
}
declare global { interface Window { DB: Engine } }
export const db = () => window.DB;
/** événement envoyé par le moteur (db-goal, db-toast…) */
export function useEv<T>(name: string, fn: (d: T) => void) {
  const r = useRef(fn); r.current = fn;
  useEffect(() => { const h = (e: Event) => r.current((e as CustomEvent<T>).detail); addEventListener('db-' + name, h); return () => removeEventListener('db-' + name, h); }, [name]);
}
/** état du match, relu 12 fois par seconde et rendu seulement s'il a changé */
export function useSnap() {
  const [s, set] = useState<Snap>(() => db().snap());
  useEffect(() => { let last = ''; const id = setInterval(() => { const n = db().snap(), k = JSON.stringify(n); if (k !== last) { last = k; set(n); } }, 80); return () => clearInterval(id); }, []);
  return s;
}
export const clock = (t: number) => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
export type Rarity = 0 | 1 | 2 | 3 | 4;
export const RAR_COL = ['#8d8d92', '#4da3ff', '#b46cff', '#FFD400', '#ff3b4e'];
export interface Drop { v: string; r: Rarity; dup: boolean; back: number }
