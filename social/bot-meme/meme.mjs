// Hotcoin Futures Martingale bot launch meme (Dec 2026), 1080x1350 @30fps, 28.87s.
// Base: viral "SWARM" edit (user supplied). We keep the streamer shots + original audio, recolour his captions to lime
// (recolor.py), cover the Pentagon badge on the "FASTER!" shot with our mascot, and replace every other shot
// (drones, soldiers, politician, flag, title cards, DoD seal) with Hotcoin bot UI, charts and the bot mascot.
// Bot facts from the PRD (合约马丁格尔机器人): USDT perps, defaults add step 0.5%, TP 1%, 5x, max adds 8, infinite cycles,
// optional stop loss, leverage colours <=5x / 6-20x / >20x, max 10 bots per user. Chart prices illustrative (BTC ~44,600, Dec 15 2026).
// Coin logos: CoinGecko. Mascot: original AI render (fal, see app-update-nov-b/art/ai). No PnL or return claims on screen.
// Extra footage (Dec 15 v2): Prelinger Archives, public domain: "The Lady and the Stock Exchange" (1962, NYSE floor/facade) and
// "Up and Down New York" (1930s street, legs walking, skyscraper canyons). Memes: T-1000 still and hiding-girl meme supplied by the user.
// Run: MEMES=<dir> CLIPS=<dir> PW_PATH=$(npm root -g)/playwright node social/bot-meme/meme.mjs <framesDir> <outDir> [only frames e.g. 30,60]
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url); const { chromium } = require(process.env.PW_PATH || 'playwright');
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '../..');
const SRC = process.argv[2], OUT = process.argv[3]; const ONLY = process.argv[4] ? process.argv[4].split(',').map(Number) : null;
fs.mkdirSync(OUT, { recursive: true });
const d64 = p => 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
const A = {};
for (const c of ['btc', 'eth', 'sol', 'xrp', 'doge', 'ada', 'link', 'avax', 'ltc', 'sui']) A[c] = d64(`${HERE}/assets/${c}.png`);
for (const k of [1, 2, 3, 4]) A['plate' + k] = d64(`${HERE}/assets/plate${k}.png`);
for (const k of ['wave', 'flag', 'shield']) A[k] = d64(`${ROOT}/social/app-update-nov-b/art/ai/bot-${k}-trim.png`);
A.logo = d64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-white.png`);
A.sym = d64(`${ROOT}/hotcoin-tradfi/public/brand/symbol-mono-white.png`);
// meme bases built by memes/make.py from the user-supplied images, and real clip frames from extract-clips.sh
const MEMES = process.env.MEMES, CLIPS = process.env.CLIPS;
A.t1000 = d64(`${MEMES}/t1000-roi.png`); A.anime = d64(`${MEMES}/anime-clean.png`);

// timeline in SOURCE frames (15fps); output frame f -> source s = f/2
const XQC = [[0, 11], [46, 58], [70, 75], [94, 99], [211, 222], [375, 380]];
const FASTER = [106, 112];
const SC = [
  [11, 20, 'setup', { focus: -1, z0: 1.0, z1: 1.12 }], [20, 24, 'chart', { mode: 'scroll' }], [24, 31, 'slider', {}],
  [31, 37, 'maxadds', {}], [37, 46, 'ladder', {}], [58, 70, 'button', {}], [75, 82, 'chart', { mode: 'dip' }],
  [82, 94, 'wall', { z0: 2.7, z1: 1 }], [99, 106, 'chart', { mode: 'rocket' }], [112, 129, 'img', { k: 'wave', z0: .8, z1: 1.05, y0: 140, y1: 0 }],
  [129, 140, 'title', { a: 'FUTURES', b: 'MARTINGALE BOT' }],
  // real 1930s NYC footage, graded green with code rain (Matrix-style walk)
  [140, 152, 'clip', { c: 'walk', g: 'matrix', z0: 1.05, z1: 1.15 }], [152, 164, 'clip', { c: 'canyon', g: 'matrix', z0: 1.1, z1: 1.25 }], [164, 176, 'clip', { c: 'canyon2', g: 'matrix', z0: 1.2, z1: 1.05 }],
  [176, 193, 'title', { a: 'SET THE RULES', b: 'IT TRADES' }], [193, 202, 'levcheck', {}], [202, 211, 'clip', { c: 'huddle', g: 'vintage', z0: 1.0, z1: 1.12 }],
  [222, 228, 'setup', { focus: 1, z0: 1.5, z1: 1.7 }], [228, 234, 'rounds', {}], [234, 241, 'clip', { c: 'hats', g: 'bw', z0: 1.1, z1: 1.2 }],
  [241, 249, 'dots', { mode: 'swarm' }], [249, 257, 'chart', { mode: 'full', z: 1.25, u0: .35 }],
  [257, 269, 'title', { a: 'TRADING BOTS', b: 'ARE LIVE' }],
  [269, 300, 'tmeme', {}],
  [300, 308, 'clip', { c: 'facade', g: 'vintage', z0: 1.0, z1: 1.1, top: 'Wall Street traders:' }], [308, 322, 'clip', { c: 'floor2', g: 'vintage', z0: 1.0, z1: 1.3, top: 'Wall Street traders:' }],
  [322, 331, 'clip', { c: 'bw', g: 'bw', z0: 1.15, z1: 1.0, top: 'Wall Street traders:' }],
  [331, 375, 'ameme', {}],
  [380, 390, 'dots', { mode: 'form', k: 'wave' }], [390, 398, 'dots', { mode: 'form', k: 'sym' }], [398, 433, 'end', {}],
];
// captions in source frames: [a,b,word,big]
const CAP = [[11, 14, 'SWARM', 1], [14, 27, 'EVERYTHING', 0], [27, 29, 'TO', 0], [29, 31, 'THE', 0], [31, 37, 'MAXIMUM', 1], [37, 46, 'CAPACITY.', 1],
  [58, 70, 'PUSH.', 1], [75, 82, 'DIVERT.', 1], [82, 94, 'EXPAND.', 1], [99, 106, 'ACCELERATE.', 1], [106, 112, 'FASTER!', 1],
  [222, 224, 'ALL', 0], [224, 226, 'OF', 0], [226, 234, 'IT.', 0], [234, 241, "EVERYTHING'S", 0], [241, 249, 'SWARMED.', 1], [380, 385, 'SWARM.', 1]];

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1350px;overflow:hidden;background:#07090A}
#st{position:absolute;inset:0;overflow:hidden;background:#07090A;font-family:'Inter Tight',sans-serif;color:#fff}
.ab{position:absolute}.mono{font-family:'JetBrains Mono',monospace}.bb{font-family:'Bebas Neue',sans-serif}
.card{background:linear-gradient(180deg,rgba(30,36,42,.92),rgba(14,17,20,.94));border:1px solid rgba(255,255,255,.09);border-radius:34px;box-shadow:0 40px 100px -20px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,255,255,.08)}
.cap{position:absolute;left:0;right:0;top:675px;transform:translateY(-50%);text-align:center;font-family:'Bebas Neue';z-index:50;letter-spacing:1px;white-space:nowrap}
.big{font-size:212px;line-height:1;color:#B8F26A;text-shadow:0 0 14px rgba(184,242,106,.9),0 0 46px rgba(184,242,106,.55),0 6px 22px rgba(0,0,0,.75)}
.sm{font-size:128px;line-height:1;color:#fff;text-shadow:0 0 18px rgba(255,255,255,.45),0 6px 24px rgba(0,0,0,.9)}
#gr{position:absolute;inset:-60px;z-index:60;opacity:.16;mix-blend-mode:overlay;pointer-events:none}
#vg{position:absolute;inset:0;z-index:59;background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(0,0,0,.6) 100%)}
</style></head><body><div id="st"></div><canvas id="gr" width="1200" height="1470"></canvas><div id="vg"></div>
<script>
const A=${JSON.stringify(A)};const SC=${JSON.stringify(SC)};const CAP=${JSON.stringify(CAP)};const FASTER=${JSON.stringify(FASTER)};
const L='#B8F26A',G='#2DBD85',R='#F6465D',Y='#F0B90B',M='#8A9097';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,eo=t=>1-Math.pow(1-t,3),eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
const fmt=v=>v.toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:1});
function orbs(){return '<div class="ab" style="inset:0;background:radial-gradient(circle at 20% 15%,rgba(184,242,106,.16),transparent 45%),radial-gradient(circle at 85% 85%,rgba(126,194,90,.14),transparent 50%),#07090A"></div><div class="ab" style="inset:0;background-image:radial-gradient(rgba(184,242,106,.12) 1.4px,transparent 1.6px);background-size:28px 28px;-webkit-mask:radial-gradient(circle at 50% 50%,#000 20%,transparent 75%)"></div>'}
// ---------- scenes ----------
const FIELDS=[['Add every (drop)','0.5','%'],['Take profit per round','1','%'],['Leverage','5','x'],['Max adds','8',''],['Initial order margin','20','USDT'],['Add order margin','20','USDT'],['Cycles','Infinite','']];
function setup(o,t){const z=lerp(o.z0,o.z1,eo(t));const fy=o.focus<0?0:(o.focus*92+300);
 const typed=o.focus<0?cl(t*1.6):1;
 const rows=FIELDS.map(([k,v,u],i)=>{const on=i===o.focus;const show=o.focus<0?cl((typed*FIELDS.length)-i):1;const val=show>=1?v:(show>0?v.slice(0,Math.ceil(v.length*show)):'');
  return '<div style="display:flex;justify-content:space-between;align-items:center;height:78px;margin-bottom:14px;padding:0 24px;border-radius:18px;background:'+(on?'rgba(184,242,106,.10)':'rgba(255,255,255,.04)')+';border:2px solid '+(on?L:'rgba(255,255,255,.06)')+';'+(on?'box-shadow:0 0 30px rgba(184,242,106,.35)':'')+'"><span style="font:600 25px Inter Tight;color:'+(on?'#fff':'#aeb4ba')+'">'+k+'</span><span class="mono" style="font-size:30px;font-weight:700;color:'+(on?L:'#fff')+'">'+val+(val&&u?' <span style=\\'color:#8a9097;font-size:22px\\'>'+u+'</span>':'')+(o.focus<0&&show>0&&show<1?'<span style=\\'color:'+L+'\\'>|</span>':'')+'</span></div>'}).join('');
 return orbs()+'<div class="ab card" style="left:110px;top:160px;width:860px;padding:34px 34px 20px;transform-origin:540px '+(fy||520)+'px;transform:scale('+z+')">'+
 '<div style="display:flex;align-items:center;gap:16px;margin-bottom:10px"><img src="'+A.btc+'" style="width:54px"><div><div style="font:800 34px Inter Tight">BTCUSDT <span style="font:600 18px JetBrains Mono;color:#0B0E11;background:'+L+';padding:3px 10px;border-radius:8px;vertical-align:middle">PERP</span></div><div style="font:500 21px Inter Tight;color:#8a9097">Trading bots · Futures Martingale</div></div></div>'+
 '<div style="display:flex;gap:10px;margin:22px 0 24px"><div style="flex:1;height:62px;border-radius:16px;background:'+G+';display:grid;place-items:center;font:700 25px Inter Tight">Long</div><div style="flex:1;height:62px;border-radius:16px;background:rgba(255,255,255,.05);display:grid;place-items:center;font:600 25px Inter Tight;color:#8a9097">Short</div></div>'+rows+'</div>'}
function slider(o,t){const v=lerp(20,5,eio(cl(t*1.3)));const pos=x=>Math.log(x)/Math.log(125);const kx=60+880*pos(v);const col=v<=5.05?G:v<=20?Y:R;
 return orbs()+'<div class="ab card" style="left:70px;top:170px;width:940px;height:1000px;padding:50px 0 0">'+
 '<div style="text-align:center;font:600 30px Inter Tight;color:#aeb4ba">Leverage</div><div class="mono" style="text-align:center;font-size:190px;font-weight:700;color:'+col+';text-shadow:0 0 40px '+col+'88">'+Math.round(v)+'x</div>'+
 '<div class="ab" style="left:60px;right:60px;top:760px;height:16px;border-radius:9px;background:linear-gradient(90deg,'+G+' 0%,'+G+' '+(pos(5)*100)+'%,'+Y+' '+(pos(5)*100)+'%,'+Y+' '+(pos(20)*100)+'%,'+R+' '+(pos(20)*100)+'%)"></div>'+
 '<div class="ab" style="left:'+(kx-30)+'px;top:738px;width:60px;height:60px;border-radius:50%;background:#fff;box-shadow:0 0 0 8px '+col+'55,0 10px 30px rgba(0,0,0,.6)"></div>'+
 [1,5,20,50,125].map(x=>'<div class="ab mono" style="left:'+(60+880*pos(x)-40)+'px;width:80px;text-align:center;top:820px;font-size:24px;color:#8a9097">'+x+'x</div>').join('')+'</div>'}
function maxadds(o,t){const n=Math.min(8,1+Math.floor(t*9));let seg='';for(let i=0;i<8;i++){const a0=-90+i*45+3,a1=a0+39;const on=i<n;const r=250,cx=540,cy=1000;const p=(a)=>[cx+r*Math.cos(a*Math.PI/180),cy+r*Math.sin(a*Math.PI/180)];const [x0,y0]=p(a0),[x1,y1]=p(a1);
 seg+='<path d="M'+x0+','+y0+' A'+r+','+r+' 0 0 1 '+x1+','+y1+'" stroke="'+(on?L:'#20262c')+'" stroke-width="54" fill="none" stroke-linecap="round" style="'+(on?'filter:drop-shadow(0 0 14px '+L+')':'')+'"/>'}
 return orbs()+'<svg class="ab" width="1080" height="1350" style="left:0;top:0">'+seg+'</svg><div class="ab mono" style="left:0;right:0;top:880px;text-align:center;font-size:240px;font-weight:700;color:#fff;line-height:1">'+n+'</div><div class="ab mono" style="left:0;right:0;top:300px;text-align:center;font-size:64px;letter-spacing:10px;color:'+L+';text-shadow:0 0 24px rgba(184,242,106,.6)">MAX ADDS</div>'}
function ladder(o,t){const P0=44600;let rows='';for(let i=0;i<9;i++){const on=t*10>i;const p=P0*(1-.005*i);
 rows+='<div style="display:flex;align-items:center;gap:22px;height:96px;padding:0 30px;margin-bottom:12px;border-radius:20px;background:'+(on?'rgba(184,242,106,.12)':'rgba(255,255,255,.035)')+';border:2px solid '+(on?'rgba(184,242,106,.6)':'rgba(255,255,255,.05)')+';transform:translateX('+(on?0:40)+'px);opacity:'+(on?1:.35)+'"><span style="width:22px;height:22px;border-radius:50%;background:'+(on?G:'#2a3036')+';box-shadow:'+(on?'0 0 16px '+G:'none')+'"></span><span style="font:700 30px Inter Tight;width:230px">'+(i?'Add '+i:'First order')+'</span><span class="mono" style="font-size:30px;color:'+(i?R:'#aeb4ba')+';width:150px">'+(i?'-'+(i*.5).toFixed(1)+'%':'0.0%')+'</span><span class="mono" style="font-size:30px;margin-left:auto">'+fmt(p)+'</span></div>'}
 const sh=-cl(t*10-5,0,4)*108;return orbs()+'<div class="ab" style="left:90px;top:'+(150+sh)+'px;width:900px">'+rows+'</div>'}
function button(o,t){const press=t>.35&&t<.5;const run=t>.5;const rp=cl((t-.38)/.5);
 return orbs()+'<img src="'+A.wave+'" class="ab" style="left:50%;top:'+(o.late?190:170)+'px;height:430px;transform:translateX(-50%) translateY('+(Math.sin(t*6)*8)+'px);filter:drop-shadow(0 30px 40px rgba(0,0,0,.6))">'+
 '<div class="ab" style="left:140px;top:930px;width:800px;height:150px;border-radius:40px;background:'+L+';display:grid;place-items:center;font:800 54px Inter Tight;color:#0B0E11;transform:scale('+(press?.93:1)+');box-shadow:0 0 '+(run?90:50)+'px rgba(184,242,106,'+(run?.7:.4)+')">'+(run?'Bot running':'Create bot')+'</div>'+
 (t>.38?'<div class="ab" style="left:'+(540-400*rp)+'px;top:'+(1005-400*rp)+'px;width:'+(800*rp)+'px;height:'+(800*rp)+'px;border-radius:50%;border:6px solid rgba(184,242,106,'+(1-rp)+')"></div>':'')+
 (run?'<div class="ab card" style="left:250px;top:1120px;width:580px;height:96px;border-radius:26px;display:flex;align-items:center;gap:18px;padding:0 30px;opacity:'+cl((t-.5)*5)+'"><span style="width:20px;height:20px;border-radius:50%;background:'+G+';box-shadow:0 0 16px '+G+'"></span><span style="font:600 28px Inter Tight">BTCUSDT · Long · 5x · Round 1</span></div>':'')}
// Martingale chart
const P0=44600,PS=[P0,P0*.995,P0*.99,P0*.985];const avgK=k=>k/PS.slice(0,k).reduce((a,p)=>a+1/p,0);
const PATH=[[0,P0+40],[70,P0],[180,PS[1]+60],[240,PS[1]],[310,PS[1]+90],[390,PS[2]],[450,PS[2]+70],[530,PS[3]],[580,PS[3]-60],[660,PS[3]+120],[760,avgK(4)],[860,avgK(4)*1.01-60],[920,avgK(4)*1.01]];
const ADDX=[70,240,390,530];
function chart(o,t,fr){const mn=43750,mx=44900;const X=x=>80+x,Yv=v=>260+860*(1-(v-mn)/(mx-mn));
 if(o.mode==='scroll'){seed=7+Math.floor(fr/40);let c='',p=44600;const off=(fr*38)%60;for(let i=0;i<26;i++){const o2=p,cl2=p+(rnd()-.52)*160;const hi=Math.max(o2,cl2)+rnd()*60,lo=Math.min(o2,cl2)-rnd()*60;const x=i*60-off;const up=cl2>=o2;
  c+='<line x1="'+(x+20)+'" x2="'+(x+20)+'" y1="'+Yv(hi)+'" y2="'+Yv(lo)+'" stroke="'+(up?G:R)+'" stroke-width="4"/><rect x="'+(x+4)+'" y="'+Yv(Math.max(o2,cl2))+'" width="32" height="'+Math.max(4,Math.abs(Yv(o2)-Yv(cl2)))+'" fill="'+(up?G:R)+'" rx="4"/>';p=cl2}
  return orbs()+'<svg class="ab" width="1080" height="1350" style="left:0;top:0;transform:scale(1.25) rotate(-4deg);filter:drop-shadow(0 0 10px rgba(45,189,133,.3))">'+c+'</svg>'}
 let u0=o.u0||0,u1=1;if(o.mode==='dip'){u0=.16;u1=.58}else if(o.mode==='rocket'){u0=.6;u1=1}else if(o.mode==='glitch'){u0=.2;u1=.9}
 const u=lerp(u0,u1,o.mode==='rocket'?eio(cl(t*1.25)):cl(t*1.1));const xmax=920*u;
 let pts=[];for(let i=0;i<PATH.length;i++){const [x,v]=PATH[i];if(x<=xmax)pts.push([x,v]);else{const [px,pv]=PATH[i-1];const k=(xmax-px)/(x-px);pts.push([xmax,lerp(pv,v,k)]);break}}
 const d=pts.map(([x,v],k)=>(k?'L':'M')+X(x)+','+Yv(v)).join('');const nAdd=ADDX.filter(x=>x<=xmax).length;const av=nAdd?avgK(nAdd):P0,tp=av*1.01;const hit=xmax>=919;
 let s='<line x1="80" x2="1000" y1="'+Yv(tp)+'" y2="'+Yv(tp)+'" stroke="'+L+'" stroke-width="3" stroke-dasharray="12 9"/><text x="1000" y="'+(Yv(tp)-16)+'" text-anchor="end" font-family="JetBrains Mono" font-size="26" fill="'+L+'">Take profit '+fmt(tp)+'</text>';
 if(nAdd>1)s+='<line x1="80" x2="1000" y1="'+Yv(av)+'" y2="'+Yv(av)+'" stroke="#9aa1a8" stroke-width="2.5" stroke-dasharray="7 8"/><text x="1000" y="'+(Yv(av)+40)+'" text-anchor="end" font-family="JetBrains Mono" font-size="25" fill="#9aa1a8">Avg entry '+fmt(av)+'</text>';
 s+='<path d="'+d+'" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" style="filter:drop-shadow(0 0 12px rgba(255,255,255,.5))"/>';
 ADDX.forEach((x,k)=>{if(x<=xmax){const age=cl((xmax-x)/40);s+='<circle cx="'+X(x)+'" cy="'+Yv(PS[k])+'" r="'+(10+12*(1-age)+8*age)+'" fill="'+G+'" stroke="#07090A" stroke-width="6"/><text x="'+X(x)+'" y="'+(Yv(PS[k])+62)+'" text-anchor="middle" font-family="Inter Tight" font-weight="800" font-size="30" fill="'+G+'">'+(k?'Add '+k:'Entry')+'</text>'}});
 const head=pts[pts.length-1];s+='<circle cx="'+X(head[0])+'" cy="'+Yv(head[1])+'" r="16" fill="'+(hit?L:'#fff')+'" style="filter:drop-shadow(0 0 18px '+(hit?L:'#fff')+')"/>';
 let cam='';const z=o.z||(o.mode==='dip'?1.35:o.mode==='rocket'?1.3:1);if(z>1){const hx=X(head[0]),hy=Yv(head[1]);cam='transform-origin:'+hx+'px '+hy+'px;transform:scale('+z+') translate('+((540-hx)*.45)+'px,'+((675-hy)*.35)+'px)'}
 const top='<div class="ab" style="left:80px;top:120px;display:flex;align-items:center;gap:16px"><img src="'+A.btc+'" style="width:56px"><span style="font:800 38px Inter Tight">BTCUSDT · Long · 5x</span></div>';
 let out=orbs()+top+'<svg class="ab" width="1080" height="1350" style="left:0;top:0;overflow:visible;'+cam+'">'+s+'</svg>';
 if(hit&&o.mode==='rocket')out+='<div class="ab" style="inset:0;background:rgba(184,242,106,'+cl(.5-(t-.8)*2.5)+')"></div>';
 if(o.mode==='glitch')out='<div class="ab" style="inset:0">'+out+'</div><div class="ab" style="inset:0;mix-blend-mode:screen;opacity:.55;transform:translate('+(8+Math.sin(fr)*10)+'px,0);filter:hue-rotate(90deg)">'+out+'</div>';
 return out}
const WALL=[['btc','BTCUSDT','Long',3,2],['eth','ETHUSDT','Long',1,4],['sol','SOLUSDT','Short',2,1],['xrp','XRPUSDT','Long',5,0],['doge','DOGEUSDT','Long',2,3],['ada','ADAUSDT','Short',1,2],['link','LINKUSDT','Long',4,1],['avax','AVAXUSDT','Long',2,5],['ltc','LTCUSDT','Short',3,0],['sui','SUIUSDT','Long',1,1]];
function wall(o,t,fr){const z=lerp(o.z0,o.z1,eio(t));let cards='';WALL.forEach(([c,p,side,rd,ad],i)=>{const col=i%2,row=Math.floor(i/2);const x=50+col*500,y=95+row*236;const pulse=.5+.5*Math.sin(fr*.4+i);
 cards+='<div class="ab card" style="left:'+x+'px;top:'+y+'px;width:480px;height:216px;border-radius:28px;padding:24px 26px"><div style="display:flex;align-items:center;gap:14px"><img src="'+A[c]+'" style="width:52px;height:52px;border-radius:50%"><div><div style="font:800 28px Inter Tight">'+p+'</div><div style="font:600 18px Inter Tight;color:#8a9097">Martingale · '+side+' · 5x</div></div><span style="margin-left:auto;display:flex;align-items:center;gap:8px;font:600 18px Inter Tight;color:'+G+'"><span style="width:12px;height:12px;border-radius:50%;background:'+G+';box-shadow:0 0 '+(6+10*pulse)+'px '+G+'"></span>Running</span></div>'+
 '<div style="display:flex;justify-content:space-between;margin-top:22px;font:600 19px JetBrains Mono;color:#aeb4ba"><span>Round '+rd+'</span><span>Adds '+ad+'/8</span></div><div style="display:flex;gap:6px;margin-top:12px">'+Array.from({length:8},(_,k)=>'<span style="flex:1;height:14px;border-radius:5px;background:'+(k<ad?L:'#232a30')+'"></span>').join('')+'</div></div>'});
 return orbs()+'<div class="ab" style="inset:0;transform-origin:540px 690px;transform:'+(o.tilt?'perspective(1400px) rotateX(28deg) ':'')+'scale('+z+')">'+cards+'</div>'}
function img(o,t){const z=lerp(o.z0,o.z1,eo(t)),x=lerp(o.x0||0,o.x1||0,eo(t)),y=lerp(o.y0||0,o.y1||0,eo(t));
 return orbs()+'<div class="ab" style="left:540px;top:1060px;width:560px;height:90px;margin-left:-280px;border-radius:50%;background:radial-gradient(rgba(184,242,106,.45),transparent 70%);filter:blur(10px)"></div><img src="'+A[o.k]+'" class="ab" style="left:50%;top:150px;height:960px;transform:translateX(-50%) translate('+x+'px,'+y+'px) scale('+z+');transform-origin:50% 60%;filter:drop-shadow(0 40px 60px rgba(0,0,0,.7))">'}
function plate(o,t){const r=lerp(o.r0,o.r1,eo(t)),z=lerp(1.02,1.12,eo(t));return orbs()+'<img src="'+A['plate'+o.k]+'" class="ab" style="left:50%;top:50%;width:980px;transform:translate(-50%,-50%) perspective(1400px) rotateY('+r*3+'deg) rotate('+r+'deg) scale('+z+');border-radius:44px;box-shadow:0 60px 120px rgba(0,0,0,.7),0 0 80px rgba(184,242,106,.18)">'}
function title(o,t,fr){const k=cl(fr/5);const bl=(1-k)*18,sk=(1-k)*-12,sc=lerp(1.5,1,eo(k))+t*.06;
 return '<div class="ab" style="inset:0;background:radial-gradient(circle at 50% 50%,#16201a,#07090A 70%)"></div>'+orbs()+'<div class="ab bb" style="left:0;right:0;top:50%;text-align:center;transform:translateY(-50%) scale('+sc+') skewX('+sk+'deg);filter:blur('+bl+'px)">'+
 '<div style="font-size:120px;line-height:.95;color:#fff;text-shadow:0 0 24px rgba(255,255,255,.35)">'+o.a+'</div><div style="font-size:'+(o.b.length>11?150:190)+'px;line-height:.95;color:'+L+';text-shadow:0 0 20px rgba(184,242,106,.85),0 0 60px rgba(184,242,106,.5)">'+o.b+'</div></div>'}
function levcheck(o,t){const rows=[[G,'≤ 5x','Default zone'],[Y,'6 to 20x','"Leverage is high"'],[R,'> 20x','"Liquidation risk"']];
 return orbs()+'<div class="ab card" style="left:80px;top:'+(o.late?300:380)+'px;width:920px;padding:44px 46px;transform:scale('+lerp(1.06,1.14,eo(t))+')"><div style="display:flex;align-items:center;gap:20px;margin-bottom:24px"><div style="width:78px;height:78px;border-radius:22px;background:'+L+';display:grid;place-items:center"><svg width="44" height="44" viewBox="0 0 24 24"><path d="M3 15a9 9 0 0 1 18 0" stroke="#0B0E11" stroke-width="2.6" fill="none"/><path d="M12 15l4-5" stroke="#0B0E11" stroke-width="2.6" stroke-linecap="round"/></svg></div><span class="mono" style="font-size:30px;letter-spacing:4px;color:'+L+'">LEVERAGE CHECK</span></div>'+
 rows.map(([c,a,b],i)=>{const on=t*4>i;return '<div style="display:flex;align-items:center;gap:26px;padding:26px 0;border-top:'+(i?'1px solid #262c32':'0')+';opacity:'+(on?1:0)+';transform:translateX('+(on?0:30)+'px)"><span style="width:26px;height:26px;border-radius:50%;background:'+c+';box-shadow:0 0 22px '+c+'"></span><span class="mono" style="font-size:50px;font-weight:700;width:270px;color:'+c+'">'+a+'</span><span style="font:600 34px Inter Tight;color:#d6dadd">'+b+'</span></div>'}).join('')+'</div>'}
function rounds(o,t){let s='';const W=200;for(let i=0;i<4;i++){const on=t*4.5>i;const x=60+i*245;
 s+='<div class="ab" style="left:'+x+'px;top:820px;width:220px;height:330px;opacity:'+(on?1:.2)+'">'+(i<3?'<svg width="220" height="220"><path d="M10,40 L70,150 L110,120 L190,30" stroke="'+(on?L:'#333')+'" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="190" cy="30" r="16" fill="'+(on?L:'#333')+'"/></svg><div class="mono" style="text-align:center;font-size:30px;margin-top:20px;color:#fff">ROUND '+(i+1)+'</div>':'<div class="mono" style="font-size:200px;line-height:220px;text-align:center;color:'+L+';text-shadow:0 0 30px '+L+'">∞</div><div class="mono" style="text-align:center;font-size:30px;margin-top:20px">REPEAT</div>')+'</div>'}
 return orbs()+s}
let DOTS=null;function dotTargets(k){const c=document.createElement('canvas');c.width=270;c.height=338;const x=c.getContext('2d');const im=IM[k];const h=k==='sym'?200:300,w=im.width*h/im.height;x.drawImage(im,135-w/2,169-h/2-(k==='sym'?0:10),w,h);const d=x.getImageData(0,0,270,338).data;const pts=[];for(let y=0;y<338;y+=3)for(let xx=0;xx<270;xx+=3){{const q=(y*270+xx)*4;if(d[q+3]>120)pts.push([xx*4,y*4,d[q],d[q+1],d[q+2]])}}return pts}
function dots(o,t,fr){const cv='<canvas id="dc" class="ab" width="1080" height="1350" style="left:0;top:0"></canvas>';return orbs()+cv}
function drawDots(o,t,fr){const c=document.getElementById('dc');if(!c)return;const x=c.getContext('2d');seed=42;const N=o.mode==='form'?3000:1400;
 const tg=o.mode==='form'?dotTargets(o.k):null;
 for(let i=0;i<N;i++){const a=rnd()*Math.PI*2,r0=rnd(),ph=rnd()*6.28;
  // flock: V-shaped waves drifting across
  let fx=((rnd()*1400+fr*(9+rnd()*4))%1400)-160,fy=200+rnd()*950+Math.sin(fr*.15+ph)*30+Math.abs(((fx%300)-150))*.25;
  if(o.mode==='swarm'){fx=540+Math.cos(a+fr*.05)*(160+r0*460);fy=675+Math.sin(a+fr*.05)*(160+r0*560)*.8}
  let px=fx,py=fy,on=0;
  if(tg){const p=tg[i%tg.length];const k=eio(cl(t*1.5-rnd()*.3));px=lerp(fx,p[0],k);py=lerp(fy,p[1],k);on=k}
  const s=o.mode==='fly'?6:(tg?4.2:5);let col='rgba(184,242,106,'+(o.mode==='fly'?.9:.45+.55*on)+')';if(tg&&o.k==='wave'){const p=tg[i%tg.length];const lum=(p[2]+p[3]+p[4])/3;const c=lum<60?[60,70,64]:[p[2],p[3],p[4]];col='rgb('+Math.round(lerp(184,c[0],on))+','+Math.round(lerp(242,c[1],on))+','+Math.round(lerp(106,c[2],on))+')'}x.fillStyle=col;x.beginPath();x.arc(px,py,s,0,6.28);x.fill()}}
function end(o,t,fr){const s=t*35;// source-frame units within scene
 const spin=cl(s/14);const sx=Math.cos(spin*Math.PI*4);const sz=lerp(1.6,.62,eo(spin));const lk=cl((s-14)/5);
 return '<div class="ab" style="inset:0;background:#07090A"></div><div class="ab" style="left:50%;top:'+lerp(675,470,eo(lk))+'px;width:300px;height:300px;margin:-150px 0 0 -150px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#d9ff9e,#B8F26A 45%,#7EC25A);box-shadow:0 0 90px rgba(184,242,106,.55),inset 0 -10px 30px rgba(0,0,0,.25);transform:scale('+sz+') scaleX('+sx+');display:grid;place-items:center"><img src="'+A.sym+'" style="width:150px;filter:invert(1) brightness(.1)"></div>'+
 '<div class="ab" style="left:0;right:0;top:640px;text-align:center;opacity:'+lk+';transform:translateY('+(1-lk)*30+'px)"><img src="'+A.logo+'" style="height:84px"><div class="bb" style="font-size:118px;line-height:1;margin-top:46px;color:#fff">FUTURES <span style="color:'+L+';text-shadow:0 0 30px rgba(184,242,106,.6)">MARTINGALE BOT</span></div><div style="font:600 38px Inter Tight;color:#aeb4ba;margin-top:24px">Now in Trading bots on the Hotcoin app</div></div>'}
function flash(){return '<div class="ab" style="inset:0;background:#B8F26A"></div>'}
const GR={matrix:'grayscale(1) contrast(1.45) brightness(.8) sepia(1) hue-rotate(58deg) saturate(2.6)',vintage:'contrast(1.12) saturate(1.1)',bw:'grayscale(1) contrast(1.2)'};
function clip(o,t,fr){const z=lerp(o.z0,o.z1,eo(t));let h='<div class="ab" style="inset:0;background:#000"></div><img src="'+(window.CLIP||'')+'" class="ab" style="left:0;top:0;width:1080px;height:1350px;object-fit:cover;transform:scale('+z+');filter:'+GR[o.g]+'">';
 if(o.g==='matrix')h+='<div class="ab" style="inset:0;background:radial-gradient(circle at 50% 50%,rgba(0,40,10,0),rgba(0,20,6,.55))"></div><canvas id="rain" class="ab" width="1080" height="1350" style="left:0;top:0;mix-blend-mode:screen"></canvas>';
 if(o.top)h+='<div class="ab" style="left:0;right:0;top:120px;text-align:center;font:800 76px Inter Tight;color:#fff;-webkit-text-stroke:3px #000;paint-order:stroke;text-shadow:0 6px 24px rgba(0,0,0,.8)">'+o.top+'</div>';
 return h}
const GLY='ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉ0123456789HOTCOIN$%+';
function drawRain(f){const c=document.getElementById('rain');if(!c)return;const x=c.getContext('2d');x.font='700 26px JetBrains Mono';seed=77;for(let k=0;k<40;k++){const col=k*27+4,sp=14+rnd()*16,off=rnd()*1800,len=10+Math.floor(rnd()*16);const head=(off+f*sp)%1800-200;
 for(let j=0;j<len;j++){const y=head-j*28;if(y<-30||y>1380)continue;seed=(k*977+j*131+Math.floor((f+j)/3)*7)%2147483646+1;const ch=GLY[Math.floor(rnd()*GLY.length)];const a=j?Math.max(0,.85-j/len):1;x.fillStyle=j?'rgba(184,242,106,'+a+')':'#eaffd6';x.shadowColor='#B8F26A';x.shadowBlur=j?4:14;x.fillText(ch,col,y)}seed=77+k*13}}
function tmeme(o,t){const z=lerp(1,1.5,eio(cl(t*1.15)));
 return '<div class="ab" style="inset:0;background:#07090A"></div><div class="ab" style="left:0;top:250px;width:1080px;height:540px;overflow:hidden"><img src="'+A.t1000+'" style="width:1080px;height:540px;transform-origin:72% 42%;transform:scale('+z+')"></div>'+
 '<div class="ab" style="left:60px;right:60px;top:830px;text-align:center;font:800 78px/1.12 Inter Tight;color:#fff">Have you seen this <span style="color:#17E58A;text-shadow:0 0 30px rgba(23,229,138,.5)">profit</span> before?</div>'}
function ameme(o,t,fr){const z=lerp(1,1.07,eo(t));const pop=k=>cl((fr-k)/3);const lab=(txt,x,y,w,k)=>'<div class="ab" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;text-align:center;font:800 66px/1.04 Inter Tight;color:#0B0E11;-webkit-text-stroke:14px #fff;paint-order:stroke;transform:scale('+(.6+.4*eo(pop(k)))+');opacity:'+pop(k)+'">'+txt+'</div>';
 return '<div class="ab" style="inset:0;background:#07090A"></div><div class="ab" style="left:0;top:99px;width:1080px;height:1152px;overflow:hidden"><div style="position:absolute;inset:0;transform-origin:55% 40%;transform:scale('+z+')"><img src="'+A.anime+'" style="width:1080px;height:1152px">'+
 lab('My Hotcoin<br>trading bot',0,232,440,0)+lab('My constantly<br>bleeding wallet',420,650,620,8)+'</div></div>'}
const FN={setup,slider,maxadds,ladder,button,chart,wall,img,plate,title,levcheck,rounds,dots,end,flash,clip,tmeme,ameme};
// grain
const gc=document.getElementById('gr').getContext('2d');function grain(f){seed=1000+f*13;const id=gc.createImageData(1200,1470);for(let i=0;i<id.data.length;i+=4){const v=rnd()*255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255}gc.putImageData(id,0,0)}
const IM={};async function loadIM(){for(const k of ['wave','sym']){const im=new Image();im.src=A[k];await im.decode();IM[k]=im}}
window.renderFrame=(f,bg,cf)=>{window.CLIP=cf;const s=f/2;const st=document.getElementById('st');let h='';
 if(bg){h='<img src="'+bg+'" class="ab" style="left:0;top:0;width:1080px;height:1350px"><img src="'+A.wave+'" class="ab" style="left:520px;top:'+(290+(f%2?6:0))+'px;height:1120px;transform:translateX(-50%) rotate(-6deg);transform-origin:50% 35%;clip-path:inset(0 0 41% 0);filter:drop-shadow(0 20px 30px rgba(0,0,0,.6))">'}
 else{const sc=SC.find(([a,b])=>s>=a&&s<b);const [a,b,ty,o]=sc;const t=(s-a)/(b-a),fr=f-a*2,n=(b-a)*2;
  h=FN[ty](o,t,fr);const edge=Math.min(fr,n-1-fr);let fx='';if(ty!=='flash'&&edge<2){const k=edge===0?1:.5;fx='filter:blur('+(10*k)+'px);transform:scale('+(1+.08*k)+') translateX('+(fr<2?-40:40)*k+'px)'}
  h='<div class="ab" style="inset:0;'+fx+'">'+h+'</div>';st.innerHTML=h;if(ty==='dots')drawDots(o,t,fr);if(ty==='clip'&&o.g==='matrix')drawRain(f);h=null}
 if(h!==null)st.innerHTML=h;const cp=CAP.find(([a,b])=>s>=a&&s<b);if(cp){const d=document.createElement('div');d.className='cap '+(cp[3]?'big':'sm');d.textContent=cp[2];st.appendChild(d)}
 grain(f);document.getElementById('gr').style.transform='translate('+((f*37)%40-20)+'px,'+((f*53)%40-20)+'px)'};
window.ready=(async()=>{await document.fonts.ready;await loadIM();return 1})();
</script></body></html>`;

const isX = s => XQC.some(([a, b]) => s >= a && s < b);
const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
await page.setContent(html, { waitUntil: 'networkidle' }); await page.evaluate(() => window.ready);
const N = 866; let n = 0;
for (let f = 0; f < N; f++) {
  if (ONLY && !ONLY.includes(f)) continue; const s = Math.floor(f / 2);
  if (isX(s)) continue;
  let bg = null; if (s >= FASTER[0] && s < FASTER[1]) bg = d64(`${SRC}/${String(s).padStart(3, '0')}.png`);
  let cf = null; const sc = SC.find(([a, b]) => s >= a && s < b);
  if (sc && sc[2] === 'clip') { const dir = `${CLIPS}/${sc[3].c}`; const fl = fs.readdirSync(dir).sort(); const k = Math.min(fl.length - 1, f - sc[0] * 2);
    cf = 'data:image/jpeg;base64,' + fs.readFileSync(`${dir}/${fl[k]}`).toString('base64'); }
  await page.evaluate(([f, bg, cf]) => window.renderFrame(f, bg, cf), [f, bg, cf]);
  await page.screenshot({ path: `${OUT}/${String(f).padStart(4, '0')}.png` }); n++;
}
await browser.close(); console.log('frames', n);
