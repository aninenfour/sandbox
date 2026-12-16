// "What is Hotcoin": 16:9 YouTube introduction (about 4.5 min, 30 fps).
// Sources (checked Dec 16, 2026):
//  - Hotcoin Deck 2026 (EN), supplied by Alex: founded 2017; 8.1M+ users; 120+ countries and regions; 300+ spot and
//    500+ futures assets; 12 languages; TradFi (U.S., HK, Japanese, Korean stocks, precious metals, commodities, forex,
//    indices, ETFs); journey 2017 to 2026; security (hot/cold wallets, multi-sig, risk monitoring, audits, bug bounties,
//    PoR with Merkle tree, Hotcoin Protection Fund); FinCEN MSB (US), AUSTRAC (AU), FSC GBL (Mauritius), CODE VASP
//    Alliance member (KR); events 2023 to 2026 (15 key events, 4 consecutive years); Ronaldinho, brand ambassador Brazil.
//  - Instagram @hotcoinex captions via Publer: TOKEN2049 Singapore Oct 7 to 8 2026, Level 5 booth, football challenge,
//    jerseys; Ronaldinho partnership Nov 18 2026; 9th anniversary 6,000,000 USDT rewards (Nov 30 2026);
//    Why Scripted interview: Joe, SE Asia representative, Hotcoin Live, HK Web3 Festival 2026.
//  - hotcoin.com spot trading page (screen capture Dec 16, 2026).
// Voiceover: ElevenLabs (voice "Eric"), script in script.json, polished by scripts/make-intro-vo.py.
// Music: Mixkit Stock Music Free License (Deep Techno Ambience, Hazy After Hours, Curiosity by A.M. / Diego Nava).
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/inter-tight/500.css';
import '@fontsource/inter-tight/600.css';
import '@fontsource/inter-tight/700.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/700.css';
import '@fontsource/instrument-serif/400-italic.css';
import words from './words.json';
import {FOOTAGE} from './footage';

export const FPS = 30;
const INK = '#07090A', LIME = '#B8F26A', WHITE = '#F4F5F2', GREY = '#9BA19C';
const SANS = '"Inter Tight", sans-serif', MONO = '"JetBrains Mono", monospace', SERIF = '"Instrument Serif", serif';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const easeOut = (x: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
const f = (sec: number) => Math.round(sec * FPS);

// ---------- timeline ----------
type Seg = 'hook' | 'what' | 'history' | 'events' | 'people' | 'ronaldinho' | 'security' | 'cta';
const VO: Record<Seg, number> = {hook: 12.68, what: 43.19, history: 40.36, events: 37.52, people: 19.13, ronaldinho: 20.71, security: 41.24, cta: 13.42};
const JOE = FOOTAGE.joe ? FOOTAGE.joe.dur : 0; // Joe in his own words, cut into the people VO
const R10 = FOOTAGE.r10 ? FOOTAGE.r10.dur : 0; // Ronaldinho in his own words, cut into the ronaldinho VO
const FILM = FOOTAGE.film ? FOOTAGE.film.dur : 0; // 9th anniversary film at TOKEN2049, after the events VO
// a VO segment plays as one or more pieces: [start in timeline, start in wav, duration]
type Piece = {at: number; from: number; dur: number};
const P = {} as Record<Seg, Piece[]>;
const T = (() => {
  const t: Record<string, number> = {};
  const one = (s: Seg) => { P[s] = [{at: t[s], from: 0, dur: VO[s]}]; };
  let x = 0.8;
  t.hook = x; one('hook'); x += VO.hook + 0.4; t.sting = x; x += 2.6;
  t.c1 = x; t.what = x + 1.0; one('what'); x = t.what + VO.what + 1.2;
  t.c2 = x; t.history = x + 1.0; one('history'); x = t.history + VO.history + 1.2;
  t.c3 = x; t.events = x + 1.0; one('events'); x = t.events + VO.events + (FILM ? 0.5 : 1.4);
  t.film = x; x += FILM ? FILM + 0.6 : 0;
  t.c4 = x; t.people = x + 1.0;
  if (JOE) {
    // "...explaining Hotcoin Live in Hong Kong." | Joe | "It's the same reason..." (the VO's own summary of Joe's point is dropped)
    P.people = [{at: t.people, from: 0, dur: 7.62}];
    t.joe = t.people + 7.62 + 0.35; x = t.joe + JOE + 0.45;
    P.people.push({at: x, from: 13.7, dur: VO.people - 13.7}); x += VO.people - 13.7 + 0.6;
  } else { one('people'); x = t.people + VO.people + 1.2; t.joe = x; }
  t.c5 = x; t.ronaldinho = x + 1.0;
  if (R10) {
    // "...brand ambassador in Brazil." | Ronaldinho says the line himself | "The anniversary came with..."
    P.ronaldinho = [{at: t.ronaldinho, from: 0, dur: 10.45}];
    t.r10 = t.ronaldinho + 10.45 + 0.35; x = t.r10 + R10 + 0.45;
    P.ronaldinho.push({at: x, from: 12.7, dur: VO.ronaldinho - 12.7}); x += VO.ronaldinho - 12.7 + 0.8;
  } else { one('ronaldinho'); x = t.ronaldinho + VO.ronaldinho + 1.2; t.r10 = x; }
  t.c6 = x; t.security = x + 1.0; one('security'); x = t.security + VO.security + 1.4;
  t.cta = x; one('cta'); x += VO.cta; t.end = x + 0.6; x = t.end + 7;
  t.total = x;
  return t;
})();
export const TL = T;
export const INTRO_DURATION = f(T.total);

// absolute time of the first occurrence of a word in a VO segment at or after `after` seconds of the wav (punctuation ignored)
const W = (seg: Seg, word: string, after = 0) => {
  const list = (words as unknown as Record<string, [string, number, number][]>)[seg];
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9$]/g, '');
  const hit = list.find(([w, st]) => norm(w) === norm(word) && st >= after);
  if (!hit) throw new Error(`word ${word} not in ${seg} after ${after}`);
  const pc = P[seg].find((q) => hit[1] >= q.from && hit[1] < q.from + q.dur);
  if (!pc) throw new Error(`word ${word} in ${seg} was cut`);
  return pc.at + hit[1] - pc.from;
};

// ---------- shots ----------
const XF = 0.35; // seconds of cross-dissolve into each shot
type Shot = {a: number; b: number; src: string; vid?: boolean; from?: number; vol?: number; rate?: number; vert?: 'full' | 'top'; hard?: boolean; card?: 'left' | 'right'; blur?: number; cw?: number; ch?: number; pos?: string; zoom?: [number, number]; pan?: [number, number]; dim?: number; fit?: 'cover' | 'contain'; bg?: string};
const img = (a: number, b: number, file: string, o: Partial<Shot> = {}): Shot => ({a, b, src: `intro/img/${file}`, ...o});
const clip = (a: number, b: number, key: string, o: Partial<Shot> = {}): Shot | null => {
  const c = FOOTAGE.clips[key];
  if (!c) return null;
  const rate = c.rate ?? 1;
  if (c.max && (b - a + 2 * XF) * rate > c.max) return null; // would run into burned-in titles: use the still instead
  return {a, b, src: `intro/footage/${c.file}`, vid: true, from: c.from, rate, vol: 0, ...o};
};
const pick = (...s: (Shot | null)[]) => s.find(Boolean) as Shot; // first available (footage first, still as fallback)

// Joe's insert: his own picture while he is on screen in the source, our b-roll where the source cuts away
const joeShots = (j: NonNullable<typeof FOOTAGE.joe>): Shot[] => {
  const out: Shot[] = [];
  const at = (src: number) => T.joe + src - j.from;
  let cur = j.from;
  (j.cut ?? []).forEach(([c0, c1], i) => {
    out.push({a: at(cur), b: at(c0), src: `intro/footage/${j.file}`, vid: true, from: cur - XF, vol: 0, vert: 'full', zoom: [1, 1], hard: i === 0});
    // live trading on hotcoin.com, then a Hotcoin 101 lesson ("educating all our users")
    out.push(i === 0 ? web(at(c0), at(c1), 'futures', {dim: 0.15, zoom: [1.1, 1.0], pos: '40% 100%'}) : reel(at(c0), at(c1), 'ep23.mp4', 19.0, 23.6));
    cur = c1;
  });
  out.push({a: at(cur), b: at(j.from + j.dur) + 0.2, src: `intro/footage/${j.file}`, vid: true, from: cur - XF, vol: 0, vert: 'full', zoom: [1, 1]});
  return out;
};

// Alex's screen recording of hotcoin.com (Dec 16, 2026), 1920x1150: clean stretches [from, usable seconds]
const WEB = {home: [0, 1.3], trade: [6.0, 3.3], anniv: [9.6, 1.8], challenge: [16.2, 1.6], pool: [23.5, 1.8], shoot: [32.5, 10.6], futures: [64.5, 5.5], chart: [70.6, 7.8], menu: [49.9, 6.6]} as const;
const web = (a: number, b: number, k: keyof typeof WEB, o: Partial<Shot> = {}): Shot => {
  const [from, max] = WEB[k];
  const rate = Math.min(1, max / (b - a + 2 * XF)); // slow it down rather than run past the clean stretch
  return {a, b, src: 'intro/footage/web.mp4', vid: true, from: from + (o.from ?? 0), rate, vol: 0, pos: '50% 100%', zoom: [1.0, 1.04], ...o, ...(o.from !== undefined ? {from: from + o.from} : {})};
};
const app = (a: number, b: number, n: string, o: Partial<Shot> = {}): Shot => img(a, b, `app-${n}.jpg`, {card: 'right', cw: 760, ch: 690, pos: '50% 30%', zoom: [1.0, 1.04], ...o});

// a stretch [s0, s1] of a team clip laid over [a, b], slowed if the slot is longer than the stretch
const reel = (a: number, b: number, file: string, s0: number, s1: number, o: Partial<Shot> = {}): Shot => {
  const rate = Math.min(1, (s1 - s0) / (b - a + 2 * XF));
  return {a, b, src: `intro/footage/${file}`, vid: true, from: s0, rate, vol: 0, zoom: [1, 1], ...o};
};
const V = {vert: 'full'} as Partial<Shot>; // 9:16 reel as a card on the right
const C = (cw: number, ch: number) => ({card: 'right', cw, ch} as Partial<Shot>);

const SHOTS: Shot[] = [
  // HOOK
  img(0, W('hook', 'Nine'), 'coin-ledge.jpg', {zoom: [1.0, 1.08], pos: '50% 60%'}),
  pick(clip(W('hook', 'Nine'), W('hook', 'hundred'), 'crowd-1'), img(W('hook', 'Nine'), W('hook', 'hundred'), 'ev-050.jpg', {dim: 0.35})),
  web(W('hook', 'hundred'), W('hook', 'And', 8), 'chart', {dim: 0.3}),
  web(W('hook', 'And', 8), W('hook', 'This', 11), 'home', {zoom: [1.12, 1.02], pos: '70% 60%', dim: 0.25}),
  // CH1 what
  img(T.c1, W('what', 'You'), 'phone-hand.jpg', {fit: 'contain', bg: '#000', zoom: [1.0, 1.06]}),
  web(W('what', 'You'), W('what', 'And', 12), 'futures', {dim: 0.2, zoom: [1.1, 1.0], pos: '40% 100%'}),
  reel(W('what', 'And', 12), W('what', 'Crypto', 26), 'oneacc.mp4', 0.0, 15.6, C(720, 720)),
  img(W('what', 'Crypto', 26), W('what', 'Around', 32), 'coins-row.jpg', {zoom: [1.02, 1.1], dim: 0.2}),
  web(W('what', 'Around', 32), W('what', 'Hotcoin', 39), 'menu', {card: 'right', cw: 900, ch: 539, pos: '50% 0%', zoom: [1.0, 1.04]}),
  app(W('what', 'Hotcoin', 39), T.c2, '06'),
  // CH2 history: the team's own history reel
  reel(T.c2, W('history', 'From'), 'history.mp4', 0.0, 3.95, V),
  reel(W('history', 'From'), W('history', 'Between'), 'history.mp4', 4.0, 11.9, V),
  img(W('history', 'Between'), W('history', 'More'), 'ev-052.jpg', {dim: 0.35}),
  reel(W('history', 'More'), W('history', '2024'), 'history.mp4', 19.0, 22.9, V),
  reel(W('history', '2024'), W('history', 'In', 24), 'history.mp4', 31.0, 34.9, V),
  reel(W('history', 'In', 24), W('history', 'And', 32), 'history.mp4', 26.8, 30.9, V),
  reel(W('history', 'And', 32), W('history', 'Hotcoin', 37), 'history.mp4', 23.4, 26.8, V),
  img(W('history', 'Hotcoin', 37), T.c3, 'r10_homepage_hero_3poses.jpg', {zoom: [1.0, 1.08], pos: '100% 40%', dim: 0.3}),
  // CH3 events
  img(T.c3, W('events', 'Hong'), 'ev-050.jpg', {dim: 0.3, zoom: [1.0, 1.1]}),
  img(W('events', 'Hong'), W('events', 'Blockchain'), 'ev-044.jpg', {dim: 0.45, zoom: [1.1, 1.0]}),
  img(W('events', 'Blockchain'), W('events', 'This'), 'ev-054.jpg', {dim: 0.45, zoom: [1.0, 1.1]}),
  img(W('events', 'This'), T.film || T.c4, 'ev-056.jpg', {dim: 0.2, zoom: [1.02, 1.14]}),
  ...(FOOTAGE.film ? [{a: T.film, b: T.c4, src: `intro/footage/${FOOTAGE.film.file}`, vid: true, from: FOOTAGE.film.from - XF, vol: 0, zoom: [1, 1]} as Shot] : []),
  // CH4 people
  img(T.c4, W('people', 'Like'), 'ev-042.jpg', {card: 'right', cw: 720, ch: 686, zoom: [1.0, 1.05]}),
  ...(FOOTAGE.joe ? [
    {a: W('people', 'Like'), b: T.joe, src: `intro/footage/${FOOTAGE.joe.file}`, vid: true, from: 28.0, vol: 0, vert: 'top', zoom: [1, 1]} as Shot,
    ...joeShots(FOOTAGE.joe),
    reel(T.joe + JOE, W('people', 'Research'), 'ep22.mp4', 0.2, 4.0, {dim: 0.35}),
    reel(W('people', 'Research'), T.c5, 'ep18.mp4', 59.5, 63.9, {dim: 0.35}),
  ] : [
    img(W('people', 'Like'), W('people', 'It\'s'), 'ev-054.jpg', {dim: 0.3}),
    img(W('people', 'It\'s'), T.c5, 'ev-048.jpg', {dim: 0.3}),
  ]),
  // CH5 ronaldinho
  img(T.c5, W('ronaldinho', 'In'), 'landing_hero_poster.png', {zoom: [1.0, 1.08], dim: 0.15}),
  img(W('ronaldinho', 'In'), T.r10, 'r10_playyourway_16x9.png', {zoom: [1.06, 1.0]}),
  ...(FOOTAGE.r10 ? [{a: T.r10, b: T.r10 + R10 + 0.2, src: `intro/footage/${FOOTAGE.r10.file}`, vid: true, from: FOOTAGE.r10.from - XF, vol: 0, vert: 'full', zoom: [1, 1]} as Shot] : []),
  web(T.r10 + R10 + 0.2, W('ronaldinho', 'six') - 0.15, 'anniv', {zoom: [1.0, 1.06]}),
  web(W('ronaldinho', 'six') - 0.15, W('ronaldinho', 'trading'), 'pool', {dim: 0.55, blur: 8}),
  web(W('ronaldinho', 'trading'), W('ronaldinho', 'limited-edition'), 'challenge', {dim: 0.5, blur: 8}),
  web(W('ronaldinho', 'limited-edition'), T.c6, 'shoot', {zoom: [1.0, 1.08]}),
  // CH6 security
  img(T.c6, W('security', 'Real-time'), 'sec-bank.jpg', {fit: 'contain', bg: '#000', zoom: [1.0, 1.08], pan: [560, 0], dim: 0.1}),
  web(W('security', 'Real-time'), W('security', 'Proof'), 'chart', {dim: 0.5, zoom: [1.0, 1.1]}),
  img(W('security', 'Proof'), W('security', 'On'), 'coins-wave.jpg', {fit: 'contain', bg: '#000', zoom: [1.04, 1.0], pan: [480, 0], dim: 0.3}),
  img(W('security', 'On'), W('security', 'Global'), 'coins-btc-eth.jpg', {fit: 'contain', bg: '#000', zoom: [1.0, 1.08], pan: [420, 0], dim: 0.25}),
  img(W('security', 'Global'), T.cta, 'coins-trio.jpg', {fit: 'contain', bg: '#000', zoom: [1.06, 1.0], pan: [460, 0], dim: 0.2}),
  // CTA: bookend on the opening shot, then the site
  img(T.cta, W('cta', 'If'), 'coin-ledge.jpg', {zoom: [1.06, 1.0], pos: '50% 60%', pan: [420, 0], dim: 0.15}),
  web(W('cta', 'If'), W('cta', 'This'), 'trade', {dim: 0.25}),
  web(W('cta', 'This'), T.total, 'shoot', {from: 4.0, dim: 0.62, zoom: [1.1, 1.1]}),
];

SHOTS.forEach((x, i) => { if (x.b <= x.a) throw new Error(`shot ${i} ${x.src} ${x.a} ${x.b}`); });

// a 9:16 phone video in the 16:9 frame: blurred copy behind, the clip as a card on the right
// 'top' crops to head and shoulders (hides the creator's burned-in captions)
const Vertical: React.FC<{s: Shot}> = ({s}) => {
  const src = staticFile(s.src);
  const from = f(s.from ?? 0);
  const top = s.vert === 'top';
  const h = top ? 740 : 960, w = top ? 816 : 540;
  return (
    <AbsoluteFill>
      <OffthreadVideo src={src} startFrom={from} playbackRate={s.rate ?? 1} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(48px) brightness(0.32) saturate(0.8)', transform: 'scale(1.2)'}} />
      <div style={{position: 'absolute', left: 1920 - 150 - w, top: (1080 - h) / 2, width: w, height: h, borderRadius: 20, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.55)', outline: '1px solid rgba(244,245,242,0.14)'}}>
        <OffthreadVideo src={src} startFrom={from} playbackRate={s.rate ?? 1} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: top ? '50% 4%' : '50% 50%'}} />
      </div>
    </AbsoluteFill>
  );
};

// a still as a floating card (team graphics, portrait photos) over ink with a soft lime glow
const Card: React.FC<{s: Shot; z: number}> = ({s, z}) => {
  const w = s.cw ?? 760, h = s.ch ?? 690;
  const left = s.card === 'left' ? 150 : 1920 - 150 - w;
  return (
    <AbsoluteFill style={{background: `radial-gradient(60% 70% at ${s.card === 'left' ? 25 : 72}% 55%, rgba(126,194,90,0.20), rgba(7,9,10,0) 70%), ${INK}`}}>
      <div style={{position: 'absolute', left, top: (1080 - h) / 2, width: w, height: h, borderRadius: 24, overflow: 'hidden', boxShadow: '0 40px 100px rgba(0,0,0,0.6)', transform: `scale(${z})`}}>
        {s.vid ? <OffthreadVideo src={staticFile(s.src)} startFrom={f(s.from ?? 0)} playbackRate={s.rate ?? 1} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.pos ?? '50% 50%'}} /> : <Img src={staticFile(s.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.pos ?? '50% 50%'}} />}
      </div>
    </AbsoluteFill>
  );
};

const Plate: React.FC<{s: Shot; first?: boolean}> = ({s, first}) => {
  const fr = useCurrentFrame();
  const len = f(s.b - s.a) + f(XF);
  const p = fr / Math.max(1, len);
  const z = s.zoom ? interpolate(p, [0, 1], s.zoom) : interpolate(p, [0, 1], [1.02, 1.07]);
  const px = s.pan ? s.pan[0] : 0;
  const py = s.pan ? s.pan[1] : 0;
  const op = first ? 1 : s.hard ? (fr >= f(XF) ? 1 : 0) : interpolate(fr, [0, f(XF)], [0, 1], cl); // hard = straight cut on the beat
  const style: React.CSSProperties = {filter: s.blur ? `blur(${s.blur}px)` : undefined, width: '100%', height: '100%', objectFit: s.fit ?? 'cover', objectPosition: s.pos ?? '50% 50%', transform: `translate(${px}px, ${py}px) scale(${z})`};
  return (
    <AbsoluteFill style={{opacity: op, background: s.bg ?? INK}}>
      {s.card ? <Card s={s} z={z} /> : s.vert ? <Vertical s={s} /> : s.vid ? <OffthreadVideo src={staticFile(s.src)} startFrom={f(s.from ?? 0)} playbackRate={s.rate ?? 1} volume={s.vol ?? 0} style={style} /> : <Img src={staticFile(s.src)} style={style} />}
      {s.dim ? <AbsoluteFill style={{background: `rgba(7,9,10,${s.dim})`}} /> : null}
    </AbsoluteFill>
  );
};

// ---------- type ----------
const Scrim: React.FC<{side: 'left' | 'right' | 'bottom'; k?: number}> = ({side, k = 0.78}) => (
  <AbsoluteFill style={{background: side === 'bottom' ? `linear-gradient(0deg, rgba(7,9,10,${k}) 0%, rgba(7,9,10,0) 55%)` : `linear-gradient(${side === 'left' ? 90 : 270}deg, rgba(7,9,10,${k}) 0%, rgba(7,9,10,${k * 0.7}) 35%, rgba(7,9,10,0) 70%)`}} />
);
const Kicker: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = LIME}) => (
  <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: 4, color, textTransform: 'uppercase'}}>{children}</div>
);

// fade/slide in at `a`, out at `b` (local seconds handled by Sequence)
const useInOut = (dur: number, inS = 0.45, outS = 0.35) => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const i = easeOut(t / inS);
  const o = 1 - easeOut((t - (dur - outS)) / outS);
  return {op: Math.min(i, o), y: (1 - i) * 26, t};
};

const ChapterCard: React.FC<{n: string; title: string; accent: string; dur: number}> = ({n, title, accent, dur}) => {
  const {op, y, t} = useInOut(dur, 0.5, 0.5);
  const line = easeOut((t - 0.15) / 0.7);
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', padding: '0 120px 120px', opacity: op}}>
      <div style={{transform: `translateY(${y}px)`}}>
        <Kicker>{`Chapter ${n}`}</Kicker>
        <div style={{height: 3, width: 160 * line, background: LIME, margin: '22px 0 26px'}} />
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 104, lineHeight: 1.0, color: WHITE, letterSpacing: -2}}>
          {title} <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: LIME, letterSpacing: 0}}>{accent}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Stat: React.FC<{value: string; label: string; dur: number; align?: 'left' | 'right'}> = ({value, label, dur, align = 'left'}) => {
  const {op, y} = useInOut(dur);
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: align === 'left' ? 'flex-start' : 'flex-end', padding: '0 120px 110px', opacity: op}}>
      <div style={{transform: `translateY(${y}px)`, textAlign: align}}>
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 220, lineHeight: 0.9, color: WHITE, letterSpacing: -6, fontVariantNumeric: 'tabular-nums'}}>{value}</div>
        <div style={{marginTop: 18}}><Kicker>{label}</Kicker></div>
      </div>
    </AbsoluteFill>
  );
};

const Line: React.FC<{text: React.ReactNode; dur: number; kicker?: string; size?: number; pos?: 'bl' | 'center' | 'left'}> = ({text, dur, kicker, size = 92, pos = 'bl'}) => {
  const {op, y} = useInOut(dur);
  const place: React.CSSProperties = pos === 'center' ? {justifyContent: 'center', alignItems: 'center', textAlign: 'center'} : pos === 'left' ? {justifyContent: 'center', padding: '0 120px'} : {justifyContent: 'flex-end', padding: '0 120px 120px'};
  return (
    <AbsoluteFill style={{opacity: op}}>
    {pos === 'left' ? <Scrim side="left" /> : null}
    <AbsoluteFill style={place}>
      <div style={{transform: `translateY(${y}px)`, maxWidth: 1500}}>
        {kicker ? <div style={{marginBottom: 22}}><Kicker>{kicker}</Kicker></div> : null}
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: size, lineHeight: 1.04, color: WHITE, letterSpacing: -1.5}}>{text}</div>
      </div>
    </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Em: React.FC<{children: React.ReactNode}> = ({children}) => <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: LIME, letterSpacing: 0}}>{children}</span>;

// words that swap in place, each starting at its own time (seconds from sequence start)
const Swap: React.FC<{items: [number, string][]; dur: number; kicker: string}> = ({items, dur, kicker}) => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const {op} = useInOut(dur);
  let idx = 0;
  items.forEach(([s], i) => { if (t >= s) idx = i; });
  const [s0, word] = items[idx];
  const k = easeOut((t - s0) / 0.28);
  return (
    <AbsoluteFill style={{justifyContent: 'center', padding: '0 120px', opacity: op}}>
      <Kicker>{kicker}</Kicker>
      <div style={{height: 170, overflow: 'hidden', marginTop: 18}}>
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 140, lineHeight: '170px', color: WHITE, letterSpacing: -4, transform: `translateY(${(1 - k) * 60}px)`, opacity: k}}>{word}</div>
      </div>
    </AbsoluteFill>
  );
};

// a list that builds one row at a time; the newest row is white, older rows dim
const Build: React.FC<{rows: [number, string, string?][]; dur: number; kicker?: string; right?: boolean; size?: number}> = ({rows, dur, kicker, right, size = 58}) => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const {op} = useInOut(dur);
  const cur = rows.filter(([s]) => t >= s).length - 1;
  return (
    <AbsoluteFill style={{opacity: op}}>
    <Scrim side={right ? 'right' : 'left'} />
    <AbsoluteFill style={{justifyContent: 'center', alignItems: right ? 'flex-end' : 'flex-start', padding: '0 120px'}}>
      <div style={{width: right ? 760 : 880}}>
        {kicker ? <div style={{marginBottom: 30}}><Kicker>{kicker}</Kicker></div> : null}
        {rows.map(([s, a, b], i) => {
          const k = easeOut((t - s) / 0.35);
          return (
            <div key={i} style={{opacity: k * (i === cur ? 1 : 0.42), transform: `translateX(${(1 - k) * 30}px)`, padding: '16px 0', borderTop: `1px solid rgba(244,245,242,${0.22 * k})`, display: 'flex', alignItems: 'baseline', gap: 28}}>
              <div style={{fontFamily: SANS, fontWeight: 600, fontSize: size, color: WHITE, letterSpacing: -1}}>{a}</div>
              {b ? <div style={{fontFamily: MONO, fontWeight: 500, fontSize: 22, color: i === cur ? LIME : GREY, letterSpacing: 1, textTransform: 'uppercase'}}>{b}</div> : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
    </AbsoluteFill>
  );
};

// history rail: years along the bottom, current year large on the left
const YEARS: [Seg, string, number, string, string][] = [
  ['history', 'started', 0, '2017', 'Where it began'],
  ['history', 'From', 0, '2018 to 2020', 'Laying the foundation'],
  ['history', 'Between', 0, '2021 to 2023', 'Ecosystem expansion'],
  ['history', '2024', 0, '2024', 'Going international'],
  ['history', 'In', 24, '2025', 'Brand evolution'],
  ['history', 'And', 32, '2026', 'Crypto x TradFi'],
];
const Rail: React.FC<{start: number; dur: number}> = ({start, dur}) => {
  const fr = useCurrentFrame();
  const t = fr / FPS + start;
  const {op} = useInOut(dur, 0.5, 0.5);
  const times = YEARS.map(([s, w, n]) => W(s, w, n));
  let cur = 0;
  times.forEach((x, i) => { if (t >= x - 0.1) cur = i; });
  const k = easeOut((t - times[cur] + 0.1) / 0.4);
  const fill = interpolate(t, [times[0], times[times.length - 1] + 3], [0, 1], cl);
  return (
    <AbsoluteFill style={{opacity: op}}>
      <AbsoluteFill style={{justifyContent: 'flex-end', padding: '0 120px 210px'}}>
        <Kicker>{YEARS[cur][4]}</Kicker>
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 190, lineHeight: 1, color: WHITE, letterSpacing: -6, marginTop: 14, opacity: k, transform: `translateY(${(1 - k) * 40}px)`}}>{YEARS[cur][3]}</div>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 120, right: 120, bottom: 120, height: 2, background: 'rgba(244,245,242,0.25)'}}>
        <div style={{height: 2, width: `${fill * 100}%`, background: LIME}} />
        {YEARS.map((y, i) => (
          <div key={i} style={{position: 'absolute', left: `${(i / (YEARS.length - 1)) * 100}%`, top: -7, width: 16, height: 16, marginLeft: -8, borderRadius: 8, background: i <= cur ? LIME : INK, border: `2px solid ${i <= cur ? LIME : 'rgba(244,245,242,0.5)'}`}}>
            <div style={{position: 'absolute', top: 28, left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontFamily: MONO, fontSize: 20, fontWeight: 500, color: i === cur ? WHITE : GREY}}>{y[3].replace(' to ', '–').replace(/20(\d\d)–20(\d\d)/, '$1–$2').replace(/^(\d\d)–/, "'$1–'")}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// Merkle tree: leaves light up, hash up to a root
const Merkle: React.FC<{dur: number}> = ({dur}) => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const {op} = useInOut(dur);
  const X0 = 1100, Y0 = 250, w = 560, h = 520;
  const levels = [[0.5], [0.25, 0.75], [0.125, 0.375, 0.625, 0.875]];
  const nodeT = (lv: number) => [1.6, 0.9, 0.2][lv];
  return (
    <AbsoluteFill style={{opacity: op}}>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {levels.map((xs, lv) => xs.map((x, i) => {
          if (lv === 0) return null;
          const px = levels[lv - 1][Math.floor(i / 2)];
          const k = easeOut((t - nodeT(lv) - 0.2) / 0.5);
          const x1 = X0 + x * w, y1 = Y0 + (lv / 2) * h, x2 = X0 + px * w, y2 = Y0 + ((lv - 1) / 2) * h;
          return <line key={`${lv}-${i}`} x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke={LIME} strokeWidth={2} opacity={0.8} />;
        }))}
        {levels.map((xs, lv) => xs.map((x, i) => {
          const k = easeOut((t - nodeT(lv)) / 0.4);
          const r = lv === 0 ? 22 : 14;
          return <circle key={`n${lv}-${i}`} cx={X0 + x * w} cy={Y0 + (lv / 2) * h} r={r * k} fill={lv === 0 ? LIME : INK} stroke={LIME} strokeWidth={3} />;
        }))}
      </svg>
      <div style={{position: 'absolute', left: X0 + w / 2 - 200, width: 400, top: Y0 - 80, textAlign: 'center', opacity: easeOut((t - 1.9) / 0.4)}}><Kicker>Merkle root</Kicker></div>
      <div style={{position: 'absolute', left: X0 - 40, width: w + 80, top: Y0 + h + 40, textAlign: 'center', opacity: easeOut((t - 0.4) / 0.4)}}><Kicker color={GREY}>Your balance is a leaf</Kicker></div>
    </AbsoluteFill>
  );
};

const Sting: React.FC<{dur: number}> = ({dur}) => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const {op} = useInOut(dur, 0.3, 0.45);
  const k = easeOut(t / 0.9);
  return (
    <AbsoluteFill style={{background: INK, justifyContent: 'center', alignItems: 'center', opacity: op}}>
      <Img src={staticFile('brand/logo-official-white.png')} style={{width: 640, transform: `scale(${0.94 + 0.06 * k})`, opacity: k}} />
      <div style={{marginTop: 46, opacity: easeOut((t - 0.5) / 0.5)}}><Kicker color={GREY}>Since 2017 · Built for traders</Kicker></div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{dur: number}> = ({dur}) => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const k = easeOut(t / 0.8);
  const out = interpolate(t, [dur - 0.6, dur], [1, 0], cl);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(90deg, rgba(7,9,10,0.92) 0%, rgba(7,9,10,0.75) 45%, rgba(7,9,10,0.35) 100%)`, opacity: k}} />
      {/* left column; the right half stays clear for YouTube end screen elements */}
      <AbsoluteFill style={{justifyContent: 'center', padding: '0 120px', opacity: k * out}}>
        <Img src={staticFile('brand/logo-official-white.png')} style={{width: 520}} />
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 84, color: WHITE, marginTop: 70, letterSpacing: -2, lineHeight: 1.02}}>Play your way.<br /><Em>Make it magic.</Em></div>
        <div style={{marginTop: 60, display: 'flex', gap: 22, alignItems: 'center'}}>
          <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 34, color: INK, background: LIME, padding: '14px 26px', borderRadius: 10}}>hotcoin.com</div>
          <div style={{fontFamily: MONO, fontWeight: 500, fontSize: 24, color: GREY, letterSpacing: 2}}>@HOTCOINGLOBAL</div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#000', opacity: 1 - out}} />
    </AbsoluteFill>
  );
};

// ---------- overlay schedule ----------
type Ov = {a: number; b: number; el: (dur: number) => React.ReactNode};
// spoken lines that replace each other (translation of a soundbite), left side
const Subs: React.FC<{lines: [number, React.ReactNode][]; dur: number; kicker: string}> = ({lines, dur, kicker}) => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const {op} = useInOut(dur);
  let idx = 0;
  lines.forEach(([st], i) => { if (t >= st) idx = i; });
  const k = easeOut((t - lines[idx][0]) / 0.3);
  return (
    <AbsoluteFill style={{opacity: op}}>
      <Scrim side="left" />
      <AbsoluteFill style={{justifyContent: 'center', padding: '0 120px'}}>
        <Kicker>{kicker}</Kicker>
        <div style={{marginTop: 26, width: 1000, fontFamily: SANS, fontWeight: 700, fontSize: 96, lineHeight: 1.04, color: WHITE, letterSpacing: -1.5, opacity: t < lines[0][0] ? 0 : k, transform: `translateY(${(1 - k) * 20}px)`}}>{lines[idx][1]}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const OV: Ov[] = [
  {a: T.hook + 0.1, b: W('hook', 'Nine') - 0.1, el: (d) => <Line kicker="Est. 2017" text={<>A small team. <Em>One exchange.</Em></>} dur={d} />},
  {a: W('hook', 'eight') - 0.15, b: W('hook', 'hundred') - 0.1, el: (d) => <Stat value="8.1M+" label="Users worldwide" dur={d} />},
  {a: W('hook', 'hundred') - 0.1, b: W('hook', 'And', 8) - 0.1, el: (d) => <Stat value="120+" label="Countries and regions" dur={d} />},
  {a: W('hook', 'World'), b: W('hook', 'This', 11) - 0.05, el: (d) => <Line kicker="Brand ambassador, Brazil" text={<>Ronaldinho <Em>joined.</Em></>} dur={d} />},
  {a: T.sting, b: T.c1, el: (d) => <Sting dur={d} />},

  {a: T.c1, b: T.what + 3.2, el: (d) => <ChapterCard n="01" title="What is" accent="Hotcoin?" dur={d} />},
  {a: W('what', 'three') - 0.1, b: W('what', 'five', 10) - 0.1, el: (d) => <Stat value="300+" label="Spot assets" dur={d} align="right" />},
  {a: W('what', 'five', 10) - 0.1, b: W('what', 'And', 12) - 0.1, el: (d) => <Stat value="500+" label="Futures markets" dur={d} align="right" />},
  {a: W('what', 'U.S.') - 0.2, b: W('what', 'Crypto', 26) - 0.1, el: (d) => (
    <Swap kicker="Same account" dur={d} items={([['U.S.', 'U.S. stocks'], ['Hong', 'HK stocks'], ['Japanese', 'Japan stocks'], ['Korean', 'Korea stocks'], ['Gold', 'Gold'], ['Commodities', 'Commodities'], ['forex', 'Forex'], ['indices', 'Indices'], ['ETFs', 'ETFs']] as [string, string][]).map(([w, l]) => [W('what', w) - (W('what', 'U.S.') - 0.2) - 0.05, l] as [number, string])} />
  )},
  {a: W('what', 'Crypto', 26), b: W('what', 'Around', 32) - 0.1, el: (d) => <Line pos="center" size={110} text={<>One login.<br /><Em>One wallet.</Em></>} dur={d} />},
  {a: W('what', 'copy') - 0.2, b: W('what', 'All') - 0.1, el: (d) => (
    <Build kicker="The toolkit" dur={d} rows={([['copy', 'Copy trading'], ['grid', 'Grid bots'], ['prediction', 'Prediction markets'], ['Earn', 'Earn'], ['Web3', 'Web3 wallet'], ['Hotcoin', 'Hotcoin Card']] as [string, string][]).map(([w, l]) => [W('what', w, w === 'Hotcoin' ? 39 : 0) - (W('what', 'copy') - 0.2), l] as [number, string])} />
  )},
  {a: W('what', 'All') - 0.1, b: T.c2 - 0.1, el: (d) => <Stat value="12" label="Languages" dur={d} />},

  {a: T.c2, b: T.history + 0.6, el: (d) => <ChapterCard n="02" title="2017 to" accent="now" dur={d} />},
  {a: T.history + 0.4, b: T.c3 - 0.2, el: (d) => <Rail start={T.history + 0.4} dur={d} />},

  {a: T.c3, b: T.events + 3.6, el: (d) => <ChapterCard n="03" title="On the" accent="ground" dur={d} />},
  {a: W('events', 'fifteen') - 0.1, b: W('events', 'Hong') - 0.2, el: (d) => <Stat value="15" label="Major events · 4 years running" dur={d} />},
  {a: W('events', 'Hong') - 0.1, b: W('events', 'Plus') - 0.1, el: (d) => (
    <Build kicker="Where we showed up" right size={46} dur={d} rows={([['Hong', 'Hong Kong Web3 Festival', 'Every April'], ['TOKEN2049', 'TOKEN2049', 'Singapore · Dubai'], ['Consensus', 'Consensus', 'Austin · Hong Kong'], ['Blockchain', 'Blockchain Life', 'Dubai'], ['Forum', 'Blockchain Forum', 'Moscow']] as [string, string, string][]).map(([w, l, s]) => [W('events', w) - (W('events', 'Hong') - 0.1), l, s] as [number, string, string])} />
  )},
  {a: W('events', 'This') - 0.1, b: W('events', 'had') - 0.1, el: (d) => <Line kicker="TOKEN2049 Singapore · Oct 2026" text={<>Level 5. <Em>The green booth.</Em></>} dur={d} />},

  {a: T.c4, b: T.people + 2.0, el: (d) => <ChapterCard n="04" title="The" accent="people" dur={d} />},
  ...(FOOTAGE.joe ? (() => {
    const j = FOOTAGE.joe!;
    const at = (src: number) => T.joe + src - j.from;
    const [c1, c2] = j.cut ?? [[0, 0], [0, 0]];
    return [
      {a: W('people', 'Joe'), b: at(c1[0]) - 0.1, el: (d) => <Line pos="left" kicker="Hotcoin · HK Web3 Festival 2026" size={120} text={<>Joe<br /><Em>Southeast Asia</Em></>} dur={d} />},
      {a: at(c1[1]) + 0.1, b: at(c2[0]) - 0.1, el: (d) => <Line pos="left" kicker="Hotcoin Live" size={96} text={<>Pro traders,<br /><Em>trading live.</Em></>} dur={d} />},
      {a: at(c2[1]) + 0.1, b: T.joe + JOE - 0.2, el: (d) => <Line pos="left" kicker="Interview: Why Scripted" size={96} text={<>Learn while<br /><Em>you watch.</Em></>} dur={d} />},
    ] as Ov[];
  })() : []),
  {a: W('people', 'It\'s') - 0.1, b: T.c5 - 0.1, el: (d) => <Line text={<>Hotcoin Academy.<br /><Em>Hotcoin Research.</Em></>} dur={d} />},

  {a: T.c5, b: T.ronaldinho + 4.0, el: (d) => <ChapterCard n="05" title="Nine years," accent="one legend" dur={d} />},
  {a: W('ronaldinho', 'Ronaldinho'), b: T.r10 - 0.1, el: (d) => <Line kicker="Brand ambassador · Brazil · Nov 2026" text="Ronaldinho" size={130} dur={d} />},
  ...(FOOTAGE.r10 ? [{a: T.r10 + 0.3, b: T.r10 + R10 - 0.1, el: (d) => <Subs kicker="Ronaldinho, in his words" dur={d} lines={([[5.3, <>Ronaldinho here.</>], [6.48, <>Play your way.</>], [7.52, <>Make the <Em>magic</Em> happen.</>], [9.18, <>See you at <Em>Hotcoin.</Em></>]] as [number, React.ReactNode][]).map(([t, el]) => [T.r10 + t - FOOTAGE.r10!.from - (T.r10 + 0.3), el] as [number, React.ReactNode])} />} as Ov] : []),
  {a: W('ronaldinho', 'six') - 0.15, b: W('ronaldinho', 'limited-edition') - 0.1, el: (d) => <Stat value="6,000,000" label="USDT · 9th anniversary rewards" dur={d} />},

  {a: T.c6, b: T.security + 1.6, el: (d) => <ChapterCard n="06" title="Built on" accent="trust" dur={d} />},
  {a: W('security', 'User'), b: W('security', 'Proof') - 0.1, el: (d) => (
    <Build kicker="Security" dur={d} rows={([['User', 'Hot and cold wallets', 'Multi-sig'], ['Real-time', 'Real-time risk monitoring', '24/7'], ['Third-party', 'Audits and bug bounties', 'External']] as [string, string, string][]).map(([w, l, s]) => [W('security', w) - W('security', 'User'), l, s] as [number, string, string])} />
  )},
  {a: W('security', 'Proof') - 0.1, b: W('security', 'On') - 0.2, el: (d) => (
    <>
      <Line pos="left" kicker="Proof of Reserves" size={84} text={<>Check that your<br />balance is <Em>backed.</Em></>} dur={d} />
      <Merkle dur={d} />
    </>
  )},
  {a: W('security', 'On') - 0.1, b: T.cta - 0.2, el: (d) => (
    <Build kicker="Registrations and licences" size={50} dur={d} rows={([['FinCEN', 'FinCEN MSB registration', 'United States'], ['AUSTRAC', 'AUSTRAC registration', 'Australia'], ['Global', 'FSC Global Business Licence', 'Mauritius'], ['CODE', 'CODE VASP Alliance member', 'South Korea']] as [string, string, string][]).map(([w, l, s]) => [W('security', w) - (W('security', 'On') - 0.1), l, s] as [number, string, string])} />
  )},
  {a: W('cta', 'Built') - 0.1, b: W('cta', 'If') - 0.1, el: (d) => <Line pos="left" size={120} text={<>Built for<br /><Em>traders.</Em></>} dur={d} />},
  {a: W('cta', 'This'), b: T.total, el: (d) => <EndCard dur={d} />},
];

OV.forEach((x, i) => { if (x.b <= x.a) throw new Error(`overlay ${i} ${x.a} ${x.b}`); });
// ---------- audio ----------
// music gains: bed = about -35 LUFS under the voice (-18 LUFS), open = about -23 LUFS in the gaps (tracks measured: 134 -7.3, 132 -8.4, 480 -11.2 LUFS)
const MUSIC: {file: string; a: number; b: number; from: number; bed: number; open: number}[] = [
  {file: 'intro/music/134.mp3', a: 0, b: T.c3 + 0.6, from: 0, bed: 0.041, open: 0.164},
  {file: 'intro/music/132.mp3', a: T.c3, b: T.c5 + 0.6, from: 0, bed: 0.047, open: 0.186},
  {file: 'intro/music/480.mp3', a: T.c5, b: T.total, from: 0, bed: 0.065, open: 0.257},
];
// VO windows (absolute seconds) for ducking
const VOWIN: [number, number][] = (Object.keys(VO) as Seg[]).flatMap((s) => P[s].map((q) => [q.at, q.at + q.dur] as [number, number]));
const DUCKWIN: [number, number][] = [...VOWIN, ...(JOE ? [[T.joe, T.joe + JOE] as [number, number]] : [])];
// inserts with their own music: our music drops out
const MUTEWIN: [number, number][] = [...(R10 ? [[T.r10 - 0.3, T.r10 + R10 + 0.3] as [number, number]] : []), ...(FILM ? [[T.film - 0.3, T.film + FILM + 0.3] as [number, number]] : [])];
const mute = (t: number) => {
  let m = 0;
  for (const [a, b] of MUTEWIN) m = Math.max(m, Math.min(interpolate(t, [a - 0.6, a], [0, 1], cl), interpolate(t, [b, b + 1.0], [1, 0], cl)));
  return 1 - m;
};
const INSERTS = ([[FOOTAGE.joe, T.joe], [FOOTAGE.r10, T.r10], [FOOTAGE.film, T.film]] as const).filter(([x]) => x) as unknown as [NonNullable<typeof FOOTAGE.joe>, number][];
const duck = (t: number) => {
  // 0 = open, 1 = fully ducked; 0.5 s ramps
  let d = 0;
  for (const [a, b] of DUCKWIN) d = Math.max(d, Math.min(interpolate(t, [a - 0.5, a], [0, 1], cl), interpolate(t, [b, b + 0.7], [1, 0], cl)));
  return d;
};

const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['700 80px "Inter Tight"', '600 80px "Inter Tight"', '700 30px "JetBrains Mono"', '500 30px "JetBrains Mono"', 'italic 400 80px "Instrument Serif"'].map((s) => document.fonts.load(s)))
      .then(() => continueRender(h));
  }, [h]);
};

export const Intro: React.FC = () => {
  useFonts();
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: INK}}>
      {SHOTS.map((s, i) => (
        <Sequence key={i} from={Math.max(0, f(s.a) - (i ? f(XF) : 0))} durationInFrames={f(s.b - s.a) + f(XF) * 2} layout="none">
          <Plate s={s} first={i === 0} />
        </Sequence>
      ))}
      {/* legibility gradient + vignette + grain */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(7,9,10,0) 45%, rgba(7,9,10,0.55) 100%)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)'}} />
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('grain.png')})`, opacity: 0.05, backgroundPosition: `${(fr * 37) % 200}px ${(fr * 53) % 200}px`, mixBlendMode: 'overlay'}} />
      {OV.map((o, i) => (
        <Sequence key={`o${i}`} from={f(o.a)} durationInFrames={Math.max(1, f(o.b - o.a))} layout="none">
          {o.el(o.b - o.a)}
        </Sequence>
      ))}
      {(Object.keys(VO) as Seg[]).flatMap((s) => P[s].map((q, i) => {
        const n = f(q.dur) + (i === P[s].length - 1 ? 15 : 0);
        const last = i === P[s].length - 1;
        return (
          <Sequence key={`vo-${s}-${i}`} from={f(q.at)} durationInFrames={n} layout="none">
            <Audio src={staticFile(`intro/vo/${s}.wav`)} startFrom={f(q.from)} volume={(lf) => (last ? 1 : interpolate(lf, [n - 4, n], [1, 0], cl)) * (i ? interpolate(lf, [0, 3], [0, 1], cl) : 1)} />
          </Sequence>
        );
      }))}
      {INSERTS.map(([x, at], i) => {
        const n = f(x.dur);
        return (
          <Sequence key={`ins${i}`} from={f(at)} durationInFrames={n} layout="none">
            <Audio src={staticFile(`intro/footage/${x.file}`)} startFrom={f(x.from)} volume={(lf) => x.gain * Math.min(interpolate(lf, [0, 5], [0, 1], cl), interpolate(lf, [n - (x.vertical ? 8 : 24), n], [1, 0], cl))} />
          </Sequence>
        );
      })}
      {MUSIC.map((m, i) => (
        <Sequence key={`m${i}`} from={f(m.a)} durationInFrames={f(m.b - m.a)} layout="none">
          <Audio src={staticFile(m.file)} startFrom={f(m.from)} volume={(lf) => {
            const t = m.a + lf / FPS;
            const fade = Math.min(interpolate(lf, [0, f(1.2)], [0, 1], cl), interpolate(lf, [f(m.b - m.a) - f(1.6), f(m.b - m.a)], [1, 0], cl));
            const fadeEnd = i === MUSIC.length - 1 ? interpolate(t, [T.total - 3, T.total - 0.2], [1, 0], cl) : 1;
            const lvl = m.open + (m.bed - m.open) * duck(t);
            return lvl * fade * fadeEnd * mute(t);
          }} />
        </Sequence>
      ))}
      <Audio src={staticFile('intro/vo/roomtone.wav')} volume={2.5} />
    </AbsoluteFill>
  );
};
