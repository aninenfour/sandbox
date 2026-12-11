import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Companion} from '../companion/Companion';
import {Badge as Burst, Coin, Cross, Exchange, Phone, Wholesaler} from '../ep23/art';
import {Backdrop, Badge, COLORS, Line, Pill, Sticker} from './kit';
import {SpikeBackdrop} from './Thumbs20';

// FILE 023 thumbnails. A: the question (who pays for a free trade?).
// B: the number (over 90% of US retail market orders skip the exchange).

const {INK, RED, YELLOW} = COLORS;

/** the trading app with a $0 sticker */
const AppArt: React.FC<{x: number; y: number; s: number; rot: number}> = ({x, y, s, rot}) => (
  <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <Phone w={360} h={700} />
      <g transform="translate(200 -300)">
        <Burst text="$0" sub="COMMISSION" r={130} rot={-10} />
      </g>
    </g>
  </svg>
);

/** the exchange crossed out, the wholesaler with coins */
const RouteArt: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform="translate(-200 -40) scale(1.1)">
        <Exchange dim={0.2} />
        <g transform="translate(0 -125)">
          <Cross s={210} t={1} />
        </g>
      </g>
      <g transform="translate(230 300) scale(1.25)">
        <Wholesaler busy={1} />
      </g>
      {[[90, 130], [180, 80], [280, 120], [380, 60]].map(([cx, cy], i) => (
        <g key={i} transform={`translate(${cx} ${cy})`}>
          <Coin r={40} spin={i * 0.5} />
        </g>
      ))}
    </g>
  </svg>
);

export const Thumb23A: React.FC = () => {
  const W = 1920;
  const H = 1080;
  return (
    <AbsoluteFill>
      <Backdrop base="#F7C531" glow="#FFE98A" glowAt="74% 52%" />
      <Sticker>
        <AppArt x={1420} y={560} s={1.05} rot={6} />
      </Sticker>
      <Sticker o={12}>
        <Companion id="t23a" trail={false} seed={5} beats={[{at: -30, x: 1750, y: 880, r: 150, mood: 'skeptical', look: 'camera'}]} />
      </Sticker>
      <Line W={W} H={H} text="WHO PAYS" x={78} y={450} size={280} rot={-3} />
      <Line W={W} H={H} text="FOR FREE?" x={104} y={760} size={270} rot={-3} box={RED} />
      <Pill text="WHERE YOUR ORDER REALLY GOES" x={90} y={880} size={50} />
      <Badge x={60} y={46} />
    </AbsoluteFill>
  );
};

export const Thumb23B: React.FC = () => {
  const W = 1920;
  const H = 1080;
  return (
    <AbsoluteFill>
      <SpikeBackdrop W={W} H={H} glowAt="74% 48%" />
      <Sticker>
        <RouteArt x={1530} y={430} s={0.85} />
      </Sticker>
      <Sticker o={12}>
        <Companion id="t23b" trail={false} seed={6} ground="ink" beats={[{at: -30, x: 1260, y: 880, r: 140, mood: 'surprised', look: 'camera'}]} />
      </Sticker>
      <Line W={W} H={H} text="90%+ SKIP" x={78} y={470} size={260} rot={-3} />
      <Line W={W} H={H} text="THE EXCHANGE" x={104} y={770} size={200} rot={-3} box={RED} />
      <Pill text="PAYMENT FOR ORDER FLOW, EXPLAINED" x={90} y={880} size={50} bg={YELLOW} fg={INK} />
      <Badge x={60} y={46} />
    </AbsoluteFill>
  );
};

export const Thumb23AV: React.FC = () => {
  const W = 1080;
  const H = 1920;
  return (
    <AbsoluteFill>
      <Backdrop base="#F7C531" glow="#FFE98A" glowAt="50% 66%" />
      <Sticker>
        <AppArt x={480} y={1270} s={0.78} rot={5} />
      </Sticker>
      <Sticker o={10}>
        <Companion id="t23av" trail={false} seed={5} beats={[{at: -30, x: 850, y: 1460, r: 130, mood: 'skeptical', look: 'camera'}]} />
      </Sticker>
      <Line W={W} H={H} text="WHO PAYS" x={540} y={600} size={220} rot={-3} anchor="middle" />
      <Line W={W} H={H} text="FOR FREE?" x={540} y={850} size={210} rot={-3} anchor="middle" box={RED} />
      <Pill text="WHERE YOUR ORDER REALLY GOES" x={540} y={1640} size={40} anchor="middle" />
      <Badge x={W / 2} y={262} h={76} center />
    </AbsoluteFill>
  );
};

export const Thumb23BV: React.FC = () => {
  const W = 1080;
  const H = 1920;
  return (
    <AbsoluteFill>
      <SpikeBackdrop W={W} H={H} glowAt="50% 64%" />
      <Sticker>
        <RouteArt x={540} y={1230} s={1} />
      </Sticker>
      <Sticker o={10}>
        <Companion id="t23bv" trail={false} seed={6} ground="ink" beats={[{at: -30, x: 200, y: 1470, r: 120, mood: 'surprised', look: 'camera'}]} />
      </Sticker>
      <Line W={W} H={H} text="90%+ SKIP" x={540} y={600} size={200} rot={-3} anchor="middle" />
      <Line W={W} H={H} text="THE EXCHANGE" x={540} y={850} size={150} rot={-3} anchor="middle" box={RED} />
      <Pill text="PAYMENT FOR ORDER FLOW, EXPLAINED" x={540} y={1640} size={40} anchor="middle" bg={YELLOW} fg={INK} />
      <Badge x={W / 2} y={262} h={76} center />
    </AbsoluteFill>
  );
};
