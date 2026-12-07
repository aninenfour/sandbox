// CHART LESSON: a spec-driven 9:16 (1080x1920) chart lesson. Chart first, one clear topic on top, short steps.
// Props come from build.py (props.json): the resolved lesson spec (tokens already replaced with real numbers),
// the data from fetch_data.py, the timeline in frames and `cta` (true = IG end pill, false = TikTok, no CTA).
// Layout (owner, Dec 7: "hero bigger, text low, no empty footer"): top reserve 180 px, the chart fills y~700..1420,
// the step note sits low (last baseline ~y 1600), bottom reserve 280 px (IG/TikTok caption), x>940 clear below y=1000,
// topic and note inside the IG grid 4:5 crop (y 285..1635). Frame 0 shows the topic, the step title and the full chart (it is the cover).
// Video only: build.py adds the music (a real Mixkit track, quiet background bed) with ffmpeg.
// Look: based on hotcoin-tradfi/src/btccycle/BtcLesson.tsx (white chart, hand-drawn roughjs rings and arrows).
import '@fontsource/anton/400.css';
import '@fontsource/inter-tight/600.css';
import '@fontsource/inter-tight/700.css';
import '@fontsource/inter-tight/800.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/700.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, Easing} from 'remotion';
import rough from 'roughjs';

export const FPS = 30;
const INK = '#0B0E11', GREY = '#7A8087', GRID = '#EEF0F2', UPC = '#17A86B', DNC = '#E5484D', LIME = '#B8F26A';
const COL: Record<string, string> = {blue: '#2456D6', red: '#D93036', green: '#118A57', ink: INK, grey: GREY, orange: '#E07B00', purple: '#7B3FE4'};
const SERIES_COL: Record<string, string> = {blue: '#2F6BFF', red: '#E5484D', green: '#17A86B', orange: '#F08C00', purple: '#8B5CF6', ink: INK};
const SANS = '"Inter Tight", sans-serif', MONO = '"JetBrains Mono", monospace', COND = 'Anton, "Inter Tight", sans-serif';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1), DRAW = Easing.bezier(0.45, 0, 0.35, 1), INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const e = (f: number, a: number, b: number, ez = OUT) => interpolate(f, [a, b], [0, 1], {...cl, easing: ez});

type Row = [string, number, number, number, number, number];
type Mark = {type: string; t?: string; at?: number; color?: string; text?: string; sub?: string; series?: string; v?: number; on?: string;
  from?: string | [string, number]; to?: string | [string, number]; side?: string; small?: boolean; keep?: boolean; when?: string;
  text_t?: string; text_v?: number; t2?: string; dash?: boolean; field?: string};
type Step = {title: string; note?: string[]; marks?: Mark[]; focus?: [string | null, string | null]; dur?: number; kicker?: string};
export type Props = {
  spec: {id: string; topic: string; series_name?: string; episode?: number; asset: {pair: string; ticker: string; logo_file: string};
    interval: string; scale?: 'log' | 'linear'; indicators: {id: string; label?: string; color?: string; draw_step?: number; dash?: boolean}[];
    panel?: {id: string; type: string; levels?: number[]; label?: string; color?: string} | null;
    steps: Step[]; sowhat: {title: string; points: string[]; footer?: string}; cta?: string};
  data: {rows: Row[]; series: Record<string, (number | null)[]>; last_final: number};
  timeline: {starts: number[]; sowhat: number; total: number; cta_at: number};
  cta: boolean;
};

// ---------- text helpers ----------
const parts = (s: string) => s.split(/(\[[^\]]+\])/).filter(Boolean).map((p) => (p.startsWith('[') ? {hi: true, s: p.slice(1, -1)} : {hi: false, s: p}));
const Accent: React.FC<{s: string; color: string}> = ({s, color}) => <>{parts(s).map((p, i) => p.hi ? <span key={i} style={{color, whiteSpace: 'nowrap'}}>{p.s}</span> : <span key={i}>{p.s}</span>)}</>;
const Hi: React.FC<{s: string}> = ({s}) => <>{parts(s).map((p, i) => p.hi
  ? <span key={i} style={{background: `linear-gradient(transparent 50%, ${LIME} 50%, ${LIME} 92%, transparent 92%)`, padding: '0 3px'}}>{p.s}</span>
  : <span key={i}>{p.s}</span>)}</>;

const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['400 80px Anton', '800 50px "Inter Tight"', '700 30px "Inter Tight"', '600 30px "Inter Tight"', '700 20px "JetBrains Mono"', '500 20px "JetBrains Mono"']
      .map((s) => document.fonts.load(s))).then(() => setTimeout(() => continueRender(h), 100));
  }, [h]);
};

// ---------- hand-drawn primitives (roughjs, seeded: identical every render) ----------
const gen = rough.generator();
const Strokes: React.FC<{ds: string[]; p: number; color: string; w?: number}> = ({ds, p, color, w = 4.2}) => <>{ds.map((d, i) => {
  const q = interpolate(p, [i * 0.3, i * 0.3 + 0.7], [0, 1], cl);
  return <path key={i} d={d} pathLength={1} fill="none" stroke={color} strokeWidth={i ? w * 0.7 : w} strokeLinecap="round" strokeLinejoin="round"
    strokeDasharray={1} strokeDashoffset={1 - q} opacity={q > 0 ? 1 : 0} />;
})}</>;
const ringPaths = (cx: number, cy: number, rw: number, rh: number, seed: number) => gen.toPaths(gen.ellipse(cx, cy, rw, rh, {seed, roughness: 1.3, bowing: 1})).map((x) => x.d);
const arrowPaths = (x1: number, y1: number, x2: number, y2: number, both: boolean, seed: number) => {
  const a = Math.atan2(y2 - y1, x2 - x1), hl = 20;
  const head = (x: number, y: number, ang: number) => gen.toPaths(gen.linearPath([[x + Math.cos(ang + 2.6) * hl, y + Math.sin(ang + 2.6) * hl], [x, y], [x + Math.cos(ang - 2.6) * hl, y + Math.sin(ang - 2.6) * hl]], {seed, roughness: 0.7})).map((x) => x.d);
  const shaft = gen.toPaths(gen.line(x1, y1, x2, y2, {seed, roughness: 0.8, bowing: 1.2})).map((x) => x.d).slice(0, 1);
  return [...shaft, ...head(x2, y2, a), ...(both ? head(x1, y1, a + Math.PI) : [])];
};

const Fade: React.FC<{p: number; style: React.CSSProperties; children: React.ReactNode}> = ({p, style, children}) => p <= 0 ? null
  : <div style={{position: 'absolute', opacity: p, transform: `translateY(${(1 - p) * 12}px)`, ...style}}>{children}</div>;

// ---------- layout (1080x1920) ----------
const X0 = 128, X1 = 900;            // plot; y labels sit left of X0, right edge clear of the TikTok buttons
const PY0 = 700;                     // plot top
const NOTE_Y = 1512;                 // step note (2 lines), last baseline ~y 1600, above the 280 px caption reserve

export const ChartLesson: React.FC<Props> = ({spec, data, timeline, cta}) => {
  useFonts();
  const f = useCurrentFrame();
  const rows = data.rows, N = rows.length, LF = data.last_final;
  const idx = (t: string | null | undefined, dflt = N - 1) => {
    if (t == null) return dflt;
    const i = rows.findIndex((r) => r[0] >= t);
    return i < 0 ? N - 1 : i;
  };
  const hasPanel = !!spec.panel;
  const PY1 = hasPanel ? 1160 : 1420, QY0 = 1195, QY1 = 1420;
  const ser = (id: string, i: number) => data.series[id]?.[i] ?? null;
  const field = (name: string, i: number): number | null => {
    const r = rows[i];
    if (name === 'open') return r[1]; if (name === 'high') return r[2]; if (name === 'low') return r[3]; if (name === 'close') return r[4];
    return ser(name, i);
  };

  // ---------- timeline ----------
  const starts = timeline.starts, SW = timeline.sowhat;
  const stepIdx = f >= SW ? -1 : starts.reduce((acc, s, i) => (f >= s ? i : acc), 0);
  const curStart = stepIdx < 0 ? SW : starts[stepIdx];
  const stepP = stepIdx === 0 ? 1 : e(f, curStart, curStart + 14);
  const sec = (s: number) => Math.round(s * FPS);

  // ---------- x domain (focus zoom per step, eased) ----------
  const domOf = (k: number): [number, number] => {
    const st = spec.steps[k];
    const [a, b] = st?.focus ? [idx(st.focus[0], 0), idx(st.focus[1], N - 1)] : [0, N - 1];
    return [a, b + Math.max(1.5, (b - a) * 0.035)];          // a little room right of the last bar for rings/labels
  };
  const kNow = stepIdx < 0 ? spec.steps.length - 1 : stepIdx;
  const dPrev = domOf(Math.max(0, kNow - 1)), dCur = domOf(kNow);
  const zp = kNow === 0 ? 1 : e(f, starts[kNow], starts[kNow] + 30, INOUT);
  const d0 = dPrev[0] + (dCur[0] - dPrev[0]) * zp, d1 = dPrev[1] + (dCur[1] - dPrev[1]) * zp;

  // y range fitted to a domain (log or linear), eased between steps
  const log = spec.scale !== 'linear';
  const fit = (a: number, b: number): [number, number] => {
    let lo = Infinity, hi = -Infinity;
    for (let i = Math.max(0, Math.floor(a)); i <= Math.min(N - 1, Math.ceil(b)); i++) {
      lo = Math.min(lo, rows[i][3]); hi = Math.max(hi, rows[i][2]);
      for (const ind of spec.indicators) { const v = ser(ind.id, i); if (v != null) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }
    }
    if (log) { const L = Math.log(lo), H = Math.log(hi), pad = (H - L) * 0.07; return [L - pad, H + pad * 2.2]; }
    const pad = (hi - lo) * 0.07; return [lo - pad, hi + pad * 2.2];
  };
  const yPrev = fit(...dPrev), yCur = fit(...dCur);
  const yLo = yPrev[0] + (yCur[0] - yPrev[0]) * zp, yHi = yPrev[1] + (yCur[1] - yPrev[1]) * zp;
  const span = d1 - d0 + 1, STEP = (X1 - X0 - 12) / span;
  const xAt = (i: number) => X0 + 6 + STEP * (i - d0 + 0.5);
  const yAt = (v: number) => PY1 - ((log ? Math.log(Math.max(v, 1e-9)) : v) - yLo) / (yHi - yLo) * (PY1 - PY0);
  const inView = (i: number) => i >= d0 - 1 && i <= d1 + 1;

  // ---------- ticks ----------
  const tickVals: number[] = [];
  if (log) {
    for (const ms of [[1, 2, 5], [1, 1.5, 2, 3, 5, 7], [1, 1.2, 1.4, 1.6, 1.8, 2, 2.5, 3, 4, 5, 6, 7, 8, 9]]) {   // finer steps when zoomed in
      tickVals.length = 0;
      for (let p = -2; p <= 7; p++) for (const m of ms) { const v = m * 10 ** p; const l = Math.log(v); if (l > yLo && l < yHi) tickVals.push(v); }
      if (tickVals.length >= 4) break;
    }
  } else {
    const rng = yHi - yLo, raw = rng / 5, mag = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((m) => m >= raw) || mag * 10;
    for (let v = Math.ceil(yLo / st) * st; v < yHi; v += st) tickVals.push(v);
  }
  const fmtTick = (v: number) => v >= 1e6 ? `${+(v / 1e6).toFixed(1)}M` : v >= 1000 ? `${+(v / 1000).toFixed(1)}K` : v >= 1 ? `${+v.toFixed(2)}` : `${+v.toPrecision(2)}`;
  const daily = spec.interval !== '1M';
  const xticks: [string, number][] = [];
  const spanYears = span / (spec.interval === '1M' ? 12 : spec.interval === '1w' ? 52 : 365);
  rows.forEach((r, i) => {
    if (!inView(i) || i < Math.ceil(d0) || i > Math.floor(d1)) return;
    const prev = rows[i - 1]?.[0];
    if (spanYears > 2.5) { if (!prev || prev.slice(0, 4) !== r[0].slice(0, 4)) { const yr = +r[0].slice(0, 4); if (spanYears < 6 || yr % (spanYears > 12 ? 2 : 1) === 0) xticks.push([r[0].slice(0, 4), i]); } }
    else if (!prev || prev.slice(0, 7) !== r[0].slice(0, 7)) {
      const m = +r[0].slice(5, 7); const every = spanYears > 1.2 ? 3 : spanYears > 0.5 ? 2 : 1;
      if ((m - 1) % every === 0) xticks.push([new Date(r[0].slice(0, 7) + '-01T00:00:00Z').toLocaleString('en-US', {month: 'short', timeZone: 'UTC'}) + (m === 1 ? ` ${r[0].slice(2, 4)}` : ''), i]);
    }
  });
  void daily;
  for (let q = xticks.length - 1; q >= 0; q--) {     // drop labels that would touch the axis or a neighbour
    const x = xAt(xticks[q][1]);
    if (x < X0 + 24 || (q > 0 && x - xAt(xticks[q - 1][1]) < 72)) xticks.splice(q > 0 && x >= X0 + 24 ? q - 1 : q, 1);
  }

  // ---------- indicator lines ----------
  const lineFor = (id: string, drawStep?: number) => {
    let upto = LF;
    if (drawStep && drawStep > 0) {
      if (kNow < drawStep && stepIdx >= 0) return null;
      if (kNow === drawStep && stepIdx >= 0) {
        const first = data.series[id].findIndex((v) => v != null);
        const a = starts[drawStep] + sec(0.4), b = starts[drawStep] + sec(3.0);
        upto = interpolate(f, [a, b], [first, LF], {...cl, easing: DRAW});
      }
    }
    const pts: string[] = [];
    const li = Math.floor(upto), lf = upto - li;
    for (let i = 0; i <= li; i++) { const v = ser(id, i); if (v != null && inView(i)) pts.push(`${xAt(i).toFixed(1)},${yAt(v).toFixed(1)}`); }
    let pen: [number, number] | null = null;
    if (li < LF && lf > 0) {
      const a = ser(id, li), b = ser(id, li + 1);
      if (a != null && b != null) { const v = a + (b - a) * lf; pen = [xAt(li + lf), yAt(v)]; pts.push(`${pen[0].toFixed(1)},${pen[1].toFixed(1)}`); }
    }
    return {pts, pen};
  };

  // ---------- lower panel ----------
  const pan = spec.panel;
  const pVals = pan ? data.series[pan.id] : [];
  let qLo = 0, qHi = 100;
  if (pan && pan.type === 'volume') { qHi = 0; for (let i = Math.floor(d0); i <= Math.ceil(d1); i++) qHi = Math.max(qHi, pVals[i] ?? 0); qHi *= 1.1; }
  if (pan && pan.type === 'drawdown') { qLo = Math.min(...(pVals.filter((v) => v != null) as number[])) * 1.08; qHi = 0; }
  const qy = (v: number) => QY1 - (v - qLo) / (qHi - qLo) * (QY1 - QY0);

  // ---------- marks ----------
  const markVis = (k: number, m: Mark) => {          // current step = 1, previous step = dimmed, older = gone (unless keep)
    if (stepIdx < 0) return interpolate(f, [SW, SW + 14], [k === kNow ? 0.18 : m.keep ? 0.18 : 0, 0], cl);
    if (k === stepIdx) return 1;
    const zoomed = dPrev[0] !== dCur[0] || dPrev[1] !== dCur[1];   // a zoom step starts clean
    if (k === stepIdx - 1) return interpolate(f, [curStart, curStart + 16], [1, zoomed ? 0 : 0.16], cl);
    if (k < stepIdx && m.keep && !zoomed) return 0.16;
    return 0;
  };
  const markAt = (k: number, j: number, m: Mark) => starts[k] + sec(m.at ?? 1.0 + j * 1.7);

  const svgMarks: React.ReactNode[] = [], htmlMarks: React.ReactNode[] = [], panelMarks: React.ReactNode[] = [];
  spec.steps.forEach((st, k) => (st.marks || []).forEach((m, j) => {
    const vis = markVis(k, m);
    if (vis <= 0 || k > kNow) return;
    const at = markAt(k, j, m), p = e(f, at, at + 20, DRAW), tp = e(f, at + 12, at + 28);
    if (f < at) return;
    const col = COL[m.color || 'red'] || m.color || COL.red, seed = 11 + k * 13 + j * 7;
    const key = `${k}-${j}`;
    const i = m.t ? idx(m.t) : 0, x = xAt(i);
    const label = (lx: number, ly: number, align: 'left' | 'center' | 'right' = 'center', big = true) => {
      const w = 420, left = align === 'center' ? lx - w / 2 : align === 'right' ? lx - w : lx;
      const cx = Math.min(X1 - w + (align === 'right' ? 0 : 60), Math.max(X0 - 40, left));
      return <Fade key={key + 'l'} p={tp * vis} style={{left: cx, top: ly, width: w, textAlign: align === 'center' ? 'center' : align}}>
        <div style={{display: 'inline-block', background: 'rgba(255,255,255,0.86)', borderRadius: 10, padding: '4px 10px'}}>
          {m.text && <div style={{font: `800 ${big ? 38 : 30}px/1.05 ${SANS}`, color: col, letterSpacing: -0.8}}>{m.text}</div>}
          {m.sub && <div style={{font: `700 25px/1.25 ${SANS}`, color: INK}}>{m.sub}</div>}
        </div>
      </Fade>;
    };
    if (m.type === 'span') {
      const a = field(String(m.from || 'close'), i), b = field(String(m.to || 'high'), i);
      if (a == null || b == null) return;
      svgMarks.push(<g key={key} opacity={vis}><Strokes ds={arrowPaths(x, yAt(a) + (b > a ? -6 : 6), x, yAt(b) + (b > a ? 8 : -8), true, seed)} p={p} color={col} /></g>);
      htmlMarks.push(label(x, b > a ? yAt(b) - 98 : yAt(b) + 16));
    } else if (m.type === 'ring') {
      let cy: number, rh: number;
      if (m.on === 'close-ma' || (m.on || '').includes('-')) {
        const [fa, fb] = (m.on || 'close-ma').split('-');
        const ya = yAt(field(fa, i) ?? rows[i][4]), yb = yAt(field(fb, i) ?? rows[i][4]);
        cy = (ya + yb) / 2; rh = Math.abs(ya - yb) / 2 + (m.small ? 22 : 30);
      } else { cy = yAt(field(m.on || 'low', i) ?? rows[i][3]); rh = m.small ? 30 : 40; }
      const rw = Math.max(m.small ? 26 : 44, Math.min(70, STEP * 1.6));
      svgMarks.push(<g key={key} opacity={vis}><Strokes ds={ringPaths(x, cy, rw * 2, rh * 2, seed)} p={p} color={col} /></g>);
      if (m.text || m.sub) {
        if (m.side === 'left') htmlMarks.push(label(x - rw - 18, cy - 40, 'right'));
        else if (m.on === 'high' || m.side === 'above') htmlMarks.push(label(x, cy - rh - 96));
        else htmlMarks.push(label(x, cy + rh + 6, 'center'));
      }
    } else if (m.type === 'label') {
      const lv = m.v ?? 0, sv = m.series ? ser(m.series, i) : null;
      if (sv != null) svgMarks.push(<g key={key} opacity={vis}><Strokes ds={arrowPaths(x, yAt(lv) - 8, x, yAt(sv) + 14, false, seed)} p={p} color={col} /></g>);
      htmlMarks.push(<Fade key={key + 'l'} p={tp * vis} style={{left: Math.max(X0, Math.min(X1 - 380, x - 190)), top: yAt(lv) + 4, width: 380, textAlign: 'center',
        font: `800 34px ${SANS}`, color: col, textShadow: '0 0 6px #fff'}}>{m.text}</Fade>);
    } else if (m.type === 'shade') {
      const sid = m.series || spec.indicators[0]?.id;
      const runs: number[][] = [];
      for (let q = 0; q <= LF; q++) {
        const sv = ser(sid, q); if (sv == null) continue;
        const below = m.when === 'close_above' ? rows[q][4] > sv : rows[q][4] < sv;
        if (below) { const last = runs[runs.length - 1]; if (last && last[last.length - 1] === q - 1) last.push(q); else runs.push([q]); }
      }
      const sp = e(f, at, at + 24);
      runs.forEach((r, ri) => {
        const a = r[0], b = r[r.length - 1], pad = STEP / 2;
        const top = r.map((q) => `${xAt(q)},${yAt(ser(sid, q) as number)}`);
        const bot = r.slice().reverse().map((q) => `${xAt(q)},${yAt(rows[q][4])}`);
        svgMarks.push(<polygon key={key + ri} points={[`${xAt(a) - pad},${yAt(ser(sid, a) as number)}`, ...top, `${xAt(b) + pad},${yAt(ser(sid, b) as number)}`, `${xAt(b) + pad},${yAt(rows[b][4])}`, ...bot, `${xAt(a) - pad},${yAt(rows[a][4])}`].join(' ')}
          fill={m.when === 'close_above' ? UPC : DNC} opacity={0.26 * sp * vis} />);
      });
      if (m.text) htmlMarks.push(<Fade key={key + 'l'} p={tp * vis} style={{left: Math.max(X0, xAt(idx(m.text_t)) - 10), top: yAt(m.text_v ?? 1), font: `800 27px ${SANS}`, color: col, whiteSpace: 'nowrap', textShadow: '0 0 6px #fff'}}>{m.text}</Fade>);
    } else if (m.type === 'hline') {
      const v = m.v ?? (m.series ? ser(m.series, i) : null);
      if (v == null) return;
      const y = yAt(v);
      svgMarks.push(<g key={key} opacity={vis}><line x1={X0} x2={X0 + (X1 - X0) * p} y1={y} y2={y} stroke={col} strokeWidth={3.5} strokeDasharray={m.dash === false ? undefined : '14 10'} /></g>);
      htmlMarks.push(<Fade key={key + 'l'} p={tp * vis} style={{left: X0 + 8, top: y - 44, font: `800 30px ${SANS}`, color: col, whiteSpace: 'nowrap', textShadow: '0 0 6px #fff, 0 0 3px #fff'}}>{m.text}</Fade>);
    } else if (m.type === 'vband') {
      const a = xAt(idx(m.t)) - STEP / 2, b = xAt(idx(m.t2 || m.t)) + STEP / 2;
      svgMarks.push(<rect key={key} x={a} width={Math.max(4, b - a)} y={PY0} height={(hasPanel ? QY1 : PY1) - PY0} fill={col} opacity={0.14 * p * vis} />);
      if (m.text) htmlMarks.push(<Fade key={key + 'l'} p={tp * vis} style={{left: Math.min(X1 - 300, Math.max(X0, (a + b) / 2 - 150)), top: PY0 + 6, width: 300, textAlign: 'center', font: `800 26px ${SANS}`, color: col}}>{m.text}</Fade>);
    } else if (m.type === 'dot') {
      const v = field(m.on || 'close', i); if (v == null) return;
      svgMarks.push(<circle key={key} cx={x} cy={yAt(v)} r={9 * p} fill={col} stroke="#fff" strokeWidth={3} opacity={vis} />);
      if (m.text || m.sub) htmlMarks.push(m.side === 'left' ? label(x - 20, yAt(v) - 40, 'right', false) : label(x, yAt(v) - 92, 'center', false));
    } else if (m.type === 'arrow') {
      const fr = m.from as [string, number], to = m.to as [string, number];
      svgMarks.push(<g key={key} opacity={vis}><Strokes ds={arrowPaths(xAt(idx(fr[0])), yAt(fr[1]), xAt(idx(to[0])), yAt(to[1]), false, seed)} p={p} color={col} /></g>);
    } else if (m.type === 'panel_ring' && hasPanel) {
      const v = ser(spec.panel!.id, i); if (v == null) return;
      panelMarks.push(<g key={key} opacity={vis}><Strokes ds={ringPaths(x, qy(v), 70, 50, seed)} p={p} color={col} /></g>);
      if (m.text) htmlMarks.push(<Fade key={key + 'l'} p={tp * vis} style={{left: Math.max(X0, Math.min(X1 - 300, x - 150)), top: QY0 - 40, width: 300, textAlign: 'center', font: `800 26px ${SANS}`, color: col, textShadow: '0 0 6px #fff'}}>{m.text}</Fade>);
    }
  }));

  // ---------- header / step text ----------
  const accent = SERIES_COL[spec.indicators[0]?.color || 'blue'] || SERIES_COL.blue;
  const nSteps = spec.steps.length - 1;
  const st = stepIdx >= 0 ? spec.steps[stepIdx] : null;
  const kicker = stepIdx < 0 ? 'THE TAKEAWAY' : stepIdx === 0 ? (spec.series_name || 'CHART LESSON') + (spec.episode ? ` #${spec.episode}` : '') : `STEP ${stepIdx} OF ${nSteps}`;
  const title = st ? st.title : spec.sowhat.title;
  const swP = e(f, SW, SW + 22);
  const dimChart = interpolate(f, [SW, SW + 20], [0, 0.88], cl);

  return (
    <AbsoluteFill style={{background: '#FFFFFF', fontFamily: SANS, color: INK}}>
      {/* header */}
      <Img src={staticFile('hotcoin-logo-black.png')} style={{position: 'absolute', left: 60, top: 196, height: 42}} />
      <div style={{position: 'absolute', right: 60, top: 188, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 18px 8px 8px', borderRadius: 99, background: '#F2F3F5'}}>
        <Img src={staticFile(spec.asset.logo_file)} style={{width: 40, height: 40}} />
        <span style={{font: `700 24px ${MONO}`, letterSpacing: 1}}>{spec.asset.pair} · {spec.interval.toUpperCase()}</span>
      </div>
      {/* topic: the same big title the whole video */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 296, font: `400 84px/1.04 ${COND}`, textTransform: 'uppercase', letterSpacing: 0.5, color: INK}}>
        <Accent s={spec.topic} color={accent} />
      </div>
      {/* step kicker + dots + title */}
      <div style={{position: 'absolute', left: 60, top: 494, display: 'flex', alignItems: 'center', gap: 18}}>
        <span style={{font: `700 24px ${MONO}`, letterSpacing: 4, color: COL.green}}>{kicker}</span>
        {nSteps > 1 && <div style={{display: 'flex', gap: 8}}>{Array.from({length: nSteps}, (_, n) => n + 1).map((n) =>
          <div key={n} style={{width: n === stepIdx ? 40 : 12, height: 12, borderRadius: 6, background: stepIdx < 0 || n <= stepIdx ? INK : '#E1E4E7'}} />)}</div>}
      </div>
      <div key={'t' + stepIdx} style={{position: 'absolute', left: 60, right: 60, top: 534, font: `800 52px/1.08 ${SANS}`, letterSpacing: -1.6,
        opacity: stepIdx < 0 ? swP : stepP, transform: `translateY(${(1 - (stepIdx < 0 ? swP : stepP)) * 14}px)`}}>
        <Accent s={title} color={accent} />
      </div>

      {/* chart */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id="plot"><rect x={X0} y={PY0 - 20} width={X1 - X0} height={PY1 - PY0 + 20} /></clipPath>
          <clipPath id="panel"><rect x={X0} y={QY0} width={X1 - X0} height={QY1 - QY0} /></clipPath></defs>
        {tickVals.map((v) => <g key={v}>
          <line x1={X0} x2={X1} y1={yAt(v)} y2={yAt(v)} stroke={GRID} strokeWidth={1.5} />
          <text x={X0 - 12} y={yAt(v) + 8} textAnchor="end" style={{font: `500 23px ${MONO}`, fill: GREY}}>{fmtTick(v)}</text>
        </g>)}
        {xticks.map(([s, i]) => <text key={s + i} x={xAt(i)} y={(hasPanel ? QY1 : PY1) + 36} textAnchor="middle" style={{font: `500 23px ${MONO}`, fill: GREY}}>{s}</text>)}
        <line x1={X0} x2={X0} y1={PY0 - 20} y2={PY1} stroke="#DADDE0" strokeWidth={1.5} />
        <g clipPath="url(#plot)">
          {rows.map((r, i) => {
            if (!inView(i)) return null;
            const [, o, h, l, c] = r; const col = c >= o ? UPC : DNC, x = xAt(i);
            const yt = yAt(Math.max(o, c)), yb = yAt(Math.min(o, c));
            return <g key={i} opacity={i > LF ? 0.45 : 1}>
              <line x1={x} x2={x} y1={yAt(h)} y2={yAt(l)} stroke={col} strokeWidth={Math.max(1.4, Math.min(3, STEP * 0.18))} />
              <rect x={x - STEP * 0.32} y={yt} width={STEP * 0.64} height={Math.max(1.5, yb - yt)} fill={col} />
            </g>;
          })}
          {spec.indicators.map((ind) => {
            const L = lineFor(ind.id, ind.draw_step); if (!L || L.pts.length < 2) return null;
            const c = SERIES_COL[ind.color || 'blue'] || ind.color || SERIES_COL.blue;
            return <g key={ind.id}>
              <polyline points={L.pts.join(' ')} fill="none" stroke={c} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={ind.dash ? '12 9' : undefined} />
              {L.pen && <circle cx={L.pen[0]} cy={L.pen[1]} r={9} fill={c} stroke="#fff" strokeWidth={3} />}
            </g>;
          })}
          {svgMarks}
        </g>
        {pan && <g>
          <rect x={X0} y={QY0} width={X1 - X0} height={QY1 - QY0} fill="#F4F6F8" opacity={0.5} />
          {(pan.levels || []).map((lv) => <g key={lv}><line x1={X0} x2={X1} y1={qy(lv)} y2={qy(lv)} stroke={lv >= 50 ? DNC : UPC} strokeWidth={2} strokeDasharray="8 8" />
            <text x={X0 - 12} y={qy(lv) + 8} textAnchor="end" style={{font: `500 22px ${MONO}`, fill: GREY}}>{lv}</text></g>)}
          <g clipPath="url(#panel)">
            {pan.type === 'volume'
              ? rows.map((r, i) => inView(i) && pVals[i] != null ? <rect key={i} x={xAt(i) - STEP * 0.32} y={qy(pVals[i] as number)} width={STEP * 0.64} height={QY1 - qy(pVals[i] as number)} fill={r[4] >= r[1] ? UPC : DNC} opacity={i > LF ? 0.4 : 0.8} /> : null)
              : <polyline points={pVals.map((v, i) => (v != null && inView(i) && i <= LF ? `${xAt(i).toFixed(1)},${qy(v).toFixed(1)}` : null)).filter(Boolean).join(' ')} fill="none" stroke={SERIES_COL[pan.color || 'purple'] || SERIES_COL.purple} strokeWidth={3.5} strokeLinejoin="round" />}
          </g>
          {panelMarks}
          <text x={X0 + 10} y={QY0 + 28} style={{font: `700 22px ${MONO}`, fill: GREY}}>{pan.label || pan.type.toUpperCase()}</text>
        </g>}
        {dimChart > 0 && <rect x={0} y={PY0 - 30} width={1080} height={1920 - PY0} fill="#FFFFFF" opacity={dimChart} />}
      </svg>
      {stepIdx >= 0 && <div style={{position: 'absolute', inset: 0, clipPath: `inset(${PY0 - 110}px ${1080 - X1 - 70}px ${1920 - (hasPanel ? QY1 : PY1) - 8}px ${X0 - 70}px)`}}>{htmlMarks}</div>}

      {/* step note */}
      {st && st.note && st.note.length > 0 && <div key={'n' + stepIdx} style={{position: 'absolute', left: 60, width: 860, top: NOTE_Y, display: 'flex', gap: 20}}>
        <div style={{width: 8, borderRadius: 4, background: LIME, opacity: stepP}} />
        <div style={{flex: 1}}>{st.note.map((ln, i) => {
          const p = stepIdx === 0 ? 1 : e(f, curStart + 8 + i * 14, curStart + 24 + i * 14);
          return <div key={i} style={{font: `600 35px/1.3 ${SANS}`, letterSpacing: -0.3, opacity: p, transform: `translateY(${(1 - p) * 10}px)`}}><Hi s={ln} /></div>;
        })}</div>
      </div>}

      {/* so what card */}
      {stepIdx < 0 && <div style={{position: 'absolute', left: 60, width: 860, bottom: 450, padding: '36px 40px 30px', background: '#FFFDF4', borderRadius: 14,
        boxShadow: '0 2px 3px rgba(0,0,0,.10), 0 24px 60px rgba(0,0,0,.14)', opacity: swP, transform: `translateY(${(1 - swP) * 26}px)`}}>
        {spec.sowhat.points.map((pt, i) => {
          const p = e(f, SW + sec(0.5 + i * 1.9), SW + sec(1.0 + i * 1.9));
          return <div key={i} style={{display: 'flex', gap: 18, marginBottom: 26, opacity: p, transform: `translateY(${(1 - p) * 10}px)`}}>
            <div style={{font: `900 38px/1.2 ${SANS}`, color: COL.green, width: 30}}>{i + 1}</div>
            <div style={{flex: 1, font: `700 36px/1.28 ${SANS}`, letterSpacing: -0.4}}><Hi s={pt} /></div>
          </div>;
        })}
        {spec.sowhat.footer && <div style={{font: `600 27px ${SANS}`, color: GREY, opacity: e(f, SW + sec(0.6 + spec.sowhat.points.length * 1.9), SW + sec(1.1 + spec.sowhat.points.length * 1.9))}}>{spec.sowhat.footer}</div>}
      </div>}
      {cta && spec.cta && f >= timeline.cta_at && <div style={{position: 'absolute', left: 60, width: 860, top: 1500, display: 'flex', justifyContent: 'center', opacity: e(f, timeline.cta_at, timeline.cta_at + 14)}}>
        <div style={{font: `800 34px ${SANS}`, background: INK, color: '#fff', padding: '20px 40px', borderRadius: 99}}>{spec.cta}</div>
      </div>}
    </AbsoluteFill>
  );
};
