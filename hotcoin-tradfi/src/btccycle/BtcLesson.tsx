// "How to read Bitcoin's 50-month average": a slow, step-by-step chart lesson with hand-drawn mark-up (5 steps, ~56 s).
// Data: src/btccycle/data.ts (Binance BTC/USDT monthly candles; 50-month SMA of monthly closes). Every number below was
// checked against that data on Dec 2, 2026:
//   tops vs the line: Dec 2017 high 19,798.68 / SMA 1,393.35 = 14.21x; Nov 2021 69,000 / 17,386.85 = 3.97x;
//   Oct 2025 126,199.63 / 54,725.68 = 2.31x.
//   bear lows: Dec 2018 low 3,156.26 vs SMA 2,971.78 (+6.2%, held above); Nov 2022 low 15,476 vs SMA 22,608.94 (-31.5%).
//   closes under the line since 2017: Jun, Aug to Dec 2022, Jan, Feb, Aug 2023 (9), then every close above from Sep 2023
//   to May 2026; Jun 2026 (58,624.71 vs 59,277.54) and Nov 2026 (59,612.76 vs 64,233.11, -7.2%).
//   Dec 2026 is month to date, so the line and the shading stop at Nov 2026.
// Hand-drawn shapes: roughjs (MIT), seeded. Marker font: Caveat (OFL, @fontsource/caveat). Music: original, scripts/make-btclesson-music.py.
// 4:5, 1080x1350, 30 fps. Still: npx remotion still src/index.ts BtcLesson out/x.png --frame=800 --scale=2
import '@fontsource/inter-tight/700.css';
import '@fontsource/inter-tight/800.css';
import '@fontsource/caveat/600.css';
import '@fontsource/caveat/700.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, Easing} from 'remotion';
import rough from 'roughjs';
import {BTC} from './data';

export const LESSON_FPS = 30;
export const LESSON_DURATION = 1680;
const INK = '#0B0E11', GREY = '#8A9096', GRID = '#F0F1F2', UPC = '#17A86B', DNC = '#E5484D', MAC = '#2F6BFF', LIME = '#B8F26A';
const PEN_RED = '#D93036', PEN_BLUE = '#2456D6', PEN_GREEN = '#118A57';
const SANS = '"Inter Tight", sans-serif', MONO = '"JetBrains Mono", monospace', HAND = 'Caveat, cursive';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1), DRAW = Easing.bezier(0.45, 0, 0.35, 1);
const e = (f: number, a: number, b: number, ez = OUT) => interpolate(f, [a, b], [0, 1], {...cl, easing: ez});

// ---------- chart geometry ----------
const X0 = 40, X1 = 930, Y0 = 400, Y1 = 1040;
const LO = Math.log(1000), HI = Math.log(200000);
const N = BTC.length, STEP = (X1 - X0 - 16) / N;
const xAt = (i: number) => X0 + 8 + STEP * (i + 0.5);
const yAt = (v: number) => Y1 - (Math.log(v) - LO) / (HI - LO) * (Y1 - Y0);
const idx = (m: string) => BTC.findIndex((r) => r[0] === m);
const ma = (i: number) => BTC[i][5] as number;
const LAST_FINAL = idx('2026-11');                                   // Dec 2026 is month to date
const FIRST_ON = BTC.findIndex((r) => r[5] !== null);
const money = (v: number) => '$' + Math.round(v).toLocaleString('en-US');

// ---------- timeline ----------
const S = {intro: 0, s1: 120, s2: 390, s3: 690, s4: 960, s5: 1260, end: 1620};
const LINE_A = 160, LINE_B = 330;
const steps = [
  {at: S.intro, kicker: 'A 5-STEP CHART LESSON', title: <>Bitcoin vs its <span style={{color: MAC}}>50-month average</span></>,
    note: ['Monthly candles, Aug 2017 to today.', 'One line explains a lot about where we are.']},
  {at: S.s1, kicker: 'STEP 1 OF 5', title: <>The blue line is the <span style={{color: MAC}}>50-month average</span></>,
    note: ['Each point = average of the last 50 monthly closes.', '50 months is about 4 years, roughly one Bitcoin cycle.']},
  {at: S.s2, kicker: 'STEP 2 OF 5', title: <>Every top stretched far above it</>,
    note: ['At each cycle top, price was far above the line,', 'but less every time: 14.2x, then 4.0x, then 2.3x.']},
  {at: S.s3, kicker: 'STEP 3 OF 5', title: <>Bear markets came back to it</>,
    note: ['In 2018 the low held just above the line.', 'In 2022 price broke below it.']},
  {at: S.s4, kicker: 'STEP 4 OF 5', title: <>Where we are now</>,
    note: ['November closed at $59,613, under the line at $64,233.', 'June 2026 did too. Before that: only in 2022 and 2023.']},
  {at: S.s5, kicker: 'STEP 5 OF 5', title: <>What it means</>, note: [] as string[]},
];

const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['800 56px "Inter Tight"', '700 30px "Inter Tight"', '700 20px "JetBrains Mono"', '700 44px Caveat', '600 44px Caveat'].map((s) => document.fonts.load(s)))
      .then(() => setTimeout(() => continueRender(h), 100));
  }, [h]);
};

// ---------- hand-drawn primitives ----------
const gen = rough.generator();
type DrawProps = {f: number; at: number; dur?: number; color?: string; w?: number; seed?: number; dim?: number};
const Strokes: React.FC<{ds: string[]} & DrawProps> = ({ds, f, at, dur = 18, color = PEN_RED, w = 3.6, dim = 1}) => <>{ds.map((d, i) => {
  const p = e(f, at + i * (dur * 0.45), at + i * (dur * 0.45) + dur, DRAW);
  return <path key={i} d={d} pathLength={1} fill="none" stroke={color} strokeWidth={i ? w * 0.7 : w} strokeLinecap="round" strokeLinejoin="round"
    strokeDasharray={1} strokeDashoffset={1 - p} opacity={p > 0 ? dim : 0} />;
})}</>;
const RRing: React.FC<DrawProps & {cx: number; cy: number; rw: number; rh: number}> = ({cx, cy, rw, rh, seed = 3, ...p}) =>
  <Strokes ds={gen.toPaths(gen.ellipse(cx, cy, rw, rh, {seed, roughness: 1.4, bowing: 1})).map((x) => x.d)} {...p} />;
const RArrow: React.FC<DrawProps & {x1: number; y1: number; x2: number; y2: number; both?: boolean}> = ({x1, y1, x2, y2, both, seed = 5, ...p}) => {
  const a = Math.atan2(y2 - y1, x2 - x1), hl = 18;
  const head = (x: number, y: number, ang: number) => gen.toPaths(gen.linearPath([[x + Math.cos(ang + 2.6) * hl, y + Math.sin(ang + 2.6) * hl], [x, y], [x + Math.cos(ang - 2.6) * hl, y + Math.sin(ang - 2.6) * hl]], {seed, roughness: 0.8})).map((x) => x.d);
  const shaft = gen.toPaths(gen.line(x1, y1, x2, y2, {seed, roughness: 0.9, bowing: 1.5})).map((x) => x.d);
  const ds = [...shaft.slice(0, 1), ...head(x2, y2, a), ...(both ? head(x1, y1, a + Math.PI) : [])];
  return <Strokes ds={ds} {...p} />;
};

// handwriting: wipes on left to right like a pen
const Write: React.FC<{f: number; at: number; dur?: number; style?: React.CSSProperties; children: React.ReactNode; dim?: number}> = ({f, at, dur = 26, style, children, dim = 1}) => {
  const p = e(f, at, at + dur, Easing.linear);
  if (p <= 0) return null;
  return <div style={{position: 'absolute', clipPath: `inset(-20px ${(1 - p) * 100}% -20px -20px)`, opacity: dim, ...style}}>{children}</div>;
};
const Hi: React.FC<{children: React.ReactNode}> = ({children}) =>
  <span style={{background: `linear-gradient(transparent 52%, ${LIME} 52%, ${LIME} 92%, transparent 92%)`, padding: '0 4px'}}>{children}</span>;

// several handwritten lines, written one after another
const Lines: React.FC<{f: number; at: number; lines: React.ReactNode[]; lens: number[]; lh: number; style: React.CSSProperties}> = ({f, at, lines, lens, lh, style}) => {
  let t = at;
  return <>{lines.map((ln, i) => {
    const dur = Math.max(14, Math.round(lens[i] * 0.9)); const start = t; t += dur + 4;
    return <div key={i} style={{position: 'relative', height: lh}}>
      <Write f={f} at={start} dur={dur} style={{left: 0, top: 0, whiteSpace: 'nowrap', ...style}}>{ln}</Write>
    </div>;
  })}</>;
};

export const BtcLesson: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const stepIdx = steps.reduce((acc, s, i) => (f >= s.at ? i : acc), 0);
  const fadeOld = (from: number) => (f >= S.s5 ? interpolate(f, [S.s5, S.s5 + 16], [0.18, 0], cl) : f >= from ? interpolate(f, [from, from + 20], [1, 0.18], cl) : 1); // earlier steps step back, then clear for the card

  // average line, drawn in during step 1, final months only
  const lineP = interpolate(f, [LINE_A, LINE_B], [FIRST_ON, LAST_FINAL], {...cl, easing: DRAW});
  const li = Math.floor(lineP), lf = lineP - li;
  const pts: string[] = [];
  for (let i = FIRST_ON; i <= li; i++) pts.push(`${xAt(i).toFixed(1)},${yAt(ma(i)).toFixed(1)}`);
  if (li < LAST_FINAL && f >= LINE_A) {
    const v = ma(li) * (1 - lf) + ma(li + 1) * lf;
    pts.push(`${(xAt(li) + STEP * lf).toFixed(1)},${yAt(v).toFixed(1)}`);
  }
  const penX = li < LAST_FINAL ? xAt(li) + STEP * lf : xAt(LAST_FINAL);
  const penY = yAt(li < LAST_FINAL ? ma(li) * (1 - lf) + ma(li + 1) * lf : ma(LAST_FINAL));

  // closes under the line (final months)
  const runs: number[][] = [];
  for (let i = 0; i <= LAST_FINAL; i++) {
    const r = BTC[i];
    if (r[5] !== null && r[4] < (r[5] as number)) {
      const last = runs[runs.length - 1];
      if (last && last[last.length - 1] === i - 1) last.push(i); else runs.push([i]);
    }
  }
  const shadeP = e(f, S.s4 + 40, S.s4 + 80);
  const yearTicks = BTC.map((r, i) => [r[0], i] as const).filter(([m]) => m.endsWith('-01'));
  const priceTicks = [1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000];
  const dimChart = interpolate(f, [S.s5, S.s5 + 24], [0, 0.82], cl);

  const tops = [
    {m: '2017-12', x: '14.2x', label: '2017 top $19.8K', at: S.s2 + 40},
    {m: '2021-11', x: '4.0x', label: '2021 top $69K', at: S.s2 + 120},
    {m: '2025-10', x: '2.3x', label: '2025 top $126.2K', at: S.s2 + 200},
  ];
  const lows = [
    {m: '2018-12', label: '2018 low $3.2K', sub: 'held above the line', col: PEN_GREEN, at: S.s3 + 40, seed: 9},
    {m: '2022-11', label: '2022 low $15.5K', sub: 'broke below the line', col: PEN_RED, at: S.s3 + 140, seed: 13},
  ];
  const nov = LAST_FINAL, jun = idx('2026-06');
  const st = steps[stepIdx];
  const stP = e(f, st.at, st.at + 18);

  return (
    <AbsoluteFill style={{background: '#FFFFFF', fontFamily: SANS, color: INK}}>
      <Audio src={staticFile('btccycle/lesson.wav')} />
      {/* header */}
      <Img src={staticFile('brand/logo-official-black.png')} style={{position: 'absolute', left: 56, top: 54, height: 40}} />
      <div style={{position: 'absolute', right: 56, top: 50, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 16px 8px 8px', borderRadius: 99, background: '#F4F5F6'}}>
        <Img src={staticFile('btccycle/btc.png')} style={{width: 36, height: 36}} />
        <span style={{font: `700 22px ${MONO}`, letterSpacing: 1}}>BTC/USDT · 1M</span>
      </div>
      {/* step title */}
      <div key={stepIdx} style={{position: 'absolute', left: 56, right: 56, top: 140, opacity: stP, transform: `translateY(${(1 - stP) * 16}px)`}}>
        <div style={{font: `700 22px ${MONO}`, letterSpacing: 5, color: PEN_GREEN}}>{st.kicker}</div>
        <div style={{font: `800 58px/1.06 ${SANS}`, letterSpacing: -2, marginTop: 14}}>{st.title}</div>
      </div>
      {/* step dots */}
      <div style={{position: 'absolute', left: 56, top: 330, display: 'flex', gap: 10}}>
        {[1, 2, 3, 4, 5].map((n) => <div key={n} style={{width: n === stepIdx ? 46 : 14, height: 14, borderRadius: 7, background: n <= stepIdx ? INK : '#E3E5E7'}} />)}
      </div>

      <svg width={1080} height={1350} style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id="plot"><rect x={X0} y={Y0 - 30} width={X1 - X0} height={Y1 - Y0 + 30} /></clipPath></defs>
        {priceTicks.map((v) => <g key={v}>
          <line x1={X0} x2={X1} y1={yAt(v)} y2={yAt(v)} stroke={GRID} strokeWidth={1.5} />
          <text x={X1 + 16} y={yAt(v) + 7} style={{font: `500 20px ${MONO}`, fill: GREY}}>{`${v / 1000}K`}</text>
        </g>)}
        {yearTicks.map(([m, i]) => <text key={m} x={xAt(i)} y={Y1 + 36} textAnchor="middle" style={{font: `500 20px ${MONO}`, fill: GREY}}>{m.slice(0, 4)}</text>)}
        <line x1={X1} x2={X1} y1={Y0 - 30} y2={Y1} stroke="#DADDE0" strokeWidth={1.5} />

        {/* shading: closes under the line */}
        {runs.map((r, j) => {
          const a = r[0], b = r[r.length - 1], pad = STEP / 2;
          const top = r.map((i) => `${xAt(i)},${yAt(ma(i))}`);
          const bot = r.slice().reverse().map((i) => `${xAt(i)},${yAt(BTC[i][4])}`);
          return <polygon key={j} points={[`${xAt(a) - pad},${yAt(ma(a))}`, ...top, `${xAt(b) + pad},${yAt(ma(b))}`, `${xAt(b) + pad},${yAt(BTC[b][4])}`, ...bot, `${xAt(a) - pad},${yAt(BTC[a][4])}`].join(' ')}
            fill={DNC} opacity={0.22 * shadeP} />;
        })}

        {/* candles */}
        {BTC.map((r, i) => {
          const [, o, h, l, c] = r; const col = c >= o ? UPC : DNC, x = xAt(i);
          const yt = yAt(Math.max(o, c)), yb = yAt(Math.min(o, c));
          return <g key={i} opacity={i === N - 1 ? 0.55 : 1}>
            <line x1={x} x2={x} y1={yAt(h)} y2={yAt(l)} stroke={col} strokeWidth={1.6} />
            <rect x={x - STEP * 0.32} y={yt} width={STEP * 0.64} height={Math.max(1.5, yb - yt)} fill={col} />
          </g>;
        })}

        {/* the average */}
        {pts.length > 1 && <polyline clipPath="url(#plot)" points={pts.join(' ')} fill="none" stroke={MAC} strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" />}
        {f >= LINE_A && f < LINE_B + 6 && <circle cx={penX} cy={penY} r={8} fill={MAC} stroke="#fff" strokeWidth={3} />}

        {/* step 1: label the line */}
        <g opacity={fadeOld(S.s2) * (1 - e(f, S.s4, S.s4 + 16))}>
          <RArrow f={f} at={LINE_B + 10} x1={xAt(idx('2024-06'))} y1={yAt(9000)} x2={xAt(idx('2024-06'))} y2={yAt(ma(idx('2024-06'))) + 12} color={PEN_BLUE} seed={4} />
        </g>

        {/* step 2: distance from the line at each top */}
        {tops.map((t, j) => {
          const i = idx(t.m), x = xAt(i);
          return <g key={t.m} opacity={fadeOld(S.s3)}>
            <RArrow f={f} at={t.at} x1={x} y1={yAt(ma(i)) - 6} x2={x} y2={yAt(BTC[i][2]) + 8} both color={PEN_RED} seed={20 + j} dur={22} />
          </g>;
        })}

        {/* step 3: the two bear lows */}
        {lows.map((l) => {
          const i = idx(l.m);
          return <g key={l.m} opacity={fadeOld(S.s4)}>
            <RRing f={f} at={l.at} cx={xAt(i)} cy={yAt(BTC[i][3]) + 4} rw={70} rh={46} color={l.col} seed={l.seed} />
          </g>;
        })}

        {/* step 4: November close vs the line */}
        <g opacity={fadeOld(S.s5)}>
          <RRing f={f} at={S.s4 + 100} cx={xAt(nov) - 6} cy={(yAt(BTC[nov][4]) + yAt(ma(nov))) / 2} rw={70} rh={92} color={PEN_RED} seed={31} />
          <RRing f={f} at={S.s4 + 150} cx={xAt(jun)} cy={(yAt(BTC[jun][4]) + yAt(ma(jun))) / 2 + 4} rw={44} rh={56} color={PEN_RED} seed={37} w={3} />
          <RArrow f={f} at={S.s4 + 190} x1={xAt(idx('2026-02'))} y1={yAt(16500)} x2={xAt(nov) - 8} y2={yAt(BTC[nov][4]) + 40} color={PEN_RED} seed={41} />
          <RArrow f={f} at={S.s4 + 220} x1={xAt(idx('2021-08'))} y1={yAt(1900)} x2={xAt(idx('2022-09'))} y2={yAt(14500)} color={PEN_RED} seed={43} />
        </g>
        {dimChart > 0 && <rect x={0} y={Y0 - 40} width={1080} height={Y1 - Y0 + 100} fill="#FFFFFF" opacity={dimChart} />}
      </svg>

      {/* handwritten chart notes */}
      <div style={{opacity: fadeOld(S.s2) * (1 - e(f, S.s4, S.s4 + 16))}}>
        <Write f={f} at={LINE_B + 26} style={{left: xAt(idx('2024-06')) - 140, top: yAt(9000) + 6, font: `700 40px ${HAND}`, color: PEN_BLUE, whiteSpace: 'nowrap'}}>50-month average</Write>
      </div>
      {tops.map((t) => {
        const i = idx(t.m), x = Math.min(X1 - 230, Math.max(X0 + 4, xAt(i) - 90)), y = yAt(BTC[i][2]) - 92;
        return <div key={t.m} style={{opacity: fadeOld(S.s3)}}>
          <Write f={f} at={t.at + 18} style={{left: x, top: y, whiteSpace: 'nowrap'}}>
            <div style={{font: `700 46px ${HAND}`, color: PEN_RED, lineHeight: 1}}>{t.x}</div>
            <div style={{font: `600 28px ${HAND}`, color: INK, lineHeight: 1.05}}>{t.label}</div>
          </Write>
        </div>;
      })}
      {lows.map((l) => {
        const i = idx(l.m);
        return <div key={l.m} style={{opacity: fadeOld(S.s4)}}>
          <Write f={f} at={l.at + 20} style={{left: Math.max(X0 + 4, xAt(i) - 90), top: yAt(BTC[i][3]) + 34, whiteSpace: 'nowrap'}}>
            <div style={{font: `700 34px ${HAND}`, color: INK, lineHeight: 1}}>{l.label}</div>
            <div style={{font: `700 32px ${HAND}`, color: l.col, lineHeight: 1.05}}>{l.sub}</div>
          </Write>
        </div>;
      })}
      <div style={{opacity: fadeOld(S.s5)}}>
        <Write f={f} at={S.s4 + 236} style={{left: xAt(idx('2019-11')), top: yAt(1900) + 4, whiteSpace: 'nowrap'}}>
          <div style={{font: `700 32px ${HAND}`, color: PEN_RED, lineHeight: 1}}>red = closed under the line</div>
        </Write>
        <Write f={f} at={S.s4 + 120} style={{left: xAt(idx('2024-02')), top: yAt(15500), whiteSpace: 'nowrap'}}>
          <div style={{font: `700 36px ${HAND}`, color: INK, lineHeight: 1}}>Nov close $59,613</div>
          <div style={{font: `700 36px ${HAND}`, color: PEN_BLUE, lineHeight: 1.05}}>line $64,233</div>
          <div style={{font: `700 32px ${HAND}`, color: PEN_RED, lineHeight: 1.1}}>June did too</div>
        </Write>
      </div>

      {/* step 5: takeaway card */}
      {f >= S.s5 + 10 && (() => {
        const p = e(f, S.s5 + 10, S.s5 + 34);
        const items: [number, React.ReactNode[], number[]][] = [
          [S.s5 + 50, [<>A close under the line has meant a <Hi>deep bear phase</Hi>,</>, <>not a top.</>], [52, 10]],
          [S.s5 + 130, [<>2022-23: 9 monthly closes under it. Then BTC</>, <>stayed above it from Sep 2023 to May 2026.</>], [44, 42]],
          [S.s5 + 220, [<>Level to watch: a <Hi>monthly close back above the line</Hi></>, <>(about $64K now).</>], [52, 17]],
        ];
        return <div style={{position: 'absolute', left: 70, right: 70, top: 440, padding: '40px 46px 34px', background: '#FFFDF4', borderRadius: 10,
          boxShadow: '0 2px 3px rgba(0,0,0,.12), 0 24px 60px rgba(0,0,0,.16)', transform: `rotate(-1deg) translateY(${(1 - p) * 30}px)`, opacity: p}}>
          {items.map(([at, lines, lens], i) => <div key={i} style={{display: 'flex', gap: 18, marginBottom: 22}}>
            <div style={{font: `700 44px/1.12 ${HAND}`, color: PEN_GREEN, opacity: f >= at ? 1 : 0, width: 30}}>{i + 1}.</div>
            <div style={{flex: 1}}><Lines f={f} at={at} lines={lines} lens={lens} lh={52} style={{font: `700 44px/1.12 ${HAND}`, color: INK}} /></div>
          </div>)}
          <div style={{position: 'relative', height: 50}}>
            <Write f={f} at={S.s5 + 300} dur={30} style={{left: 0, top: 0, font: `600 38px ${HAND}`, color: GREY, whiteSpace: 'nowrap'}}>Past patterns are not a promise.</Write>
          </div>
        </div>;
      })()}

      {/* bottom note for the step */}
      {st.note.length > 0 && <div key={'n' + stepIdx} style={{position: 'absolute', left: 56, right: 56, top: 1110, display: 'flex', gap: 22}}>
        <div style={{width: 8, borderRadius: 4, background: LIME, opacity: stP}} />
        <div style={{flex: 1}}>
          <Lines f={f} at={st.at + 22} lines={st.note} lens={st.note.map((x) => x.length)} lh={54} style={{font: `700 46px/1.12 ${HAND}`, color: INK}} />
        </div>
      </div>}
      {f >= S.end && <div style={{position: 'absolute', left: 0, right: 0, top: 1150, display: 'flex', justifyContent: 'center', opacity: e(f, S.end, S.end + 16)}}>
        <div style={{font: `800 30px ${SANS}`, background: INK, color: '#fff', padding: '18px 34px', borderRadius: 99}}>Track $BTC live on Hotcoin</div>
      </div>}
    </AbsoluteFill>
  );
};
