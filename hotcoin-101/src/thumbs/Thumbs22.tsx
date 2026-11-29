import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Companion} from '../companion/Companion';
import {Bonk, Candles, Level, py} from '../ep22/art';
import {HUNDRED, NOW} from '../ep22/data';
import type {Box} from '../ep22/geo';
import {I_PEAK} from '../ep22/scenes';
import {Backdrop, Badge, COLORS, Line, Pill, Sticker} from './kit';
import {SpikeBackdrop} from './Thumbs20';

// FILE 022 thumbnails. A: the question everyone has right now (will $60K hold?).
// B: the real number (BTC stopped $412 short of $100K before breaking it).

const {INK, RED, YELLOW, PAPER} = COLORS;

/** a real candle chart on a dark card, with one level across it */
const ChartCard: React.FC<{x: number; y: number; w: number; h: number; rot: number; data: typeof NOW; lo: number; hi: number; level: number; tag: string; color: string; bonk?: boolean}> = ({x, y, w, h, rot, data, lo, hi, level, tag, color, bonk}) => {
  const pad = 40;
  const B: Box = {x: pad, y: h - pad, w: w - pad * 2 - 30, h: h - pad * 2 - 40, lo, hi};
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg)`, overflow: 'visible'}}>
      <rect x={0} y={0} width={w} height={h} rx={22} fill="#15171A" stroke={INK} strokeWidth={6} />
      <Level x0={pad} x1={w - pad} y={py(B, level)} t={1} color={color} tag={tag} tagColor={PAPER} size={44} width={7} tagSide="left" />
      <Candles B={B} data={data} t={data.length} />
      {bonk && <Bonk x={B.x + ((I_PEAK + 0.5) * B.w) / data.length + 30} y={py(B, level)} t={0.5} />}
    </svg>
  );
};

export const Thumb22A: React.FC = () => {
  const W = 1920;
  const H = 1080;
  return (
    <AbsoluteFill>
      <Backdrop base="#F7C531" glow="#FFE98A" glowAt="74% 52%" />
      <Sticker>
        <ChartCard x={1150} y={300} w={720} h={580} rot={3} data={NOW} lo={54000} hi={86000} level={60000} tag="$60,000" color={RED} />
      </Sticker>
      <Sticker o={12}>
        <Companion id="t22a" trail={false} seed={5} beats={[{at: -30, x: 1720, y: 820, r: 140, mood: 'worried', look: 'camera'}]} />
      </Sticker>
      <Line W={W} H={H} text="WILL $60K" x={78} y={450} size={270} rot={-3} />
      <Line W={W} H={H} text="HOLD?" x={104} y={760} size={270} rot={-3} box={RED} />
      <Pill text="SUPPORT & RESISTANCE, EXPLAINED" x={90} y={880} size={50} />
      <Badge x={60} y={46} />
    </AbsoluteFill>
  );
};

export const Thumb22B: React.FC = () => {
  const W = 1920;
  const H = 1080;
  return (
    <AbsoluteFill>
      <SpikeBackdrop W={W} H={H} glowAt="74% 48%" />
      <Sticker>
        <ChartCard x={1190} y={190} w={680} h={560} rot={4} data={HUNDRED.slice(0, I_PEAK + 4)} lo={66000} hi={104000} level={100000} tag="$100,000" color={RED} bonk />
      </Sticker>
      <Sticker o={12}>
        <Companion id="t22b" trail={false} seed={6} ground="ink" beats={[{at: -30, x: 1300, y: 860, r: 140, mood: 'surprised', look: 'camera'}]} />
      </Sticker>
      <Line W={W} H={H} text="$412 SHORT" x={78} y={470} size={250} rot={-3} />
      <Line W={W} H={H} text="OF $100K" x={104} y={770} size={230} rot={-3} box={RED} />
      <Pill text="WHY ROUND NUMBERS STOP PRICES" x={90} y={880} size={50} bg={YELLOW} fg={INK} />
      <Badge x={60} y={46} />
    </AbsoluteFill>
  );
};

export const Thumb22AV: React.FC = () => {
  const W = 1080;
  const H = 1920;
  return (
    <AbsoluteFill>
      <Backdrop base="#F7C531" glow="#FFE98A" glowAt="50% 66%" />
      <Sticker>
        <ChartCard x={120} y={940} w={840} h={600} rot={3} data={NOW} lo={54000} hi={86000} level={60000} tag="$60,000" color={RED} />
      </Sticker>
      <Sticker o={10}>
        <Companion id="t22av" trail={false} seed={5} beats={[{at: -30, x: 860, y: 1440, r: 130, mood: 'worried', look: 'camera'}]} />
      </Sticker>
      <Line W={W} H={H} text="WILL $60K" x={540} y={600} size={210} rot={-3} anchor="middle" />
      <Line W={W} H={H} text="HOLD?" x={540} y={850} size={220} rot={-3} anchor="middle" box={RED} />
      <Pill text="SUPPORT & RESISTANCE, EXPLAINED" x={540} y={1640} size={40} anchor="middle" />
      <Badge x={W / 2} y={262} h={76} center />
    </AbsoluteFill>
  );
};

export const Thumb22BV: React.FC = () => {
  const W = 1080;
  const H = 1920;
  return (
    <AbsoluteFill>
      <SpikeBackdrop W={W} H={H} glowAt="50% 64%" />
      <Sticker>
        <ChartCard x={120} y={940} w={840} h={600} rot={3} data={HUNDRED.slice(0, I_PEAK + 4)} lo={66000} hi={104000} level={100000} tag="$100,000" color={RED} bonk />
      </Sticker>
      <Sticker o={10}>
        <Companion id="t22bv" trail={false} seed={6} ground="ink" beats={[{at: -30, x: 200, y: 1480, r: 120, mood: 'surprised', look: 'camera'}]} />
      </Sticker>
      <Line W={W} H={H} text="$412 SHORT" x={540} y={600} size={200} rot={-3} anchor="middle" />
      <Line W={W} H={H} text="OF $100K" x={540} y={850} size={190} rot={-3} anchor="middle" box={RED} />
      <Pill text="WHY ROUND NUMBERS STOP PRICES" x={540} y={1640} size={40} anchor="middle" bg={YELLOW} fg={INK} />
      <Badge x={W / 2} y={262} h={76} center />
    </AbsoluteFill>
  );
};
