// Screen Reel: 9:16 daily data Reel (FB, IG, TikTok, YouTube Shorts) in the "phone films a laptop dashboard" format.
// Reference: an IG Reel Alex sent Dec 18 2026 (handheld camera pushes into an analytics screen, big subtitles).
// Ours: a Hotcoin-branded white dashboard on a monitor; the camera moves to what each VO sentence talks about,
// the cursor hovers chart points / table rows, subtitles light the spoken word in lime.
// Content comes from spec.json + vo.json, written by scripts/screenreel-build.py from a trader-data JSON
// (types fear, trending, funding, stables). Sources are listed in that script; never named on screen.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/inter-tight/500.css';
import '@fontsource/inter-tight/600.css';
import '@fontsource/inter-tight/700.css';
import '@fontsource/inter-tight/800.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/700.css';
import specJson from './spec.json';
import vo from './vo.json';

type Kpi = {label: string; value: string; unit?: string; sub?: string; color?: string; viz?: {kind: string; v?: number; n?: number; url?: string}};
type Series = {name: string; color: string; axis: 'left' | 'right'; values: number[]; fill?: boolean};
type Axis = {min?: number; max?: number; ticks?: number[]; fmt: 'int' | 'k' | 'b'};
type Row = {rank: number; name: string; sym: string; logo?: string; price: string; chg: string; up: boolean};
type ChartP = {kind: 'chart'; title: string; x: string[]; series: Series[]; left: Axis; right?: Axis; zone?: {lo: number; hi: number}; shade_from?: number; shade_label?: string};
type TableP = {kind: 'table'; title: string; cols: string[]; rows: Row[]};
type Spec = {type: string; date: string; updated: string; tab: string; title: string; pill: {text: string; color: string}; kpis: Kpi[]; panel: ChartP | TableP; beats: {text: string; target: string}[]};
const spec = specJson as unknown as Spec;
const WORDS = vo.words as unknown as [string, number, number][];

export const SR_FPS = 30;
const END = WORDS[WORDS.length - 1][2] + 1.4;
export const SR_DURATION = Math.ceil(END * SR_FPS);

const INK = '#0B0E11', RED = '#E5484D', GREEN = '#17A86B', LIME = '#B8F26A', GREY = '#6B7280', LINE = '#E6E8EB';
const W = 1600, H = 1100;
const IT = 'Inter Tight', MONO = 'JetBrains Mono';
const md = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', {month: 'short', day: 'numeric', timeZone: 'UTC'});

// ---------- beats -> word ranges (the VO reads exactly the beat texts, so words map 1:1)
const BEATS = (() => {
  let i = 0;
  return spec.beats.map((b) => {
    const k = b.text.split(' ').length;
    const r = {...b, a: i, b: i + k - 1, t0: WORDS[i][1], t1: WORDS[i + k - 1][2]};
    i += k;
    return r;
  });
})();
// subtitle chunks: at most 5 words, break after punctuation
const CHUNKS = (() => {
  const out: {a: number; b: number}[] = [];
  for (const bt of BEATS) {
    let s = bt.a;
    for (let k = bt.a; k <= bt.b; k++) {
      const len = k - s + 1;
      const punct = /[,.?!:]$/.test(WORDS[k][0]);
      const rest = bt.b - k;
      if (k === bt.b || (punct && len >= 2 && rest >= 2) || (len >= 5 && rest >= 2)) {
        out.push({a: s, b: k});
        s = k + 1;
      }
    }
  }
  return out;
})();

// ---------- layout
const CARD_X = [40, 555, 1070], CARD_W = 490, CARD_Y = 190, CARD_H = 250;
const CH = {x0: 120, x1: 1430, y0: 600, y1: 1010};
const TB = {y0: 540, rowH: 96};
const panel = spec.panel;
const n = panel.kind === 'chart' ? panel.x.length : 0;
const px = (i: number) => CH.x0 + (i / Math.max(1, n - 1)) * (CH.x1 - CH.x0);
function axisRange(ax: Axis | undefined, vals: number[]) {
  if (!ax || !vals.length) return {min: 0, max: 1, ticks: [] as number[]};
  if (ax.min !== undefined && ax.max !== undefined) return {min: ax.min, max: ax.max, ticks: ax.ticks ?? []};
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const raw = (hi - lo) / 4 || 1;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw)!;
  const min = Math.floor(lo / step) * step, max = Math.ceil(hi / step) * step;
  const ticks: number[] = [];
  for (let v = min; v <= max + 1e-9; v += step) ticks.push(+v.toFixed(6));
  return {min, max, ticks};
}
const LEFT = panel.kind === 'chart' ? axisRange(panel.left, panel.series.filter((s) => s.axis === 'left').flatMap((s) => s.values)) : null;
const RIGHT = panel.kind === 'chart' ? axisRange(panel.right, panel.series.filter((s) => s.axis === 'right').flatMap((s) => s.values)) : null;
const yOf = (v: number, axis: 'left' | 'right') => {
  const r = axis === 'left' ? LEFT! : RIGHT!;
  return CH.y1 - ((v - r.min) / (r.max - r.min || 1)) * (CH.y1 - CH.y0);
};
const fmtAxis = (v: number, f: Axis['fmt']) => (f === 'k' ? `${Math.round(v / 1000)}K` : f === 'b' ? `$${v}B` : `${v}`);
const fmtTip = (v: number, ax: Axis) => (ax.fmt === 'k' ? `$${Math.round(v).toLocaleString('en-US')}` : ax.fmt === 'b' ? `$${v.toFixed(1)}B` : `${v}`);
const rowY = (i: number) => TB.y0 + 64 + i * TB.rowH + TB.rowH / 2;

// ---------- camera
type Shot = {t: number; cx: number; cy: number; s: number; ry: number; rx: number};
function shotFor(target: string, k: number): Omit<Shot, 't'> {
  const sway = k % 2 ? 6 : -7;
  if (target.startsWith('kpi')) {
    const i = +target[3];
    const zoom = target.endsWith('z');
    return {cx: CARD_X[i] + CARD_W / 2 + (zoom ? 10 : 0), cy: zoom ? 425 : 345, s: zoom ? 2.3 : 1.95, ry: sway, rx: 4};
  }
  if (target.startsWith('point:')) {
    const i = +target.split(':')[1];
    return {cx: Math.min(Math.max(px(i) + 110, 600), 1200), cy: 760, s: 1.75, ry: sway, rx: 6};
  }
  if (target.startsWith('row:')) {
    const i = +target.split(':')[1];
    return {cx: 600, cy: Math.min(rowY(i) - 40, 900), s: 1.05, ry: sway * 0.6, rx: 6};
  }
  return {cx: 800, cy: 560, s: 0.98, ry: -4, rx: 7};
}
const SHOTS: Shot[] = BEATS.map((b, k) => ({t: k === 0 ? 0 : b.t0 - 0.15, ...shotFor(b.target, k)}));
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

// ---------- cursor: rests on what the camera looks at, glides there early in each beat
function cursorTarget(target: string): [number, number] {
  if (target.startsWith('kpi')) return [CARD_X[+target[3]] + CARD_W - 110, 370];
  if (target.startsWith('point:') && panel.kind === 'chart') {
    const i = +target.split(':')[1];
    const s = panel.series[panel.series.length - 1];
    return [px(i), yOf(s.values[i], s.axis) + 40];
  }
  if (target.startsWith('row:')) return [880, rowY(+target.split(':')[1]) + 10];
  return [1500, 1070];
}
const CUR: [number, number, number][] = BEATS.flatMap((b, k): [number, number, number][] => {
  const [x, y] = cursorTarget(b.target);
  if (k === 0) return [[0, x, y]];
  const [px0, py0] = cursorTarget(BEATS[k - 1].target);
  return [[b.t0 - 0.1, px0, py0], [b.t0 + 0.9, x, y]];
});
function cursor(t: number) {
  const ts = CUR.map((c) => c[0]);
  const o = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const, easing: ease};
  return {x: interpolate(t, ts, CUR.map((c) => c[1]), o), y: interpolate(t, ts, CUR.map((c) => c[2]), o)};
}

// ---------- pieces
const Label: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{fontFamily: MONO, fontSize: 17, letterSpacing: 1.5, color: GREY, textTransform: 'uppercase', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden'}}>{children}</div>
);
const Gauge: React.FC<{v: number}> = ({v}) => {
  const cx = 350, cy = 150, r = 92;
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
const KpiCard: React.FC<{k: Kpi; i: number; hot: number}> = ({k, i, hot}) => {
  const room = k.viz?.kind === 'gauge' || k.viz?.kind === 'logo' ? 260 : 430;
  const len = k.value.length + (k.unit ? k.unit.length * 0.45 : 0);
  const fs = Math.min(140, room / (len * 0.6));
  return (
    <div style={{position: 'absolute', left: CARD_X[i], top: CARD_Y, width: CARD_W, height: CARD_H, borderRadius: 18, background: '#fff',
      border: `1.5px solid ${LINE}`, boxShadow: `0 ${2 + hot * 14}px ${8 + hot * 30}px rgba(11,14,17,${0.04 + hot * 0.08})`, padding: '26px 30px', boxSizing: 'border-box'}}>
      <Label>{k.label}</Label>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 14, height: 140}}>
        <span style={{fontSize: fs, fontWeight: 800, letterSpacing: -fs / 28, lineHeight: '140px', color: k.color ?? INK, whiteSpace: 'nowrap'}}>{k.value}</span>
        {k.unit && <span style={{fontSize: 40, fontWeight: 700}}>{k.unit}</span>}
      </div>
      {k.sub && <div style={{fontFamily: k.sub.includes('$') ? MONO : IT, fontSize: 23, fontWeight: 700, color: k.sub.includes('$') ? INK : GREY, marginTop: 4, whiteSpace: 'nowrap'}}>{k.sub}</div>}
      {k.viz?.kind === 'gauge' && <Gauge v={k.viz.v!} />}
      {k.viz?.kind === 'ticks' && (
        <div style={{display: 'flex', gap: 4, marginTop: 10}}>
          {Array.from({length: k.viz.n!}).map((_, j) => (
            <div key={j} style={{width: Math.min(7.5, 380 / k.viz!.n! - 4), height: 26, borderRadius: 2, background: RED, opacity: 0.35 + 0.65 * (j / k.viz!.n!)}} />
          ))}
        </div>
      )}
      {k.viz?.kind === 'logo' && k.viz.url && <Img src={staticFile(k.viz.url)} style={{position: 'absolute', right: 34, top: 76, width: 120, height: 120, borderRadius: 60}} />}
    </div>
  );
};

const Chart: React.FC<{p: ChartP; c: {x: number; y: number}}> = ({p, c}) => {
  const inPlot = c.x > CH.x0 - 10 && c.x < CH.x1 + 10 && c.y > CH.y0 - 40 && c.y < CH.y1 + 60;
  const hix = Math.max(0, Math.min(n - 1, Math.round(((c.x - CH.x0) / (CH.x1 - CH.x0)) * (n - 1))));
  const path = (s: Series) => s.values.map((v, i) => `${i ? 'L' : 'M'}${px(i).toFixed(1)},${yOf(v, s.axis).toFixed(1)}`).join(' ');
  const main = p.series[p.series.length - 1];
  const tipY = yOf(main.values[hix], main.axis);
  const months = p.x.map((d, i) => [d, i] as const).filter(([d]) => d.endsWith('-01'));
  return (
    <>
      <div style={{position: 'absolute', right: 80, top: 494, display: 'flex', gap: 26, fontFamily: MONO, fontSize: 17, fontWeight: 500}}>
        {p.series.map((s) => (
          <span key={s.name}><span style={{display: 'inline-block', width: 22, height: 5, background: s.color, verticalAlign: 'middle', marginRight: 8}} />{s.name}</span>
        ))}
      </div>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          {p.series.map((s, k) => (
            <linearGradient key={k} id={`f${k}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={s.color} stopOpacity={0.22} />
              <stop offset="1" stopColor={s.color} stopOpacity={0.02} />
            </linearGradient>
          ))}
        </defs>
        {p.zone && <rect x={CH.x0} y={yOf(p.zone.hi, 'left')} width={CH.x1 - CH.x0} height={yOf(p.zone.lo, 'left') - yOf(p.zone.hi, 'left')} fill={RED} opacity={0.05} />}
        {p.shade_from !== undefined && (
          <>
            <rect x={px(p.shade_from)} y={CH.y0} width={CH.x1 - px(p.shade_from)} height={CH.y1 - CH.y0} fill={RED} opacity={0.06} />
            <text x={px(p.shade_from) + 12} y={CH.y0 + 26} fontFamily={MONO} fontSize={17} fontWeight={700} fill={RED}>{p.shade_label}</text>
          </>
        )}
        {LEFT!.ticks.map((v) => (
          <g key={v}>
            <line x1={CH.x0} x2={CH.x1} y1={yOf(v, 'left')} y2={yOf(v, 'left')} stroke={LINE} strokeWidth={1.5} />
            <text x={CH.x0 - 16} y={yOf(v, 'left') + 6} textAnchor="end" fontFamily={MONO} fontSize={16} fill={GREY}>{fmtAxis(v, p.left.fmt)}</text>
          </g>
        ))}
        {p.right && RIGHT!.ticks.map((v) => (
          <text key={v} x={CH.x1 + 16} y={yOf(v, 'right') + 6} fontFamily={MONO} fontSize={16} fill={GREY}>{fmtAxis(v, p.right!.fmt)}</text>
        ))}
        {months.map(([d, i]) => (
          <text key={d} x={px(i)} y={CH.y1 + 34} textAnchor="middle" fontFamily={MONO} fontSize={16} fill={GREY}>{md(d).split(' ')[0]}</text>
        ))}
        {p.series.map((s, k) => s.fill && <path key={'f' + k} d={`${path(s)} L${px(n - 1)},${CH.y1} L${px(0)},${CH.y1} Z`} fill={`url(#f${k})`} />)}
        {p.series.map((s, k) => <path key={'l' + k} d={path(s)} stroke={s.color} strokeWidth={4} fill="none" strokeLinejoin="round" />)}
        {p.series.map((s, k) => <circle key={'e' + k} cx={px(n - 1)} cy={yOf(s.values[n - 1], s.axis)} r={9} fill={s.color} />)}
        {inPlot && (
          <g>
            <line x1={px(hix)} x2={px(hix)} y1={CH.y0} y2={CH.y1} stroke={INK} strokeWidth={1.5} strokeDasharray="5 5" />
            {p.series.map((s, k) => <circle key={k} cx={px(hix)} cy={yOf(s.values[hix], s.axis)} r={10} fill="#fff" stroke={s.color} strokeWidth={4} />)}
          </g>
        )}
      </svg>
      {inPlot && (() => {
        const flip = px(hix) + 26 > CH.x1 - 340;
        return (
          <div style={{position: 'absolute', left: flip ? px(hix) - 366 : px(hix) + 26, top: Math.max(CH.y0 - 20, tipY - 170), width: 340, background: '#fff',
            borderRadius: 14, border: `1.5px solid ${LINE}`, boxShadow: '0 12px 34px rgba(11,14,17,0.14)', padding: '18px 22px', boxSizing: 'border-box'}}>
            <div style={{fontFamily: MONO, fontSize: 17, color: GREY, fontWeight: 500}}>{hix === n - 1 ? 'Today' : md(p.x[hix]) + ', ' + p.x[hix].slice(0, 4)}</div>
            {[...p.series].reverse().map((s) => (
              <div key={s.name} style={{display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 22, fontWeight: 600}}>
                <span>{s.name.replace(' (USD)', '')}</span>
                <span style={{fontFamily: MONO, fontWeight: 700, color: s.color}}>{fmtTip(s.values[hix], s.axis === 'left' ? p.left : p.right!)}</span>
              </div>
            ))}
          </div>
        );
      })()}
    </>
  );
};

const Table: React.FC<{p: TableP; c: {x: number; y: number}}> = ({p, c}) => {
  const COLX = [80, 160, 560, 760]; // price / pill columns, kept inside what the row shot shows
  const hov = c.x > 60 && c.x < 1540 ? Math.floor((c.y - (TB.y0 + 64)) / TB.rowH) : -1;
  return (
    <div style={{position: 'absolute', left: 0, top: 0}}>
      {p.cols.map((h, k) => (
        <div key={h} style={{position: 'absolute', left: k < 2 ? COLX[k] : COLX[k] + 60, top: TB.y0 + 24, fontFamily: MONO, fontSize: 17, color: GREY, letterSpacing: 1.5, textTransform: 'uppercase'}}>{h}</div>
      ))}
      {p.rows.map((r, i) => {
        const y = TB.y0 + 64 + i * TB.rowH;
        const col = r.up ? GREEN : RED;
        return (
          <div key={r.sym} style={{position: 'absolute', left: 60, top: y, width: 1480, height: TB.rowH, borderTop: `1.5px solid ${LINE}`,
            background: hov === i ? '#F3F5F7' : 'transparent'}}>
            <div style={{position: 'absolute', left: 20, top: 28, fontFamily: MONO, fontSize: 28, fontWeight: 700, color: GREY}}>{r.rank}</div>
            {r.logo && <Img src={staticFile(r.logo)} style={{position: 'absolute', left: 100, top: 20, width: 56, height: 56, borderRadius: 28}} />}
            <div style={{position: 'absolute', left: 176, top: 22, fontSize: 36, fontWeight: 800, whiteSpace: 'nowrap'}}>
              {r.name} <span style={{fontFamily: MONO, fontSize: 22, color: GREY, fontWeight: 500}}>{r.sym}</span>
            </div>
            <div style={{position: 'absolute', left: COLX[2], top: 26, fontFamily: MONO, fontSize: 30, fontWeight: 700, color: p.cols[2] === 'Price' ? INK : col}}>{r.price}</div>
            <div style={{position: 'absolute', left: COLX[3], top: 20, fontFamily: p.cols[3] === '24h' ? MONO : IT, fontSize: 30, fontWeight: 700, color: '#fff',
              background: col, borderRadius: 10, padding: '6px 16px', whiteSpace: 'nowrap'}}>{r.chg}</div>
          </div>
        );
      })}
    </div>
  );
};

const Dashboard: React.FC<{t: number}> = ({t}) => {
  const c = cursor(t);
  const hot = (i: number) => (c.x > CARD_X[i] && c.x < CARD_X[i] + CARD_W && c.y > CARD_Y && c.y < CARD_Y + CARD_H ? 1 : 0);
  const tabs = ['Markets', 'Sentiment', 'Futures', 'Earn'];
  return (
    <div style={{width: W, height: H, background: '#F7F8FA', position: 'relative', fontFamily: IT, color: INK, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 78, background: '#fff', borderBottom: `1.5px solid ${LINE}`}}>
        <Img src={staticFile('brand/logo-official-black.png')} style={{position: 'absolute', left: 40, top: 22, height: 34}} />
        <div style={{position: 'absolute', left: 300, top: 0, height: 78, display: 'flex', gap: 34, alignItems: 'center', fontSize: 21, fontWeight: 600, color: GREY}}>
          {tabs.map((tb) => (
            <span key={tb} style={tb === spec.tab ? {color: INK, borderBottom: `3px solid ${INK}`, paddingBottom: 23, marginTop: 26} : {}}>{tb}</span>
          ))}
        </div>
        <div style={{position: 'absolute', right: 40, top: 26, fontFamily: MONO, fontSize: 17, color: GREY}}>Updated {spec.updated}</div>
      </div>
      <div style={{position: 'absolute', left: 40, top: 104, fontSize: 40, fontWeight: 800, letterSpacing: -1, display: 'flex', alignItems: 'center', gap: 20}}>
        {spec.title}
        <span style={{fontSize: 19, fontWeight: 600, color: '#fff', background: spec.pill.color, borderRadius: 30, padding: '6px 16px', letterSpacing: 0}}>{spec.pill.text}</span>
      </div>
      {spec.kpis.map((k, i) => <KpiCard key={i} k={k} i={i} hot={hot(i)} />)}
      <div style={{position: 'absolute', left: 40, top: 462, width: 1520, height: 610, borderRadius: 18, background: '#fff', border: `1.5px solid ${LINE}`}} />
      <div style={{position: 'absolute', left: 74, top: 488, fontSize: 26, fontWeight: 700}}>{panel.title}</div>
      {panel.kind === 'chart' ? <Chart p={panel} c={c} /> : <Table p={panel} c={c} />}
      <svg width={34} height={44} viewBox="0 0 17 22" style={{position: 'absolute', left: c.x, top: c.y}}>
        <path d="M1 1 L1 17 L5 13.2 L8 20 L10.6 18.9 L7.7 12.3 L13 12.3 Z" fill={INK} stroke="#fff" strokeWidth={1.3} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const Subtitle: React.FC<{t: number}> = ({t}) => {
  let ci = CHUNKS.findIndex((_, i) => i === CHUNKS.length - 1 || t < WORDS[CHUNKS[i + 1].a][1] - 0.05);
  if (ci < 0) ci = 0;
  const {a, b} = CHUNKS[ci];
  const words = WORDS.slice(a, b + 1);
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: 1300, textAlign: 'center', fontFamily: IT, fontWeight: 800,
      fontSize: 72, lineHeight: 1.14, letterSpacing: -0.5, color: '#fff', WebkitTextStroke: '9px #0B0E11', paintOrder: 'stroke fill', wordSpacing: 8,
      textShadow: '0 0 28px rgba(0,0,0,0.75), 0 0 60px rgba(0,0,0,0.45)'}}>
      {words.map(([w, s, e], i) => (
        <span key={i} style={{color: t >= s - 0.03 && t < (i < words.length - 1 ? words[i + 1][1] : e + 0.2) ? LIME : '#fff'}}>{w}{i < words.length - 1 ? ' ' : ''}</span>
      ))}
    </div>
  );
};

export const ScreenReel: React.FC = () => {
  const t = useCurrentFrame() / SR_FPS;
  const cam = camera(t);
  const jx = 7 * Math.sin(t * 1.1) + 2.5 * Math.sin(t * 3.7 + 1);
  const jy = 6 * Math.sin(t * 0.8 + 2) + 2 * Math.sin(t * 4.3);
  const rz = 0.5 * Math.sin(t * 0.7) + 0.15 * Math.sin(t * 2.9);
  const tf = `translate(${540 + jx}px, ${900 + jy}px) perspective(2200px) rotateZ(${rz}deg) rotateY(${cam.ry}deg) rotateX(${cam.rx}deg) scale(${cam.s}) translate(${-cam.cx}px, ${-cam.cy}px)`;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, #2a2723 0%, #121110 55%, #07090A 100%)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -120, top: 60, width: 420, height: 420, borderRadius: '50%', background: 'rgba(255,190,120,0.16)', filter: 'blur(60px)'}} />
      <div style={{position: 'absolute', right: -80, top: 300, width: 300, height: 300, borderRadius: '50%', background: 'rgba(255,214,160,0.10)', filter: 'blur(50px)'}} />
      <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: tf}}>
        <div style={{position: 'absolute', left: -34, top: -34, width: W + 68, height: H + 68, borderRadius: 30, background: '#16181b', boxShadow: '0 40px 120px rgba(0,0,0,0.6)'}} />
        <div style={{position: 'relative'}}>
          <Dashboard t={t} />
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.10) 45%, rgba(255,255,255,0) 60%)'}} />
          <div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.025) 0 1px, transparent 1px 3px)'}} />
        </div>
      </div>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)'}} />
      <Subtitle t={t} />
      <Audio src={staticFile('screenreel/vo.mp3')} />
    </AbsoluteFill>
  );
};
