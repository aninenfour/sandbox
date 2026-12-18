// Screen Reel: 9:16 data Reel for FB/IG in the "phone films a laptop dashboard" format
// (reference: an IG Reel Alex sent Dec 18 2026: handheld camera pushes into an analytics screen, big subtitles).
// Our version: a Hotcoin-branded sentiment dashboard, camera moves card to card on the voiceover, cursor hovers points.
// Data (scripts/screenreel-prep.py writes data.json, dated on screen):
//   Fear & Greed Index daily, api.alternative.me/fng, fetched 2026-12-18 09:15 UTC+8
//   BTC/USD daily, CoinGecko /coins/bitcoin/market_chart, fetched 2026-12-18 (Nov 13 = 00:00 UTC price)
// VO: ElevenLabs premade voice Eric. No source names on screen (Alex Dec 17 rule).
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/inter-tight/500.css';
import '@fontsource/inter-tight/600.css';
import '@fontsource/inter-tight/700.css';
import '@fontsource/inter-tight/800.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/700.css';
import data from './data.json';
import vo from './vo.json';

export const SR_FPS = 30;
const END = (vo.words[vo.words.length - 1][2] as number) + 1.4;
export const SR_DURATION = Math.ceil(END * SR_FPS);

const INK = '#0B0E11', RED = '#E5484D', GREEN = '#17A86B', LIME = '#B8F26A', GREY = '#6B7280', LINE = '#E6E8EB';
const W = 1600, H = 1100; // dashboard size in screen px
const IT = 'Inter Tight', MONO = 'JetBrains Mono';
const fmt = (n: number) => '$' + n.toLocaleString('en-US');
const md = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', {month: 'short', day: 'numeric', timeZone: 'UTC'});

// --- subtitle chunks: [first word idx, last word idx, display text] (digits on screen, words in the VO)
const CHUNKS: [number, number, string][] = [
  [0, 5, 'Crypto has been in extreme fear'],
  [6, 9, `for ${data.streak} days straight.`],
  [10, 14, 'The Fear & Greed Index'],
  [15, 21, `is at ${data.fg_now} out of 100.`],
  [22, 29, 'That is near the lowest it can go.'],
  [30, 35, `The streak started on ${md(data.streak_start).replace(' ', '\u00a0')},`],
  [36, 42, `when bitcoin was near $${Math.round(data.btc_start / 1000)},000.`],
  [43, 48, `Today it is near $${Math.round(data.btc_now / 1000)},000.`],
  [49, 53, `That is down ${Math.abs(data.btc_chg)}%.`],
  [54, 58, 'So, is this the bottom,'],
  [59, 62, 'or just the middle?'],
  [63, vo.words.length - 1, 'Tell us in the comments.'],
];
const wStart = (i: number) => vo.words[i][1] as number;

// --- chart geometry (dashboard coords)
const pts = data.points.map((p, i, a) => (i === a.length - 1 ? {...p, fg: data.fg_now, btc: data.btc_now} : p));
const CH = {x0: 110, x1: 1440, y0: 600, y1: 1010};
const n = pts.length;
const px = (i: number) => CH.x0 + (i / (n - 1)) * (CH.x1 - CH.x0);
const fy = (v: number) => CH.y1 - (v / 100) * (CH.y1 - CH.y0);
const bMin = Math.floor(Math.min(...pts.map((p) => p.btc)) / 10000) * 10000;
const bMax = Math.ceil(Math.max(...pts.map((p) => p.btc)) / 10000) * 10000;
const by = (v: number) => CH.y1 - ((v - bMin) / (bMax - bMin)) * (CH.y1 - CH.y0);
const iStart = pts.findIndex((p) => p.d === data.streak_start);

// --- camera shots: t (s), centre in dashboard coords, scale, rotations (deg)
type Shot = {t: number; cx: number; cy: number; s: number; ry: number; rx: number};
const SHOTS: Shot[] = [
  {t: 0, cx: 800, cy: 340, s: 2.05, ry: -7, rx: 4},
  {t: wStart(10) - 0.15, cx: 290, cy: 345, s: 1.95, ry: 6, rx: 3},
  {t: wStart(22) - 0.1, cx: 300, cy: 425, s: 2.3, ry: 4, rx: 5},
  {t: wStart(30) - 0.15, cx: px(iStart) + 110, cy: 760, s: 1.75, ry: -5, rx: 6},
  {t: wStart(43) - 0.15, cx: 1200, cy: 890, s: 1.8, ry: -9, rx: 5},
  {t: wStart(49) - 0.15, cx: 1320, cy: 318, s: 2.0, ry: -6, rx: 3},
  {t: wStart(54) - 0.1, cx: 800, cy: 560, s: 0.98, ry: -4, rx: 7},
];
const MOVE = 0.75;
const ease = Easing.bezier(0.45, 0, 0.2, 1);
const drift = (sh: Shot, dt: number): Shot => ({...sh, s: sh.s * (1 + 0.012 * dt), cx: sh.cx + 4 * dt});
function camera(t: number): Shot {
  let i = 0;
  while (i + 1 < SHOTS.length && SHOTS[i + 1].t <= t) i++;
  const cur = drift(SHOTS[i], t - SHOTS[i].t);
  if (i === 0 || t > SHOTS[i].t + MOVE) return cur;
  const prev = drift(SHOTS[i - 1], SHOTS[i].t - SHOTS[i - 1].t);
  const k = ease((t - SHOTS[i].t) / MOVE);
  const L = (a: number, b: number) => a + (b - a) * k;
  return {t, cx: L(prev.cx, cur.cx), cy: L(prev.cy, cur.cy), s: L(prev.s, cur.s), ry: L(prev.ry, cur.ry), rx: L(prev.rx, cur.rx)};
}

// --- cursor path (dashboard coords)
const CUR: [number, number, number][] = [
  [0, 930, 380], [wStart(10) - 0.1, 930, 380], [wStart(10) + 0.6, 420, 360],
  [wStart(30), 420, 360], [wStart(34), px(iStart), by(pts[iStart].btc) + 40],
  [wStart(43) + 0.1, px(iStart), by(pts[iStart].btc) + 40], [wStart(46), px(n - 1) - 6, by(data.btc_now) + 40],
  [wStart(49), px(n - 1) - 6, by(data.btc_now) + 40], [wStart(49) + 0.7, 1420, 360],
  [wStart(54), 1420, 360], [wStart(54) + 1.2, 1500, 1060],
];
function cursor(t: number) {
  const ts = CUR.map((c) => c[0]);
  const x = interpolate(t, ts, CUR.map((c) => c[1]), {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const y = interpolate(t, ts, CUR.map((c) => c[2]), {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return {x, y};
}

const Card: React.FC<{x: number; w: number; children: React.ReactNode; hot?: number}> = ({x, w, children, hot = 0}) => (
  <div style={{position: 'absolute', left: x, top: 190, width: w, height: 250, borderRadius: 18, background: '#fff',
    border: `1.5px solid ${LINE}`, boxShadow: `0 ${2 + hot * 14}px ${8 + hot * 30}px rgba(11,14,17,${0.04 + hot * 0.08})`, padding: '26px 30px', boxSizing: 'border-box'}}>
    {children}
  </div>
);
const Label: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{fontFamily: MONO, fontSize: 17, letterSpacing: 1.5, color: GREY, textTransform: 'uppercase', fontWeight: 500}}>{children}</div>
);

const Gauge: React.FC<{v: number}> = ({v}) => {
  const cx = 360, cy = 150, r = 92;
  const a = Math.PI * (1 - v / 100);
  const arc = (from: number, to: number) => {
    const a0 = Math.PI * (1 - from / 100), a1 = Math.PI * (1 - to / 100);
    return `M ${cx + r * Math.cos(a0)} ${cy - r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(a1)} ${cy - r * Math.sin(a1)}`;
  };
  return (
    <svg width={480} height={200} style={{position: 'absolute', left: 0, top: 40}}>
      <path d={arc(0, 25)} stroke={RED} strokeWidth={20} fill="none" />
      <path d={arc(25.8, 49.2)} stroke="#F2A0A3" strokeWidth={20} fill="none" />
      <path d={arc(50.8, 74.2)} stroke="#BFE8D3" strokeWidth={20} fill="none" />
      <path d={arc(75, 100)} stroke={GREEN} strokeWidth={20} fill="none" />
      <line x1={cx} y1={cy} x2={cx + (r - 18) * Math.cos(a)} y2={cy - (r - 18) * Math.sin(a)} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={10} fill={INK} />
    </svg>
  );
};

const Dashboard: React.FC<{t: number}> = ({t}) => {
  const c = cursor(t);
  // hover: snap to nearest chart point when the cursor is inside the plot
  const inPlot = c.x > CH.x0 - 10 && c.x < CH.x1 + 10 && c.y > CH.y0 - 40 && c.y < CH.y1 + 60;
  const hi = Math.round(((c.x - CH.x0) / (CH.x1 - CH.x0)) * (n - 1));
  const hp = inPlot ? pts[Math.max(0, Math.min(n - 1, hi))] : null;
  const hix = Math.max(0, Math.min(n - 1, hi));
  const hot = (x0: number, x1: number) => (c.x > x0 && c.x < x1 && c.y > 190 && c.y < 440 ? 1 : 0);
  const fgPath = pts.map((p, i) => `${i ? 'L' : 'M'}${px(i).toFixed(1)},${fy(p.fg).toFixed(1)}`).join(' ');
  const btcPath = pts.map((p, i) => `${i ? 'L' : 'M'}${px(i).toFixed(1)},${by(p.btc).toFixed(1)}`).join(' ');
  const months = pts.map((p, i) => [p, i] as const).filter(([p]) => p.d.endsWith('-01'));
  return (
    <div style={{width: W, height: H, background: '#F7F8FA', position: 'relative', fontFamily: IT, color: INK, overflow: 'hidden'}}>
      {/* top bar */}
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 78, background: '#fff', borderBottom: `1.5px solid ${LINE}`}}>
        <Img src={staticFile('brand/logo-official-black.png')} style={{position: 'absolute', left: 40, top: 22, height: 34}} />
        <div style={{position: 'absolute', left: 300, top: 0, height: 78, display: 'flex', gap: 34, alignItems: 'center', fontSize: 21, fontWeight: 600, color: GREY}}>
          <span>Markets</span>
          <span style={{color: INK, borderBottom: `3px solid ${INK}`, paddingBottom: 23, marginTop: 26}}>Sentiment</span>
          <span>Futures</span><span>Earn</span>
        </div>
        <div style={{position: 'absolute', right: 40, top: 26, fontFamily: MONO, fontSize: 17, color: GREY}}>
          Updated {md(data.date)}, 2026 · 09:15 UTC+8
        </div>
      </div>
      <div style={{position: 'absolute', left: 40, top: 104, fontSize: 40, fontWeight: 800, letterSpacing: -1}}>Market sentiment</div>
      <div style={{position: 'absolute', left: 430, top: 118, fontSize: 19, fontWeight: 600, color: '#fff', background: RED, borderRadius: 30, padding: '6px 16px'}}>
        {data.label}
      </div>

      {/* KPI cards */}
      <Card x={40} w={500} hot={hot(40, 540)}>
        <Label>Fear &amp; Greed Index</Label>
        <div style={{fontSize: 140, fontWeight: 800, letterSpacing: -5, lineHeight: 1, marginTop: 22, color: RED}}>{data.fg_now}</div>
        <div style={{fontSize: 22, fontWeight: 600, color: GREY, marginTop: 6}}>out of 100</div>
        <Gauge v={data.fg_now} />
      </Card>
      <Card x={560} w={480} hot={hot(560, 1040)}>
        <Label>Extreme fear streak</Label>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 22}}>
          <span style={{fontSize: 140, fontWeight: 800, letterSpacing: -5, lineHeight: 1}}>{data.streak}</span>
          <span style={{fontSize: 40, fontWeight: 700}}>days</span>
        </div>
        <div style={{display: 'flex', gap: 4, marginTop: 22}}>
          {Array.from({length: data.streak}).map((_, i) => (
            <div key={i} style={{width: 7.5, height: 26, borderRadius: 2, background: RED, opacity: 0.35 + 0.65 * (i / data.streak)}} />
          ))}
        </div>
      </Card>
      <Card x={1060} w={500} hot={hot(1060, 1560)}>
        <Label>BTC since streak began</Label>
        <div style={{fontSize: 140, fontWeight: 800, letterSpacing: -5, lineHeight: 1, marginTop: 22, color: RED}}>{data.btc_chg}%</div>
        <div style={{fontFamily: MONO, fontSize: 24, fontWeight: 700, marginTop: 14}}>
          {fmt(data.btc_start)} <span style={{color: GREY}}>to</span> {fmt(data.btc_now)}
        </div>
      </Card>

      {/* chart card */}
      <div style={{position: 'absolute', left: 40, top: 462, width: 1520, height: 610, borderRadius: 18, background: '#fff', border: `1.5px solid ${LINE}`}} />
      <div style={{position: 'absolute', left: 74, top: 488, fontSize: 26, fontWeight: 700}}>Fear &amp; Greed vs BTC price, 90 days</div>
      <div style={{position: 'absolute', right: 80, top: 494, display: 'flex', gap: 26, fontFamily: MONO, fontSize: 17, fontWeight: 500}}>
        <span><span style={{display: 'inline-block', width: 22, height: 5, background: RED, verticalAlign: 'middle', marginRight: 8}} />Fear &amp; Greed</span>
        <span><span style={{display: 'inline-block', width: 22, height: 5, background: INK, verticalAlign: 'middle', marginRight: 8}} />BTC (USD)</span>
      </div>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <linearGradient id="fgfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={RED} stopOpacity={0.22} />
            <stop offset="1" stopColor={RED} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        {/* extreme fear zone + streak shading */}
        <rect x={CH.x0} y={fy(25)} width={CH.x1 - CH.x0} height={fy(0) - fy(25)} fill={RED} opacity={0.05} />
        <rect x={px(iStart)} y={CH.y0} width={CH.x1 - px(iStart)} height={CH.y1 - CH.y0} fill={RED} opacity={0.06} />
        <text x={px(iStart) + 12} y={CH.y0 + 26} fontFamily={MONO} fontSize={17} fontWeight={700} fill={RED}>{data.streak} DAYS EXTREME FEAR</text>
        {[0, 25, 50, 75, 100].map((v) => (
          <g key={v}>
            <line x1={CH.x0} x2={CH.x1} y1={fy(v)} y2={fy(v)} stroke={LINE} strokeWidth={1.5} />
            <text x={CH.x0 - 16} y={fy(v) + 6} textAnchor="end" fontFamily={MONO} fontSize={16} fill={GREY}>{v}</text>
          </g>
        ))}
        {Array.from({length: (bMax - bMin) / 10000 + 1}).map((_, k) => (
          <text key={k} x={CH.x1 + 16} y={by(bMin + k * 10000) + 6} fontFamily={MONO} fontSize={16} fill={GREY}>{(bMin + k * 10000) / 1000}K</text>
        ))}
        {months.map(([p, i]) => (
          <text key={p.d} x={px(i)} y={CH.y1 + 34} textAnchor="middle" fontFamily={MONO} fontSize={16} fill={GREY}>{md(p.d).split(' ')[0]}</text>
        ))}
        <path d={`${fgPath} L${px(n - 1)},${CH.y1} L${px(0)},${CH.y1} Z`} fill="url(#fgfill)" />
        <path d={fgPath} stroke={RED} strokeWidth={4} fill="none" strokeLinejoin="round" />
        <path d={btcPath} stroke={INK} strokeWidth={4} fill="none" strokeLinejoin="round" />
        <circle cx={px(n - 1)} cy={by(data.btc_now)} r={9} fill={INK} />
        <circle cx={px(n - 1)} cy={fy(data.fg_now)} r={9} fill={RED} />
        {hp && (
          <g>
            <line x1={px(hix)} x2={px(hix)} y1={CH.y0} y2={CH.y1} stroke={INK} strokeWidth={1.5} strokeDasharray="5 5" />
            <circle cx={px(hix)} cy={by(hp.btc)} r={10} fill="#fff" stroke={INK} strokeWidth={4} />
            <circle cx={px(hix)} cy={fy(hp.fg)} r={10} fill="#fff" stroke={RED} strokeWidth={4} />
          </g>
        )}
      </svg>
      {hp && (() => {
        const left = Math.min(px(hix) + 26, CH.x1 - 330);
        const flip = px(hix) + 26 > CH.x1 - 330;
        return (
          <div style={{position: 'absolute', left: flip ? px(hix) - 356 : left, top: by(hp.btc) - 170, width: 330, background: '#fff',
            borderRadius: 14, border: `1.5px solid ${LINE}`, boxShadow: '0 12px 34px rgba(11,14,17,0.14)', padding: '18px 22px', boxSizing: 'border-box'}}>
            <div style={{fontFamily: MONO, fontSize: 17, color: GREY, fontWeight: 500}}>{hix === n - 1 ? 'Today' : md(hp.d) + ', 2026'}</div>
            <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 10, fontSize: 22, fontWeight: 600}}>
              <span>BTC</span><span style={{fontFamily: MONO, fontWeight: 700}}>{fmt(hp.btc)}</span>
            </div>
            <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 22, fontWeight: 600}}>
              <span>Fear &amp; Greed</span><span style={{fontFamily: MONO, fontWeight: 700, color: RED}}>{hp.fg}</span>
            </div>
          </div>
        );
      })()}
      {/* mouse cursor */}
      <svg width={34} height={44} viewBox="0 0 17 22" style={{position: 'absolute', left: c.x, top: c.y}}>
        <path d="M1 1 L1 17 L5 13.2 L8 20 L10.6 18.9 L7.7 12.3 L13 12.3 Z" fill={INK} stroke="#fff" strokeWidth={1.3} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const Subtitle: React.FC<{t: number}> = ({t}) => {
  const idx = CHUNKS.findIndex((c, i) => t >= wStart(c[0]) - 0.05 && (i === CHUNKS.length - 1 || t < wStart(CHUNKS[i + 1][0]) - 0.05));
  const ci = idx < 0 ? 0 : idx;
  const [a, b, text] = CHUNKS[ci];
  // which display word is active: spread display words across the chunk's spoken time
  const words = text.split(' ');
  const t0 = wStart(a), t1 = vo.words[b][2] as number;
  const active = Math.min(words.length - 1, Math.floor(((t - t0) / Math.max(0.1, t1 - t0)) * words.length));
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: 1300, textAlign: 'center', fontFamily: IT, fontWeight: 800,
      fontSize: 72, lineHeight: 1.14, letterSpacing: -0.5, color: '#fff', WebkitTextStroke: '9px #0B0E11', paintOrder: 'stroke fill', wordSpacing: 8,
      textShadow: '0 0 28px rgba(0,0,0,0.75), 0 0 60px rgba(0,0,0,0.45)'}}>
      {words.map((w, i) => (
        <span key={i} style={{color: i === active && t <= t1 + 0.2 ? LIME : '#fff'}}>{w}{i < words.length - 1 ? ' ' : ''}</span>
      ))}
    </div>
  );
};

export const ScreenReel: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / SR_FPS;
  const cam = camera(t);
  // handheld: slow sway + small fast jitter
  const jx = 7 * Math.sin(t * 1.1) + 2.5 * Math.sin(t * 3.7 + 1);
  const jy = 6 * Math.sin(t * 0.8 + 2) + 2 * Math.sin(t * 4.3);
  const rz = 0.5 * Math.sin(t * 0.7) + 0.15 * Math.sin(t * 2.9);
  const tf = `translate(${540 + jx}px, ${900 + jy}px) perspective(2200px) rotateZ(${rz}deg) rotateY(${cam.ry}deg) rotateX(${cam.rx}deg) scale(${cam.s}) translate(${-cam.cx}px, ${-cam.cy}px)`;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, #2a2723 0%, #121110 55%, #07090A 100%)', overflow: 'hidden'}}>
      {/* warm room bokeh */}
      <div style={{position: 'absolute', left: -120, top: 60, width: 420, height: 420, borderRadius: '50%', background: 'rgba(255,190,120,0.16)', filter: 'blur(60px)'}} />
      <div style={{position: 'absolute', right: -80, top: 300, width: 300, height: 300, borderRadius: '50%', background: 'rgba(255,214,160,0.10)', filter: 'blur(50px)'}} />
      {/* monitor: bezel + screen */}
      <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: tf}}>
        <div style={{position: 'absolute', left: -34, top: -34, width: W + 68, height: H + 68, borderRadius: 30, background: '#16181b', boxShadow: '0 40px 120px rgba(0,0,0,0.6)'}} />
        <div style={{position: 'relative'}}>
          <Dashboard t={t} />
          {/* screen glare + faint pixel grid, so it reads as a filmed screen */}
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.10) 45%, rgba(255,255,255,0) 60%)'}} />
          <div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.025) 0 1px, transparent 1px 3px)'}} />
        </div>
      </div>
      {/* lens vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)'}} />
      <Subtitle t={t} />
      <Audio src={staticFile('screenreel/vo.mp3')} />
    </AbsoluteFill>
  );
};
