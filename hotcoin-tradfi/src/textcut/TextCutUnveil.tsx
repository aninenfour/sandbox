// "Text cut unveil" v2: the team's text match cut (public/textcut/cut.mp4, 1080x1080, 30 fps, 144 frames) framed as a
// question and an answer, on warm white film paper (grain, light leak, soft bloom on the type).
//   Question (118f) "Where do you trade / stocks, gold and crypto in / [one account?]": a highlighter hops across
//                   stocks, gold, crypto, then lands on "one account?"; the words fall away and the empty highlight box
//                   shrinks to the exact size and spot of the cut's first box. Hard match cut into the cut.
//   Cut 1   (119f) the team's cards 0..118.
//   Burst   (54f)  18 plates, 3 frames each: Franklin $100 close-ups and market photos as halftone duotones, plus the
//                   team's Greek engraving plates. Same highlight box, the word changes font per plate.
//   Hold    (25f)  the team's final card "Report: Hotcoin did it again".
//   Answer  (150f) the paper clears around the box, "Hotcoin." turns lime, rises, and the answer lands under it:
//                   "Stocks, gold and crypto. [One account.]" + hotcoin.com + official logo.
// Box geometry measured from the cut: first card box x 386..695, y 506..577 (#E3CF33); final card box x 382..699,
// y 496..589 (#E6D452). Plates: scripts/make-textcut-plates.py. Sound: scripts/make-textcut-audio.py.
// Render: npx remotion render src/index.ts TextCutUnveil out/textcut/hotcoin-text-cut-unveil.mp4 --codec=h264 --crf=17 --concurrency=4
import '@fontsource/inter-tight/800.css';
import '@fontsource/inter-tight/900.css';
import '@fontsource/jetbrains-mono/700.css';
import '@fontsource/unbounded/800.css';
import '@fontsource/anton/400.css';
import '@fontsource/archivo-black/400.css';
import '@fontsource/oswald/700.css';
import '@fontsource/ibm-plex-mono/700.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/instrument-serif/400.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, interpolateColors, random, staticFile, useCurrentFrame} from 'remotion';

export const TC_FPS = 30;
export const INTRO = 118, CUT1 = 119, BURST = 54, HOLD = 25, OUTRO = 150;
const S_CUT1 = INTRO, S_BURST = S_CUT1 + CUT1, S_HOLD = S_BURST + BURST, S_OUTRO = S_HOLD + HOLD;
export const TC_DURATION = S_OUTRO + OUTRO;

const INK = '#0B0E11', LIME = '#B8F26A', PAPER = '#F4F0E8';
const Y1 = '#E3CF33', Y2 = '#E6D452';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const IO = Easing.bezier(0.65, 0, 0.35, 1);
const e = (f: number, a: number, b: number, ez = OUT) => interpolate(f, [a, b], [0, 1], {...cl, easing: ez});
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const N_PLATES = 18;
const FONTS = [
  `800 60px "Inter Tight"`, `400 64px "Anton"`, `700 50px "JetBrains Mono"`, `400 74px "Instrument Serif"`, `800 44px "Unbounded"`,
  `400 52px "Archivo Black"`, `700 64px "Oswald"`, `700 52px "IBM Plex Mono"`, `800 52px "Montserrat"`,
];
const HEAD = `800 60px "Inter Tight"`;

const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([...FONTS, '900 60px "Inter Tight"', '700 30px "JetBrains Mono"'].map((s) => document.fonts.load(s)))
      .then(() => setTimeout(() => continueRender(h), 100));
  }, [h]);
};

// ---------- film paper ----------
const Grain: React.FC<{o?: number; blend?: React.CSSProperties['mixBlendMode']}> = ({o = 0.22, blend = 'overlay'}) => (
  <AbsoluteFill style={{backgroundImage: `url(${staticFile('grain.png')})`, backgroundSize: '384px 384px', mixBlendMode: blend, opacity: o, pointerEvents: 'none'}} />
);

const Paper: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => {
  const flicker = 1 + (random(`fl${Math.floor(f / 2)}`) - 0.5) * 0.025;
  const lx = 78 + Math.sin(f / 40) * 6, ly = 8 + Math.cos(f / 55) * 5;
  return (
    <AbsoluteFill style={{background: PAPER, filter: `brightness(${flicker})`}}>
      {/* light leak, warm burn in one corner and a faint lime one opposite */}
      <AbsoluteFill style={{background: `radial-gradient(520px 420px at ${lx}% ${ly}%, rgba(255,140,70,0.22), rgba(255,140,70,0) 70%),
        radial-gradient(600px 460px at ${18 - Math.sin(f / 47) * 5}% 96%, rgba(184,242,106,0.20), rgba(184,242,106,0) 70%)`}} />
      <AbsoluteFill style={{background: 'radial-gradient(820px 820px at 50% 50%, rgba(0,0,0,0) 55%, rgba(90,70,50,0.10) 100%)'}} />
      {children}
      <Grain o={0.16} blend="multiply" />
      <Grain o={0.3} />
    </AbsoluteFill>
  );
};

// type with a soft bloom and a hair of colour fringing, like light spreading on film
const glow = `-1.2px 0 rgba(229,72,77,0.38), 1.2px 0 rgba(40,120,220,0.30), 0 0 14px rgba(11,14,17,0.22), 0 0 34px rgba(255,150,90,0.18)`;
const Line: React.FC<{y: number; p: number; children: React.ReactNode; size?: number}> = ({y, p, children, size = 60}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y - size * 0.62, textAlign: 'center', font: `800 ${size}px/1.24 "Inter Tight"`, letterSpacing: -1.6,
    color: INK, textShadow: glow, opacity: p, filter: `blur(${(1 - p) * 10 + 0.25}px)`, transform: `translateY(${(1 - p) * 10}px)`, whiteSpace: 'nowrap'}}>{children}</div>
);

// highlighter on a word: wipes in left to right, wipes out to the right
const Mark: React.FC<{f: number; a: number; b: number; color?: string; children: React.ReactNode}> = ({f, a, b, color = Y2, children}) => {
  const pin = e(f, a, a + 6), pout = e(f, b, b + 5, IO);
  return (
    <span style={{position: 'relative', display: 'inline-block', padding: '0 8px', margin: '0 -8px'}}>
      <span style={{position: 'absolute', left: `${pout * 100}%`, right: `${(1 - pin) * 100}%`, top: '8%', bottom: '2%', background: color,
        boxShadow: `0 0 26px ${color}88`, zIndex: 0}} />
      <span style={{position: 'relative', zIndex: 1}}>{children}</span>
    </span>
  );
};

const Box: React.FC<{cx: number; cy: number; w: number; h: number; bg: string; glowA?: number; wipe?: number; children?: React.ReactNode}> = ({cx, cy, w, h, bg, glowA = 0, wipe = 1, children}) => (
  <div style={{position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h}}>
    <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${wipe * 100}%`, background: bg, boxShadow: glowA ? `0 0 ${40 * glowA}px rgba(230,212,82,${0.6 * glowA})` : undefined}} />
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>{children}</div>
  </div>
);

// ---------- question ----------
// one word coming out of focus: heavy blur, slightly large and faint, settling sharp
const W: React.FC<{f: number; at: number; children: React.ReactNode}> = ({f, at, children}) => {
  const p = e(f, at, at + 22, Easing.bezier(0.22, 1, 0.36, 1));
  return <span style={{display: 'inline-block', opacity: lerp(0.12, 1, p), filter: `blur(${(1 - p) * 26}px)`,
    transform: `scale(${1.08 - 0.08 * p}) translateY(${(1 - p) * 6}px)`}}>{children}</span>;
};
const Words: React.FC<{f: number; at: number; step?: number; text: string}> = ({f, at, step = 3, text}) => (
  <>{text.split(' ').map((w, i) => <React.Fragment key={i}>{i > 0 && ' '}<W f={f} at={at + i * step}>{w}</W></React.Fragment>)}</>
);

const Question: React.FC<{f: number}> = ({f}) => {
  const away = e(f, 94, 106, IO);
  const boxIn = e(f, 72, 82), boxText = 1 - e(f, 92, 100);
  const morph = e(f, 96, 110, IO);
  const w = lerp(440, 310, morph), h = lerp(86, 72, morph);
  const caret = f >= 110 && Math.floor(f / 4) % 2 === 0;
  return (
    <Paper f={f}>
      <div style={{opacity: 1 - away, filter: `blur(${away * 14}px)`}}>
        <Line y={384} p={1}><Words f={f} at={0} text="Where do you trade" /></Line>
        <Line y={462} p={1}>
          <W f={f} at={12}><Mark f={f} a={40} b={50}>stocks</Mark>,</W> <W f={f} at={15}><Mark f={f} a={50} b={60}>gold</Mark></W>{' '}
          <W f={f} at={18}>and</W> <W f={f} at={21}><Mark f={f} a={60} b={70}>crypto</Mark></W> <W f={f} at={24}>in</W>
        </Line>
      </div>
      <Box cx={540.5} cy={541.5} w={w} h={h} bg={interpolateColors(morph, [0, 1], [Y2, Y1])} glowA={0.8 * (1 - morph)} wipe={boxIn}>
        <span style={{font: HEAD, letterSpacing: -1.6, color: INK, textShadow: glow, opacity: boxText * e(f, 76, 84), filter: `blur(${(1 - e(f, 76, 88)) * 12}px)`,
          whiteSpace: 'nowrap'}}>one account?</span>
        {caret && <div style={{position: 'absolute', left: 22, top: 14, bottom: 14, width: 4, background: INK}} />}
      </Box>
    </Paper>
  );
};

// ---------- burst ----------
const Burst: React.FC<{f: number}> = ({f}) => {
  const k = Math.min(N_PLATES - 1, Math.floor(f / 3)), sub = f % 3;
  return (
    <AbsoluteFill style={{background: INK}}>
      <Img src={staticFile(`textcut/b${String(k + 1).padStart(2, '0')}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%',
        transform: `scale(${1.06 - sub * 0.02})`}} />
      <div style={{position: 'absolute', left: 382, top: 496, width: 318, height: 94, boxShadow: '0 18px 40px rgba(0,0,0,0.35)'}} />
      <Box cx={540.5} cy={542.5} w={318} h={94} bg={Y2}>
        <span style={{font: FONTS[k % FONTS.length], color: INK, whiteSpace: 'nowrap', lineHeight: 1}}>Hotcoin</span>
      </Box>
      <Grain o={0.2} />
    </AbsoluteFill>
  );
};

// ---------- answer ----------
const Answer: React.FC<{f: number}> = ({f}) => {
  const clear = e(f, 0, 16, IO);           // their page text fades into clean paper, box stays
  const swap = e(f, 12, 18);
  const lime = e(f, 36, 46, IO);           // lime highlighter re-swipes over the yellow
  const rise = e(f, 24, 46, IO);
  const url = e(f, 92, 108), logo = e(f, 96, 116);
  const bx = 382, by = 496, bw = 318, bh = 94;
  const cy = lerp(by + bh / 2, 420, rise);
  return (
    <AbsoluteFill>
      <Img src={staticFile('textcut/last.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 1 - e(f, 18, 22)}} />
      <div style={{position: 'absolute', inset: 0, opacity: clear,
        clipPath: f < 20 ? `polygon(evenodd, 0 0, 1080px 0, 1080px 1080px, 0 1080px, 0 0, ${bx}px ${by}px, ${bx + bw}px ${by}px, ${bx + bw}px ${by + bh}px, ${bx}px ${by + bh}px, ${bx}px ${by}px)` : undefined}}>
        <Paper f={f}>
          <Img src={staticFile('brand/logo-official-black.png')} style={{position: 'absolute', left: 540 - 110, top: 120, width: 220, opacity: logo,
            filter: `blur(${(1 - logo) * 10}px)`}} />
          <Line y={566} p={1}><Words f={f} at={50} text="Stocks, gold and crypto." /></Line>
          <Line y={644} p={1}><W f={f} at={62}><Mark f={f} a={84} b={9999} color={LIME}>One account.</Mark></W></Line>
          <div style={{position: 'absolute', left: 0, right: 0, top: 730, textAlign: 'center', font: `700 30px "JetBrains Mono"`, letterSpacing: 4, color: INK,
            opacity: url, transform: `translateY(${(1 - url) * 10}px)`}}>hotcoin.com</div>
        </Paper>
      </div>
      {f >= 12 && (
        <div style={{opacity: swap}}>
          <Box cx={bx + bw / 2} cy={cy} w={bw} h={bh} bg={Y2} glowA={0.4}>
            <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${lime * 100}%`, background: LIME, boxShadow: `0 0 ${40 * lime}px ${LIME}aa`}} />
            <span style={{position: 'relative', font: `800 62px "Inter Tight"`, letterSpacing: -1.5, color: INK, textShadow: glow, whiteSpace: 'nowrap'}}>Hotcoin.</span>
          </Box>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const TextCutUnveil: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const video = {position: 'absolute', inset: 0, width: '100%', height: '100%'} as const;
  return (
    <AbsoluteFill style={{background: INK}}>
      {f < S_CUT1 && <Question f={f} />}
      <Sequence from={S_CUT1} durationInFrames={CUT1}><OffthreadVideo src={staticFile('textcut/cut.mp4')} muted style={video} /></Sequence>
      {f >= S_BURST && f < S_HOLD && <Burst f={f - S_BURST} />}
      <Sequence from={S_HOLD} durationInFrames={HOLD}><OffthreadVideo src={staticFile('textcut/cut.mp4')} trimBefore={CUT1} muted style={video} /></Sequence>
      {f >= S_OUTRO && <Answer f={f - S_OUTRO} />}
      <Audio src={staticFile('textcut/mix.wav')} />
    </AbsoluteFill>
  );
};
