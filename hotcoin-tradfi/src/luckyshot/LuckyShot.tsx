// Hotcoin 9th Anniversary · Lucky Draw "Shoot to Win" invite (1080 x 1350, 30 fps).
// Redraws the campaign's penalty-shot game in a clean layout: the ball sits on the spot and the Shoot Now button sits below it (no overlap).
// Facts (checked Dec 8, 2026):
//   - Prize list and labels: the user's screen recording of hotcoin.com/en_US/campaign/anniversary9 (Lucky Draw tab), Dec 8 2026.
//   - "All three grand prizes are in the Lucky Draw prize pool. Limited quantities; first come, first served." and "Only 1"
//     per grand prize: campaign page i18n strings (hotcoinWeb_v1022_AllThreePrizesAre, hotcoinWeb_v1022_LimitedTo1Item).
//   - Shot tasks (1 shot each): Register, KYC, first deposit >= 50 USDT, first futures trade volume >= 10,000 USDT: user's site screenshot.
// Art: Hotcoin's own campaign files from hotcoin.com/_next/static/media (goal, ball, prize-porsche/rolex/btc, icon-open-ticket/trial/spot);
//   umbrella and gift box cropped from the recording; SHIB/PEPE/BONK logos from CoinGecko.
// Sound: scripts/make-luckyshot-sfx.py -> public/luckyshot/beat.wav (real CC0 Freesound recordings, timeline mirrored there).
// Languages: en / pt / vi / zh. Prize and task wording follows the campaign page's own pt_PT, vi_VN and zh_CN strings where they read naturally
//   (e.g. 合约仓位券, 合约体验金, 开始射门, 限量 1 份, Vale de Posição de Futuros, Chute para Ganhar). Chinese uses Noto Sans SC (public/fonts, Google Fonts).
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';

const INK = '#07090A', LIME = '#B8F26A', GREEN = '#7EC25A', WHITE = '#F5F7F2';
const SANS = '"Inter Tight", sans-serif', MONO = '"JetBrains Mono", monospace', SERIF = '"Instrument Serif", serif';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ip = (f: number, a: number[], b: number[]) => interpolate(f, a, b, cl);
const c01 = (x: number) => Math.max(0, Math.min(1, x));
const io = (x: number) => {x = c01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;};
const out = (x: number) => 1 - Math.pow(1 - c01(x), 4);
const back = (x: number) => {x = c01(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);};
const S = (p: string) => staticFile(`luckyshot/${p}`);

// timeline (frames @30fps) — mirrored in scripts/make-luckyshot-beat.py
export const TL = {spin1: 84, r1: 128, r1e: 146, r2: 190, r2e: 208, spin2: 262, spin2e: 330, press: 338, kick: 346, hit: 366,
  tasks: 400, cta: 540, end: 660};
export const LUCKY_DURATION = TL.end;

type Art = {src: string; fit: 'cover' | 'contain' | 'coin' | 'crop'; pad?: number};
type Prize = {t: string; s: string; art: Art; grand?: boolean};
export type Lang = 'en' | 'pt' | 'vi' | 'zh';
const ART: Art[] = [
  {src: 'site/prize-porsche.png', fit: 'cover'}, {src: 'site/prize-rolex.png', fit: 'contain', pad: 14}, {src: 'site/prize-btc.png', fit: 'contain', pad: 18},
  {src: 'site/icon-open-ticket.png', fit: 'contain', pad: 16}, {src: 'site/icon-trial.png', fit: 'contain', pad: 14}, {src: 'site/icon-spot.png', fit: 'contain', pad: 22},
  {src: 'umbrella.png', fit: 'crop'}, {src: 'giftbox.png', fit: 'crop'},
  {src: 'cg-shiba-inu.png', fit: 'coin'}, {src: 'cg-pepe.png', fit: 'coin'}, {src: 'cg-bonk.png', fit: 'coin'},
  {src: 'site/icon-open-ticket.png', fit: 'contain', pad: 16}, {src: 'site/icon-open-ticket.png', fit: 'contain', pad: 16}, {src: 'site/icon-open-ticket.png', fit: 'contain', pad: 16},
  {src: 'site/icon-spot.png', fit: 'contain', pad: 22},
];
type Copy = {prizes: [string, string][]; only1: string; btn: string; kicker: string; pill: string; link: string;
  h1: [string, string, string, string]; h2: [string, string, string, string, string, string];
  tKicker: string; tTitle: [string, string]; tasks: [string, string][]; plus1: string; count: (n: number) => [string, string]};
const COPY: Record<Lang, Copy> = {
  en: {
    prizes: [['Porsche 911', 'Carrera GTS'], ['Rolex', 'Datejust 41'], ['1 BTC', 'Spot Token'], ['500 USDT', 'Futures Position Voucher'], ['200 USDT', 'Futures Trial Fund'],
      ['500 USDT', 'Spot Token'], ['9th Umbrella', 'Hotcoin merch'], ['Christmas Gift Box', 'Hotcoin merch'], ['30,000 SHIB', 'Spot Token'], ['20,000 PEPE', 'Spot Token'],
      ['5,000 BONK', 'Spot Token'], ['100 USDT', 'Futures Position Voucher'], ['50 USDT', 'Futures Position Voucher'], ['20 USDT', 'Futures Position Voucher'], ['100 USDT', 'Spot Token']],
    only1: 'ONLY 1', btn: 'Shoot Now', kicker: '9TH ANNIVERSARY · LUCKY DRAW', pill: '3 GRAND PRIZES · ONLY 1 OF EACH', link: 'hotcoin.com/en_US/campaign/anniversary9',
    h1: ['Take your shot at', 'Plus vouchers,', 'One kick.', 'Your shot is'],
    h2: ['a Porsche 911', 'a Rolex Datejust', 'one whole BTC', 'tokens & merch', 'GOAL!', 'waiting.'],
    tKicker: 'LUCKY DRAW · SHOOT TO WIN', tTitle: ['Unlock', 'more shots'],
    tasks: [['Register', 'Sign up on Hotcoin'], ['Complete KYC', 'Verify your identity'], ['First deposit', '50 USDT or more'], ['First futures trade', 'Volume of 10,000 USDT or more']],
    plus1: '+1 SHOT', count: (n) => [String(n), ' shots to take'],
  },
  pt: {
    prizes: [['Porsche 911', 'Carrera GTS'], ['Rolex', 'Datejust 41'], ['1 BTC', 'Token Spot'], ['500 USDT', 'Vale de Posição de Futuros'], ['200 USDT', 'Fundo de Teste de Futuros'],
      ['500 USDT', 'Token Spot'], ['Guarda-chuva 9 anos', 'Brinde Hotcoin'], ['Caixa de Natal', 'Brinde Hotcoin'], ['30.000 SHIB', 'Token Spot'], ['20.000 PEPE', 'Token Spot'],
      ['5.000 BONK', 'Token Spot'], ['100 USDT', 'Vale de Posição de Futuros'], ['50 USDT', 'Vale de Posição de Futuros'], ['20 USDT', 'Vale de Posição de Futuros'], ['100 USDT', 'Token Spot']],
    only1: 'APENAS 1', btn: 'Chutar agora', kicker: '9º ANIVERSÁRIO · SORTEIO', pill: '3 GRANDES PRÊMIOS · APENAS 1 DE CADA', link: 'hotcoin.com/pt_PT/campaign/anniversary9',
    h1: ['Chute para ganhar', 'E ainda vales,', 'Um chute.', 'Seu chute'],
    h2: ['um Porsche 911', 'um Rolex Datejust', '1 BTC inteiro', 'tokens e brindes', 'GOL!', 'está esperando.'],
    tKicker: 'SORTEIO · CHUTE PARA GANHAR', tTitle: ['Desbloqueie', 'mais chutes'],
    tasks: [['Cadastre-se', 'Crie sua conta na Hotcoin'], ['Conclua o KYC', 'Verifique sua identidade'], ['Primeiro depósito', '50 USDT ou mais'], ['Primeiro trade de futuros', 'Volume de 10.000 USDT ou mais']],
    plus1: '+1 CHUTE', count: (n) => [String(n), n === 1 ? ' chute para usar' : ' chutes para usar'],
  },
  vi: {
    prizes: [['Porsche 911', 'Carrera GTS'], ['Rolex', 'Datejust 41'], ['1 BTC', 'Token Spot'], ['500 USDT', 'Phiếu vị thế Futures'], ['200 USDT', 'Quỹ thử nghiệm Futures'],
      ['500 USDT', 'Token Spot'], ['Ô kỷ niệm 9 năm', 'Quà Hotcoin'], ['Hộp quà Giáng sinh', 'Quà Hotcoin'], ['30.000 SHIB', 'Token Spot'], ['20.000 PEPE', 'Token Spot'],
      ['5.000 BONK', 'Token Spot'], ['100 USDT', 'Phiếu vị thế Futures'], ['50 USDT', 'Phiếu vị thế Futures'], ['20 USDT', 'Phiếu vị thế Futures'], ['100 USDT', 'Token Spot']],
    only1: 'CHỈ 1', btn: 'Sút ngay', kicker: 'KỶ NIỆM 9 NĂM · RÚT THĂM MAY MẮN', pill: '3 GIẢI LỚN · MỖI GIẢI CHỈ 1', link: 'hotcoin.com/vi_VN/campaign/anniversary9',
    h1: ['Sút để thắng', 'Thêm phiếu thưởng,', 'Một cú sút.', 'Lượt sút của bạn'],
    h2: ['Porsche 911', 'Rolex Datejust', 'trọn 1 BTC', 'token và quà tặng', 'VÀO!', 'đang chờ.'],
    tKicker: 'RÚT THĂM MAY MẮN · SÚT ĐỂ THẮNG', tTitle: ['Mở khóa', 'thêm lượt sút'],
    tasks: [['Đăng ký', 'Tạo tài khoản Hotcoin'], ['Hoàn tất KYC', 'Xác minh danh tính'], ['Nạp tiền lần đầu', 'Từ 50 USDT trở lên'], ['Giao dịch Futures đầu tiên', 'Khối lượng từ 10.000 USDT']],
    plus1: '+1 LƯỢT', count: (n) => [String(n), ' lượt sút'],
  },
  zh: {
    prizes: [['保时捷 911', 'Carrera GTS'], ['劳力士', 'Datejust 41'], ['1 BTC', '现货代币'], ['500 USDT', '合约仓位券'], ['200 USDT', '合约体验金'],
      ['500 USDT', '现货代币'], ['9周年雨伞', 'Hotcoin 周边'], ['圣诞礼盒', 'Hotcoin 周边'], ['30,000 SHIB', '现货代币'], ['20,000 PEPE', '现货代币'],
      ['5,000 BONK', '现货代币'], ['100 USDT', '合约仓位券'], ['50 USDT', '合约仓位券'], ['20 USDT', '合约仓位券'], ['100 USDT', '现货代币']],
    only1: '限量 1 份', btn: '开始射门', kicker: '九周年 · 幸运抽奖', pill: '三大重磅奖品 · 各限量 1 份', link: 'hotcoinv5.com/zh_CN/campaign/anniversary9',
    h1: ['射门赢取', '更有合约券、', '一脚射门', '你的射门机会'],
    h2: ['保时捷 911', '劳力士 Datejust', '整整 1 BTC', '代币与周边', '进球！', '等你来！'],
    tKicker: '幸运抽奖 · 射门赢取', tTitle: ['获得更多', '射门次数'],
    tasks: [['注册', '注册 Hotcoin 账户'], ['完成 KYC', '完成身份认证'], ['首次充值', '充值 ≥ 50 USDT'], ['首笔合约交易', '交易量 ≥ 10,000 USDT']],
    plus1: '+1 次', count: (n) => [String(n), ' 次射门机会'],
  },
};
const FONTS: Record<Lang, {sans: string; accent: React.CSSProperties; mono: string}> = {
  en: {sans: SANS, accent: {fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400}, mono: MONO},
  pt: {sans: SANS, accent: {fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400}, mono: MONO},
  vi: {sans: SANS, accent: {fontFamily: SANS, fontStyle: 'italic', fontWeight: 800, letterSpacing: '-0.03em'}, mono: MONO},
  zh: {sans: '"Inter Tight", NotoSC, sans-serif', accent: {fontFamily: '"Inter Tight", NotoSC, sans-serif', fontWeight: 900}, mono: '"JetBrains Mono", NotoSC, monospace'},
};
const N = ART.length;
let C: Copy = COPY.en, F = FONTS.en; // set per render by LuckyShot
const prize = (i: number): Prize => ({t: C.prizes[i][0], s: C.prizes[i][1], art: ART[i], grand: i < 3});

// carousel position (float index into P)
export const pAt = (f: number) => {
  if (f < TL.spin1) return -14 + 14 * out(f / TL.spin1);
  if (f < TL.r1) return 0;
  if (f < TL.r1e) return io((f - TL.r1) / (TL.r1e - TL.r1));
  if (f < TL.r2) return 1;
  if (f < TL.r2e) return 1 + io((f - TL.r2) / (TL.r2e - TL.r2));
  if (f < TL.spin2) return 2;
  if (f < TL.spin2e) return 2 + 10 * io((f - TL.spin2) / (TL.spin2e - TL.spin2));
  if (f < TL.cta) return 12;
  return 12 + (f - TL.cta) / 40; // slow drift in the finale
};

// layout
const GOAL_IMG = {w: 1400, h: 1025, left: -160, top: 325};
const CARD = {w: 282, h: 372, cx: 540, cy: 858};
const BALL = {x: 540, y: 1146, r: 74};
const BTN = {w: 452, h: 88, y: 1240};

const ArtBox: React.FC<{art: Art; w: number; h: number}> = ({art, w, h}) => {
  const base: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%'};
  let inner: React.ReactNode;
  if (art.fit === 'cover') inner = <Img src={S(art.src)} style={{...base, objectFit: 'cover', objectPosition: '30% 50%', transform: 'scale(1.35)', transformOrigin: '22% 58%'}} />;
  else if (art.fit === 'crop') inner = <Img src={S(art.src)} style={{...base, objectFit: 'cover', WebkitMaskImage: 'radial-gradient(ellipse 72% 72% at 50% 50%, #000 62%, transparent 100%)'}} />;
  else if (art.fit === 'coin') inner = (
    <div style={{...base, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Img src={S(art.src)} style={{width: h * 0.62, height: h * 0.62, borderRadius: '50%', boxShadow: '0 14px 30px rgba(0,0,0,.55), 0 0 0 5px rgba(255,255,255,.9)'}} />
    </div>
  );
  else inner = <Img src={S(art.src)} style={{...base, objectFit: 'contain', padding: art.pad ?? 12, boxSizing: 'border-box', filter: 'drop-shadow(0 12px 18px rgba(0,0,0,.55))'}} />;
  return (
    <div style={{position: 'relative', width: w, height: h, borderRadius: 24, overflow: 'hidden',
      background: 'radial-gradient(circle at 50% 38%, #34531D 0%, #253A14 62%, #1C2D0F 100%)',
      boxShadow: `inset 0 0 0 3px ${LIME}, 0 0 22px rgba(184,242,106,.35)`}}>
      {inner}
      <div style={{position: 'absolute', inset: 0, borderRadius: 24, boxShadow: `inset 0 0 0 3px ${LIME}`}} />
    </div>
  );
};

const Card: React.FC<{p: Prize; glow: number}> = ({p, glow}) => (
  <div style={{width: CARD.w, height: CARD.h, borderRadius: 30, padding: 16, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center',
    background: 'linear-gradient(170deg, #1A1F1C 0%, #0D100E 60%, #0A0C0B 100%)',
    boxShadow: `0 24px 50px rgba(0,0,0,.6), inset 0 0 0 1.5px rgba(184,242,106,${0.18 + glow * 0.6}), 0 0 ${glow * 60}px rgba(184,242,106,${glow * 0.55})`}}>
    <ArtBox art={p.art} w={CARD.w - 32} h={210} />
    <div style={{marginTop: 18, fontFamily: F.sans, fontWeight: 800, fontSize: p.t.length > 13 ? 27 : 36, lineHeight: 1.05, color: WHITE, textAlign: 'center', letterSpacing: '-0.01em'}}>{p.t}</div>
    <div style={{marginTop: 8, fontFamily: F.sans, fontWeight: 600, fontSize: 19, lineHeight: 1.15, color: 'rgba(245,247,242,.55)', textAlign: 'center'}}>{p.s}</div>
    {p.grand && (
      <div style={{position: 'absolute', top: 26, right: 26, fontFamily: F.mono, fontWeight: 700, fontSize: 15, letterSpacing: '0.12em', color: INK, background: LIME,
        padding: '6px 10px', borderRadius: 8, boxShadow: '0 6px 14px rgba(0,0,0,.4)'}}>{C.only1}</div>
    )}
  </div>
);

const Carousel: React.FC<{f: number; pop: number; glow: number}> = ({f, pop, glow}) => {
  const p = pAt(f);
  const items = [] as {i: number; d: number}[];
  for (let i = 0; i < N; i++) {
    let d = i - p; d = ((d % N) + N + N / 2) % N - N / 2;
    if (Math.abs(d) < 2.6) items.push({i, d});
  }
  items.sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
  return (
    <>
      {items.map(({i, d}) => {
        const a = Math.abs(d), sg = Math.sign(d);
        const x = sg * (a <= 1 ? 262 * a : 262 + 190 * (a - 1));
        const sc = (1 - 0.21 * Math.min(a, 1) - 0.16 * Math.max(0, a - 1)) * (a < 0.5 ? 1 + pop * 0.09 : 1);
        const op = c01((2.45 - a) / 0.55);
        return (
          <div key={i} style={{position: 'absolute', left: CARD.cx - CARD.w / 2, top: CARD.cy - CARD.h / 2, opacity: op,
            transform: `translateX(${x}px) translateY(${a * 14}px) scale(${sc})`, filter: a > 0.6 ? `brightness(${1 - 0.22 * Math.min(1, a - 0.6)})` : undefined}}>
            <Card p={prize(i)} glow={a < 0.5 ? glow * (1 - a * 2) : 0} />
          </div>
        );
      })}
    </>
  );
};

const Ball: React.FC<{f: number}> = ({f}) => {
  let x = BALL.x, y = BALL.y, s = 1, rot = 0, op = 1, blur = 0;
  if (f >= TL.kick && f < TL.cta) {
    const t = c01((f - TL.kick) / (TL.hit - TL.kick));
    const e = t * t * (3 - 2 * t);
    y = BALL.y + (CARD.cy - BALL.y) * e - Math.sin(Math.PI * t) * 140;
    s = 1 - 0.7 * e; rot = 720 * e; blur = Math.sin(Math.PI * t) * 3;
    op = f < TL.hit ? 1 : 0;
  } else if (f < TL.kick) {
    y = BALL.y - Math.abs(Math.sin(f / 11)) * 4;
    rot = f * 0.6;
    if (f >= TL.press) s = 1 - 0.03 * Math.sin(Math.PI * c01((f - TL.press) / (TL.kick - TL.press)));
  } else {
    const t = out((f - TL.cta - 6) / 18);
    op = t; s = 0.6 + 0.4 * back((f - TL.cta - 6) / 18);
    y = BALL.y - Math.abs(Math.sin(f / 11)) * 4; rot = f * 0.6;
  }
  const r = BALL.r * s;
  return (
    <>
      {/* shadow on the grass */}
      <div style={{position: 'absolute', left: BALL.x - 78, top: BALL.y + BALL.r - 22, width: 156, height: 34, borderRadius: '50%',
        background: 'radial-gradient(ellipse, rgba(0,0,0,.55), transparent 70%)', opacity: f >= TL.kick && f < TL.cta ? Math.max(0, 1 - (f - TL.kick) / 8) : op}} />
      {/* trail */}
      {f >= TL.kick && f < TL.hit && [0.08, 0.16, 0.24].map((k, j) => {
        const t = c01((f - TL.kick) / (TL.hit - TL.kick) - k);
        const e = t * t * (3 - 2 * t);
        const yy = BALL.y + (CARD.cy - BALL.y) * e - Math.sin(Math.PI * t) * 140, rr = BALL.r * (1 - 0.7 * e);
        return <div key={j} style={{position: 'absolute', left: x - rr, top: yy - rr, width: rr * 2, height: rr * 2, borderRadius: '50%', background: 'rgba(184,242,106,.5)', filter: 'blur(10px)', opacity: 0.5 - j * 0.14}} />;
      })}
      <Img src={S('site/ball.png')} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, opacity: op,
        transform: `rotate(${rot}deg)`, filter: `blur(${blur}px) drop-shadow(0 10px 14px rgba(0,0,0,.45))`}} />
    </>
  );
};

const Button: React.FC<{f: number}> = ({f}) => {
  const press = f >= TL.press && f < TL.kick + 6 ? Math.sin(Math.PI * c01((f - TL.press) / 14)) : 0;
  const pulse = f >= TL.cta ? 0.5 + 0.5 * Math.sin((f - TL.cta) / 6) : 0;
  const clip = 'polygon(6% 0, 94% 0, 100% 50%, 94% 100%, 6% 100%, 0 50%)';
  return (
    <div style={{position: 'absolute', left: 540 - BTN.w / 2, top: BTN.y, width: BTN.w, height: BTN.h, transform: `scale(${1 - press * 0.06 + pulse * 0.03})`,
      filter: `drop-shadow(0 0 ${18 + pulse * 22 + press * 30}px rgba(184,242,106,${0.45 + pulse * 0.3}))`}}>
      <div style={{position: 'absolute', inset: 0, clipPath: clip, background: `linear-gradient(180deg, #D9FF9E 0%, ${LIME} 45%, #8FD14A 100%)`}} />
      <div style={{position: 'absolute', inset: 5, clipPath: clip, background: 'linear-gradient(180deg, rgba(255,255,255,.35), rgba(255,255,255,0) 55%)'}} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: C.btn.length > 10 ? 40 : 44, color: INK, letterSpacing: '-0.01em'}}>{C.btn}</div>
    </div>
  );
};

// swap text with a soft blur crossfade, keyed by string
const Swap: React.FC<{f: number; keys: [number, number, string][]; style: React.CSSProperties}> = ({f, keys, style}) => (
  <>
    {keys.map(([a, b, txt], k) => {
      if (f < a - 1 || f > b + 7) return null;
      const i = a === 0 ? 1 : out((f - a - 5) / 12), o = io((f - b) / 6);
      const v = i * (1 - o);
      return (
        <div key={k} style={{...style, opacity: v, filter: `blur(${(1 - v) * 10}px)`, transform: `translateY(${(1 - i) * 24 - o * 16}px)`}}>{txt}</div>
      );
    })}
  </>
);

const Confetti: React.FC<{f: number}> = ({f}) => {
  const t = f - TL.hit;
  if (t < 0 || t > 50) return null;
  return (
    <>
      {Array.from({length: 46}, (_, i) => {
        const ang = (i / 46) * Math.PI * 2 + (i % 3) * 0.4, sp = 9 + ((i * 37) % 11);
        const x = CARD.cx + Math.cos(ang) * sp * t, y = CARD.cy + Math.sin(ang) * sp * t * 0.8 + 0.22 * t * t;
        const c = i % 3 === 0 ? WHITE : i % 3 === 1 ? LIME : GREEN;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 12, height: 7, background: c, borderRadius: 2,
          transform: `rotate(${i * 47 + t * 14}deg)`, opacity: c01((50 - t) / 18)}} />;
      })}
    </>
  );
};


const Tasks: React.FC<{f: number}> = ({f}) => {
  const t = f - TL.tasks;
  if (t < -2 || f > TL.cta + 14) return null;
  const inn = out(t / 16), outv = io((f - TL.cta) / 12);
  const done = (k: number) => 34 + k * 20;
  const TASKS = C.tasks;
  const count = TASKS.filter((_, k) => t >= done(k) + 8).length;
  return (
    <AbsoluteFill style={{opacity: inn * (1 - outv)}}>
      <AbsoluteFill style={{background: 'rgba(7,9,10,.86)'}} />
      <div style={{position: 'absolute', left: 70, right: 70, top: 168, transform: `translateY(${(1 - inn) * 40}px)`}}>
        <div style={{fontFamily: F.mono, fontWeight: 700, fontSize: C.tKicker.match(/[\u4e00-\u9fff]/) ? 27 : 22, letterSpacing: '0.2em', color: LIME}}>{C.tKicker}</div>
        <div style={{marginTop: 18, fontFamily: F.sans, fontWeight: 800, fontSize: 92, lineHeight: 1.02, color: WHITE, letterSpacing: '-0.03em'}}>
          {C.tTitle[0]} <span style={{...F.accent, color: LIME, fontSize: F.accent.fontFamily === SERIF ? 112 : 92, display: C.tTitle[0].length + C.tTitle[1].length > 20 ? 'block' : 'inline'}}>{C.tTitle[1]}</span>
        </div>
        <div style={{marginTop: 46, display: 'flex', flexDirection: 'column', gap: 20}}>
          {TASKS.map(([a, b], k) => {
            const r = out((t - 12 - k * 20) / 14), ok = c01((t - done(k) - 4) / 8);
            return (
              <div key={k} style={{display: 'flex', alignItems: 'center', gap: 28, height: 132, padding: '0 34px', borderRadius: 28, opacity: r,
                transform: `translateX(${(1 - r) * 60}px)`, background: `linear-gradient(90deg, rgba(184,242,106,${0.06 + ok * 0.08}), rgba(255,255,255,.03))`,
                boxShadow: `inset 0 0 0 1.5px rgba(184,242,106,${0.15 + ok * 0.45})`}}>
                <div style={{width: 64, height: 64, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: ok > 0.5 ? LIME : 'transparent', boxShadow: `inset 0 0 0 2px ${LIME}`, fontFamily: MONO, fontWeight: 700, fontSize: 24, color: ok > 0.5 ? INK : LIME}}>
                  {ok > 0.5 ? (
                    <svg width="30" height="30" viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"
                      strokeDasharray="26" strokeDashoffset={26 * (1 - c01((ok - 0.5) * 2))} /></svg>
                  ) : `0${k + 1}`}
                </div>
                <div style={{flex: 1}}>
                  <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: a.length > 20 ? 37 : 42, color: WHITE, letterSpacing: '-0.01em'}}>{a}</div>
                  <div style={{marginTop: 4, fontFamily: F.sans, fontWeight: 600, fontSize: 25, color: 'rgba(245,247,242,.6)'}}>{b}</div>
                </div>
                <div style={{flex: 'none', whiteSpace: 'nowrap', fontFamily: F.mono, fontWeight: 700, fontSize: 24, letterSpacing: '0.06em', color: INK, background: LIME, padding: '12px 18px', borderRadius: 14,
                  transform: `scale(${1 + 0.12 * Math.sin(Math.PI * c01((t - done(k) - 4) / 10))})`}}>{C.plus1}</div>
              </div>
            );
          })}
        </div>
        <div style={{marginTop: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, opacity: out((t - 30) / 14)}}>
          <Img src={S('site/ball.png')} style={{width: 74, height: 74, transform: `rotate(${t * 3}deg)`}} />
          <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 64, color: WHITE, letterSpacing: '-0.02em'}}>
            <span style={{color: LIME, display: 'inline-block', minWidth: 44, textAlign: 'center'}}>{C.count(count)[0]}</span>{C.count(count)[1]}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const FontFaces: React.FC = () => (
  <style>{`@font-face{font-family:NotoSC;font-weight:100 900;src:url(${staticFile('fonts/NotoSansSC-VF.ttf')}) format('truetype');font-display:block}`}</style>
);

export const LuckyShot: React.FC<{lang?: Lang}> = ({lang = 'en'}) => {
  const f = useCurrentFrame();
  C = COPY[lang]; F = FONTS[lang];
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['800 92px "Inter Tight"', '700 40px "Inter Tight"', '600 20px "Inter Tight"', 'italic 400 110px "Instrument Serif"', '700 22px "JetBrains Mono"', 'italic 800 92px "Inter Tight"', ...(lang === 'zh' ? ['900 92px NotoSC', '800 40px NotoSC', '600 20px NotoSC'] : [])]
      .map((x) => document.fonts.load(x))).then(() => setTimeout(() => continueRender(h), 150));
  }, [h, lang]);

  const hitK = f >= TL.hit ? Math.exp(-(f - TL.hit) / 9) : 0;
  const pop = hitK;
  const centerGlow = f < TL.spin1 ? 0.3 : (f >= TL.hit && f < TL.tasks ? 0.7 + 0.3 * hitK : 0.45);
  const shake = f >= TL.hit && f < TL.hit + 12 ? Math.sin((f - TL.hit) * 2.4) * 7 * hitK : 0;
  const sceneDim = f >= TL.tasks && f < TL.cta + 14 ? io((f - TL.tasks) / 14) * (1 - io((f - TL.cta) / 14)) : 0;

  const H1: [number, number, string][] = [[0, TL.spin2, C.h1[0]], [TL.spin2, TL.kick, C.h1[1]], [TL.kick, TL.tasks, C.h1[2]], [TL.cta, 99999, C.h1[3]]];
  const H2: [number, number, string][] = [[0, TL.r1 + 4, C.h2[0]], [TL.r1 + 4, TL.r2 + 4, C.h2[1]], [TL.r2 + 4, TL.spin2, C.h2[2]],
    [TL.spin2, TL.kick, C.h2[3]], [TL.hit, TL.tasks, C.h2[4]], [TL.cta + 6, 99999, C.h2[5]]];
  const grandPill = ip(f, [TL.r1, TL.r1 + 12, TL.spin2, TL.spin2 + 10], [0, 1, 1, 0]);

  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      <FontFaces />
      <AbsoluteFill style={{transform: `translateX(${shake}px)`, filter: sceneDim ? `blur(${sceneDim * 8}px)` : undefined}}>
        {/* redrawn stage: clean goal plate + our own cards, ball and button */}
        <Img src={S('site/goal.jpg')} style={{position: 'absolute', left: GOAL_IMG.left, top: GOAL_IMG.top, width: GOAL_IMG.w, height: GOAL_IMG.h,
          transform: `scale(${1.04 - 0.04 * out(f / 90)})`, transformOrigin: '50% 60%'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: GOAL_IMG.top - 80, height: 380, background: `linear-gradient(${INK} 0%, ${INK} 24%, rgba(7,9,10,0) 100%)`}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 220, background: 'linear-gradient(rgba(7,9,10,0), rgba(7,9,10,.55))'}} />
        {/* net flash on the goal */}
        {hitK > 0.02 && f < TL.tasks && (
          <div style={{position: 'absolute', left: CARD.cx - 420, top: CARD.cy - 300, width: 840, height: 600, borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(184,242,106,.55), rgba(184,242,106,0) 65%)', opacity: hitK}} />
        )}
        <Carousel f={f} pop={pop} glow={centerGlow} />
        <Confetti f={f} />
        <Ball f={f} />
        <Button f={f} />

        {/* headline zone */}
        <Img src={S('logo-white.png')} style={{position: 'absolute', left: 540 - 98, top: 58, width: 196}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: F.mono, fontWeight: 700, fontSize: lang === 'zh' ? 27 : 21, letterSpacing: '0.2em', color: LIME}}>
          {C.kicker}
        </div>
        <Swap f={f} keys={H1} style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: lang === 'zh' ? 80 : 84, color: WHITE, letterSpacing: '-0.03em', lineHeight: 1}} />
        <Swap f={f} keys={H2} style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', letterSpacing: '-0.01em', ...F.accent, fontSize: F.accent.fontFamily === SERIF ? 122 : 100, top: F.accent.fontFamily === SERIF ? 284 : 296, color: LIME, lineHeight: 1}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 432, display: 'flex', justifyContent: 'center', opacity: grandPill, transform: `translateY(${(1 - grandPill) * 12}px)`}}>
          <div style={{fontFamily: F.mono, fontWeight: 700, fontSize: 22, letterSpacing: '0.12em', color: WHITE, padding: '10px 18px', borderRadius: 12, background: 'rgba(255,255,255,.08)', boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,.18)'}}>
            {C.pill}
          </div>
        </div>
        {/* finale link */}
        {f >= TL.cta && (() => {
          const v = out((f - TL.cta - 14) / 16);
          return (
            <div style={{position: 'absolute', left: 0, right: 0, top: 432, display: 'flex', justifyContent: 'center', opacity: v, transform: `translateY(${(1 - v) * 14}px)`}}>
              <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 25, color: WHITE, padding: '12px 22px', borderRadius: 14, background: 'rgba(7,9,10,.6)', boxShadow: `inset 0 0 0 2px ${LIME}`}}>
                {C.link}
              </div>
            </div>
          );
        })()}
      </AbsoluteFill>
      <Tasks f={f} />
      <Audio src={S('beat.wav')} />
    </AbsoluteFill>
  );
};
