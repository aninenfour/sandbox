import React from 'react';
import {type Beat} from '../companion/Companion';
import {useLayout} from '../notebook/Notebook';
import {endBeats, EndCard, EpisodeRunner, type SceneDef} from '../notebook/runner';
import {px, py} from './art';
import {HUNDRED} from './data';
import {geo, S, T, type Geo} from './geo';
import {
  barTop,
  brkLand,
  brkSeat,
  BreakScene,
  closeSeat,
  CloseScene,
  flipSeat,
  FlipScene,
  hunReveal,
  HundredScene,
  I_BREAK,
  I_PEAK,
  memK,
  memPt,
  MemoryScene,
  openSeat,
  OpenScene,
  RoundScene,
  TitleScene,
} from './scenes';

// FILE 022 · Support and resistance without the mysticism

export const EP22_TOTAL = T.TOTAL;
const {w, ow, cw} = T;

const End: React.FC<{g: Geo}> = ({g}) => <EndCard W={g.W} H={g.H} v={g.v} at={T.END_AT} />;

const SCENES: SceneDef<Geo>[] = [
  {key: 'open', from: S.open, ground: 'paper', label: '$60k', C: OpenScene},
  {key: 'title', from: S.title, ground: 'paper', label: 'file 022', C: TitleScene},
  {key: 'memory', from: S.memory, ground: 'ink', label: 'memory', C: MemoryScene},
  {key: 'round', from: S.round, ground: 'paper', label: 'round numbers', C: RoundScene, floor: (g) => g.hist.y},
  {key: 'hundred', from: S.hundred, ground: 'ink', label: '$100k', C: HundredScene},
  {key: 'flip', from: S.flip, ground: 'paper', label: '$30k', C: FlipScene},
  {key: 'brk', from: S.brk, ground: 'ink', label: 'the catch', C: BreakScene},
  {key: 'close', from: S.close, ground: 'paper', label: 'today', C: CloseScene},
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

  // cold open: drops onto the chart, hops onto $60K, gets a wizard hat for the "magic"
  const seat = openSeat(g);
  b.push({at: 0, x: seat.x, y: -140, r, plain: true});
  b.push({at: 6, x: seat.x, y: g.now.y - r, r, path: 'drop', plain: true});
  hold(16, {closed: true});
  hold(ow('spent') - 2, {mood: 'curious', blink: true, look: {x: g.now.x, y: g.now.y - g.now.h}});
  b.push({at: ow('sixty') - 2, x: seat.x, y: seat.y - r, r, path: 'hop', hop: 90, dur: 14, mood: 'surprised', look: 'camera'});
  hold(ow('drawing') - 2, {mood: 'worried', look: {x: g.now.x + g.now.w * 0.3, y: g.now.y - g.now.h * 0.6}});
  hold(ow('magic') - 2, {mood: 'skeptical', look: 'camera'});

  // title: the full stop after MAGIC
  b.push({at: T.TITLE_AT + 16, x: g.tDot.x, y: g.tDot.y, r: g.tDot.r, mood: 'happy', arc: 0.3, dur: 22, look: 'camera'});
  hold(T.TITLE_AT + 62, {mood: 'curious'});

  // memory: rides the sketched price, bonks the old top, bounces off the old dip
  const p0 = memPt(g, 0);
  b.push({at: S.memory + 8, x: p0.x + r * 0.4, y: p0.y - r, r, mood: 'curious', dur: 18, look: 'ahead'});
  const f0 = S.memory + 26;
  const f1 = w('back', 2) + 14;
  for (let f = f0; f <= f1; f += 6) {
    const k = memK(f);
    const p = memPt(g, k);
    const going = memPt(g, Math.min(10, k + 0.2));
    const up = going.y < p.y;
    const bonk = Math.abs(f - (w('back') + 6)) < 10;
    const bounce = Math.abs(f - (w('missed') + 2)) < 10;
    b.push({at: f, x: p.x, y: p.y - r - 4, r, path: 'linear', dur: 6, mood: bonk ? 'surprised' : bounce ? 'delight' : up ? 'excited' : 'worried', look: bonk || bounce ? 'camera' : 'ahead'});
  }
  hold(f1 + 4, {mood: 'happy', look: 'camera', blink: true});

  // round numbers: hops onto the .00 bar when the orders pile up
  const H = g.hist;
  const bar = barTop(g, 1e9, 4);
  b.push({at: S.round + 10, x: H.x + H.w + (g.v ? -30 : 60), y: H.y - r, r, mood: 'curious', dur: 22, look: {x: g.paper.x, y: g.paper.y}});
  hold(w('bunch') - 4, {mood: 'surprised', look: {x: bar.x, y: bar.y}});
  b.push({at: w('bunch') + 10, x: bar.x, y: bar.y - r, r, path: 'hop', hop: 160, dur: 16, mood: 'delight', look: 'camera'});

  // $100K: rides the candles, bonks the round number, then punches through
  const B = g.hun;
  const n = HUNDRED.length;
  const y100 = py(B, 100000);
  const ahead = (B.w / n) * 1.3;
  const seatAt = (i: number) => {
    const c = HUNDRED[Math.max(0, Math.min(n - 1, i))];
    return {x: px(B, n, i) + ahead, y: Math.max(py(B, c[2]) - r - 6, y100 + r + 4)};
  };
  const s0 = seatAt(0);
  b.push({at: S.hundred + 10, x: s0.x, y: s0.y, r, mood: 'curious', dur: 18, look: {x: B.x + B.w, y: y100}});
  for (let f = S.hundred + 30; f <= w('within') - 2; f += 8) {
    const p = seatAt(Math.floor(hunReveal(f)) - 1);
    b.push({at: f, x: p.x, y: p.y, r, path: 'linear', dur: 8, mood: 'excited', look: {x: p.x + 100, y: y100}});
  }
  const pk = seatAt(I_PEAK);
  b.push({at: w('within'), x: pk.x, y: y100 + r + 2, r, path: 'linear', dur: 6, mood: 'surprised', look: 'camera'});
  hold(w('four') + 6, {mood: 'worried', look: {x: pk.x, y: y100 - 60}});
  for (let f = w('backed'); f <= w('weeks'); f += 8) {
    const p = seatAt(Math.floor(hunReveal(f)) - 1);
    b.push({at: f, x: p.x, y: p.y, r, path: 'linear', dur: 8, mood: 'focused', look: {x: p.x + 80, y: y100}});
  }
  const br = seatAt(I_BREAK);
  hold(w('break') - 8, {mood: 'focused', look: {x: br.x, y: y100}});
  b.push({at: w('through') - 4, x: br.x + ahead * 0.5, y: y100 - r - 50, r, path: 'hop', hop: 150, dur: 14, mood: 'delight', look: 'camera'});

  // $30K: stands on the floor in 2021, bonks the same price as a ceiling in 2023
  const fl = flipSeat(g, '2021-07-19');
  b.push({at: S.flip + 10, x: fl.x, y: fl.y - r, r, mood: 'curious', dur: 22, look: 'camera'});
  b.push({at: w('floor'), x: fl.x, y: fl.y - r, r, path: 'hop', hop: 50, dur: 10, mood: 'happy', look: 'camera'});
  const ce = flipSeat(g, '2023-04-10');
  b.push({at: w('ceiling') + 2, x: ce.x, y: ce.y + r + 4, r, path: 'hop', hop: 60, dur: 16, mood: 'surprised', look: {x: ce.x, y: ce.y - 80}});
  hold(w('2023') + 4, {mood: 'skeptical', look: 'camera'});

  // the catch: stomps on "solid" support, falls through in June 2022
  const st = brkSeat(g, '2022-05-02');
  b.push({at: S.brk + 10, x: st.x - 80, y: st.y - r, r, mood: 'curious', dur: 22, look: 'camera'});
  b.push({at: w('solid'), x: st.x, y: st.y - r, r, path: 'hop', hop: 70, dur: 12, mood: 'happy', look: 'camera'});
  hold(w('support', 1) + 4, {mood: 'delight', look: 'camera'});
  const land = brkLand(g);
  b.push({at: w('wasn\'t') - 2, x: land.x, y: land.y, r, path: 'drop', dur: 12, mood: 'surprised', look: 'camera'});
  hold(w('wasn\'t') + 16, {mood: 'worried', look: {x: land.x, y: land.y - 200}});

  // close: sits on today's $60K zone, looks up for hold, down for break
  const cs = closeSeat(g);
  b.push({at: S.close + 10, x: cs.x, y: cs.y - r, r, mood: 'curious', dur: 22, look: 'camera'});
  hold(cw('hold') - 4, {mood: 'happy', look: {x: cs.x + 200, y: cs.y - 260}});
  hold(cw('break') - 4, {mood: 'worried', look: {x: cs.x + 200, y: cs.y + 260}});
  hold(cw('break') + 30, {mood: 'focused', look: 'camera', blink: true});
  hold(T.END_AT - 30, {mood: 'happy', look: 'camera'});

  b.push(...endBeats(g.W, g.H, g.v, T.END_AT));
  return b.sort((a, c) => a.at - c.at);
};

export const Ep22: React.FC = () => {
  const {W, H, vertical} = useLayout();
  const g = React.useMemo(() => geo(W, H, vertical), [W, H, vertical]);
  const beats = React.useMemo(() => buildBeats(g), [g]);
  return (
    <EpisodeRunner
      scenes={SCENES}
      g={g}
      beats={beats}
      total={T.TOTAL}
      file="022"
      seed={1024}
      voice={[
        {src: 'vo/ep22-open-master.mp3', at: T.OPEN_AT},
        {src: 'vo/ep22-body-master.mp3', at: T.BODY_AT},
        {src: 'vo/ep22-close-master.mp3', at: T.CLOSE_AT},
      ]}
    />
  );
};
