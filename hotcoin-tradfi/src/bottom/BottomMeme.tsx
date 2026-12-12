// "Bro, where's the bottom?" meme Reel (1080x1920, 30 fps, 17 s).
// Top: a clean trading screen drawn in code. BTC weekly candles draw themselves down from the all-time high, and every
// "bottom" people called gets stamped, then broken. Bottom: green-screen cat memes, keyed, getting sadder at each break.
// Data: Binance BTCUSDT daily klines (data-api.binance.vision), Oct 6, 2025 to Dec 12, 2026 -> src/bottom/btc.json.
//   ATH high 126,199.63 on Oct 6, 2025; first daily closes below 100K Nov 13, 2025; 74K Feb 4, 2026; 60K Jun 25, 2026;
//   50K Dec 4, 2026; low 40,832.87 on Dec 5, 2026; last 47,374.8 on Dec 12, 2026 (-62.5% from the high).
// Cats: greenscreenmemes.com (vibing sunglasses cat, orange cat with phone, Stepan stare, shocked big-eyes cat, crying cat),
//   keyed with ffmpeg to public/bottom/c*.webm. Sound (all CC0, Freesound): 535831 Hip-Hop Beat 6 (Cloud-10), 607040 scratch
//   (primoferal), 816082 Fx boom (FlavioConcini), 518568 Violin Solo Little Sad Story (szegvari), 175409 wah wah sad trombone (kirbydx).
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import DATA from './btc.json';

const INK = '#0B0E11', LIME = '#B8F26A', UP = '#17A86B', DOWN = '#E5484D', WHITE = '#F5F7F2';
const SANS = '"Inter Tight", sans-serif', MONO = '"JetBrains Mono", monospace';
const S = (p: string) => staticFile(`bottom/${p}`);
const c01 = (x: number) => Math.max(0, Math.min(1, x));
const io = (x: number) => {x = c01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;};
const inq = (x: number) => c01(x) ** 2.2;
const out = (x: number) => 1 - Math.pow(1 - c01(x), 4);

// timeline (frames)
export const T = {start: 45, b1: 105, b2: 195, b3: 285, b4: 375, end: 400, card: 99999, total: 470};
export const BOTTOM_DURATION = T.total;
const W_END = DATA.daily.length / 7; // weeks drawn at the end
const WK = {b1: 38 / 7, b2: 121 / 7, b3: 262 / 7, b4: 424 / 7};
// chart progress in weeks; each leg accelerates into the break
const pAt = (f: number) => {
  const seg = (a: number, b: number, w0: number, w1: number, e = inq) => w0 + (w1 - w0) * e((f - a) / (b - a));
  if (f < T.start) return 0.02;
  if (f < T.b1) return seg(T.start, T.b1, 0.02, WK.b1);
  if (f < T.b2) return seg(T.b1 + 8, T.b2, WK.b1, WK.b2);
  if (f < T.b3) return seg(T.b2 + 8, T.b3, WK.b2, WK.b3);
  if (f < T.b4) return seg(T.b3 + 8, T.b4, WK.b3, WK.b4);
  return seg(T.b4 + 4, T.end, WK.b4, W_END, out);
};
const priceAt = (w: number) => {
  const day = Math.min(DATA.daily.length - 1, w * 7);
  if (day < 1) return DATA.dailyHigh[0];
  const i = Math.floor(day), t = day - i;
  const a = DATA.daily[i], b = DATA.daily[Math.min(i + 1, DATA.daily.length - 1)];
  return a + (b - a) * t;
};

// chart geometry
const CH = {x0: 56, x1: 930, y0: 470, y1: 1000, lo: 38000, hi: 130000};
const px = (w: number) => CH.x0 + (CH.x1 - CH.x0) * (w / 62);
const py = (v: number) => CH.y1 - (CH.y1 - CH.y0) * ((v - CH.lo) / (CH.hi - CH.lo));
const LEVELS = [
  {v: 100000, f: T.b1, tag: 'THE BOTTOM'},
  {v: 74000, f: T.b2, tag: 'OK THIS IS THE BOTTOM'},
  {v: 60000, f: T.b3, tag: 'FINAL BOTTOM'},
  {v: 50000, f: T.b4, tag: 'BOTTOM. TRUST.'},
];

// cats: subject boxes measured from the keyed clips (x0, x1, y0, y1 in 1080x1920 source px)
const CATS = [
  {src: 'c1-vibe.webm', from: 0, to: T.b1, box: [84, 1076, 308, 1820], h: 800, bottom: 1905, cx: 380, line: 'LFG!'},
  {src: 'c2-phone.webm', from: T.b1, to: T.b2, box: [232, 900, 604, 1560], h: 760, bottom: 1920, cx: 360, line: 'It\'s just a dip.'},
  {src: 'c3-stare.webm', from: T.b2, to: T.b3, box: [4, 1064, 376, 1916], h: 820, bottom: 1920, cx: 380, line: 'Healthy correction...'},
  {src: 'c4-shock.webm', from: T.b3, to: T.b4, box: [156, 872, 532, 1504], h: 760, bottom: 1920, cx: 360, line: 'WAIT. WHAT?'},
  {src: 'c5-cry.webm', from: T.b4, to: T.total, box: [112, 1016, 548, 1384], h: 700, bottom: 1920, cx: 380, line: 'Make it stop.', rate: 0.92},
];

const fmt = (v: number) => v.toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1});

const Chart: React.FC<{f: number}> = ({f}) => {
  const p = pAt(f);
  const n = Math.floor(p);
  const cw = (CH.x1 - CH.x0) / 62 * 0.66;
  const candles = [] as React.ReactNode[];
  for (let i = 0; i <= Math.min(n, 61); i++) {
    const [o, h, l, cl] = DATA.weekly[i];
    let close = cl, hi = h, lo = l;
    if (i === n) { close = priceAt(p); hi = Math.max(o, close, i === 0 ? h : close); lo = Math.min(o, close); }
    const col = close >= o ? UP : DOWN, x = px(i + 0.5);
    candles.push(<g key={i}>
      <line x1={x} x2={x} y1={py(hi)} y2={py(lo)} stroke={col} strokeWidth={2.5} />
      <rect x={x - cw / 2} y={py(Math.max(o, close))} width={cw} height={Math.max(3, Math.abs(py(o) - py(close)))} fill={col} rx={1.5} />
    </g>);
  }
  const price = priceAt(p);
  const yl = py(price);
  const ticks = [120000, 100000, 80000, 60000, 40000];
  const months: [string, number][] = [["Oct '25", 0], ["Jan '26", 12.6], ["Apr '26", 25.4], ["Jul '26", 38.4], ["Oct '26", 51.6]];
  return (
    <svg width={1080} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      {ticks.map((t) => <g key={t}><line x1={CH.x0} x2={CH.x1} y1={py(t)} y2={py(t)} stroke="rgba(255,255,255,.06)" strokeWidth={1.5} />
        <text x={1040} y={py(t) + 8} textAnchor="end" fill="rgba(255,255,255,.38)" style={{font: `500 22px ${MONO}`}}>{t / 1000}K</text></g>)}
      {months.map(([m, w]) => <text key={m} x={px(w)} y={CH.y1 + 34} fill="rgba(255,255,255,.32)" style={{font: `500 20px ${MONO}`}}>{m}</text>)}
      {LEVELS.map((L, i) => {
        const show = c01((f - (L.f - 42)) / 10), broken = f >= L.f;
        if (!show) return null;
        const col = broken ? DOWN : LIME, y = py(L.v);
        const shake = broken && f < L.f + 12 ? Math.sin((f - L.f) * 2.2) * 8 * (1 - (f - L.f) / 12) : 0;
        const tw = L.tag.length * 15.5 + 34;
        // after the break the tag slides to the left edge and shrinks to a crossed-out pill, clear of the candles
        const mv = io((f - L.f - 14) / 12);
        const label = mv > 0.5 ? `${L.v / 1000}K BOTTOM` : L.tag;
        const w2 = label.length * 15.5 + 34;
        const tx = (CH.x1 - tw - 8) * (1 - mv) + (CH.x0 + 4) * mv;
        const sc = 1 - 0.22 * mv;
        return <g key={i} opacity={(broken ? 1 - 0.35 * mv : 1) * show}>
          <line x1={CH.x0} x2={CH.x1} y1={y} y2={y} stroke={col} strokeWidth={broken ? 2 : 3} strokeDasharray="12 10" opacity={broken ? 0.6 : 1} />
          <g transform={`translate(${tx + shake},${y - 46 * (1 - mv) + 10 * mv}) scale(${sc})`}>
            <rect width={mv > 0.5 ? w2 : tw} height={36} rx={9} fill={broken ? 'rgba(229,72,77,.18)' : LIME} stroke={broken ? DOWN : 'none'} strokeWidth={2} />
            <text x={17} y={25} fill={broken ? '#ff8f93' : INK} style={{font: `800 22px ${MONO}`}}>{label}</text>
            {broken && <line x1={10} x2={(mv > 0.5 ? w2 : tw) - 10} y1={18} y2={18} stroke={DOWN} strokeWidth={4} strokeDasharray={`${tw} ${tw}`} strokeDashoffset={tw * (1 - c01((f - L.f) / 6))} />}
          </g>
        </g>;
      })}
      {candles}
      <line x1={CH.x0} x2={CH.x1} y1={yl} y2={yl} stroke={DOWN} strokeWidth={1.5} strokeDasharray="4 6" opacity={0.7} />
      <g transform={`translate(${CH.x1 + 4},${yl - 18})`}><rect width={104} height={36} rx={7} fill={DOWN} />
        <text x={52} y={25} textAnchor="middle" fill="#fff" style={{font: `700 20px ${MONO}`}}>{(price / 1000).toFixed(1)}K</text></g>
    </svg>
  );
};

const Cat: React.FC<{c: typeof CATS[number]; f: number}> = ({c, f}) => {
  const [x0, x1, y0, y1] = c.box;
  const s = c.h / (y1 - y0);
  const left = c.cx - s * (x0 + x1) / 2, top = c.bottom - s * y1;
  const pop = out((f - c.from) / 8);
  return (
    <Sequence from={c.from} durationInFrames={c.to - c.from}>
      <div style={{position: 'absolute', left, top, width: 1080 * s, height: 1920 * s, transform: `scale(${0.9 + 0.1 * pop})`, transformOrigin: `${(c.cx - left) / s}px 100%`}}>
        <OffthreadVideo src={S(c.src)} transparent muted playbackRate={c.rate ?? 1} style={{width: '100%', height: '100%'}} />
      </div>
    </Sequence>
  );
};

export const BottomMeme: React.FC = () => {
  const f = useCurrentFrame();
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['900 80px "Inter Tight"', '800 40px "Inter Tight"', '700 24px "JetBrains Mono"', '500 22px "JetBrains Mono"'].map((x) => document.fonts.load(x)))
      .then(() => setTimeout(() => continueRender(h), 150));
  }, [h]);
  const p = pAt(f), price = priceAt(p);
  const chg = (price / DATA.dailyHigh[0] - 1) * 100;
  const hit = [T.b1, T.b2, T.b3, T.b4].find((b) => f >= b && f < b + 10);
  const shake = hit !== undefined ? Math.sin((f - hit) * 2.7) * 10 * (1 - (f - hit) / 10) : 0;
  const flash = hit !== undefined ? 0.35 * (1 - (f - hit) / 10) : 0;
  const cat = CATS.find((c) => f >= c.from && f < c.to)!;
  const card = c01((f - T.card) / 12);
  const bubbleIn = cat.from === 0 ? 1 : out((f - cat.from - 3) / 8);

  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden', fontFamily: SANS, color: WHITE}}>
      <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.4}px)`}}>
        {/* meme caption */}
        <div style={{position: 'absolute', left: 56, right: 56, top: 92, font: `900 66px/1.02 ${SANS}`, letterSpacing: '-2px', textAlign: 'center'}}>
          Me holding <span style={{color: '#F7931A'}}>$BTC</span><br />since the top
        </div>
        {/* trading screen */}
        <div style={{position: 'absolute', left: 32, right: 32, top: 268, height: 800, borderRadius: 36, background: '#121519', boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,.07)'}} />
        <div style={{position: 'absolute', left: 64, top: 300, display: 'flex', alignItems: 'center', gap: 14}}>
          <div style={{width: 46, height: 46, borderRadius: '50%', background: '#F7931A', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `900 30px ${SANS}`, color: '#fff'}}>₿</div>
          <div><div style={{font: `800 32px ${SANS}`}}>BTC/USDT</div><div style={{font: `500 18px ${MONO}`, color: 'rgba(255,255,255,.45)'}}>1W · Oct 2025 to now</div></div>
        </div>
        <div style={{position: 'absolute', right: 64, top: 300, textAlign: 'right'}}>
          <div style={{font: `800 52px ${MONO}`, color: f < T.start ? UP : DOWN, letterSpacing: '-1px'}}>{fmt(price)}</div>
          <div style={{display: 'inline-block', marginTop: 6, padding: '6px 14px', borderRadius: 10, background: f < T.start ? 'rgba(23,168,107,.18)' : 'rgba(229,72,77,.18)', font: `700 22px ${MONO}`, color: f < T.start ? UP : '#ff8f93'}}>
            {f < T.start ? 'ALL-TIME HIGH' : `${chg.toFixed(1)}% from top`}
          </div>
        </div>
        {/* faint Hotcoin watermark behind the candles, like the app chart */}
        <Img src={staticFile('brand/logo-official-white.png')} style={{position: 'absolute', left: (CH.x0 + CH.x1) / 2 - 230, top: (CH.y0 + CH.y1) / 2 - 38, width: 460, opacity: 0.08}} />
        <Chart f={f} />
        <div style={{position: 'absolute', inset: 0, background: '#E5484D', opacity: flash, mixBlendMode: 'screen', pointerEvents: 'none'}} />
      </AbsoluteFill>

      {/* cat panel */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1090, bottom: 0, background: 'radial-gradient(ellipse at 40% 100%, rgba(184,242,106,.10), rgba(11,14,17,0) 60%)'}} />
      {CATS.map((c, i) => <Cat key={i} c={c} f={f} />)}
      {/* reaction bubble */}
      <div style={{position: 'absolute', right: 48, top: 1210, maxWidth: 430, padding: '22px 28px', borderRadius: 28, borderBottomLeftRadius: 6, background: WHITE, color: INK,
        font: `900 46px/1.05 ${SANS}`, letterSpacing: '-1px', opacity: bubbleIn * (1 - card), transform: `scale(${0.8 + 0.2 * bubbleIn}) rotate(${-2 + (CATS.indexOf(cat) % 2) * 4}deg)`, transformOrigin: '0% 100%'}}>
        {cat.line}
      </div>

      {/* final card over the chart */}
      {card > 0 && (
        <div style={{position: 'absolute', left: 32, right: 32, top: 268, height: 800, borderRadius: 36, background: `rgba(11,14,17,${0.9 * card})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: card}}>
          <div style={{font: `900 112px/0.98 ${SANS}`, letterSpacing: '-4px', textAlign: 'center', transform: `scale(${0.92 + 0.08 * out((f - T.card) / 14)})`}}>Bro, where's<br />the <span style={{color: DOWN}}>bottom?</span></div>
          <div style={{marginTop: 40, font: `700 30px ${MONO}`, color: 'rgba(255,255,255,.75)', textAlign: 'center', lineHeight: 1.5}}>
            $126,199 <span style={{color: 'rgba(255,255,255,.4)'}}>Oct 6, 2025</span><br />
            <span style={{color: DOWN}}>$47,375</span> <span style={{color: 'rgba(255,255,255,.4)'}}>Dec 12, 2026</span>
          </div>
          <Img src={staticFile('brand/logo-official-white.png')} style={{marginTop: 54, height: 44}} />
        </div>
      )}

      {/* sound */}
      <Sequence from={0} durationInFrames={T.b1}><Audio src={S('sfx/535831.mp3')} volume={(fr) => 0.85 * (1 - c01((fr - (T.b1 - 6)) / 6))} /></Sequence>
      <Sequence from={T.b1 - 3}><Audio src={S('sfx/607040.mp3')} volume={1} /></Sequence>
      {[T.b1, T.b2, T.b3, T.b4].map((b) => <Sequence key={b} from={b}><Audio src={S('sfx/816082.mp3')} volume={0.9} /></Sequence>)}
      <Sequence from={T.b1 + 6} durationInFrames={T.b4 - T.b1}><Audio src={S('sfx/621177.mp3')} volume={(fr) => 0.45 * c01(fr / 15) * (1 - c01((fr - (T.b4 - T.b1 - 12)) / 12))} /></Sequence>
      <Sequence from={T.b4}><Audio src={S('sfx/518568.mp3')} volume={(fr) => 0.9 * c01(fr / 6) * (1 - c01((fr - (T.total - T.b4 - 18)) / 18))} /></Sequence>
    </AbsoluteFill>
  );
};
