// "BTC is below its 50-month average": a chart-drawing video in the style of an analyst marking up a TradingView chart.
// A crosshair sweeps the monthly candles, the 50-month average draws in behind it, cycle tops and bottoms get labelled,
// the below-average stretches shade red, then hand-drawn red rings mark the point. Data only, no forecast.
// Data: src/btccycle/data.ts (Binance BTC/USDT 1M candles + 50-month SMA; sources noted there). Checked Dec 2, 2026:
//   Nov 2026 close 59,612.76 vs 50M SMA 64,233; closes below the SMA since Jun 2017: Jun 2022 to Aug 2023, Jun 2026, Nov 2026.
// BTC logo: CoinGecko (public/btccycle/btc.png). Hand-drawn rings: roughjs (MIT), seeded so every render is identical.
// 4:5, 1080x1350, 30 fps. Still: npx remotion still src/index.ts BtcCycle out/btc.png --frame=300 --scale=2
import '@fontsource/inter-tight/700.css';
import '@fontsource/inter-tight/800.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, Easing} from 'remotion';
import rough from 'roughjs';
import {BTC} from './data';

export const BTC_FPS = 30;
export const BTC_DURATION = 450;
const INK = '#0B0E11', GREY = '#8A9096', GRID = '#EEF0F1', UPC = '#17A86B', DNC = '#E5484D', MAC = '#2F6BFF';
const SANS = '"Inter Tight", sans-serif', MONO = '"JetBrains Mono", monospace';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1), MOVE = Easing.bezier(0.45, 0, 0.2, 1);
const e = (f: number, a: number, b: number, ez = OUT) => interpolate(f, [a, b], [0, 1], {...cl, easing: ez});

// ---------- chart geometry ----------
const X0 = 40, X1 = 930, Y0 = 380, Y1 = 1150;          // plot box
const LO = Math.log(2000), HI = Math.log(200000);       // log price scale
const N = BTC.length, STEP = (X1 - X0 - 16) / N;
const xAt = (i: number) => X0 + 8 + STEP * (i + 0.5);
const yAt = (v: number) => Y1 - (Math.log(v) - LO) / (HI - LO) * (Y1 - Y0);
const idx = (m: string) => BTC.findIndex((r) => r[0] === m);
const k = (v: number) => (v >= 100000 ? `$${(v / 1000).toFixed(1)}K` : v >= 10000 ? `$${(v / 1000).toFixed(1)}K` : `$${(v / 1000).toFixed(1)}K`);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtM = (m: string) => `${MON[+m.slice(5) - 1]} ${m.slice(0, 4)}`;
const money = (v: number) => '$' + Math.round(v).toLocaleString('en-US');

// ---------- timeline (frames @30) ----------
const SWEEP_A = 12, SWEEP_B = 168;                      // crosshair rides the average left to right
const firstMA = BTC.findIndex((r) => r[5] !== null && (r[5] as number) >= 2300); // first month the average is on the chart
const sweepI = (f: number) => interpolate(f, [SWEEP_A, SWEEP_B], [firstMA, N - 1], {...cl, easing: MOVE});
const atI = (i: number) => Math.max(SWEEP_A + 4, SWEEP_A + (SWEEP_B - SWEEP_A) * ((i - firstMA) / (N - 1 - firstMA))); // approx frame the sweep reaches i
const SHADE = 186, RING = 236, CTA = 360;

type Mark = {m: string; text: string; kind: 'top' | 'bot' | 'now'};
const MARKS: Mark[] = [
  {m: '2017-12', text: '2017 ATH', kind: 'top'},
  {m: '2018-12', text: '2018 BOTTOM', kind: 'bot'},
  {m: '2021-11', text: '2021 ATH', kind: 'top'},
  {m: '2022-11', text: '2022 BOTTOM', kind: 'bot'},
  {m: '2025-10', text: '2025 ATH', kind: 'top'},
  {m: '2026-11', text: '2026 LOW', kind: 'bot'},
];

const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['800 60px "Inter Tight"', '700 30px "Inter Tight"', '500 20px "JetBrains Mono"', '700 20px "JetBrains Mono"'].map((s) => document.fonts.load(s)))
      .then(() => setTimeout(() => continueRender(h), 100));
  }, [h]);
};

// Seeded rough ellipse, drawn on with a dash offset.
const gen = rough.generator();
const ring = (cx: number, cy: number, w: number, h: number, seed: number) =>
  gen.toPaths(gen.ellipse(cx, cy, w, h, {seed, roughness: 1.6, bowing: 1.2, strokeWidth: 4, stroke: DNC, disableMultiStroke: false}))
    .map((p) => p.d);
const Ring: React.FC<{f: number; at: number; cx: number; cy: number; w: number; h: number; seed: number}> = ({f, at, cx, cy, w, h, seed}) => {
  const ds = ring(cx, cy, w, h, seed);
  return <>{ds.map((d, i) => {
    const p = e(f, at + i * 6, at + i * 6 + 14, Easing.bezier(0.4, 0, 0.3, 1));
    return <path key={i} d={d} pathLength={1} fill="none" stroke={DNC} strokeWidth={i ? 2.6 : 4} strokeLinecap="round"
      strokeDasharray={1} strokeDashoffset={1 - p} opacity={p > 0 ? 1 : 0} />;
  })}</>;
};

export const BtcCycle: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const si = sweepI(f);
  const cursorOn = f >= SWEEP_A - 4 && f < SWEEP_B + 14;
  const ci = Math.min(N - 1, Math.max(firstMA, si));
  const i0 = Math.floor(ci), fr = ci - i0;
  const maAt = (i: number) => BTC[i][5] as number;
  const curMA = i0 >= N - 1 ? maAt(N - 1) : maAt(i0) * (1 - fr) + maAt(i0 + 1) * fr;
  const cx = xAt(ci), cy = yAt(curMA);

  // average line up to the crosshair
  const maPts: string[] = [];
  for (let i = firstMA; i <= Math.min(N - 1, i0); i++) maPts.push(`${xAt(i).toFixed(1)},${yAt(maAt(i)).toFixed(1)}`);
  if (i0 < N - 1 && f >= SWEEP_A) maPts.push(`${cx.toFixed(1)},${cy.toFixed(1)}`);

  // red shading where the close sits under the average
  const runs: number[][] = [];
  BTC.forEach((r, i) => {
    if (r[5] !== null && r[4] < (r[5] as number)) {
      const last = runs[runs.length - 1];
      if (last && last[last.length - 1] === i - 1) last.push(i); else runs.push([i]);
    }
  });
  const shadeP = e(f, SHADE, SHADE + 20);

  const now = BTC[N - 1];
  const yearTicks = BTC.map((r, i) => [r[0], i] as const).filter(([m]) => m.endsWith('-01'));
  const priceTicks = [2000, 5000, 10000, 20000, 50000, 100000, 200000];

  // title ring geometry (around "50-month average")
  const titleRing = {cx: 330, cy: 236, w: 520, h: 92};
  const botI = idx('2022-11'), nowI = N - 1;

  return (
    <AbsoluteFill style={{background: '#FFFFFF', fontFamily: SANS, color: INK}}>
      <Audio src={staticFile('btccycle/beat.wav')} />
      {/* header */}
      <Img src={staticFile('brand/logo-official-black.png')} style={{position: 'absolute', left: 56, top: 54, height: 40}} />
      <div style={{position: 'absolute', right: 56, top: 50, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 16px 8px 8px', borderRadius: 99, background: '#F4F5F6'}}>
        <Img src={staticFile('btccycle/btc.png')} style={{width: 36, height: 36}} />
        <span style={{font: `700 22px ${MONO}`, letterSpacing: 1}}>BTC/USDT · 1M</span>
      </div>
      <div style={{position: 'absolute', left: 56, top: 140, font: `800 62px/1.04 ${SANS}`, letterSpacing: -2.4}}>
        Bitcoin closed under its<br /><span style={{color: MAC}}>50-month average.</span>
      </div>
      <div style={{position: 'absolute', left: 58, top: 300, font: `700 28px ${SANS}`, color: '#4A5056', letterSpacing: -0.3,
        opacity: e(f, SHADE + 6, SHADE + 22), transform: `translateY(${(1 - e(f, SHADE + 6, SHADE + 22)) * 14}px)`}}>
        Since 2017 that happened only once before: the 2022 bottom.
      </div>

      <svg width={1080} height={1350} style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id="plot"><rect x={X0} y={Y0 - 20} width={X1 - X0} height={Y1 - Y0 + 20} /></clipPath></defs>
        {/* grid + axes */}
        {priceTicks.map((v) => <g key={v}>
          <line x1={X0} x2={X1} y1={yAt(v)} y2={yAt(v)} stroke={GRID} strokeWidth={1.5} />
          <text x={X1 + 18} y={yAt(v) + 7} style={{font: `500 20px ${MONO}`, fill: GREY}}>{v >= 1000 ? `${v / 1000}K` : v}</text>
        </g>)}
        {yearTicks.map(([m, i]) => <g key={m}>
          <line x1={xAt(i)} x2={xAt(i)} y1={Y0} y2={Y1} stroke={GRID} strokeWidth={1.5} />
          <text x={xAt(i)} y={Y1 + 40} textAnchor="middle" style={{font: `500 20px ${MONO}`, fill: GREY}}>{m.slice(0, 4)}</text>
        </g>)}
        <line x1={X1} x2={X1} y1={Y0 - 20} y2={Y1} stroke="#DADDE0" strokeWidth={1.5} />

        {/* shading under the average */}
        {runs.map((r, j) => {
          const a = r[0], b = r[r.length - 1];
          const top = r.map((i) => `${xAt(i)},${yAt(maAt(i))}`);
          const bot = r.slice().reverse().map((i) => `${xAt(i)},${yAt(BTC[i][4])}`);
          const pad = STEP / 2;
          return <polygon key={j} points={[`${xAt(a) - pad},${yAt(maAt(a))}`, ...top, `${xAt(b) + pad},${yAt(maAt(b))}`, `${xAt(b) + pad},${yAt(BTC[b][4])}`, ...bot, `${xAt(a) - pad},${yAt(BTC[a][4])}`].join(' ')}
            fill={DNC} opacity={0.18 * shadeP} />;
        })}

        {/* candles */}
        {BTC.map((r, i) => {
          const [, o, h, l, c] = r; const up = c >= o, col = up ? UPC : DNC, x = xAt(i);
          const yt = yAt(Math.max(o, c)), yb = yAt(Math.min(o, c));
          return <g key={i}>
            <line x1={x} x2={x} y1={yAt(h)} y2={yAt(l)} stroke={col} strokeWidth={1.6} />
            <rect x={x - STEP * 0.32} y={yt} width={STEP * 0.64} height={Math.max(1.5, yb - yt)} fill={col} />
          </g>;
        })}

        {/* ATH lines grow right with the sweep */}
        {MARKS.filter((m) => m.kind === 'top').map((m) => {
          const i = idx(m.m), y = yAt(BTC[i][2]);
          let end = BTC.findIndex((r, j) => j > i && r[2] > BTC[i][2]); if (end < 0) end = N - 1;
          const g = Math.max(0, Math.min(1, (si - i) / Math.max(1, end - i)));
          if (si < i) return null;
          return <line key={m.m} x1={xAt(i)} x2={xAt(i) + (xAt(end) - xAt(i)) * g} y1={y} y2={y} stroke={DNC} strokeWidth={2.2} strokeDasharray="7 6" />;
        })}

        {/* the 50-month average */}
        {maPts.length > 1 && <polyline clipPath="url(#plot)" points={maPts.join(' ')} fill="none" stroke={MAC} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />}

        {/* bottom dots */}
        {MARKS.filter((m) => m.kind === 'bot').map((m) => {
          const i = idx(m.m); const p = e(f, atI(i), atI(i) + 10);
          if (p <= 0) return null;
          return <circle key={m.m} cx={xAt(i)} cy={yAt(BTC[i][3])} r={9 * p} fill={UPC} stroke="#fff" strokeWidth={3} />;
        })}

        {/* crosshair */}
        {cursorOn && <g opacity={e(f, SWEEP_A - 4, SWEEP_A + 4) * (1 - e(f, SWEEP_B + 2, SWEEP_B + 14))}>
          <line x1={cx} x2={cx} y1={Y0 - 20} y2={Y1} stroke={INK} strokeOpacity={0.45} strokeWidth={1.4} strokeDasharray="5 5" />
          <line x1={X0} x2={X1} y1={cy} y2={cy} stroke={INK} strokeOpacity={0.45} strokeWidth={1.4} strokeDasharray="5 5" />
          <path d={`M${cx - 13} ${cy} H${cx + 13} M${cx} ${cy - 13} V${cy + 13}`} stroke={INK} strokeWidth={2.4} />
          <rect x={X1 + 4} y={cy - 18} width={142} height={36} rx={4} fill={INK} />
          <text x={X1 + 75} y={cy + 7} textAnchor="middle" style={{font: `700 20px ${MONO}`, fill: '#fff'}}>{Math.round(curMA).toLocaleString('en-US')}</text>
          <rect x={cx - 64} y={Y1 + 12} width={128} height={36} rx={4} fill={INK} />
          <text x={cx} y={Y1 + 37} textAnchor="middle" style={{font: `700 20px ${MONO}`, fill: '#fff'}}>{fmtM(BTC[Math.round(ci)][0])}</text>
        </g>}

        {/* live price tag */}
        <rect x={X1 + 4} y={yAt(now[4]) - 18} width={142} height={36} rx={4} fill={DNC} opacity={f < SWEEP_A || f > SWEEP_B + 8 ? 1 : 0.0} />
        <text x={X1 + 75} y={yAt(now[4]) + 7} textAnchor="middle" style={{font: `700 20px ${MONO}`, fill: '#fff'}} opacity={f < SWEEP_A || f > SWEEP_B + 8 ? 1 : 0}>{Math.round(now[4]).toLocaleString('en-US')}</text>

        {/* rings */}
        <Ring f={f} at={RING} cx={titleRing.cx} cy={titleRing.cy} w={titleRing.w} h={titleRing.h} seed={7} />
        <Ring f={f} at={RING + 26} cx={xAt(botI) + 6} cy={yAt(BTC[botI][3]) + 34} w={250} h={78} seed={11} />
        <Ring f={f} at={RING + 52} cx={790} cy={yAt(26000) + 50} w={300} h={150} seed={19} />
      </svg>

      {/* labels */}
      {MARKS.map((m) => {
        const i = idx(m.m); const r = BTC[i]; const p = e(f, atI(i), atI(i) + 12);
        if (p <= 0) return null;
        const top = m.kind === 'top';
        const v = top ? r[2] : r[3];
        const x = Math.max(X0 + 96, Math.min(X1 - 100, xAt(i))), y = top ? yAt(v) - 64 : yAt(v) + 18;
        return <div key={m.m} style={{position: 'absolute', left: x - 120, width: 240, top: y, textAlign: 'center', opacity: p,
          transform: `translateY(${(1 - p) * (top ? 10 : -10)}px)`}}>
          <div style={{font: `800 22px ${SANS}`, letterSpacing: 0.4}}>{m.text}</div>
          <div style={{font: `700 20px ${MONO}`, color: top ? DNC : UPC}}>{k(v)}</div>
        </div>;
      })}
      {(() => {
        const p = e(f, SWEEP_B - 6, SWEEP_B + 8);
        if (p <= 0) return null;
        const x = xAt(nowI), y = yAt(now[4]);
        const lx = 662, ly = yAt(26000);
        const ap = e(f, SWEEP_B, SWEEP_B + 16);
        return <>
          <svg width={1080} height={1350} style={{position: 'absolute', inset: 0}}>
            <path d={`M${lx + 250} ${ly - 8} C ${lx + 300} ${ly - 60}, ${x + 10} ${y + 120}, ${x} ${y + 26}`} fill="none" stroke={DNC} strokeWidth={3.5}
              strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ap} />
            <path d={`M${x - 11} ${y + 40} L${x} ${y + 24} L${x + 12} ${y + 39}`} fill="none" stroke={DNC} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" opacity={ap > 0.9 ? 1 : 0} />
          </svg>
          <div style={{position: 'absolute', left: lx, top: ly, width: 300, opacity: p, transform: `translateY(${(1 - p) * 12}px)`}}>
            <div style={{font: `800 30px ${SANS}`, color: DNC, letterSpacing: 0.4}}>WE ARE HERE</div>
            <div style={{font: `700 21px ${MONO}`, color: INK, marginTop: 4}}>BTC {money(now[4])}</div>
            <div style={{font: `700 21px ${MONO}`, color: MAC}}>50M avg {money(now[5] as number)}</div>
          </div>
        </>;
      })()}

      {/* closing pill */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 70, display: 'flex', justifyContent: 'center', opacity: e(f, CTA, CTA + 14),
        transform: `translateY(${(1 - e(f, CTA, CTA + 14)) * 20}px)`}}>
        <div style={{font: `800 30px ${SANS}`, background: INK, color: '#fff', padding: '18px 34px', borderRadius: 99}}>Track $BTC live on Hotcoin</div>
      </div>
    </AbsoluteFill>
  );
};
