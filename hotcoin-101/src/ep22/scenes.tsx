import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {useFrame} from '../design/clock';
import {Headline, Note, Underline} from '../notebook/Notebook';
import {FONT, GREEN, GREEN_DEEP, INK, PAPER, RED, theme} from '../notebook/tokens';
import {Kicker, lerp, Mono, outBack, sm, Svg, win} from '../notebook/runner';
import {At, Person} from '../ep13/art';
import {NewsCard, Out} from '../ep20/scenes';
import {Axis, Bonk, Candles, Crack, fmt, GOLD, idx, Level, Line, lineTip, px, py, Scribble, Sparkle, Thought, WizardHat} from './art';
import {BREAK, FLIP, HUNDRED, NOW} from './data';
import {S, T, TITLE, type Geo} from './geo';

const {w, ow, cw} = T;
type SP = {g: Geo};
const CREAM = '#F3E9D2';

const Head: React.FC<{g: Geo; at: number; text: string; color: string; size?: number}> = ({g, at, text, color, size}) => (
  <Headline at={at} text={text} size={size ?? g.head.size} x={g.head.x} y={g.head.y} width={g.v ? g.head.w : undefined} align={g.v ? 'center' : 'left'} color={color} />
);

/** piecewise progress through keyframes [[frame, value], ...], eased per segment */
export const keyed = (f: number, keys: [number, number][]) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f1, v1] = keys[i];
    const [f0, v0] = keys[i - 1];
    if (f < f1) return lerp(v0, v1, sm((f - f0) / Math.max(1, f1 - f0)));
  }
  return keys[keys.length - 1][1];
};

// ------------------------------------------------------------ cold open: the last six weeks, lines everywhere
export const nowReveal = (f: number) => keyed(f, [[ow('spent') - 6, 0], [ow('sixty') + 4, NOW.length]]);
export const OpenScene: React.FC<SP> = ({g}) => {
  const f = useFrame();
  const th = theme('paper');
  const B = g.now;
  const n = NOW.length;
  const lvl = sm(win(f, ow('sixty') - 2, 14));
  const scrib = [
    {a: [0, 82500], b: [n - 1, 71000], c: RED},
    {a: [6, 79000], b: [n - 1, 56000], c: '#3D7DD8'},
    {a: [0, 74000], b: [n - 1, 74000], c: '#9B59B6'},
    {a: [10, 84000], b: [n - 4, 62000], c: '#E67E22'},
    {a: [20, 65000], b: [n - 1, 66500], c: GREEN_DEEP},
    {a: [2, 61500], b: [n - 6, 85000], c: '#16A085'},
  ];
  const magic = win(f, ow('magic') - 4, 10);
  return (
    <AbsoluteFill>
      <Svg g={g}>
        <Axis B={B} ticks={[60000, 70000, 80000]} fg={th.fg} o={win(f, 2, 10)} size={g.v ? 20 : 18} />
        <Candles B={B} data={NOW} t={nowReveal(f)} />
        <Level x0={B.x} x1={B.x + B.w} y={py(B, 60000)} t={lvl} color={INK} tag="$60,000" tagColor={PAPER} size={g.v ? 30 : 28} tagSide="left" />
        {scrib.map((s, i) => (
          <Scribble key={i} seed={i + 1} x0={px(B, n, s.a[0])} y0={py(B, s.a[1])} x1={px(B, n, s.b[0])} y1={py(B, s.b[1])} t={sm(win(f, ow('drawing') - 6 + i * 4, 10))} color={s.c} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <Sparkle key={k} x={B.x + B.w * (0.12 + 0.16 * k)} y={py(B, k % 2 ? 80000 : 70500) + (k % 3) * 20} s={outBack(win(f, ow('magic') - 6 + k * 2, 10), 2.4) * (0.7 + 0.15 * Math.sin(f / 5 + k))} rot={f * 2 + k * 30} />
        ))}
        {magic > 0 && (
          <At x={openSeat(g).x + 6} y={lerp(-200, openSeat(g).y - g.r * 2 + 10, sm(magic))}>
            <WizardHat s={g.v ? 0.95 : 0.9} tilt={-12 + (1 - magic) * 30} />
          </At>
        )}
      </Svg>
      <Head g={g} at={ow('sixty') - 4} text="$60K" color={th.fg} />
      <Note at={ow('drawing') + 4} ground="paper" tone="red" text="everyone's an analyst now" size={g.v ? 44 : 48} x={g.v ? 150 : B.x + B.w * 0.42} y={g.v ? B.y - B.h - 90 : B.y - B.h - 40} rotate={-3} />
      {magic > 0 && <Mono x={B.x} y={B.y + 18} w={B.w} align="right" text="DATA: BINANCE BTC/USDT, DAILY · 15 OCT TO 29 NOV 2026" ground="paper" at={ow('magic')} size={g.v ? 15 : 16} />}
      <Kicker g={g} at={4} text="BTC · THE LAST SIX WEEKS" ground="paper" />
    </AbsoluteFill>
  );
};
/** where the open's narrator sits once the $60K line is drawn */
export const openSeat = (g: Geo) => ({x: px(g.now, NOW.length, NOW.length - 1) - (g.v ? 40 : 60), y: py(g.now, 60000)});

// ------------------------------------------------------------ title
export const TitleScene: React.FC<SP> = ({g}) => {
  const th = theme('paper');
  const t = T.TITLE_AT;
  return (
    <AbsoluteFill>
      <Headline at={t + 2} text="FILE 022 · SUPPORT & RESISTANCE" size={g.t1S} x={0} y={g.t1Top} width={g.W} align="center" color={th.fg} stagger={0.6} />
      <Headline at={t + 8} text={TITLE} size={g.tS} x={0} y={g.tTop} width={g.W} align="center" color={th.fg} stagger={1.0} />
      <Headline at={t + 28} text="LINES ON A CHART, EXPLAINED" size={g.subS} x={0} y={g.subTop} width={g.W} align="center" color={GREEN} stagger={0.6} />
      <Underline at={t + 44} x={g.cx - g.tW / 2} y={g.tBase + g.tS * 0.06} w={g.tW + g.tDot.r * 2.6} thick={g.v ? 8 : 9} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ memory: sellers at the old top, buyers at the old dip
export const MEM: [number, number][] = [
  [0, 0.32], [0.1, 0.56], [0.19, 0.85], [0.3, 0.52], [0.4, 0.22], [0.5, 0.5], [0.6, 0.85], [0.69, 0.53], [0.79, 0.22], [0.89, 0.5], [1, 0.44],
];
export const CEIL = 0.85;
export const FLOOR = 0.22;
export const memPt = (g: Geo, k: number) => {
  const M = g.mem;
  const i = Math.max(0, Math.min(MEM.length - 2, Math.floor(k)));
  const t = Math.max(0, Math.min(1, k - i));
  const [u0, v0] = MEM[i];
  const [u1, v1] = MEM[i + 1];
  return {x: M.x + lerp(u0, u1, t) * M.w, y: M.y - lerp(v0, v1, t) * M.h};
};
export const memKeys = (): [number, number][] => [
  [S.memory + 8, 0],
  [w('top') + 2, 2],
  [w('fall') + 12, 4],
  [w('back') + 4, 6],
  [w('resistance') + 14, 7],
  [w('missed') + 2, 8],
  [w('buy') + 8, 9],
  [w('back', 2) + 14, 10],
];
export const memK = (f: number) => keyed(f, memKeys());
export const sellersX = (g: Geo) => [0.02, 0.07, 0.12].map((u) => g.mem.x + u * g.mem.w + 20);
export const buyersX = (g: Geo) => [0.86, 0.92, 0.98].map((u) => g.mem.x + u * g.mem.w - 10);
export const MemoryScene: React.FC<SP> = ({g}) => {
  const f = useFrame();
  const th = theme('ink');
  const M = g.mem;
  const k = memK(f);
  const steps = 60;
  const pts = Array.from({length: steps + 1}).map((_, i) => memPt(g, (i / steps) * k));
  const yC = M.y - CEIL * M.h;
  const yF = M.y - FLOOR * M.h;
  const ceil = sm(win(f, w('resistance') - 4, 16));
  const floor = sm(win(f, w('Support') - 2, 16));
  const sellT = win(f, w('sell') - 2, 30);
  const back6 = memPt(g, 6);
  return (
    <AbsoluteFill>
      <Svg g={g}>
        <line x1={M.x} y1={M.y} x2={M.x + M.w} y2={M.y} stroke={th.ghost} strokeWidth={2.4} />
        {/* faint memory of the old top before it is a line */}
        <line x1={memPt(g, 2).x} y1={yC} x2={M.x + M.w} y2={yC} stroke={PAPER} strokeOpacity={0.25 * win(f, w('top') + 4, 8) * (1 - ceil)} strokeWidth={3} strokeDasharray="6 10" />
        <Level x0={M.x} x1={M.x + M.w} y={yC} t={ceil} color={RED} tag="SELLERS WAIT HERE" tagColor={PAPER} size={g.v ? 26 : 28} dash={false} width={6} />
        <Level x0={M.x} x1={M.x + M.w} y={yF} t={floor} color={GREEN} tag="BUYERS WAIT HERE" tagColor={INK} size={g.v ? 26 : 28} dash={false} width={6} tagSide="left" />
        {k > 0 && <path d={pts.map((p, i) => `${i ? 'L' : 'M'} ${p.x} ${p.y}`).join(' ')} stroke={PAPER} strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" />}
        {/* the crowd that bought the top: stands on the ceiling, sells when price comes back */}
        {sellersX(g).map((x, i) => {
          const pop = outBack(win(f, w('bought') - 2 + i * 3, 10));
          if (pop <= 0) return null;
          return (
            <At key={i} x={x} y={yC - 4} s={(g.v ? 0.52 : 0.58) * pop}>
              <Person tone={i % 2 ? PAPER : '#E6DFCF'} bob={Math.sin(f / 6 + i) * 2} />
            </At>
          );
        })}
        {[0, 1, 2].map((i) => {
          const t = win(f, w('sell') - 2 + i * 5, 18);
          if (t <= 0 || t >= 1) return null;
          const sx = sellersX(g)[i];
          const x = lerp(sx + 20, back6.x - 30 + i * 30, sm(t));
          const y = lerp(yC - 70, back6.y - 20, sm(t)) - Math.sin(Math.PI * t) * 120;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${t * 180})`}>
              <path d="M -14 -22 L 14 -22 L 14 2 L 26 2 L 0 26 L -26 2 L -14 2 Z" fill={RED} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            </g>
          );
        })}
        {/* the crowd that missed the dip: waits on the floor */}
        {buyersX(g).map((x, i) => {
          const pop = outBack(win(f, w('missed') - 2 + i * 3, 10));
          if (pop <= 0) return null;
          const jump = f > w('buy') + 4 ? Math.max(0, Math.sin((f - w('buy') - 4 - i * 3) / 3)) * 14 * Math.exp(-(f - w('buy')) / 20) : 0;
          return (
            <At key={i} x={x} y={yF - 4 - jump} s={(g.v ? 0.52 : 0.58) * pop}>
              <Person tone={i % 2 ? '#E6DFCF' : PAPER} bob={Math.sin(f / 6 + i) * 2} />
            </At>
          );
        })}
        <Bonk x={back6.x} y={yC + 6} t={win(f, w('back') + 2, 18)} />
        <At x={sellersX(g)[2] + 20} y={yC - (g.v ? 64 : 72)}>
          <Thought text="my entry!" w={g.v ? 170 : 180} s={outBack(win(f, w('watched') - 2, 10)) * (1 - win(f, w('sell') - 4, 6))} size={g.v ? 30 : 32} />
        </At>
        <At x={buyersX(g)[0] - 10} y={yF - (g.v ? 64 : 72)}>
          <Thought text="buy if it's back" w={g.v ? 230 : 250} s={outBack(win(f, w('waiting') - 2, 10))} size={g.v ? 30 : 32} flip color={GREEN_DEEP} />
        </At>
      </Svg>
      <Out until={w('resistance') - 6}>
        <Head g={g} at={w('memory') - 4} text="MEMORY" color={GREEN} />
      </Out>
      <Out until={w('Support') - 6}>
        <Head g={g} at={w('resistance') - 4} text="RESISTANCE" color={RED} />
      </Out>
      <Head g={g} at={w('Support') - 4} text="SUPPORT" color={GREEN} />
      <Note at={w('break') - 2} ground="ink" tone="red" text="just let me break even" size={g.v ? 40 : 46} x={g.v ? 80 : M.x + M.w * 0.2} y={g.v ? yC - 230 : yC - 150} rotate={-3} />
      <Mono x={M.x} y={M.y + 16} w={M.w} align="right" text="SKETCH, NOT A REAL CHART" ground="ink" at={S.memory + 12} size={g.v ? 14 : 15} />
      <Kicker g={g} at={S.memory + 4} text="WHERE THE LINES COME FROM" ground="ink" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ round numbers: the New York Fed paper, orders stacking at .00
export const BARS = [0.16, 0.2, 0.26, 0.34, 1, 0.3, 0.24, 0.19, 0.15];
export const BAR_LABELS = ['.96', '.97', '.98', '.99', '.00', '.01', '.02', '.03', '.04'];
export const barGrow = (f: number, i: number) => (i === 4 ? outBack(win(f, w('bunch') - 6, 14), 1.3) : sm(win(f, w('orders') - 6 + i * 2, 14)));
export const barTop = (g: Geo, f: number, i: number) => {
  const Hs = g.hist;
  const bw = Hs.w / BARS.length;
  return {x: Hs.x + (i + 0.5) * bw, y: Hs.y - BARS[i] * Hs.h * barGrow(f, i), bw};
};
export const RoundScene: React.FC<SP> = ({g}) => {
  const f = useFrame();
  const th = theme('paper');
  const P = g.paper;
  const Hs = g.hist;
  const cardIn = outBack(win(f, w('New') - 6, 14));
  const imgH = (P.w - 40) * (317 / 1571);
  const hl1 = sm(win(f, w('bunch') - 4, 14));
  const hl2 = sm(win(f, w('bunch') + 10, 6));
  const hist = win(f, w('orders') - 8, 8);
  return (
    <AbsoluteFill>
      {cardIn > 0 && (
        <div
          style={{
            position: 'absolute',
            left: P.x - P.w / 2,
            top: P.y - (imgH + 110) / 2,
            width: P.w,
            boxSizing: 'border-box',
            padding: 20,
            background: '#FFFFFF',
            border: `3px solid ${INK}`,
            borderRadius: 8,
            boxShadow: '0 16px 34px rgba(0,0,0,0.25)',
            transform: `rotate(-1.5deg) scale(${cardIn})`,
          }}
        >
          <div style={{fontFamily: FONT.mono, fontSize: g.v ? 17 : 16, letterSpacing: 2.5, color: RED, marginBottom: 12}}>FEDERAL RESERVE BANK OF NEW YORK · STAFF REPORT 125 · 2001</div>
          <div style={{position: 'relative'}}>
            <Img src={staticFile('ep22/osler.png')} style={{width: '100%', display: 'block'}} />
            <div style={{position: 'absolute', left: '71%', top: '72.5%', width: `${27.8 * hl1}%`, height: '14.5%', background: 'rgba(247,197,49,0.55)', mixBlendMode: 'multiply', borderRadius: 3}} />
            <div style={{position: 'absolute', left: '1.2%', top: '86.5%', width: `${8.6 * hl2}%`, height: '13.5%', background: 'rgba(247,197,49,0.55)', mixBlendMode: 'multiply', borderRadius: 3}} />
          </div>
          <div style={{fontFamily: FONT.mono, fontSize: 13, letterSpacing: 1.5, color: INK, opacity: 0.6, marginTop: 12}}>C. L. OSLER, FRBNY STAFF REPORT 125 (2001) · JOURNAL OF FINANCE (2003)</div>
        </div>
      )}
      <Svg g={g}>
        <g opacity={hist}>
          <line x1={Hs.x - 10} y1={Hs.y} x2={Hs.x + Hs.w + 10} y2={Hs.y} stroke={INK} strokeWidth={3} />
          {BARS.map((_, i) => {
            const b = barTop(g, f, i);
            const hh = Hs.y - b.y;
            return (
              <g key={i}>
                {hh > 1 && <rect x={b.x - b.bw * 0.36} y={b.y} width={b.bw * 0.72} height={hh} rx={6} fill={i === 4 ? GOLD : '#C9CED3'} stroke={INK} strokeWidth={3} />}
                <text x={b.x} y={Hs.y + 40} textAnchor="middle" fontFamily={i === 4 ? FONT.display : FONT.mono} fontSize={i === 4 ? 40 : 22} fill={INK} opacity={i === 4 ? 1 : 0.6}>
                  {BAR_LABELS[i]}
                </text>
              </g>
            );
          })}
        </g>
      </Svg>
      <Mono x={Hs.x - 10} y={Hs.y + 64} w={Hs.w + 20} align="center" text="ORDERS PER PRICE LEVEL · ILLUSTRATIVE" ground="paper" at={w('orders')} size={g.v ? 15 : 15} />
      <Head g={g} at={w('Round') - 4} text="ROUND NUMBERS" color={th.fg} />
      <Note at={w('ten') - 2} ground="paper" text="~9,700 real orders" size={g.v ? 42 : 46} x={g.v ? P.x - 380 : P.x - P.w / 2 + 10} y={g.v ? P.y + (imgH + 110) / 2 + 30 : P.y + (imgH + 110) / 2 + 30} rotate={-3} />
      <Note at={w('bunch') + 4} ground="paper" tone="red" text="they bunch up here" size={g.v ? 42 : 46} x={g.v ? Hs.x + Hs.w * 0.58 : Hs.x + Hs.w * 0.58} y={Hs.y - Hs.h - 60} rotate={-3} />
      <Kicker g={g} at={S.round + 4} text="WHY ROUND NUMBERS MATTER" ground="paper" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ $100K: $412 short, then through
export const I_PEAK = idx(HUNDRED, '2024-11-22');
export const I_DIP = idx(HUNDRED, '2024-11-26');
export const I_BREAK = idx(HUNDRED, '2024-12-05');
export const hunKeys = (): [number, number][] => [
  [S.hundred + 6, 0],
  [w('within') - 2, I_PEAK + 1],
  [w('backed') - 2, I_PEAK + 1],
  [w('weeks') + 2, I_BREAK],
  [w('break') - 2, I_BREAK],
  [w('through') + 4, I_BREAK + 1],
  [w('through') + 40, HUNDRED.length],
];
export const hunReveal = (f: number) => keyed(f, hunKeys());
export const HundredScene: React.FC<SP> = ({g}) => {
  const f = useFrame();
  const th = theme('ink');
  const B = g.hun;
  const n = HUNDRED.length;
  const t = hunReveal(f);
  const lvl = sm(win(f, w('hundred', 2) - 6, 14));
  const broke = win(f, w('through') - 2, 8);
  const y100 = py(B, 100000);
  const peak = {x: px(B, n, I_PEAK), y: py(B, HUNDRED[I_PEAK][2])};
  const shards = Array.from({length: 8}).map((_, i) => i);
  const bx = px(B, n, I_BREAK);
  return (
    <AbsoluteFill>
      <NewsCard
        x={g.news.x}
        y={g.news.y}
        w={g.news.w}
        h={g.news.h}
        rot={2}
        s={outBack(win(f, S.hundred + 12, 14))}
        o={g.v ? 1 - win(f, w('weeks') - 6, 10) : 1}
        date="NOV TO DEC 2024"
        title="The road to $100K"
        src="ep22/voa-100k.jpg"
        pos="50% 50%"
        credit="IMAGE: VOA NEWS"
      />
      <Svg g={g}>
        <Axis B={B} ticks={[70000, 80000, 90000, 100000]} fg={th.fg} o={win(f, S.hundred + 4, 10)} size={g.v ? 20 : 18} />
        {broke <= 0 ? (
          <Level x0={B.x} x1={B.x + B.w} y={y100} t={lvl} color={RED} tag="$100,000" tagColor={PAPER} size={g.v ? 28 : 28} />
        ) : (
          <g>
            <line x1={B.x} y1={y100} x2={bx - 40} y2={y100} stroke={RED} strokeWidth={5} strokeDasharray="18 12" opacity={1 - broke * 0.6} />
            <line x1={bx + 40} y1={y100} x2={B.x + B.w} y2={y100} stroke={GREEN} strokeWidth={5} strokeDasharray="18 12" opacity={broke} />
            {shards.map((i) => {
              const a = (i / shards.length) * Math.PI * 2;
              const d = sm(broke) * 90;
              return <rect key={i} x={bx + Math.cos(a) * d - 8} y={y100 + Math.sin(a) * d * 0.6 - 3} width={16} height={6} fill={RED} opacity={1 - broke} transform={`rotate(${i * 40} ${bx + Math.cos(a) * d} ${y100 + Math.sin(a) * d * 0.6})`} />;
            })}
          </g>
        )}
        <Candles B={B} data={HUNDRED} t={t} />
        <Bonk x={peak.x + (B.w / n) * 1.3} y={y100} t={win(f, w('within') + 2, 18)} />
        {t >= I_PEAK + 1 && (
          <text x={peak.x - 18} y={peak.y + (g.v ? 0 : 6)} textAnchor="end" fontFamily={FONT.display} fontSize={g.v ? 38 : 40} fill={PAPER} opacity={win(f, w('within'), 8)}>
            {fmt(HUNDRED[I_PEAK][2])}
          </text>
        )}
      </Svg>
      <Head g={g} at={w('hundred', 2) - 4} text="$100K" color={th.fg} />
      <Note at={w('four') - 2} ground="ink" tone="red" text="$412 short" size={g.v ? 46 : 52} x={peak.x - (g.v ? 330 : 360)} y={peak.y + (g.v ? 40 : 40)} rotate={-4} />
      <Note at={w('weeks') - 2} ground="ink" text="two weeks later" size={g.v ? 40 : 44} x={bx - (g.v ? 140 : 120)} y={B.y - B.h - (g.v ? 40 : 60)} rotate={-3} />
      <Mono x={B.x} y={B.y + 16} w={B.w} align="right" text="DATA: BINANCE BTC/USDT, DAILY · 5 NOV TO 16 DEC 2024" ground="ink" at={S.hundred + 10} size={g.v ? 14 : 15} />
      <Kicker g={g} at={S.hundred + 4} text="A ROUND NUMBER, ON A REAL CHART" ground="ink" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ $30K: floor in 2021, ceiling until late 2023
export const I_FBREAK = idx(FLIP, '2022-05-09');
export const I_FOUT = idx(FLIP, '2023-10-23');
export const I_F2021 = idx(FLIP, '2022-01-03');
export const flipKeys = (): [number, number][] => [
  [S.flip + 6, 0],
  [w('2021') + 6, I_F2021],
  [w('then') - 2, I_F2021],
  [w('ceiling') + 4, I_FBREAK + 8],
  [w('2023') + 8, I_FOUT + 1],
  [w('2023') + 50, FLIP.length - 1],
];
export const flipReveal = (f: number) => keyed(f, flipKeys());
export const FlipScene: React.FC<SP> = ({g}) => {
  const f = useFrame();
  const th = theme('paper');
  const B = g.flip;
  const n = FLIP.length;
  const t = flipReveal(f);
  const y30 = py(B, 30000);
  const floor = sm(win(f, w('floor') - 4, 14));
  const ceil = sm(win(f, w('ceiling') - 4, 14));
  const touches = FLIP.map((c, i) => ({i, c}))
    .filter(({i, c}) => (i < I_FBREAK && Math.abs(c[3] - 30000) < 2200) || (i > I_FBREAK + 1 && i <= I_FOUT && c[2] > 28500 && c[2] < 32500));
  return (
    <AbsoluteFill>
      <Svg g={g}>
        <Axis B={B} ticks={[20000, 30000, 40000, 50000, 60000]} fg={th.fg} o={win(f, S.flip + 4, 10)} size={g.v ? 20 : 18} />
        <Level x0={B.x} x1={px(B, n, I_FBREAK)} y={y30} t={floor} color={GREEN_DEEP} tag="FLOOR · 2021" tagColor={PAPER} tagSide="left" size={g.v ? 26 : 28} dash={false} width={6} />
        <Level x0={px(B, n, I_FBREAK)} x1={px(B, n, I_FOUT)} y={y30} t={ceil} color={RED} tag="CEILING · 2022–23" tagColor={PAPER} size={g.v ? 26 : 28} dash={false} width={6} />
        <Line B={B} data={FLIP} t={t} color={INK} width={g.v ? 5 : 5} />
        {touches.map(({i, c}) => {
          const isFloor = i < I_FBREAK;
          const on = isFloor ? floor : ceil;
          if (t < i || on <= 0) return null;
          return <circle key={i} cx={px(B, n, i)} cy={py(B, isFloor ? c[3] : c[2])} r={10 * outBack(win(f, (isFloor ? w('floor') : w('ceiling')) + 4, 8))} fill="none" stroke={isFloor ? GREEN_DEEP : RED} strokeWidth={4} />;
        })}
        <Bonk x={flipSeat(g, '2023-04-10').x} y={y30} t={win(f, w('ceiling') + 14, 18)} />
      </Svg>
      <Head g={g} at={w('Thirty') - 4} text="$30K" color={th.fg} />
      <Note at={w('swaps') - 2} ground="paper" text="same price, new job" size={g.v ? 44 : 50} x={g.v ? 160 : B.x + B.w * 0.5} y={g.v ? B.y - B.h - 70 : B.y - B.h - 10} rotate={-3} />
      <Mono x={B.x} y={B.y + 16} w={B.w} align="right" text="DATA: BINANCE BTC/USDT, WEEKLY CLOSES · 2021 TO 2023" ground="paper" at={S.flip + 10} size={g.v ? 14 : 15} />
      <Kicker g={g} at={S.flip + 4} text="WHEN A LINE BREAKS" ground="paper" />
    </AbsoluteFill>
  );
};
export const flipSeat = (g: Geo, date: string) => ({x: px(g.flip, FLIP.length, idx(FLIP, date)), y: py(g.flip, 30000)});

// ------------------------------------------------------------ the catch: zones, not lasers, and they fail
export const I_TOP = idx(BREAK, '2017-12-11');
export const I_JUNE = idx(BREAK, '2022-06-13');
export const brkKeys = (): [number, number][] => [
  [S.brk + 6, 0],
  [w('catch') + 4, I_TOP + 1],
  [w('top', 2) + 2, I_TOP + 1],
  [w('solid') + 6, I_JUNE - 3],
  [w('June') + 6, I_JUNE + 1],
  [w('wasn\'t') + 30, BREAK.length - 1],
];
export const brkReveal = (f: number) => keyed(f, brkKeys());
export const ZONE = {lo: 17500, hi: 20000};
export const BreakScene: React.FC<SP> = ({g}) => {
  const f = useFrame();
  const th = theme('ink');
  const B = g.brk;
  const n = BREAK.length;
  const t = brkReveal(f);
  const laser = sm(win(f, w('catch') - 2, 12));
  const zone = sm(win(f, w('zones') - 4, 14));
  const yTop = py(B, 19800);
  const zTop = py(B, ZONE.hi);
  const zBot = py(B, ZONE.lo);
  const yA = lerp(yTop - 2, zTop, zone);
  const yB = lerp(yTop + 2, zBot, zone);
  const crack = sm(win(f, w('wasn\'t') - 6, 10));
  const xJ = px(B, n, I_JUNE);
  const flick = 0.75 + 0.25 * Math.sin(f * 1.7);
  return (
    <AbsoluteFill>
      <Svg g={g}>
        <Axis B={B} ticks={[20000, 40000, 60000]} fg={th.fg} o={win(f, S.brk + 4, 10)} size={g.v ? 20 : 18} />
        {laser > 0 && (
          <g>
            {zone < 1 && <line x1={B.x} y1={yTop} x2={B.x + B.w * laser} y2={yTop} stroke={RED} strokeWidth={14} strokeOpacity={0.25 * flick * (1 - zone)} />}
            <rect x={B.x} y={yA} width={B.w * laser} height={Math.max(3, yB - yA)} fill={RED} fillOpacity={lerp(1, 0.22, zone)} />
            <line x1={B.x} y1={yA} x2={B.x + B.w * laser} y2={yA} stroke={RED} strokeWidth={2} strokeOpacity={zone} strokeDasharray="8 8" />
            <line x1={B.x} y1={yB} x2={B.x + B.w * laser} y2={yB} stroke={RED} strokeWidth={2} strokeOpacity={zone} strokeDasharray="8 8" />
          </g>
        )}
        <Line B={B} data={BREAK} t={t} color={PAPER} width={g.v ? 4 : 4} />
        <Crack x={xJ} y={(yA + yB) / 2} t={crack} color={PAPER} />
        {t >= I_TOP + 1 && <circle cx={px(B, n, I_TOP)} cy={py(B, BREAK[I_TOP][4])} r={12 * outBack(win(f, w('top', 2) - 2, 8))} fill="none" stroke={GREEN} strokeWidth={4} />}
      </Svg>
      <Head g={g} at={w('zones') - 4} text="ZONES, NOT LASERS" color={th.fg} size={g.v ? 104 : 140} />
      <Note at={w('top', 2) - 2} ground="ink" text="the 2017 top: $19,798" size={g.v ? 38 : 44} x={g.v ? 120 : px(B, n, I_TOP) - 40} y={g.v ? yA - 220 : yA - 200} rotate={-3} />
      <Note at={w('June') - 2} ground="ink" tone="red" text="June 2022: $17,622" size={g.v ? 42 : 48} x={xJ - (g.v ? 360 : 420)} y={yB + (g.v ? 70 : 50)} rotate={-3} />
      <Mono x={B.x} y={B.y + 16} w={B.w} align="right" text="DATA: BINANCE BTC/USDT, WEEKLY CLOSES · AUG 2017 TO DEC 2022" ground="ink" at={S.brk + 10} size={g.v ? 14 : 15} />
      <Kicker g={g} at={S.brk + 4} text="THE CATCH" ground="ink" />
    </AbsoluteFill>
  );
};
export const brkSeat = (g: Geo, date: string) => ({x: px(g.brk, BREAK.length, idx(BREAK, date)), y: py(g.brk, ZONE.hi)});
export const brkLand = (g: Geo) => ({x: px(g.brk, BREAK.length, I_JUNE) + 30, y: py(g.brk, 9000)});

// ------------------------------------------------------------ close: $60K today, hold or break
export const ZONE60 = {lo: 58000, hi: 61500};
export const CloseScene: React.FC<SP> = ({g}) => {
  const f = useFrame();
  const th = theme('paper');
  const B = g.cnow;
  const n = NOW.length;
  const inn = win(f, S.close + 4, 14);
  const band = sm(win(f, cw('sixty') - 4, 14));
  const end = {x: px(B, n, n - 1), y: py(B, NOW[n - 1][4])};
  const hold = sm(win(f, cw('hold') - 6, 14));
  const brk = sm(win(f, cw('break') - 6, 14));
  const ax = end.x + (g.v ? 70 : 110);
  const len = g.v ? 220 : 150;
  return (
    <AbsoluteFill>
      <Svg g={g}>
        <Axis B={B} ticks={[60000, 70000, 80000]} fg={th.fg} o={inn} size={g.v ? 20 : 18} />
        <rect x={B.x} y={py(B, ZONE60.hi)} width={B.w * band + (g.v ? 160 : 260) * band} height={py(B, ZONE60.lo) - py(B, ZONE60.hi)} fill={GREEN} fillOpacity={0.28} />
        <Candles B={B} data={NOW} t={n} fade={inn} />
        {hold > 0 && (
          <g>
            <path d={`M ${end.x + 20} ${end.y} Q ${ax} ${end.y - len * 0.2} ${ax} ${end.y - len * hold}`} stroke={GREEN_DEEP} strokeWidth={8} fill="none" strokeLinecap="round" />
            {hold >= 1 && <path d={`M ${ax - 18} ${end.y - len + 20} L ${ax} ${end.y - len - 4} L ${ax + 18} ${end.y - len + 20}`} stroke={GREEN_DEEP} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            <text x={ax + 30} y={end.y - len * 0.7} fontFamily={FONT.display} fontSize={g.v ? 52 : 60} fill={GREEN_DEEP} opacity={hold}>
              HOLD
            </text>
          </g>
        )}
        {brk > 0 && (
          <g>
            <path d={`M ${end.x + 20} ${end.y} Q ${ax} ${end.y + len * 0.2} ${ax} ${end.y + len * brk}`} stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" />
            {brk >= 1 && <path d={`M ${ax - 18} ${end.y + len - 20} L ${ax} ${end.y + len + 4} L ${ax + 18} ${end.y + len - 20}`} stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            <text x={ax + 30} y={end.y + len * 0.95} fontFamily={FONT.display} fontSize={g.v ? 52 : 60} fill={RED} opacity={brk}>
              BREAK
            </text>
          </g>
        )}
      </Svg>
      <Head g={g} at={cw('remember') - 4} text={TITLE} color={th.fg} size={g.v ? 104 : 140} />
      <Note at={cw('people') - 2} ground="paper" text="a price people remember" size={g.v ? 42 : 48} x={g.v ? 130 : B.x + 40} y={g.v ? B.y - B.h - 80 : py(B, ZONE60.lo) + 60} rotate={-3} />
      <Mono x={B.x} y={B.y + 16} w={B.w} align="right" text="DATA: BINANCE BTC/USDT, DAILY · TO 29 NOV 2026" ground="paper" at={S.close + 10} size={g.v ? 14 : 15} />
      <Kicker g={g} at={S.close + 4} text="BTC · TODAY" ground="paper" />
    </AbsoluteFill>
  );
};
export const closeSeat = (g: Geo) => ({x: px(g.cnow, NOW.length, NOW.length - 1) - (g.v ? 90 : 120), y: py(g.cnow, ZONE60.hi)});
export {lineTip, CREAM};
