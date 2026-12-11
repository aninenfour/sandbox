import React from 'react';
import {type Beat} from '../companion/Companion';
import {useLayout} from '../notebook/Notebook';
import {endBeats, EndCard, EpisodeRunner, sm, type SceneDef} from '../notebook/runner';
import {geo, S, T, type Geo} from './geo';
import {
  bez,
  bookPhone,
  bookYou,
  BookScene,
  closeBuy,
  CloseScene,
  ConflictScene,
  MONEY_PARTS,
  moneyBar,
  MoneyScene,
  openBuy,
  OpenScene,
  panPt,
  pfPorts,
  PfofScene,
  routePipes,
  routePorts,
  RouteScene,
  RULES,
  RulesScene,
  stampPt,
  TitleScene,
} from './scenes';

// FILE 023 · What a broker does with your order

export const EP23_TOTAL = T.TOTAL;
const {w, ow, cw} = T;

const End: React.FC<{g: Geo}> = ({g}) => <EndCard W={g.W} H={g.H} v={g.v} at={T.END_AT} />;

const SCENES: SceneDef<Geo>[] = [
  {key: 'open', from: S.open, ground: 'paper', label: '$0', C: OpenScene},
  {key: 'title', from: S.title, ground: 'paper', label: 'file 023', C: TitleScene},
  {key: 'route', from: S.route, ground: 'ink', label: 'routing', C: RouteScene},
  {key: 'pfof', from: S.pfof, ground: 'paper', label: 'order flow', C: PfofScene, floor: (g) => g.pf.whole.y},
  {key: 'money', from: S.money, ground: 'ink', label: 'the money', C: MoneyScene},
  {key: 'conflict', from: S.conflict, ground: 'paper', label: 'the conflict', C: ConflictScene},
  {key: 'rules', from: S.rules, ground: 'ink', label: 'the rules', C: RulesScene},
  {key: 'book', from: S.book, ground: 'paper', label: 'crypto', C: BookScene},
  {key: 'close', from: S.close, ground: 'ink', label: 'the order', C: CloseScene},
  {key: 'end', from: S.end, ground: 'paper', label: 'end card', C: End},
];

export const buildBeats = (g: Geo): Beat[] => {
  const b: Beat[] = [];
  const r = g.r;
  const last = () => b[b.length - 1];
  const hold = (at: number, extra: Partial<Beat> = {}) => {
    const l = last();
    b.push({at, x: l.x, y: l.y, r: l.r, path: 'cut', ...extra});
  };

  // cold open: lands on the BUY button, gets launched by the tap, eyes the $0 sticker
  const buy = openBuy(g);
  b.push({at: 0, x: buy.x, y: -140, r, plain: true});
  b.push({at: 8, x: buy.x, y: buy.y - r + 4, r, path: 'drop', plain: true});
  hold(18, {closed: true});
  hold(ow('tap') - 8, {mood: 'curious', blink: true, look: 'camera'});
  b.push({at: ow('tap') - 1, x: buy.x, y: buy.y - r + 4, r, path: 'hop', hop: 220, dur: 18, mood: 'surprised', look: 'camera'});
  hold(ow('zero-commission') + 2, {mood: 'delight', look: {x: g.badge.x, y: g.badge.y}});
  hold(ow('who\'s') - 2, {mood: 'skeptical', look: 'camera'});
  hold(ow('paying') + 2, {mood: 'worried', look: {x: buy.x - 300, y: buy.y - 200}});
  hold(ow('paying') + 14, {mood: 'worried', look: {x: buy.x + 300, y: buy.y - 200}});

  // title: the full stop after ORDER
  b.push({at: T.TITLE_AT + 16, x: g.tDot.x, y: g.tDot.y, r: g.tDot.r, mood: 'happy', arc: 0.3, dur: 22, look: 'camera'});
  hold(T.TITLE_AT + 62, {mood: 'curious'});

  // route: is the order. rides into the broker, then gets switched to the wholesaler
  const ports = routePorts(g);
  const pipes = routePipes(g);
  const rr = r * 0.8;
  b.push({at: S.route + 8, x: pipes.a.p0.x, y: pipes.a.p0.y, r: rr, mood: 'curious', dur: 18, look: 'ahead'});
  const ride = (pipe: typeof pipes.a, f0: number, f1: number, mood: Beat['mood']) => {
    const n = 6;
    for (let i = 1; i <= n; i++) {
      const p = bez(pipe, sm(i / n));
      b.push({at: Math.round(f0 + ((f1 - f0) * i) / n), x: p.x, y: p.y, r: rr, path: 'linear', dur: Math.round((f1 - f0) / n), mood, look: 'ahead'});
    }
  };
  ride(pipes.a, w('goes') - 2, w('broker') + 2, 'excited');
  hold(w('decides') - 2, {mood: 'curious', look: {x: g.route.broker.x, y: g.route.broker.y - 200}});
  hold(w('next') + 2, {mood: 'curious', look: {x: g.route.exch.x, y: g.route.exch.y - 100}});
  ride(pipes.wh, w('usually') + 2, w('usually') + 20, 'surprised');
  hold(w('exchange') + 4, {mood: 'worried', look: {x: g.route.exch.x, y: g.route.exch.y - 100}});
  const roof = {x: g.route.whole.x + 40, y: g.route.whole.y - 240 * g.route.s - rr};
  b.push({at: w('SEC') - 2, x: roof.x, y: roof.y, r: rr, path: 'hop', hop: 80, dur: 14, mood: 'curious', look: {x: ports.you.x, y: ports.you.y}});
  hold(w('ninety') + 2, {mood: 'surprised', look: 'camera'});
  hold(w('handful') + 6, {mood: 'skeptical', look: 'camera', blink: true});

  // payment for order flow: walks into the wholesaler, comes out filled, watches the coins go to the broker
  const pp = pfPorts(g);
  const floor = g.pf.whole.y;
  const beside = {x: g.pf.whole.x - 220 * g.pf.s, y: floor - r};
  b.push({at: S.pfof + 10, x: beside.x, y: beside.y, r, mood: 'curious', dur: 20, look: {x: pp.door.x, y: pp.door.y}});
  b.push({at: w('fill') + 2, x: pp.door.x, y: floor - r * 0.45, r: r * 0.45, dur: 12, mood: 'focused', look: 'ahead'});
  hold(w('themselves') + 4, {mood: 'focused'});
  const out = {x: g.pf.whole.x + (g.v ? 40 : 260 * g.pf.s), y: floor - r};
  b.push({at: w('better') + 2, x: out.x, y: out.y, r, path: 'hop', hop: 110, dur: 16, mood: 'delight', look: 'camera'});
  hold(w('pay') + 2, {mood: 'curious', look: {x: pp.roof.x, y: pp.roof.y - 200}});
  hold(w('broker', 3) + 2, {mood: 'surprised', look: {x: pp.desk.x, y: pp.desk.y}});
  hold(w('flow') - 2, {mood: 'skeptical', look: 'camera'});

  // money: pushes the revenue bar to 75%, then hops onto Citadel's share
  const m0 = moneyBar(g, 1, 0);
  b.push({at: S.money + 10, x: m0.x + r, y: m0.y - r, r, mood: 'curious', dur: 20, look: 'camera'});
  const g0 = w('three') - 4;
  for (let i = 1; i <= 6; i++) {
    const k = sm(i / 6) * MONEY_PARTS.pfof;
    const p = moneyBar(g, 1, k);
    b.push({at: g0 + Math.round((22 * i) / 6), x: Math.max(m0.x + r, p.x - r * 0.6), y: p.y - r, r, path: 'linear', dur: 4, mood: 'excited', look: 'ahead'});
  }
  hold(w('Robinhood\'s') + 2, {mood: 'delight', look: 'camera'});
  const cit = moneyBar(g, 2, MONEY_PARTS.citadel / 2);
  b.push({at: w('Citadel') + 2, x: cit.x, y: cit.y - r, r, path: 'hop', hop: 120, dur: 16, mood: 'surprised', look: 'camera'});
  hold(w('Securities') + 10, {mood: 'focused', look: {x: cit.x + 300, y: cit.y}});

  // conflict: sits on the "best price" pan, gets catapulted when the coins land, lands on the SEC order
  const seat = (f: number) => {
    const p = panPt(g, f, -1);
    return {x: p.x, y: p.y + 10 * g.scale.s - r};
  };
  const s0 = seat(0);
  b.push({at: S.conflict + 10, x: s0.x, y: s0.y, r, mood: 'curious', dur: 20, look: 'camera'});
  hold(w('best') - 2, {mood: 'happy', look: 'camera'});
  for (let f = w('paying') - 2; f <= w('paying') + 12; f += 4) {
    const p = seat(f);
    b.push({at: f, x: p.x, y: p.y, r, path: 'linear', dur: 4, mood: 'surprised', look: {x: g.scale.x + 300, y: g.scale.y}});
  }
  const P = g.sec;
  const imgH = (P.w - 40) * (180 / 1330);
  const cardTop = P.y - (imgH + 120) / 2;
  const land = {x: g.v ? P.x - P.w / 2 + 110 : P.x + P.w / 2 - 90, y: cardTop - r + 4};
  b.push({at: w('fined') + 4, x: land.x, y: land.y, r, path: 'hop', hop: g.v ? 260 : 320, dur: 22, mood: 'surprised', look: 'camera'});
  hold(w('lost') + 2, {mood: 'worried', look: {x: P.x - P.w * 0.2, y: P.y}});
  hold(w('even') + 2, {mood: 'skeptical', look: 'camera'});

  // rules: stomps each region's stamp as it lands
  RULES.forEach((rule, i) => {
    const sp = stampPt(g, i);
    const at = rule.hit() + 4;
    if (i === 0) b.push({at: S.rules + 10, x: sp.x, y: sp.y - 48 - r - (g.v ? 0 : 120), r, mood: 'curious', dur: 20, look: 'camera'});
    b.push({at, x: sp.x + (g.v ? 0 : 60), y: sp.y - 48 - r, r, path: 'hop', hop: 120, dur: 14, mood: i === 2 ? 'skeptical' : 'surprised', look: 'camera'});
  });
  hold(w('disclosed') + 4, {mood: 'focused', look: 'camera'});

  // crypto: leaves the phone and goes straight into the book
  const ph = bookPhone(g);
  const startP = g.v ? {x: ph.x, y: ph.y - ph.h / 2 - r} : {x: ph.x, y: ph.y - ph.h / 2 - r};
  b.push({at: S.book + 10, x: startP.x, y: startP.y, r, mood: 'curious', dur: 20, look: 'ahead'});
  const yp = bookYou(g);
  const rb = Math.min(r, g.book.rowH * 0.42);
  b.push({at: w('straight') + 6, x: yp.x, y: yp.y, r: rb, dur: 14, mood: 'excited', look: 'ahead'});
  hold(w('watch') - 2, {mood: 'delight', look: 'camera'});

  // close: back on the BUY button, looks at who is behind the app
  const cb = closeBuy(g);
  b.push({at: S.close + 10, x: cb.x, y: cb.y - r + 4, r, mood: 'curious', dur: 22, look: 'camera'});
  hold(cw('really') - 2, {mood: 'skeptical', look: {x: g.cphone.x + 250, y: g.cphone.y - g.cphone.h / 2}});
  hold(cw('other') - 2, {mood: 'curious', look: {x: g.cphone.x + 300, y: g.cphone.y + 200}});
  hold(cw('other') + 14, {mood: 'curious', look: {x: g.cphone.x - 300, y: g.cphone.y + 200}});
  hold(cw('paid') + 2, {mood: 'focused', look: 'camera', blink: true});
  hold(T.END_AT - 30, {mood: 'happy', look: 'camera'});

  b.push(...endBeats(g.W, g.H, g.v, T.END_AT));
  return b.sort((a, c) => a.at - c.at);
};

export const Ep23: React.FC = () => {
  const {W, H, vertical} = useLayout();
  const g = React.useMemo(() => geo(W, H, vertical), [W, H, vertical]);
  const beats = React.useMemo(() => buildBeats(g), [g]);
  return (
    <EpisodeRunner
      scenes={SCENES}
      g={g}
      beats={beats}
      total={T.TOTAL}
      file="023"
      seed={1123}
      voice={[
        {src: 'vo/ep23-open-master.mp3', at: T.OPEN_AT},
        {src: 'vo/ep23-body-master.mp3', at: T.BODY_AT},
        {src: 'vo/ep23-close-master.mp3', at: T.CLOSE_AT},
      ]}
    />
  );
};
