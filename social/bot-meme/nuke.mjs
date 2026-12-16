// "My trading bot trying to stop me from nuking my portfolio" meme v2 (Dec 16, 2026), 1080x1350 @30fps, 12.4 s.
// Template: viral "What really happened at Chernobyl" edit (x.com/litteralyme0/status/2132776576467227034), supplied by the user.
// People cut out per frame (nuke-cut.py, rembg u2net_human_seg) and placed in front of one simple chart: the leverage he keeps
// raising (5x to 125x, coloured by the bot's leverage zones <=5x / 6-20x / >20x) and the estimated liquidation line climbing
// toward price until they touch. Then the template's own explosion, LIQUIDATED, and a white end card.
// Liq. estimate for a long: entry x (1 - 1/leverage + 0.5% maintenance margin), entry 44,600 (BTC about 44.6k, Dec 15 2026).
// Illustrative joke numbers, not data. Music: make-nuke-beat.py (original).
// Run: PW_PATH=$(npm root -g)/playwright node social/bot-meme/nuke.mjs <cutDir> <templateFramesDir> <outDir> [frames]
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url); const { chromium } = require(process.env.PW_PATH || 'playwright');
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '../..');
const CUT = process.argv[2], TPL = process.argv[3], OUT = process.argv[4]; fs.mkdirSync(OUT, { recursive: true });
const d64 = p => 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
const A = { logo: d64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-black.png`), sym: d64(`${ROOT}/hotcoin-tradfi/public/brand/symbol-mono-white.png`) };
const BOOM = 244, LIQ = 257, END = 281, N = 372;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Unbounded:wght@600;700&family=Inter+Tight:wght@600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1350px;overflow:hidden;background:#fff}
.ab{position:absolute}.mono{font-family:'JetBrains Mono',monospace}
.lab{position:absolute;text-align:center;font:900 54px/1 'Inter Tight';color:#fff;-webkit-text-stroke:12px #000;paint-order:stroke;z-index:20}
</style></head><body><div id="st" class="ab" style="inset:0"></div><script>
const A=${JSON.stringify(A)};const BOOM=${BOOM},LIQ=${LIQ},END=${END},N=${N};
const R='#F6465D',G='#2DBD85',Y='#F0B90B',L='#B8F26A';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,eo=t=>1-Math.pow(1-t,3),eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const STEPS=[[0,5],[40,10],[70,20],[100,50],[130,75],[170,100],[205,125]];
const levAt=f=>{let v=5,s=0;for(const [a,l] of STEPS)if(f>=a){v=l;s=a}return [v,s]};
const zone=l=>l<=5?G:l<=20?Y:R;const E=44600,liqOf=l=>E*(1-1/l+.005);
const fmt=v=>Math.round(v).toLocaleString('en-US');
function price(x){return 44600-120*(x)+38*Math.sin(x*21)+22*Math.sin(x*53)-(x>.9?Math.pow((x-.9)/.1,2)*150:0)} // x 0..1 over the whole clip, ends near 44,480
function caption(){return '<div class="ab" style="left:0;top:0;width:1080px;height:360px;background:#fff;display:grid;place-items:center;padding:0 54px"><div style="font:800 60px/1.18 Inter Tight;color:#000;text-align:center">My trading bot trying to stop me from nuking my portfolio with my manual setup:</div></div>'}
function chart(f){const [lev,s0]=levAt(f);const pop=cl((f-s0)/6);const col=zone(lev);
 // liquidation line eases to its new level after each press
 const prev=STEPS.filter(([a])=>a<s0).pop();const lq=lerp(prev?liqOf(prev[1]):liqOf(5),liqOf(lev),eo(cl((f-s0)/10)));
 const mn=43850,mx=44720,X0=40,X1=1040,Y0=505,Y1=765;const Yv=v=>Y1-(Y1-Y0)*(v-mn)/(mx-mn);
 const prog=cl(f/(BOOM-2));const xs=[];for(let i=0;i<=120;i++){const u=i/120;if(u>prog)break;xs.push([X0+(X1-X0-160)*u,price(u)])}
 const hd=xs[xs.length-1];const touch=f>=BOOM-4;const lqY=Math.max(Y0,Math.min(Y1+18,Yv(lq)));
 let s='<path d="'+xs.map(([x,v],i)=>(i?'L':'M')+x+','+Yv(v)).join('')+'" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>';
 s+='<rect x="'+X0+'" y="'+Math.min(lqY,Yv(hd[1]))+'" width="'+(X1-X0)+'" height="'+Math.abs(lqY-Yv(hd[1]))+'" fill="rgba(246,70,93,'+(.06+.14*cl((lev-20)/105))+')"/>';
 s+='<line x1="'+X0+'" x2="'+X1+'" y1="'+lqY+'" y2="'+lqY+'" stroke="'+R+'" stroke-width="4" stroke-dasharray="14 10"/>';
 s+='<circle cx="'+hd[0]+'" cy="'+Yv(hd[1])+'" r="12" fill="'+(touch?R:'#fff')+'" style="filter:drop-shadow(0 0 14px '+(touch?R:'#fff')+')"/>';
 const below=Yv(lq)>Y1+18;
 let h='<div class="ab" style="left:0;top:360px;width:1080px;height:990px;background:radial-gradient(circle at 50% 25%,#141a20,#07090A 70%)"></div>';
 h+='<svg class="ab" width="1080" height="1350" style="left:0;top:0">'+s+'</svg>';
 h+='<div class="ab mono" style="right:40px;top:'+(lqY+10)+'px;font-size:26px;font-weight:700;color:'+R+';background:rgba(7,9,10,.75);padding:2px 10px;border-radius:8px">Est. liquidation '+fmt(lq)+(below?' ↓':'')+'</div>';
 h+='<div class="ab mono" style="left:'+(hd[0]+18)+'px;top:'+(Yv(hd[1])-44)+'px;font-size:24px;color:#fff;background:rgba(7,9,10,.75);padding:2px 8px;border-radius:8px">'+fmt(hd[1])+'</div>';
 h+='<div class="ab" style="left:40px;top:388px"><div class="mono" style="font-size:22px;letter-spacing:4px;color:#9aa1a8">LEVERAGE</div><div class="mono" style="font-size:'+(96+26*(1-pop))+'px;line-height:1;font-weight:700;color:'+col+';text-shadow:0 0 30px '+col+'88">'+lev+'x</div></div>';
 if(lev>20){const k=cl((f-70)/8);h+='<div class="ab" style="right:40px;top:400px;display:flex;align-items:center;gap:12px;padding:10px 16px;border-radius:999px;background:rgba(246,70,93,.14);border:2px solid '+R+';opacity:'+k+'"><span style="width:30px;height:30px;border-radius:9px;background:'+L+';display:grid;place-items:center"><img src="'+A.sym+'" style="width:18px;filter:invert(1)"></span><span style="font:800 24px Inter Tight;color:#fff">Hotcoin bot:</span><span style="font:700 24px Inter Tight;color:'+R+'">liquidation risk</span></div>'}
 return h}
function endCard(f){const k=f-END;let h='<div class="ab" style="inset:0;background:#fff"></div><div class="ab" style="inset:0;background-image:radial-gradient(rgba(11,14,17,.08) 1.5px,transparent 1.8px);background-size:26px 26px;-webkit-mask:radial-gradient(circle at 50% 50%,transparent 30%,#000 80%)"></div><div class="ab" style="left:-200px;top:-200px;width:700px;height:700px;border-radius:50%;background:radial-gradient(rgba(184,242,106,.22),transparent 65%)"></div><div class="ab" style="right:-220px;bottom:-220px;width:760px;height:760px;border-radius:50%;background:radial-gradient(rgba(126,194,90,.18),transparent 65%)"></div>';
 const words=["Should've",'trusted','<br>','your','bot.'];
 if(k<50){const out=cl((k-38)/10);h+='<div class="ab" style="left:0;right:0;top:560px;text-align:center;font:700 84px/1.2 Unbounded;color:#0B0E11;letter-spacing:-1px">'+words.map((w,i)=>{if(w==='<br>')return '<br>';const a=cl((k-i*5)/8);const y=(1-eo(a))*40-out*40;return '<span style="display:inline-block;margin:0 10px;opacity:'+(a*(1-out))+';transform:translateY('+y+'px);filter:blur('+((1-a)*8+out*8)+'px);'+(w==='bot.'?'color:#3E7A22':'')+'">'+w+'</span>'}).join('')+'</div>'}
 else{const a=cl((k-52)/10),b=cl((k-60)/10);h+='<div class="ab" style="left:0;right:0;top:470px;text-align:center"><img src="'+A.logo+'" style="height:92px;opacity:'+a+';transform:translateY('+(1-eo(a))*20+'px)"><div style="font:700 84px/1.15 Unbounded;color:#0B0E11;margin-top:80px;opacity:'+a+';transform:translateY('+(1-eo(a))*30+'px)">Trading bots<br>on Hotcoin</div><div style="display:inline-block;margin-top:44px;padding:16px 34px;border-radius:999px;background:#B8F26A;font:800 44px Inter Tight;color:#0B0E11;opacity:'+b+';transform:scale('+(.85+.15*eo(b))+')">Available now</div></div>'}
 return h}
window.renderFrame=(f,cut,tpl)=>{const st=document.getElementById('st');let h='';
 if(f<BOOM){h=caption()+chart(f)+'<img src="'+cut+'" class="ab" style="left:-54px;top:585px;width:1188px;height:765px;z-index:10">'+
  '<div class="lab" style="left:40px;top:1150px;width:330px">Me</div><div class="lab" style="left:470px;top:1150px;width:440px">My Hotcoin bot</div>'}
 else if(f<LIQ){const k=f-BOOM;h=caption()+'<div class="ab" style="left:0;top:360px;width:1080px;height:990px;overflow:hidden;background:#fff"><img src="'+tpl+'" style="position:absolute;left:50%;top:0;height:990px;width:1538px;transform:translateX(-50%) scale('+(1+k*.01)+')"></div>'+(k<2?'<div class="ab" style="left:0;top:360px;width:1080px;height:990px;background:rgba(255,255,255,'+(1-k*.5)+')"></div>':'')}
 else if(f<END){const k=f-LIQ;const g=(k%4<2)?5:-5;const a=cl(k/3);
  h=caption()+'<div class="ab" style="left:0;top:360px;width:1080px;height:990px;background:#B0122A;display:grid;place-items:center;text-align:center"><div style="opacity:'+a+';transform:translateX('+g+'px) scale('+(1.15-.15*eo(a))+')"><div style="font:900 132px/1 Inter Tight;color:#fff;text-shadow:'+(-g)+'px 0 0 #00e5ff,'+g+'px 0 0 #ff0040">LIQUIDATED</div><div class="mono" style="font-size:110px;font-weight:700;color:#fff;margin-top:30px">-100%</div></div></div>'}
 else h=endCard(f);
 st.innerHTML=h};
window.ready=document.fonts.ready.then(()=>1);
</script></body></html>`;
const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
await page.setContent(html, { waitUntil: 'networkidle' }); await page.evaluate(() => window.ready);
const ONLY = process.argv[5] ? process.argv[5].split(',').map(Number) : null;
for (let f = 0; f < N; f++) {
  if (ONLY && !ONLY.includes(f)) continue; const p3 = String(f).padStart(3, '0');
  const cut = f < BOOM ? d64(`${CUT}/${p3}.png`) : null, tpl = f >= BOOM && f < LIQ ? d64(`${TPL}/${p3}.png`) : null;
  await page.evaluate(([f, c, t]) => window.renderFrame(f, c, t), [f, cut, tpl]);
  await page.screenshot({ path: `${OUT}/${String(f).padStart(4, '0')}.png` });
}
await browser.close(); console.log('frames done');
