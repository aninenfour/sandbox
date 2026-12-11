import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {useFrame} from '../design/clock';
import {Headline, Note, Underline} from '../notebook/Notebook';
import {FONT, GREEN, GREEN_DEEP, INK, PAPER, RED, theme} from '../notebook/tokens';
import {Kicker, lerp, Mono, outBack, sm, Svg, win} from '../notebook/runner';
import {At, Person} from '../ep13/art';
import {Scale, panAt} from '../ep14/art';
import {NewsCard, Out} from '../ep20/scenes';
import {Badge, Book, bookRow, BrokerDesk, buyButton, Coin, Cross, Exchange, GOLD, Label, Phone, Pipe, ShareBar, Stamp, Wholesaler} from './art';
import {S, T, TITLE, type Geo} from './geo';

const {w, ow, cw} = T;
type SP = {g: Geo};
type Pt = {x: number; y: number};

const Head: React.FC<{g: Geo; at: number; text: string; color: string; size?: number}> = ({g, at, text, color, size}) => (
  <Headline at={at} text={text} size={size ?? g.head.size} x={g.head.x} y={g.head.y} width={g.v ? g.head.w : undefined} align={g.v ? 'center' : 'left'} color={color} />
);

// ------------------------------------------------------------ bezier helpers for the pipes
export type Bez = {p0: Pt; c0: Pt; c1: Pt; p1: Pt};
export const bez = (b: Bez, t: number): Pt => {
  const u = 1 - t;
  const k0 = u * u * u;
  const k1 = 3 * u * u * t;
  const k2 = 3 * u * t * t;
  const k3 = t * t * t;
  return {x: k0 * b.p0.x + k1 * b.c0.x + k2 * b.c1.x + k3 * b.p1.x, y: k0 * b.p0.y + k1 * b.c0.y + k2 * b.c1.y + k3 * b.p1.y};
};
const bezD = (b: Bez) => `M ${b.p0.x} ${b.p0.y} C ${b.c0.x} ${b.c0.y} ${b.c1.x} ${b.c1.y} ${b.p1.x} ${b.p1.y}`;
/** a pipe between two points, leaving and arriving along the main flow direction */
const link = (a: Pt, b: Pt, vertical: boolean): Bez =>
  vertical
    ? {p0: a, c0: {x: a.x, y: lerp(a.y, b.y, 0.55)}, c1: {x: b.x, y: lerp(a.y, b.y, 0.45)}, p1: b}
    : {p0: a, c0: {x: lerp(a.x, b.x, 0.55), y: a.y}, c1: {x: lerp(a.x, b.x, 0.45), y: b.y}, p1: b};

// ------------------------------------------------------------ cold open: a free trade
export const OpenScene: React.FC<SP> = ({g}) => {
  const f = useFrame();
  const th = theme('paper');
  const P = g.phone;
  const inn = outBack(win(f, 2, 14));
  const tap = win(f, ow('tap') - 2, 6) * (1 - win(f, ow('tap') + 6, 8));
  const glow = Math.max(tap, 0.5 * win(f, ow('tap'), 6) * (1 - win(f, ow('zero-commission'), 20)));
  const badge = outBack(win(f, ow('zero-commission') - 2, 12), 2.2);
  const q = (k: number) => outBack(win(f, ow('paying') - 6 + k * 3, 10), 2.4);
  const qs = [
    {x: -P.w * 0.75, y: -P.h * 0.32, s: 1.0, r: -14},
    {x: P.w * 0.72, y: P.h * 0.05, s: 0.8, r: 12},
    {x: -P.w * 0.68, y: P.h * 0.28, s: 0.7, r: 8},
  ];
  return (
    <AbsoluteFill>
      <Svg g={g}>
        <At x={P.x} y={P.y} s={inn}>
          <Phone w={P.w} h={P.h} press={tap} glow={glow} line={sm(win(f, 4, 30))} />
        </At>
        {badge > 0 && (
          <At x={g.badge.x} y={g.badge.y} s={badge} rot={(1 - badge) * 40}>
            <Badge text="$0" sub="COMMISSION" r={g.badge.r} rot={-10} />
          </At>
        )}
        {qs.map((p, k) => {
          const s = q(k);
          if (s <= 0) return null;
          return (
            <text key={k} x={P.x + p.x} y={P.y + p.y} transform={`rotate(${p.r + Math.sin(f / 7 + k) * 4} ${P.x + p.x} ${P.y + p.y})`} textAnchor="middle" fontFamily={FONT.display} fontSize={150 * p.s * s} fill={RED}>
              ?
            </text>
          );
        })}
      </Svg>
      <Head g={g} at={ow('free') - 4} text="FREE?" color={th.fg} />
      <Note
        at={ow('who\'s') - 2}
        ground="paper"
        tone="red"
        text="so who's paying?"
        size={g.v ? 50 : 56}
        x={g.v ? 200 : 140}
        y={g.v ? 560 : 560}
        rotate={-3}
      />
      <Kicker g={g} at={4} text="ZERO-COMMISSION TRADING" ground="paper" />
    </AbsoluteFill>
  );
};
/** the BUY button of the open's phone, in page coordinates */
export const openBuy = (g: Geo) => {
  const b = buyButton(g.phone.w, g.phone.h);
  return {x: g.phone.x + b.x, y: g.phone.y + b.y};
};

// ------------------------------------------------------------ title
export const TitleScene: React.FC<SP> = ({g}) => {
  const th = theme('paper');
  const t = T.TITLE_AT;
  return (
    <AbsoluteFill>
      <Headline at={t + 2} text="FILE 023 · ORDER ROUTING" size={g.t1S} x={0} y={g.t1Top} width={g.W} align="center" color={th.fg} stagger={0.6} />
      <Headline at={t + 8} text={TITLE} size={g.tS} x={0} y={g.tTop} width={g.W} align="center" color={th.fg} stagger={1.0} />
      <Headline at={t + 28} text="WHAT A BROKER DOES WITH IT" size={g.subS} x={0} y={g.subTop} width={g.W} align="center" color={GREEN} stagger={0.6} />
      <Underline at={t + 44} x={g.cx - g.tW / 2} y={g.tBase + g.tS * 0.06} w={g.tW + g.tDot.r * 2.6} thick={g.v ? 8 : 9} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ route: you -> broker -> (rarely) exchange / (mostly) wholesalers
export const routePorts = (g: Geo) => {
  const R = g.route;
  const s = R.s;
  return {
    you: {x: R.you.x, y: R.you.y - R.phone.h / 2},
    brokerIn: {x: R.broker.x + (g.v ? 0 : -120 * s), y: R.broker.y - (g.v ? 240 * s : 108 * s)},
    brokerOut: {x: R.broker.x + (g.v ? 0 : 120 * s), y: R.broker.y - (g.v ? -10 : 108 * s)},
    exch: {x: R.exch.x + (g.v ? 0 : -165 * s), y: R.exch.y - (g.v ? 270 * s : 100 * s)},
    whole: {x: R.whole.x + (g.v ? 0 : -175 * s), y: R.whole.y - (g.v ? 260 * s : 100 * s)},
  };
};
export const routePipes = (g: Geo) => {
  const p = routePorts(g);
  const R = g.route;
  const youOut = g.v ? {x: p.you.x, y: R.you.y + 10} : {x: R.you.x + R.phone.w / 2 + 10, y: p.you.y};
  return {
    a: link(youOut, p.brokerIn, g.v),
    ex: link(p.brokerOut, p.exch, g.v),
    wh: link(p.brokerOut, p.whole, g.v),
  };
};
/** the stream of other people's orders: 9 in 10 to the wholesalers */
const STREAM_EVERY = 5;
const STREAM_LEG = 22;
export const streamStart = () => w('SEC') - 4;
export const RouteScene: React.FC<SP> = ({g}) => {
  const f = useFrame();
  const th = theme('ink');
  const R = g.route;
  const s = R.s;
  const pipes = routePipes(g);
  const youIn = outBack(win(f, S.route + 4, 12));
  const pa = sm(win(f, w('goes') - 4, 14));
  const brk = outBack(win(f, w('broker') - 6, 12));
  const flip = sm(win(f, w('decides') - 2, 10)) - 2 * sm(win(f, w('usually') - 2, 8));
  const pex = sm(win(f, w('next') - 8, 14));
  const exIn = outBack(win(f, w('next') - 4, 12));
  const pwh = sm(win(f, w('usually') - 4, 14));
  const whIn = outBack(win(f, w('usually'), 12));
  const cross = win(f, w('exchange') - 2, 10);
  const flow = f * 3;
  const s0 = streamStart();
  const dots: React.ReactNode[] = [];
  if (f > s0) {
    for (let k = 0; k * STREAM_EVERY < f - s0; k++) {
      const age = f - s0 - k * STREAM_EVERY;
      const toEx = k % 10 === 3;
      if (age > STREAM_LEG * 2 + 6) continue;
      const leg1 = Math.min(1, age / STREAM_LEG);
      const leg2 = Math.max(0, Math.min(1, (age - STREAM_LEG) / STREAM_LEG));
      const p = age < STREAM_LEG ? bez(pipes.a, sm(leg1)) : bez(toEx ? pipes.ex : pipes.wh, sm(leg2));
      const fade = 1 - win(age, STREAM_LEG * 2, 6);
      dots.push(<circle key={k} cx={p.x} cy={p.y} r={toEx ? 12 : 11} fill={toEx ? PAPER : GREEN} stroke={INK} strokeWidth={2.5} opacity={fade} />);
    }
  }
  const labelSize = g.v ? 40 : 40;
  const ex = R.exch;
  const wh = R.whole;
  const bk = R.broker;
  return (
    <AbsoluteFill>
      <Svg g={g}>
        <Pipe d={bezD(pipes.a)} t={pa} color={PAPER} flow={flow} />
        <Pipe d={bezD(pipes.ex)} t={pex} color={PAPER} flow={flow} on={1 - cross * 0.7} />
        <Pipe d={bezD(pipes.wh)} t={pwh} color={GREEN} flow={flow} />
        {youIn > 0 && (
          <At x={R.you.x} y={R.you.y - R.phone.h / 2} s={youIn}>
            <Phone w={R.phone.w} h={R.phone.h} line={1} />
          </At>
        )}
        {brk > 0 && (
          <At x={bk.x} y={bk.y} s={s * brk}>
            <BrokerDesk flip={flip} />
          </At>
        )}
        {exIn > 0 && (
          <At x={ex.x} y={ex.y} s={s * exIn}>
            <Exchange dim={cross} />
          </At>
        )}
        {whIn > 0 && (
          <At x={wh.x} y={wh.y} s={s * whIn}>
            <Wholesaler busy={f / 30} />
          </At>
        )}
        {cross > 0 && (
          <At x={ex.x} y={ex.y - 120 * s}>
            <Cross s={150 * s} t={cross} />
          </At>
        )}
        {dots}
        <Label x={R.you.x + (g.v ? -140 : 0)} y={R.you.y + (g.v ? -80 : 50)} text="YOU" color={th.fg} size={labelSize} o={youIn} />
        <Label x={bk.x + (g.v ? -230 : 0)} y={bk.y + (g.v ? -60 : 50)} text="BROKER" color={th.fg} size={labelSize} o={Math.min(1, brk)} />
        <Label x={ex.x} y={ex.y + 50} text="EXCHANGE" color={th.fg} size={labelSize} o={Math.min(1, exIn)} />
        <Label x={wh.x} y={wh.y + 50} text="WHOLESALERS" color={GREEN} size={labelSize} o={win(f, w('wholesalers') - 6, 8)} />
      </Svg>
      <Head g={g} at={w('ninety') - 4} text="90%+" color={GREEN} />
      <Note at={w('not') - 2} ground="ink" tone="red" text="usually not" size={g.v ? 42 : 46} x={g.v ? 60 : ex.x + 120} y={g.v ? 1030 : ex.y - 250} rotate={-3} />
      <Note at={w('handful') - 2} ground="ink" text="a handful of big firms" size={g.v ? 40 : 46} x={g.v ? 640 : wh.x - 150} y={g.v ? 860 : wh.y + 70} rotate={-3} />
      <Mono x={g.v ? 0 : 120} y={g.v ? g.head.y + 150 : 945} w={g.v ? g.W : undefined} align={g.v ? 'center' : 'left'} text="SEC, ORDER COMPETITION RULE PROPOSAL, DEC 2022 · US RETAIL MARKET ORDERS" ground="ink" at={w('ninety')} size={g.v ? 15 : 16} />
      <Kicker g={g} at={S.route + 4} text="WHERE YOUR ORDER GOES" ground="ink" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ payment for order flow
export const pfPorts = (g: Geo) => {
  const P = g.pf;
  return {
    door: {x: P.whole.x, y: P.whole.y - 46 * P.s},
    roof: {x: P.whole.x + 60 * P.s, y: P.whole.y - 250 * P.s},
    desk: {x: P.broker.x, y: P.broker.y - 140 * P.s},
  };
};
export const PfofScene: React.FC<SP> = ({g}) => {
  const f = useFrame();
  const th = theme('paper');
  const P = g.pf;
  const pp = pfPorts(g);
  const inn = outBack(win(f, S.pfof + 4, 12));
  const door = sm(win(f, w('fill') - 4, 8)) * (1 - sm(win(f, w('better') + 4, 10)));
  const ticket = outBack(win(f, w('hair') - 8, 12));
  const fill = win(f, w('better') - 2, 8);
  const c0 = w('pay') - 4;
  const coins: React.ReactNode[] = [];
  for (let k = 0; c0 + k * 7 < f; k++) {
    const age = f - c0 - k * 7;
    if (age > 30) continue;
    const t = sm(age / 26);
    const x = lerp(pp.roof.x, pp.desk.x, t);
    const y = lerp(pp.roof.y, pp.desk.y - 20, t) - Math.sin(Math.PI * t) * (g.v ? 260 : 300);
    coins.push(
      <At key={k} x={x} y={y} o={1 - win(age, 26, 4)}>
        <Coin r={g.v ? 26 : 30} spin={age / 3} />
      </At>,
    );
  }
  const landed = Math.max(0, Math.min(6, Math.floor((f - c0 - 26) / 7) + 1));
  const T0 = P.ticket;
  const tw = g.v ? 560 : 520;
  return (
    <AbsoluteFill>
      <Svg g={g}>
        <line x1={g.v ? 40 : 120} y1={P.whole.y} x2={g.v ? g.W - 40 : g.W - 120} y2={P.whole.y} stroke={th.ghost} strokeWidth={2.4} />
        <At x={P.whole.x} y={P.whole.y} s={P.s * inn}>
          <Wholesaler door={door} busy={f / 25} />
        </At>
        <At x={P.broker.x} y={P.broker.y} s={P.s * inn}>
          <BrokerDesk flip={-1} ground="paper" />
        </At>
        {Array.from({length: landed}).map((_, i) => (
          <At key={i} x={pp.desk.x - 60 + (i % 3) * 40} y={pp.desk.y + 26 - Math.floor(i / 3) * 14}>
            <Coin r={g.v ? 18 : 20} spin={0} />
          </At>
        ))}
        {coins}
        <Label x={P.whole.x} y={P.whole.y + 54} text="WHOLESALER" color={th.fg} size={g.v ? 38 : 40} o={Math.min(1, inn)} />
        <Label x={P.broker.x} y={P.broker.y + 54} text="YOUR BROKER" color={th.fg} size={g.v ? 38 : 40} o={Math.min(1, inn)} />
      </Svg>
      {ticket > 0 && (
        <div
          style={{
            position: 'absolute',
            left: T0.x - tw / 2,
            top: T0.y - 120,
            width: tw,
            boxSizing: 'border-box',
            padding: '20px 26px',
            background: '#FFFFFF',
            border: `3px solid ${INK}`,
            borderRadius: 10,
            boxShadow: '0 14px 30px rgba(0,0,0,0.22)',
            transform: `rotate(2deg) scale(${ticket})`,
          }}
        >
          <div style={{fontFamily: FONT.mono, fontSize: 18, letterSpacing: 3, color: INK, opacity: 0.55}}>BUY 100 ACME · MARKET</div>
          <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 12, fontFamily: FONT.display, fontSize: 44, color: INK, opacity: 0.55}}>
            <span>EXCHANGE PRICE</span>
            <span>$10.00</span>
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 4, fontFamily: FONT.display, fontSize: 44, color: GREEN_DEEP, opacity: fill}}>
            <span>YOUR FILL</span>
            <span>$9.999</span>
          </div>
          <div style={{fontFamily: FONT.mono, fontSize: 14, letterSpacing: 2, color: INK, opacity: 0.5, marginTop: 10}}>ILLUSTRATIVE PRICES</div>
        </div>
      )}
      <Head g={g} at={w('payment') - 4} text="PFOF" color={th.fg} />
      <Note at={w('payment') + 6} ground="paper" text="payment for order flow" size={g.v ? 46 : 54} x={g.v ? 280 : 450} y={g.v ? g.head.y + 135 : 190} rotate={-3} />
      <Note at={w('hair') + 2} ground="paper" text="a hair better" size={g.v ? 42 : 46} x={g.v ? T0.x + 40 : T0.x - 120} y={g.v ? T0.y + 140 : T0.y + 150} rotate={-3} />
      <Note at={w('pay') + 6} ground="paper" tone="red" text="thanks for sending it" size={g.v ? 42 : 46} x={g.v ? 60 : (pp.roof.x + pp.desk.x) / 2 - 170} y={g.v ? 990 : pp.roof.y - 380} rotate={-2} />
      <Kicker g={g} at={S.pfof + 4} text="HOW 'FREE' GETS PAID FOR" ground="paper" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ money: Robinhood 2020
export const MONEY_PARTS = {pfof: 0.75, citadel: 0.34, sig: 0.18, wolv: 0.1};
export const moneyBar = (g: Geo, which: 1 | 2, k: number) => {
  const B = g.money.bars;
  return {x: B.x + B.w * k, y: (which === 1 ? B.y1 : B.y2) - B.h / 2};
};
export const MoneyScene: React.FC<SP> = ({g}) => {
  const f = useFrame();
  const th = theme('ink');
  const M = g.money;
  const B = M.bars;
  const bar1 = win(f, w('2020') - 4, 8);
  const gp = sm(win(f, w('three') - 4, 22));
  const rest = sm(win(f, w('quarters') + 10, 12));
  const bar2 = win(f, w('biggest') - 8, 8);
  const cit = sm(win(f, w('Citadel') - 4, 14));
  const others = sm(win(f, w('Securities') + 4, 14));
  const fs = g.v ? 28 : 30;
  return (
    <AbsoluteFill>
      <NewsCard
        x={M.news.x}
        y={M.news.y}
        w={M.news.w}
        h={M.news.h}
        rot={2}
        s={outBack(win(f, S.money + 10, 14))}
        o={1}
        date="2020 · US BROKER"
        title="Robinhood"
        src="ep23/robinhood-app.jpg"
        pos="40% 50%"
        credit="IMAGE: ROBINHOOD VIA ENGADGET"
      />
      <Svg g={g}>
        <g opacity={bar1}>
          <At x={B.x} y={B.y1}>
            <ShareBar
              w={B.w}
              h={B.h}
              fg={th.fg}
              size={fs}
              parts={[
                {k: MONEY_PARTS.pfof, color: GREEN, label: 'ORDER FLOW & REBATES ~75%', t: gp},
                {k: 1 - MONEY_PARTS.pfof, color: '#6C737A', t: rest},
              ]}
            />
          </At>
        </g>
        <g opacity={bar2}>
          <At x={B.x} y={B.y2}>
            <ShareBar
              w={B.w}
              h={B.h}
              fg={th.fg}
              size={fs}
              parts={[
                {k: MONEY_PARTS.citadel, color: GOLD, label: 'CITADEL SEC. 34%', t: cit},
                {k: MONEY_PARTS.sig, color: '#C9CED3', t: others},
                {k: MONEY_PARTS.wolv, color: '#9AA1A8', t: others},
              ]}
            />
          </At>
        </g>
      </Svg>
      <Mono x={B.x} y={B.y1 + B.h / 2 + 14} text="ROBINHOOD REVENUE, 2020 · ABOUT $959M" ground="ink" at={w('2020') - 2} size={g.v ? 18 : 20} color={PAPER} />
      <Mono x={B.x} y={B.y2 + B.h / 2 + 14} text="WHO PAID IT · SHARE OF TOTAL REVENUE" ground="ink" at={w('biggest') - 6} size={g.v ? 18 : 20} color={PAPER} />
      <Mono x={B.x} y={B.y2 + B.h / 2 + 14} w={B.w} align="right" text="SUSQUEHANNA 18% · WOLVERINE 10%" ground="ink" at={w('Securities') + 10} size={g.v ? 16 : 18} />
      <Mono x={B.x} y={B.y2 + B.h / 2 + (g.v ? 60 : 64)} text="SOURCE: ROBINHOOD MARKETS S-1 (JULY 2021), FISCAL 2020" ground="ink" at={w('2020')} size={g.v ? 14 : 15} />
      <Head g={g} at={w('quarters') - 4} text="~75%" color={GREEN} />
      <Kicker g={g} at={S.money + 4} text="FOLLOW THE MONEY" ground="ink" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ conflict: the scale, then the SEC order
export const SCALE_TILT = 16;
export const tiltAt = (f: number) => SCALE_TILT * sm(win(f, w('paying') - 2, 14));
export const panPt = (g: Geo, f: number, side: -1 | 1) => {
  const p = panAt(tiltAt(f), side);
  const s = g.scale.s;
  return {x: g.scale.x + p.x * s, y: g.scale.y + p.y * s};
};
export const ConflictScene: React.FC<SP> = ({g}) => {
  const f = useFrame();
  const th = theme('paper');
  const C = g.scale;
  const inn = outBack(win(f, S.conflict + 4, 12));
  const tilt = tiltAt(f);
  const right = panPt(g, f, 1);
  const card = outBack(win(f, w('fined') - 6, 14));
  const scaleO = g.v ? 1 : 1;
  const P = g.sec;
  const imgH = (P.w - 40) * (180 / 1330);
  const hl1 = sm(win(f, w('thirty-four') - 2, 12));
  const hl2 = sm(win(f, w('even') - 2, 10));
  const hl3 = sm(win(f, w('even') + 8, 14));
  const pileN = Math.max(0, Math.min(5, Math.floor((f - (w('paying') - 8)) / 4)));
  return (
    <AbsoluteFill>
      <Svg g={g}>
        <g opacity={scaleO}>
          <At x={C.x} y={C.y} s={C.s * inn}>
            <Scale tilt={tilt} />
          </At>
          {Array.from({length: pileN}).map((_, i) => (
            <At key={i} x={right.x - 40 + (i % 3) * 40 + (i > 2 ? 20 : 0)} y={right.y - 14 - (i > 2 ? 26 : 0)}>
              <Coin r={22} />
            </At>
          ))}
          <text x={C.x} y={C.y + 400 * C.s} textAnchor="middle" fontFamily={FONT.display} fontSize={g.v ? 40 : 40} letterSpacing={2} fill={th.fg} opacity={Math.min(1, inn)}>
            YOUR BROKER
          </text>
        </g>
      </Svg>
      {card > 0 && (
        <div
          style={{
            position: 'absolute',
            left: P.x - P.w / 2,
            top: P.y - (imgH + 120) / 2,
            width: P.w,
            boxSizing: 'border-box',
            padding: 20,
            background: '#FFFFFF',
            border: `3px solid ${INK}`,
            borderRadius: 8,
            boxShadow: '0 16px 34px rgba(0,0,0,0.25)',
            transform: `rotate(-1.5deg) scale(${card})`,
          }}
        >
          <div style={{fontFamily: FONT.mono, fontSize: g.v ? 17 : 17, letterSpacing: 2.5, color: RED, marginBottom: 12}}>SEC ORDER · ROBINHOOD FINANCIAL · 17 DEC 2020</div>
          <div style={{position: 'relative'}}>
            <Img src={staticFile('ep23/sec-order-42.png')} style={{width: '100%', display: 'block'}} />
            <div style={{position: 'absolute', left: '15.6%', top: '27%', width: `${14.6 * hl1}%`, height: '21%', background: 'rgba(247,197,49,0.55)', mixBlendMode: 'multiply', borderRadius: 3}} />
            <div style={{position: 'absolute', left: '78.9%', top: '48.5%', width: `${18.3 * hl2}%`, height: '21%', background: 'rgba(247,197,49,0.55)', mixBlendMode: 'multiply', borderRadius: 3}} />
            <div style={{position: 'absolute', left: '0.6%', top: '70%', width: `${50.4 * hl3}%`, height: '21%', background: 'rgba(247,197,49,0.55)', mixBlendMode: 'multiply', borderRadius: 3}} />
          </div>
          <div style={{fontFamily: FONT.mono, fontSize: 13, letterSpacing: 1.5, color: INK, opacity: 0.6, marginTop: 12}}>SEC SECURITIES ACT RELEASE NO. 10906 · PARAGRAPH 42 · PENALTY: $65,000,000</div>
        </div>
      )}
      <Out until={w('fined') - 6}>
        <Head g={g} at={w('conflict') - 4} text="THE CONFLICT" color={RED} size={g.v ? 120 : 140} />
      </Out>
      <Head g={g} at={w('sixty-five') - 4} text="$65M FINE" color={RED} />
      <Note at={w('best') - 2} ground="paper" text="best price for you" size={g.v ? 42 : 46} x={g.v ? 50 : C.x - 430} y={g.v ? C.y + 230 : C.y + 220} rotate={-3} />
      <Note at={w('paying') - 2} ground="paper" tone="red" text="paid by the other side" size={g.v ? 42 : 46} x={g.v ? 560 : C.x + 160} y={g.v ? C.y + 370 : C.y + 400} rotate={-2} />
      <Kicker g={g} at={S.conflict + 4} text="WHO DOES YOUR BROKER WORK FOR?" ground="paper" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ rules: UK, EU, US
export const RULES = [
  {code: 'UK', when: 'SINCE 2012', stamp: 'BANNED', red: true, src: 'FSA GUIDANCE, MAY 2012', word: () => w('UK'), hit: () => w('shut')},
  {code: 'EU', when: 'SINCE 1 JULY 2026', stamp: 'BANNED', red: true, src: 'MiFIR ART. 39a, FULL BAN', word: () => w("EU's"), hit: () => w('ban')},
  {code: 'US', when: 'TODAY', stamp: 'LEGAL', red: false, src: 'DISCLOSED IN RULE 606 REPORTS', word: () => w('US', 2), hit: () => w('legal')},
];
/** the spot on each card where the stamp lands */
export const stampPt = (g: Geo, i: number) => {
  const c = g.cards[i];
  return g.v ? {x: c.x + 220, y: c.y + 30} : {x: c.x, y: c.y + 125};
};
export const RulesScene: React.FC<SP> = ({g}) => {
  const f = useFrame();
  const th = theme('ink');
  const C = g.card;
  return (
    <AbsoluteFill>
      <Svg g={g}>
        {RULES.map((r, i) => {
          const c = g.cards[i];
          const s = outBack(win(f, r.word() - 6, 12));
          if (s <= 0) return null;
          const st = win(f, r.hit() - 2, 8);
          const sp = stampPt(g, i);
          const col = r.red ? RED : GREEN;
          return (
            <g key={i}>
              <At x={c.x} y={c.y} s={s}>
                <rect x={-C.w / 2} y={-C.h / 2} width={C.w} height={C.h} rx={14} fill="#1E2125" stroke={PAPER} strokeOpacity={0.35} strokeWidth={3} />
                <text x={g.v ? -C.w / 2 + 40 : 0} y={g.v ? 30 : -90} textAnchor={g.v ? 'start' : 'middle'} fontFamily={FONT.display} fontSize={g.v ? 150 : 170} fill={PAPER}>
                  {r.code}
                </text>
                <text x={g.v ? -C.w / 2 + 44 : 0} y={g.v ? 90 : -40} textAnchor={g.v ? 'start' : 'middle'} fontFamily={FONT.mono} fontWeight={500} fontSize={g.v ? 22 : 22} letterSpacing={3} fill={PAPER} opacity={0.7}>
                  {r.when}
                </text>
              </At>
              {st > 0 && (
                <At x={sp.x} y={sp.y} s={lerp(1.8, 1, sm(st))} rot={-8} o={st}>
                  <Stamp text={r.stamp} w={g.v ? 300 : 300} color={col} size={g.v ? 66 : 66} />
                </At>
              )}
            </g>
          );
        })}
      </Svg>
      {RULES.map((r, i) => {
        const c = g.cards[i];
        return (
          <Mono
            key={i}
            x={c.x - C.w / 2}
            y={c.y + C.h / 2 + 14}
            w={C.w}
            align="center"
            text={r.src}
            ground="ink"
            at={r.hit()}
            size={g.v ? 15 : 15}
          />
        );
      })}
      <Note at={w('shut') + 6} ground="ink" text="effectively" size={g.v ? 38 : 40} x={g.v ? stampPt(g, 0).x - 90 : stampPt(g, 0).x - 80} y={g.v ? stampPt(g, 0).y + 52 : stampPt(g, 0).y + 52} rotate={-6} />
      <Note at={w('disclosed') - 2} ground="ink" text="as long as it's disclosed" size={g.v ? 38 : 40} x={g.v ? 200 : g.cards[2].x - 220} y={g.v ? g.cards[2].y + g.card.h / 2 + 50 : g.cards[2].y + g.card.h / 2 + 46} rotate={-3} />
      <Head g={g} at={w('rules') - 4} text="IT DEPENDS" color={th.fg} size={g.v ? 120 : 140} />
      <Kicker g={g} at={S.rules + 4} text="PAYMENT FOR ORDER FLOW, BY REGION" ground="ink" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ crypto: straight into a book you can see
export const BOOK_YOU_ROW = 0;
export const bookYou = (g: Geo) => ({x: g.book.x + g.book.w * 0.42, y: g.book.y + bookRow(g.book.rowH, BOOK_YOU_ROW)});
export const bookPhone = (g: Geo) => (g.v ? {x: 110, y: 1330, w: 110, h: 210} : {x: 420, y: 650, w: 170, h: 330});
export const BookScene: React.FC<SP> = ({g}) => {
  const f = useFrame();
  const th = theme('paper');
  const B = g.book;
  const t = sm(win(f, S.book + 4, 18));
  const you = win(f, w('straight') + 6, 8);
  const ph = bookPhone(g);
  const pin = outBack(win(f, S.book + 6, 12));
  const yp = bookYou(g);
  const start = g.v ? {x: ph.x + 30, y: ph.y - ph.h / 2 - 20} : {x: ph.x + ph.w / 2 + 20, y: ph.y};
  const end = g.v ? {x: B.x - 30, y: yp.y + 30} : {x: B.x - 40, y: yp.y};
  const arrow = sm(win(f, w('goes', 2) - 4, 12));
  const len = Math.hypot(end.x - start.x, end.y - start.y);
  return (
    <AbsoluteFill>
      <Svg g={g}>
        <At x={B.x} y={B.y}>
          <Book w={B.w} rowH={B.rowH} t={t} f={f} you={you} youRow={BOOK_YOU_ROW} fg={th.fg} size={B.size} />
        </At>
        {pin > 0 && (
          <At x={ph.x} y={ph.y} s={pin}>
            <Phone w={ph.w} h={ph.h} />
          </At>
        )}
        {arrow > 0 && (
          <g>
            <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke={GREEN_DEEP} strokeWidth={8} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - arrow)} />
          </g>
        )}
        {you > 0 && (
          <text x={B.x - 24} y={yp.y + B.size * 0.36} textAnchor="end" fontFamily={FONT.display} fontSize={B.size} fill={GREEN_DEEP} opacity={you}>
            YOU
          </text>
        )}
      </Svg>
      <Head g={g} at={w('middleman') - 6} text="NO MIDDLEMAN" color={th.fg} size={g.v ? 120 : 140} />
      <Note at={w('watch') - 2} ground="paper" text="a queue you can see" size={g.v ? 44 : 48} x={g.v ? 330 : B.x + 40} y={g.v ? B.y + 8 * B.rowH + 70 : B.y + 8 * B.rowH + 60} rotate={-3} />
      <Mono x={B.x} y={g.v ? B.y + 8 * B.rowH + 30 : B.y - 70} w={B.w} align={g.v ? 'center' : 'right'} text="ILLUSTRATIVE ORDER BOOK" ground="paper" at={S.book + 10} size={g.v ? 15 : 15} />
      <Kicker g={g} at={S.book + 4} text="ON MOST CRYPTO EXCHANGES" ground="paper" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ close: the app again, and who is behind it
export const closeBuy = (g: Geo) => {
  const b = buyButton(g.cphone.w, g.cphone.h);
  return {x: g.cphone.x + b.x, y: g.cphone.y + b.y};
};
export const CloseScene: React.FC<SP> = ({g}) => {
  const f = useFrame();
  const th = theme('ink');
  const P = g.cphone;
  const inn = outBack(win(f, S.close + 4, 12));
  const flipT = win(f, cw('really') - 4, 12);
  const sx = Math.abs(Math.cos(flipT * Math.PI));
  const showQ = flipT > 0.5;
  const peek = (k: number) => sm(win(f, cw('other') - 6 + k * 5, 14));
  const coins = win(f, cw('paid') - 2, 10);
  const bx = g.v ? P.x + 220 : P.x + 250;
  const by = g.v ? P.y - P.h / 2 - 20 : P.y - P.h / 2 + 30;
  const people = g.v
    ? [{x: P.x - P.w / 2 - 60, y: P.y + P.h / 2 - 20}, {x: P.x + P.w / 2 + 70, y: P.y + P.h / 2 - 20}]
    : [{x: P.x - P.w / 2 - 70, y: P.y + P.h / 2 - 10}, {x: P.x + P.w / 2 + 80, y: P.y + P.h / 2 - 10}, {x: P.x + P.w / 2 + 200, y: P.y + P.h / 2 - 10}];
  return (
    <AbsoluteFill>
      <Svg g={g}>
        {people.map((p, k) => {
          const t = peek(k);
          if (t <= 0) return null;
          return (
            <g key={k}>
              <At x={p.x} y={p.y + (1 - t) * 120} s={g.v ? 1.5 : 1.7} o={t}>
                <Person tone="#3A3F45" bob={Math.sin(f / 8 + k) * 2} />
              </At>
              {coins > 0 && (
                <At x={p.x} y={p.y - (g.v ? 190 : 210) - coins * 30} o={coins} s={outBack(coins)}>
                  <Coin r={24} spin={f / 5 + k} />
                </At>
              )}
            </g>
          );
        })}
        <At x={P.x} y={P.y} s={inn}>
          <Phone w={P.w} h={P.h} />
        </At>
        <At x={bx} y={by} s={inn}>
          <g transform={`scale(${sx} 1)`}>
            {showQ ? <Badge text="?" r={110} color={RED} fg={PAPER} rot={-10} /> : <Badge text="$0" sub="COMMISSION" r={110} rot={-10} />}
          </g>
        </At>
      </Svg>
      <Head g={g} at={cw('knowing') - 4} text={TITLE} color={th.fg} size={g.v ? 110 : 140} />
      <Note at={cw('other') - 2} ground="ink" text="who's on the other side?" size={g.v ? 44 : 50} x={g.v ? 170 : 140} y={g.v ? P.y + P.h / 2 + 60 : 560} rotate={-3} />
      <Kicker g={g} at={S.close + 4} text="BEFORE YOU TAP BUY" ground="ink" />
    </AbsoluteFill>
  );
};
export {GOLD};
