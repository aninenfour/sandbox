import React from 'react';
import {FONT, GREEN, INK, PAPER, RED} from '../notebook/tokens';
import type {C} from './data';
import type {Box} from './geo';

export const UP = GREEN;
export const DOWN = RED;
export const GOLD = '#F2C14E';

// ------------------------------------------------------------ chart maths
export const px = (B: Box, n: number, i: number) => B.x + ((i + 0.5) * B.w) / n;
export const py = (B: Box, p: number) => B.y - ((p - B.lo) / (B.hi - B.lo)) * B.h;
export const idx = (data: C[], date: string) => {
  const i = data.findIndex((c) => c[0] >= date);
  return i < 0 ? data.length - 1 : i;
};
export const fmt = (p: number) => `$${Math.round(p).toLocaleString('en-US')}`;

/** price axis: faint gridlines with labels on the right */
export const Axis: React.FC<{B: Box; ticks: number[]; fg: string; o?: number; size?: number; label?: (p: number) => string}> = ({B, ticks, fg, o = 1, size = 18, label}) => (
  <g opacity={o}>
    <line x1={B.x} y1={B.y} x2={B.x + B.w} y2={B.y} stroke={fg} strokeOpacity={0.35} strokeWidth={2} />
    {ticks.map((p) => (
      <g key={p}>
        <line x1={B.x} y1={py(B, p)} x2={B.x + B.w} y2={py(B, p)} stroke={fg} strokeOpacity={0.08} strokeWidth={2} />
        <text x={B.x + B.w + 14} y={py(B, p) + size * 0.35} fontFamily={FONT.mono} fontSize={size} fill={fg} opacity={0.45}>
          {label ? label(p) : `${Math.round(p / 1000)}K`}
        </text>
      </g>
    ))}
  </g>
);

/** daily candles, revealed left to right: t is the number of candles shown (fractional grows the last one) */
export const Candles: React.FC<{B: Box; data: C[]; t: number; fade?: number}> = ({B, data, t, fade = 1}) => {
  const n = data.length;
  const bw = (B.w / n) * 0.62;
  const shown = Math.min(n, Math.ceil(t));
  return (
    <g opacity={fade}>
      {data.slice(0, shown).map((c, i) => {
        const [, o, h, l, cl] = c;
        const grow = Math.min(1, t - i);
        const col = cl >= o ? UP : DOWN;
        const x = px(B, n, i);
        const top = py(B, Math.max(o, cl));
        const bot = py(B, Math.min(o, cl));
        const s = Math.max(0.05, grow);
        const mid = (top + bot) / 2;
        return (
          <g key={i} transform={`translate(0 ${mid}) scale(1 ${s}) translate(0 ${-mid})`}>
            <line x1={x} y1={py(B, h)} x2={x} y2={py(B, l)} stroke={col} strokeWidth={Math.max(2, bw * 0.16)} strokeLinecap="round" />
            <rect x={x - bw / 2} y={top} width={bw} height={Math.max(3, bot - top)} rx={Math.min(3, bw * 0.2)} fill={col} />
          </g>
        );
      })}
    </g>
  );
};

/** close-price line, drawn left to right up to t (in points) */
export const linePts = (B: Box, data: C[]) => data.map((c, i) => ({x: px(B, data.length, i), y: py(B, c[4])}));
export const Line: React.FC<{B: Box; data: C[]; t: number; color: string; width?: number; o?: number}> = ({B, data, t, color, width = 6, o = 1}) => {
  const p = linePts(B, data);
  const k = Math.max(0, Math.min(p.length - 1, t));
  const i = Math.floor(k);
  const pts = p.slice(0, i + 1);
  if (i < p.length - 1) {
    const a = p[i];
    const b = p[i + 1];
    const f = k - i;
    pts.push({x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f});
  }
  if (pts.length < 2) return null;
  return <path d={pts.map((q, j) => `${j ? 'L' : 'M'} ${q.x} ${q.y}`).join(' ')} stroke={color} strokeWidth={width} fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={o} />;
};
/** where the drawn line's tip is at t */
export const lineTip = (B: Box, data: C[], t: number) => {
  const p = linePts(B, data);
  const k = Math.max(0, Math.min(p.length - 1, t));
  const i = Math.floor(k);
  if (i >= p.length - 1) return p[p.length - 1];
  const f = k - i;
  return {x: p[i].x + (p[i + 1].x - p[i].x) * f, y: p[i].y + (p[i + 1].y - p[i].y) * f};
};

/** a dashed level with a price tag, drawn on from the left */
export const Level: React.FC<{x0: number; x1: number; y: number; t: number; color: string; tag?: string; tagColor?: string; dash?: boolean; width?: number; tagSide?: 'left' | 'right'; size?: number}> = ({
  x0,
  x1,
  y,
  t,
  color,
  tag,
  tagColor = INK,
  dash = true,
  width = 5,
  tagSide = 'right',
  size = 30,
}) => {
  if (t <= 0) return null;
  const xe = x0 + (x1 - x0) * t;
  const tw = tag ? tag.length * size * 0.52 + 26 : 0;
  const tx = tagSide === 'right' ? x1 - tw : x0;
  return (
    <g>
      <line x1={x0} y1={y} x2={xe} y2={y} stroke={color} strokeWidth={width} strokeDasharray={dash ? '18 12' : undefined} strokeLinecap="round" />
      {tag && t >= 1 && (
        <g transform={`translate(${tx} ${y - size - 18})`}>
          <rect x={0} y={0} width={tw} height={size + 12} rx={8} fill={color} />
          <text x={tw / 2} y={size * 0.92 + 2} textAnchor="middle" fontFamily={FONT.display} fontSize={size} fill={tagColor}>
            {tag}
          </text>
        </g>
      )}
    </g>
  );
};

/** a wobbly hand-drawn line, for "everyone's drawing lines" */
export const Scribble: React.FC<{x0: number; y0: number; x1: number; y1: number; t: number; color: string; seed: number; width?: number}> = ({x0, y0, x1, y1, t, color, seed, width = 5}) => {
  if (t <= 0) return null;
  const n = 14;
  const pts = Array.from({length: n + 1}).map((_, i) => {
    const u = (i / n) * t;
    const wob = Math.sin(u * 19 + seed * 3.1) * 5 + Math.sin(u * 7 + seed) * 4;
    return {x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u + wob};
  });
  return <path d={pts.map((q, j) => `${j ? 'L' : 'M'} ${q.x} ${q.y}`).join(' ')} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />;
};

/** a four-point sparkle */
export const Sparkle: React.FC<{x: number; y: number; s: number; color?: string; rot?: number}> = ({x, y, s, color = GOLD, rot = 0}) => {
  if (s <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M 0 -30 Q 4 -4 30 0 Q 4 4 0 30 Q -4 4 -30 0 Q -4 -4 0 -30 Z" fill={color} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};

/** a wizard hat, origin at the brim centre */
export const WizardHat: React.FC<{s?: number; tilt?: number}> = ({s = 1, tilt = 0}) => (
  <g transform={`scale(${s}) rotate(${tilt})`}>
    <ellipse cx={0} cy={0} rx={62} ry={14} fill="#3B2E7E" stroke={INK} strokeWidth={4} />
    <path d="M -42 -4 Q -20 -60 10 -118 Q 22 -128 30 -112 Q 36 -60 42 -4 Z" fill="#4A3A9C" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -36 -18 Q 0 -8 38 -18" stroke={GOLD} strokeWidth={8} fill="none" />
    <path d="M -2 -66 l 4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1 Z" fill={GOLD} stroke={INK} strokeWidth={2} />
  </g>
);

/** a thought bubble with a short line in it, origin at the tail tip */
export const Thought: React.FC<{text: string; w: number; s: number; flip?: boolean; color?: string; size?: number}> = ({text, w, s, flip = false, color = INK, size = 30}) => {
  if (s <= 0) return null;
  const d = flip ? -1 : 1;
  return (
    <g transform={`scale(${s})`}>
      <circle cx={6 * d} cy={-10} r={5} fill={PAPER} stroke={INK} strokeWidth={3} />
      <circle cx={16 * d} cy={-28} r={8} fill={PAPER} stroke={INK} strokeWidth={3} />
      <rect x={flip ? -w + 10 : -10} y={-50 - size * 1.6} width={w} height={size * 1.6} rx={size * 0.8} fill={PAPER} stroke={INK} strokeWidth={3} />
      <text x={flip ? -w / 2 + 10 : w / 2 - 10} y={-50 - size * 0.5} textAnchor="middle" fontFamily={FONT.hand} fontWeight={700} fontSize={size} fill={color}>
        {text}
      </text>
    </g>
  );
};

/** cartoon impact stars */
export const Bonk: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => {
  if (t <= 0 || t >= 1) return null;
  const s = Math.sin(Math.PI * t);
  return (
    <g transform={`translate(${x} ${y})`} opacity={s}>
      {[0, 1, 2, 3, 4].map((k) => {
        const a = (k / 5) * Math.PI * 2 + t * 2;
        return <Sparkle key={k} x={Math.cos(a) * 70 * (0.6 + t)} y={Math.sin(a) * 30 * (0.6 + t) - 20} s={0.45 * s} rot={k * 30} />;
      })}
    </g>
  );
};

/** zigzag crack across a level */
export const Crack: React.FC<{x: number; y: number; t: number; color?: string}> = ({x, y, t, color = INK}) => {
  if (t <= 0) return null;
  const d = 'M -60 -6 L -30 8 L -10 -10 L 8 12 L 30 -8 L 60 6';
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={d} stroke={color} strokeWidth={6} fill="none" strokeDasharray={200} strokeDashoffset={200 * (1 - t)} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M -10 -10 L -20 -40 M 8 12 L 18 46" stroke={color} strokeWidth={4} fill="none" strokeDasharray={60} strokeDashoffset={60 * (1 - t)} strokeLinecap="round" />
    </g>
  );
};
