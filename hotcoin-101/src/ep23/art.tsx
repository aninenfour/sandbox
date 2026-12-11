import React from 'react';
import {FONT, GREEN, GREEN_DEEP, INK, PAPER, RED} from '../notebook/tokens';

// FILE 023 props: the trading app, the three places an order can go,
// coins, and a live order book. Origins are noted per component.

export const GOLD = '#F2C14E';
export const SCREEN = '#FBFBF7';
export const LW = 4;

/** a phone running a trading app. origin at the centre. press 0..1 pushes the BUY button in */
export const Phone: React.FC<{w: number; h: number; press?: number; glow?: number; line?: number; ticker?: string; price?: string}> = ({
  w,
  h,
  press = 0,
  glow = 0,
  line = 1,
  ticker = 'ACME',
  price = '$10.00',
}) => {
  const r = w * 0.12;
  const sx = -w / 2 + w * 0.06;
  const sy = -h / 2 + w * 0.06;
  const sw = w * 0.88;
  const sh = h - w * 0.12;
  const pts = [0.62, 0.55, 0.6, 0.42, 0.48, 0.36, 0.4, 0.28, 0.33, 0.22];
  const cx0 = sx + sw * 0.08;
  const cw = sw * 0.84;
  const cy0 = sy + sh * 0.2;
  const ch = sh * 0.36;
  const shown = Math.max(2, Math.round(pts.length * line));
  const btn = {x: sx + sw * 0.1, y: sy + sh * 0.74, w: sw * 0.8, h: sh * 0.13};
  const p = Math.min(1, Math.max(0, press));
  return (
    <g>
      <rect x={-w / 2 + 10} y={-h / 2 + 18} width={w} height={h} rx={r} fill="rgba(0,0,0,0.18)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={r} fill={INK} stroke={INK} strokeWidth={LW} />
      <rect x={sx} y={sy} width={sw} height={sh} rx={r * 0.7} fill={SCREEN} />
      <rect x={-w * 0.12} y={sy + 10} width={w * 0.24} height={w * 0.05} rx={w * 0.025} fill={INK} />
      <text x={sx + sw * 0.08} y={sy + sh * 0.1} fontFamily={FONT.mono} fontSize={w * 0.06} letterSpacing={2} fill={INK} opacity={0.55}>
        {ticker}
      </text>
      <text x={sx + sw * 0.08} y={sy + sh * 0.165} fontFamily={FONT.display} fontSize={w * 0.13} fill={INK}>
        {price}
      </text>
      <path
        d={pts
          .slice(0, shown)
          .map((v, i) => `${i ? 'L' : 'M'} ${cx0 + (i / (pts.length - 1)) * cw} ${cy0 + v * ch}`)
          .join(' ')}
        stroke={GREEN_DEEP}
        strokeWidth={w * 0.018}
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <line x1={cx0} y1={cy0 + ch} x2={cx0 + cw} y2={cy0 + ch} stroke={INK} strokeOpacity={0.15} strokeWidth={2} />
      {glow > 0 && <rect x={btn.x - 10} y={btn.y - 10} width={btn.w + 20} height={btn.h + 20} rx={btn.h * 0.6} fill={GREEN} opacity={0.35 * glow} />}
      <rect x={btn.x} y={btn.y + 8} width={btn.w} height={btn.h} rx={btn.h * 0.5} fill={GREEN_DEEP} />
      <rect x={btn.x} y={btn.y + 8 * p} width={btn.w} height={btn.h} rx={btn.h * 0.5} fill={GREEN} stroke={INK} strokeWidth={3} />
      <text x={0} y={btn.y + 8 * p + btn.h * 0.68} textAnchor="middle" fontFamily={FONT.display} fontSize={btn.h * 0.6} letterSpacing={3} fill={INK}>
        BUY
      </text>
    </g>
  );
};
/** where the BUY button sits on a phone, relative to its centre */
export const buyButton = (w: number, h: number) => {
  const sy = -h / 2 + w * 0.06;
  const sh = h - w * 0.12;
  return {x: 0, y: sy + sh * 0.74, h: sh * 0.13};
};

/** a sticker badge: $0 COMMISSION. origin at the centre */
export const Badge: React.FC<{text: string; sub?: string; r: number; color?: string; fg?: string; rot?: number}> = ({text, sub, r, color = GOLD, fg = INK, rot = 0}) => {
  const spikes = 18;
  const d = Array.from({length: spikes * 2})
    .map((_, i) => {
      const a = (i / (spikes * 2)) * Math.PI * 2;
      const rr = i % 2 ? r * 0.88 : r;
      return `${i ? 'L' : 'M'} ${Math.cos(a) * rr} ${Math.sin(a) * rr}`;
    })
    .join(' ');
  return (
    <g transform={`rotate(${rot})`}>
      <path d={`${d} Z`} fill={color} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      <text y={sub ? r * 0.12 : r * 0.24} textAnchor="middle" fontFamily={FONT.display} fontSize={r * (sub ? 0.62 : 0.7)} fill={fg}>
        {text}
      </text>
      {sub && (
        <text y={r * 0.46} textAnchor="middle" fontFamily={FONT.mono} fontWeight={500} fontSize={r * 0.15} letterSpacing={2} fill={fg}>
          {sub}
        </text>
      )}
    </g>
  );
};

/** a gold coin with a $ on it. origin at the centre */
export const Coin: React.FC<{r?: number; spin?: number}> = ({r = 26, spin = 0}) => {
  const sx = Math.max(0.15, Math.abs(Math.cos(spin)));
  return (
    <g transform={`scale(${sx} 1)`}>
      <circle r={r} fill={GOLD} stroke={INK} strokeWidth={3} />
      <circle r={r * 0.72} fill="none" stroke={INK} strokeWidth={1.5} opacity={0.45} />
      {sx > 0.4 && (
        <text y={r * 0.36} textAnchor="middle" fontFamily={FONT.display} fontSize={r * 1.05} fill={INK}>
          $
        </text>
      )}
    </g>
  );
};

/** the stock exchange: columns and a pediment. origin at floor middle, about 300 wide, 250 tall at s=1 */
export const Exchange: React.FC<{dim?: number}> = ({dim = 0}) => (
  <g opacity={1 - dim * 0.55}>
    <rect x={-150} y={-12} width={300} height={12} fill={PAPER} stroke={INK} strokeWidth={LW} />
    {[-105, -35, 35, 105].map((x) => (
      <rect key={x} x={x - 16} y={-160} width={32} height={148} fill={PAPER} stroke={INK} strokeWidth={LW} />
    ))}
    <rect x={-140} y={-182} width={280} height={22} fill={PAPER} stroke={INK} strokeWidth={LW} />
    <path d="M -155 -182 L 0 -250 L 155 -182 Z" fill={PAPER} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
  </g>
);

/** a wholesaler: a trading warehouse with a sawtooth roof and a $ sign. origin at floor middle, about 320 wide */
export const Wholesaler: React.FC<{door?: number; busy?: number}> = ({door = 0, busy = 0}) => (
  <g>
    <rect x={-160} y={-180} width={320} height={180} fill="#3A3F45" stroke={INK} strokeWidth={LW} />
    <path d="M -160 -180 L -160 -240 L -80 -180 L -80 -240 L 0 -180 L 0 -240 L 80 -180 L 80 -240 L 160 -180" fill="#4B5157" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
    {[-110, -30, 50].map((x, i) => (
      <rect key={x} x={x} y={-150} width={56} height={40} rx={4} fill={GOLD} opacity={0.35 + 0.65 * Math.max(0, Math.sin(busy * 6 + i * 2))} stroke={INK} strokeWidth={2.5} />
    ))}
    <rect x={-46} y={-92} width={92} height={92} fill={INK} stroke={INK} strokeWidth={LW} />
    <rect x={-46} y={-92} width={92} height={92 * (1 - door)} fill="#6C737A" stroke={INK} strokeWidth={2.5} />
    {[0.25, 0.5, 0.75].map((k) => (
      <line key={k} x1={-46} y1={-92 + 92 * (1 - door) * k} x2={46} y2={-92 + 92 * (1 - door) * k} stroke={INK} strokeWidth={1.5} opacity={0.5} />
    ))}
    <circle cx={110} cy={-60} r={30} fill={GOLD} stroke={INK} strokeWidth={3} />
    <text x={110} y={-48} textAnchor="middle" fontFamily={FONT.display} fontSize={36} fill={INK}>
      $
    </text>
  </g>
);

/** the broker's desk with a routing switch on it. origin at floor middle, about 240 wide. flip -1..1 tilts the lever */
export const BrokerDesk: React.FC<{flip?: number; ground?: 'ink' | 'paper'}> = ({flip = 0, ground = 'ink'}) => {
  const a = flip * 35;
  const top = ground === 'ink' ? PAPER : '#FFFFFF';
  return (
    <g>
      <rect x={-130} y={-120} width={260} height={24} rx={4} fill={top} stroke={INK} strokeWidth={LW} />
      <rect x={-118} y={-96} width={24} height={96} fill={top} stroke={INK} strokeWidth={LW} />
      <rect x={94} y={-96} width={24} height={96} fill={top} stroke={INK} strokeWidth={LW} />
      <rect x={-50} y={-150} width={100} height={30} rx={6} fill="#C9CED3" stroke={INK} strokeWidth={3} />
      <g transform={`rotate(${a} 0 -138)`}>
        <line x1={0} y1={-138} x2={0} y2={-212} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <circle cx={0} cy={-216} r={16} fill={RED} stroke={INK} strokeWidth={3} />
      </g>
    </g>
  );
};

/** a node label under a building */
export const Label: React.FC<{x: number; y: number; text: string; color: string; size?: number; o?: number}> = ({x, y, text, color, size = 40, o = 1}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONT.display} fontSize={size} letterSpacing={2} fill={color} opacity={o}>
    {text}
  </text>
);

/** a pipe the orders travel through: a fat ghost stroke with a flowing dash */
export const Pipe: React.FC<{d: string; t: number; color: string; flow: number; on?: number; width?: number; len?: number}> = ({d, t, color, flow, on = 1, width = 22, len = 2400}) => (
  <g>
    <path d={d} stroke={color} strokeOpacity={0.18} strokeWidth={width} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - t)} />
    <path d={d} stroke={color} strokeOpacity={0.75 * on} strokeWidth={4} fill="none" strokeLinecap="round" strokeDasharray="14 18" strokeDashoffset={-flow} opacity={t >= 1 ? 1 : 0} />
  </g>
);

/** a big red X */
export const Cross: React.FC<{s: number; t: number}> = ({s, t}) => {
  const L = s * Math.min(1, t * 2);
  const L2 = s * Math.max(0, Math.min(1, t * 2 - 1));
  return (
    <g stroke={RED} strokeWidth={14} strokeLinecap="round">
      {L > 0 && <line x1={-s / 2} y1={-s / 2} x2={-s / 2 + L} y2={-s / 2 + L} />}
      {L2 > 0 && <line x1={s / 2} y1={-s / 2} x2={s / 2 - L2} y2={-s / 2 + L2} />}
    </g>
  );
};

/** a rubber stamp. origin at the centre */
export const Stamp: React.FC<{text: string; w: number; color?: string; size?: number}> = ({text, w, color = RED, size = 50}) => (
  <g>
    <rect x={-w / 2} y={-size * 0.72} width={w} height={size * 1.44} rx={8} fill="none" stroke={color} strokeWidth={6} />
    <text y={size * 0.36} textAnchor="middle" fontFamily={FONT.display} fontSize={size} letterSpacing={4} fill={color}>
      {text}
    </text>
  </g>
);

/** a live order book. origin at top-left. rows: asks above, bids below, with size bars that breathe */
export const BOOK_ASKS = [10.04, 10.03, 10.02, 10.01];
export const BOOK_BIDS = [10.0, 9.99, 9.98, 9.97];
export const BOOK_SIZES = [0.42, 0.7, 0.35, 0.58, 0.64, 0.4, 0.78, 0.5];
export const Book: React.FC<{w: number; rowH: number; t: number; f: number; you?: number; youRow?: number; fg: string; size?: number}> = ({w, rowH, t, f, you = 0, youRow = 0, fg, size = 30}) => {
  const rows = [...BOOK_ASKS.map((p) => ({p, side: 'ask' as const})), ...BOOK_BIDS.map((p) => ({p, side: 'bid' as const}))];
  const mid = 4 * rowH;
  return (
    <g>
      <text x={0} y={-22} fontFamily={FONT.mono} fontSize={size * 0.6} letterSpacing={3} fill={fg} opacity={0.5}>
        PRICE
      </text>
      <text x={w} y={-22} textAnchor="end" fontFamily={FONT.mono} fontSize={size * 0.6} letterSpacing={3} fill={fg} opacity={0.5}>
        SIZE
      </text>
      {rows.map((r, i) => {
        const o = Math.max(0, Math.min(1, t * 8 - (r.side === 'ask' ? 3 - i : i - 4)));
        if (o <= 0) return null;
        const y = i * rowH + (r.side === 'bid' ? 14 : 0);
        const col = r.side === 'ask' ? RED : GREEN;
        const s = BOOK_SIZES[i] * (0.85 + 0.15 * Math.sin(f / 9 + i * 1.7));
        const isYou = r.side === 'bid' && i - 4 === youRow && you > 0;
        return (
          <g key={i} opacity={o}>
            <rect x={w * (1 - 0.62 * s)} y={y + 4} width={w * 0.62 * s} height={rowH - 8} rx={4} fill={col} opacity={0.28} />
            {isYou && <rect x={-12} y={y} width={w + 24} height={rowH} rx={8} fill="none" stroke={GREEN} strokeWidth={4} opacity={you} />}
            <text x={0} y={y + rowH * 0.68} fontFamily={FONT.mono} fontWeight={500} fontSize={size} fill={col}>
              {r.p.toFixed(2)}
            </text>
            <text x={w} y={y + rowH * 0.68} textAnchor="end" fontFamily={FONT.mono} fontSize={size} fill={fg} opacity={0.75}>
              {Math.round(s * 1000).toLocaleString('en-US')}
            </text>
          </g>
        );
      })}
      <line x1={0} y1={mid + 7} x2={w} y2={mid + 7} stroke={fg} strokeOpacity={0.3 * t} strokeWidth={2} strokeDasharray="6 8" />
    </g>
  );
};
/** the centre of a bid row in the book, relative to its origin */
export const bookRow = (rowH: number, k: number) => (4 + k) * rowH + 14 + rowH / 2;

/** a stacked share bar. origin at the left edge, vertical centre */
export const ShareBar: React.FC<{w: number; h: number; parts: {k: number; color: string; label?: string; t: number}[]; fg: string; size?: number}> = ({w, h, parts, fg, size = 26}) => {
  let x = 0;
  return (
    <g>
      <rect x={0} y={-h / 2} width={w} height={h} rx={10} fill="none" stroke={fg} strokeOpacity={0.4} strokeWidth={3} />
      {parts.map((p, i) => {
        const pw = w * p.k * Math.max(0, Math.min(1, p.t));
        const x0 = x;
        x += w * p.k;
        if (pw <= 0) return null;
        return (
          <g key={i}>
            <rect x={x0} y={-h / 2} width={pw} height={h} rx={i === 0 ? 10 : 0} fill={p.color} stroke={INK} strokeWidth={3} />
            {p.label && p.t >= 0.9 && (
              <text x={x0 + 16} y={size * 0.36} fontFamily={FONT.display} fontSize={size} letterSpacing={1} fill={INK} opacity={Math.min(1, (p.t - 0.9) * 10)}>
                {p.label}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
};
