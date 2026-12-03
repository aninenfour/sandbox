// "Text cut unveil": wraps the team's own text match cut (public/textcut/cut.mp4, 1080x1080, 30 fps, 144 frames) in a
// clean keynote-style open and close, with a burst of real market photos in the middle at the cut's fastest pace.
//   Intro   (75f)  ink screen, a single highlight bar draws in at the exact spot and size of the cut's first box.
//   Cut 1   (119f) the team's cards 0..118 (accelerating cuts).
//   Burst   (33f)  11 Unsplash photos, 3 frames each, same highlight box in the same place, the word changes font per photo.
//   Hold    (25f)  the team's final card "Report: Hotcoin did it again".
//   Outro   (135f) everything but the box fades to ink, the box turns lime, folds into a line, official logo + tagline.
// Box geometry measured from the cut: first card box x 386..695, y 506..577 (#E3CF33); final card box x 382..699,
// y 496..589 (#E6D452). Photos: Unsplash licence, credits in FOOTAGE_CREDITS.md (no identifiable faces).
// Sound: scripts/make-textcut-audio.py -> public/textcut/mix.wav. Assets in public/textcut are gitignored.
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
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, interpolateColors, staticFile, useCurrentFrame} from 'remotion';

export const TC_FPS = 30;
const INTRO = 75, CUT1 = 119, BURST = 33, HOLD = 25, OUTRO = 135;
const S_CUT1 = INTRO, S_BURST = S_CUT1 + CUT1, S_HOLD = S_BURST + BURST, S_OUTRO = S_HOLD + HOLD;
export const TC_DURATION = S_OUTRO + OUTRO;

const INK = '#07090A', LIME = '#B8F26A', WHITE = '#F5F7F2';
const Y1 = '#E3CF33', Y2 = '#E6D452';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const IO = Easing.bezier(0.65, 0, 0.35, 1);
const e = (f: number, a: number, b: number, ez = OUT) => interpolate(f, [a, b], [0, 1], {...cl, easing: ez});
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const PHOTOS = ['p07', 'p08', 'p01', 'p02', 'p04', 'p05', 'p09', 'p11', 'p03', 'p12', 'p06'];
const FONTS = [
  `800 60px "Inter Tight"`, `400 64px "Anton"`, `700 50px "JetBrains Mono"`, `400 74px "Instrument Serif"`, `800 44px "Unbounded"`,
  `400 52px "Archivo Black"`, `700 64px "Oswald"`, `700 52px "IBM Plex Mono"`, `800 52px "Montserrat"`, `400 74px "Instrument Serif"`, `900 60px "Inter Tight"`,
];

const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([...FONTS, '700 30px "JetBrains Mono"', '800 54px "Inter Tight"'].map((s) => document.fonts.load(s)))
      .then(() => setTimeout(() => continueRender(h), 100));
  }, [h]);
};

const Grain: React.FC<{o?: number}> = ({o = 0.22}) => (
  <AbsoluteFill style={{backgroundImage: `url(${staticFile('grain.png')})`, backgroundSize: '384px 384px', mixBlendMode: 'overlay', opacity: o, pointerEvents: 'none'}} />
);

// a box given by its centre and size
const Box: React.FC<{cx: number; cy: number; w: number; h: number; bg: string; glow?: number; children?: React.ReactNode}> = ({cx, cy, w, h, bg, glow = 0, children}) => (
  <div style={{position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, background: bg, display: 'flex', alignItems: 'center',
    justifyContent: 'center', overflow: 'hidden', boxShadow: glow ? `0 0 ${60 * glow}px rgba(184,242,106,${0.35 * glow})` : undefined}}>{children}</div>
);

const Intro: React.FC<{f: number}> = ({f}) => {
  const wP = e(f, 0, 26), hP = e(f, 22, 42, IO), tP = e(f, 36, 58);
  const w = lerp(40, 310, wP), h = lerp(2, 72, hP);
  return (
    <AbsoluteFill style={{background: INK}}>
      <AbsoluteFill style={{background: `radial-gradient(520px 340px at 50% 50%, rgba(227,207,51,${0.06 + 0.06 * hP}), rgba(7,9,10,0) 70%)`}} />
      <Box cx={540.5} cy={541.5} w={w} h={h} bg={Y1}>
        <span style={{font: `800 56px "Inter Tight"`, letterSpacing: -1.5, color: INK, opacity: tP, filter: `blur(${(1 - tP) * 10}px)`,
          transform: `translateY(${(1 - tP) * 8}px)`, whiteSpace: 'nowrap'}}>Hotcoin</span>
      </Box>
      <Grain />
    </AbsoluteFill>
  );
};

const Burst: React.FC<{f: number}> = ({f}) => {
  const k = Math.min(PHOTOS.length - 1, Math.floor(f / 3)), sub = f % 3;
  return (
    <AbsoluteFill style={{background: INK}}>
      <Img src={staticFile(`textcut/${PHOTOS[k]}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
        transform: `scale(${1.07 - sub * 0.02})`, filter: 'saturate(0.9) contrast(1.05)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(640px 420px at 50% 50%, rgba(7,9,10,0.5), rgba(7,9,10,0.22) 80%)'}} />
      <Box cx={540.5} cy={542.5} w={318} h={94} bg={Y2}>
        <span style={{font: FONTS[k], color: INK, whiteSpace: 'nowrap', lineHeight: 1}}>Hotcoin</span>
      </Box>
      <Grain o={0.18} />
    </AbsoluteFill>
  );
};

const Outro: React.FC<{f: number}> = ({f}) => {
  const fade = e(f, 0, 18, IO);            // paper -> ink around the box
  const swap = e(f, 12, 22);               // our clean box on top of theirs
  const lime = e(f, 22, 42, IO);
  const fold = e(f, 46, 60, IO);           // box folds into a line
  const line = e(f, 58, 76);               // line widens and fades
  const logo = e(f, 60, 84);
  const tag = e(f, 78, 100);
  const url = e(f, 90, 110);
  const bx = 382, by = 496, bw = 318, bh = 94;
  const color = interpolateColors(lime, [0, 1], [Y2, LIME]);
  const boxH = lerp(bh, 3, fold), boxW = lerp(bw, 560, line);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Img src={staticFile('textcut/last.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', filter: `blur(${fade * 6}px)`, opacity: 1 - e(f, 22, 28)}} />
      {/* ink everywhere except the box */}
      <div style={{position: 'absolute', inset: 0, background: INK, opacity: fade,
        clipPath: `polygon(evenodd, 0 0, 1080px 0, 1080px 1080px, 0 1080px, 0 0, ${bx}px ${by}px, ${bx + bw}px ${by}px, ${bx + bw}px ${by + bh}px, ${bx}px ${by + bh}px, ${bx}px ${by}px)`}} />
      <AbsoluteFill style={{background: `radial-gradient(600px 400px at 50% 48%, rgba(184,242,106,${0.1 * lime * (1 - line * 0.4)}), rgba(7,9,10,0) 70%)`}} />
      {f >= 12 && (
        <div style={{opacity: swap * (1 - line)}}>
          <Box cx={bx + bw / 2} cy={by + bh / 2} w={boxW} h={boxH} bg={color} glow={lime}>
            <span style={{font: `800 62px "Inter Tight"`, letterSpacing: -1.5, color: INK, whiteSpace: 'nowrap', opacity: 1 - e(f, 44, 52)}}>Hotcoin</span>
          </Box>
        </div>
      )}
      <Img src={staticFile('brand/logo-official-white.png')} style={{position: 'absolute', left: 540 - 225, top: 440, width: 450,
        opacity: logo, filter: `blur(${(1 - logo) * 16}px)`, transform: `scale(${0.94 + 0.06 * logo})`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 600, textAlign: 'center', font: `800 54px "Inter Tight"`, letterSpacing: -1.5, color: WHITE,
        opacity: tag, filter: `blur(${(1 - tag) * 12}px)`, transform: `translateY(${(1 - tag) * 14}px)`}}>
        One account. <span style={{color: LIME}}>Every market.</span>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 690, textAlign: 'center', font: `700 30px "JetBrains Mono"`, letterSpacing: 4, color: LIME,
        opacity: url, transform: `translateY(${(1 - url) * 10}px)`}}>hotcoin.com</div>
      <Grain o={0.2} />
    </AbsoluteFill>
  );
};

export const TextCutUnveil: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const video = {position: 'absolute', inset: 0, width: '100%', height: '100%'} as const;
  return (
    <AbsoluteFill style={{background: INK}}>
      {f < S_CUT1 && <Intro f={f} />}
      <Sequence from={S_CUT1} durationInFrames={CUT1}><OffthreadVideo src={staticFile('textcut/cut.mp4')} muted style={video} /></Sequence>
      {f >= S_BURST && f < S_HOLD && <Burst f={f - S_BURST} />}
      <Sequence from={S_HOLD} durationInFrames={HOLD}><OffthreadVideo src={staticFile('textcut/cut.mp4')} trimBefore={CUT1} muted style={video} /></Sequence>
      {f >= S_OUTRO && <Outro f={f - S_OUTRO} />}
      <Audio src={staticFile('textcut/mix.wav')} />
    </AbsoluteFill>
  );
};
