// "Hotcoin Wrapped 2026" teaser, 9:16 story cover, 5.5 s @60. Inspired by the year-end "Wrapped" story-cover format
// (story bars, big brand mark, two-line title), built in Hotcoin's own look: ink canvas, lime accents, the official
// symbol file, and glass product tickets (Spot, Futures, TradFi, Earn) sliding in from the corner. No claims, no numbers:
// it only announces that a recap is coming. Silent by design (story covers autoplay muted).
// Still: npx remotion still src/index.ts Wrapped26 out/w.png --frame=200 --scale=2
import '@fontsource/inter-tight/800.css';
import '@fontsource/inter-tight/900.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';

export const W26_FPS = 60;
export const W26_DURATION = 330;
const INK = '#07090A', LIME = '#B8F26A', GREEN = '#7EC25A', WHITE = '#F5F7F2';
const SANS = '"Inter Tight", sans-serif', MONO = '"JetBrains Mono", monospace';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const e = (f: number, a: number, b: number, ez = OUT) => interpolate(f, [a, b], [0, 1], {...cl, easing: ez});
const sp = (f: number, d = 14, s = 120) => spring({frame: f, fps: W26_FPS, config: {damping: d, stiffness: s}});

const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['900 170px "Inter Tight"', '800 40px "Inter Tight"', '700 22px "JetBrains Mono"'].map((s) => document.fonts.load(s)))
      .then(() => setTimeout(() => continueRender(h), 100));
  }, [h]);
};

// word that sharpens in from a blur
const Blur: React.FC<{f: number; at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({f, at, children, style}) => {
  const p = e(f, at, at + 34);
  return <div style={{opacity: p, filter: `blur(${(1 - p) * 22}px)`, transform: `translateY(${(1 - p) * 40}px)`, ...style}}>{children}</div>;
};

const TICKETS = [
  {label: 'SPOT', bg: `linear-gradient(135deg, ${LIME}, #9fdc4f)`, fg: INK, at: 70},
  {label: 'FUTURES', bg: `linear-gradient(135deg, ${GREEN}, #4f9a35)`, fg: INK, at: 84},
  {label: 'TRADFI', bg: 'linear-gradient(135deg, rgba(255,255,255,.95), rgba(220,230,215,.85))', fg: INK, at: 98},
  {label: 'EARN', bg: 'linear-gradient(135deg, #1d2a17, #0f160c)', fg: LIME, at: 112},
];

export const Wrapped26: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const mark = sp(f - 4, 12, 90);
  const lineP = e(f, 120, 170);
  return (
    <AbsoluteFill style={{background: INK, fontFamily: SANS, color: WHITE, overflow: 'hidden'}}>
      {/* glow + grain */}
      <AbsoluteFill style={{background: 'radial-gradient(900px 900px at 10% 40%, rgba(184,242,106,0.16), rgba(184,242,106,0) 70%), radial-gradient(700px 700px at 100% 0%, rgba(126,194,90,0.18), rgba(126,194,90,0) 70%)'}} />
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('grain.png')})`, backgroundSize: '384px 384px', mixBlendMode: 'overlay', opacity: 0.35}} />

      {/* story bars */}
      <div style={{position: 'absolute', left: 40, right: 40, top: 46, display: 'flex', gap: 10}}>
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{flex: 1, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.22)', overflow: 'hidden'}}>
          {i === 0 && <div style={{width: `${interpolate(f, [0, W26_DURATION], [4, 100], cl)}%`, height: '100%', background: WHITE}} />}
        </div>)}
      </div>
      <Img src={staticFile('brand/logo-official-white.png')} style={{position: 'absolute', left: 64, top: 94, height: 34}} />

      {/* product tickets sliding in from the top-right corner */}
      {TICKETS.map((t, i) => {
        const p = sp(f - t.at, 15, 110);
        const float = Math.sin((f + i * 37) / 46) * 6;
        const x = 600 + i * 70 + (1 - p) * 520, y = 150 + i * 118 + (1 - p) * -260 + float;
        return <div key={t.label} style={{position: 'absolute', left: x, top: y, width: 420, height: 150, borderRadius: 30, background: t.bg,
          transform: `rotate(-24deg)`, boxShadow: '0 30px 60px rgba(0,0,0,0.45), inset 0 2px 0 rgba(255,255,255,0.35)', border: '1.5px solid rgba(255,255,255,0.18)',
          display: 'flex', alignItems: 'center', padding: '0 40px'}}>
          <span style={{font: `700 30px ${MONO}`, letterSpacing: 6, color: t.fg}}>{t.label}</span>
        </div>;
      })}

      {/* the mark */}
      <Img src={staticFile('brand/symbol-lime-dot.svg')} style={{position: 'absolute', left: 64, top: 620, width: 420, height: 420,
        transform: `scale(${0.82 + 0.18 * mark}) rotate(${(1 - mark) * -12}deg)`, transformOrigin: '30% 70%', opacity: interpolate(f, [0, 14], [0.75, 1], cl)}} />

      {/* title */}
      <div style={{position: 'absolute', left: 64, right: 64, top: 1150}}>
        <Blur f={f} at={18} style={{font: `700 24px ${MONO}`, letterSpacing: 6, color: LIME}}>HOTCOIN · 2026</Blur>
        <Blur f={f} at={30} style={{font: `900 180px/0.92 ${SANS}`, letterSpacing: -8, marginTop: 26}}>Hotcoin</Blur>
        <Blur f={f} at={52} style={{font: `900 180px/0.92 ${SANS}`, letterSpacing: -8, color: LIME}}>Wrapped</Blur>
        <div style={{height: 2, background: 'rgba(255,255,255,0.28)', marginTop: 46, width: `${lineP * 100}%`}} />
        <Blur f={f} at={150} style={{font: `800 44px ${SANS}`, letterSpacing: -1, marginTop: 34, color: 'rgba(245,247,242,0.78)'}}>Twelve months. One recap.</Blur>
        <Blur f={f} at={172} style={{font: `800 44px ${SANS}`, letterSpacing: -1, marginTop: 6}}>Coming soon.</Blur>
      </div>
    </AbsoluteFill>
  );
};
