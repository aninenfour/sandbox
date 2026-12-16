// "My trading bot trying to stop me from nuking my portfolio" meme v2 (Dec 16, 2026), 1080x1350 @30fps, 12.4 s.
// Template: viral "What really happened at Chernobyl" edit (x.com/litteralyme0/status/2132776576467227034), supplied by the user.
// People cut out per frame (nuke-cut.py, rembg u2net_human_seg) and placed in front of one simple chart: the leverage he keeps
// raising (5x to 125x, coloured by the bot's leverage zones <=5x / 6-20x / >20x) and the estimated liquidation line climbing
// toward price until they touch. Then the template's own explosion, LIQUIDATED, and a white end card.
// Liq. estimate for a long: entry x (1 - 1/leverage + 0.5% maintenance margin), entry 44,600 (BTC about 44.6k, Dec 15 2026).
// Illustrative joke numbers, not data. Audio (mix-nuke.py): his voice separated from the template with demucs, original music
// (make-nuke-beat.py) ducked under it, uisfx 0.4.0 CC0 sounds; mastered to -16 LUFS in the encode.
// Run: PW_PATH=$(npm root -g)/playwright node social/bot-meme/nuke.mjs <cutDir> <templateFramesDir> <outDir> [frames]
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url); const { chromium } = require(process.env.PW_PATH || 'playwright');
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '../..');
const CUT = process.argv[2], TPL = process.argv[3], OUT = process.argv[4]; fs.mkdirSync(OUT, { recursive: true });
const d64 = p => 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
const A = { btc: d64(`${ROOT}/social/app-update-nov-b/assets/coins/btc.png`), logo: d64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-black.png`), sym: d64(`${ROOT}/hotcoin-tradfi/public/brand/symbol-mono-white.png`) };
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
function price(x){return 44600-120*(x)+55*Math.sin(x*21)+34*Math.sin(x*53)+14*Math.sin(x*131)-(x>.9?Math.pow((x-.9)/.1,2)*150:0)} // x 0..1 over the whole clip, ends near 44,480
function caption(){return '<div class="ab" style="left:0;top:0;width:1080px;height:360px;background:#fff;display:grid;place-items:center;padding:0 54px"><div style="font:800 60px/1.18 Inter Tight;color:#000;text-align:center">My trading bot trying to stop me from nuking my portfolio with my manual setup:</div></div>'}
function chart(f){const [lev,s0]=levAt(f);const pop=cl((f-s0)/6);const col=zone(lev);
 const prev=STEPS.filter(([a])=>a<s0).pop();const lq=lerp(prev?liqOf(prev[1]):liqOf(5),liqOf(lev),eo(cl((f-s0)/10)));
 // app-style futures chart: candles built from the price path, right-side price tags, dashed liq line
 const prog=cl(f/(BOOM-2)),NC=26,X0=36,X1=880,CW=(X1-X0)/NC;const mn=44230,mx=44700,Y0=560,Y1=800;const Yv=v=>Y1-(Y1-Y0)*(v-mn)/(mx-mn);
 const done=Math.max(1,Math.ceil(prog*NC));let c='';let last=0;
 for(let i=0;i<done;i++){const u0=i/NC,u1=Math.min(prog,(i+1)/NC);let hi=-1e9,lo=1e9;for(let k=0;k<=6;k++){const v=price(lerp(u0,u1,k/6));hi=Math.max(hi,v+6);lo=Math.min(lo,v-6)}
  const o=price(u0),cc=price(u1);last=cc;const up=cc>=o;const x=X0+i*CW+CW/2;const colr=up?G:R;
  c+='<line x1="'+x+'" x2="'+x+'" y1="'+Yv(hi)+'" y2="'+Yv(lo)+'" stroke="'+colr+'" stroke-width="2"/><rect x="'+(x-CW*.34)+'" y="'+Yv(Math.max(o,cc))+'" width="'+CW*.68+'" height="'+Math.max(3,Math.abs(Yv(o)-Yv(cc)))+'" fill="'+colr+'"/>'}
 for(let g=0;g<4;g++){const y=Y0+g*(Y1-Y0)/3;c='<line x1="'+X0+'" x2="'+X1+'" y1="'+y+'" y2="'+y+'" stroke="#1c2228" stroke-width="1"/>'+c}
 const below=Yv(lq)>Y1+10;const lqY=Math.min(Y1+10,Yv(lq));const touch=f>=BOOM-4;
 c+='<line x1="'+X0+'" x2="'+X1+'" y1="'+lqY+'" y2="'+lqY+'" stroke="#F0B90B" stroke-width="3" stroke-dasharray="10 8"/>';
 c+='<line x1="'+X0+'" x2="'+X1+'" y1="'+Yv(last)+'" y2="'+Yv(last)+'" stroke="'+(touch?R:G)+'" stroke-width="1.5" stroke-dasharray="4 5"/>';
 const tag=(y,txt,bg,fg)=>'<div class="ab mono" style="left:888px;top:'+(y-19)+'px;width:170px;height:38px;border-radius:8px;background:'+bg+';color:'+fg+';font-size:21px;font-weight:700;display:grid;place-items:center">'+txt+'</div>';
 let h='<div class="ab" style="left:0;top:360px;width:1080px;height:990px;background:#0B0E11"></div>';
 // header like the app: coin, pair, Perp chip, change; leverage chip on the right
 h+='<div class="ab" style="left:36px;top:384px;display:flex;align-items:center;gap:14px"><img src="'+A.btc+'" style="width:46px;height:46px"><span style="font:800 36px Inter Tight;color:#fff">BTCUSDT</span><span style="font:600 18px Inter Tight;color:#aeb4ba;background:#1e2329;padding:4px 10px;border-radius:6px">Perp</span><span class="mono" style="font-size:22px;color:'+(last>=44600?G:R)+'">'+((last/44600-1)*100>=0?'+':'')+((last/44600-1)*100).toFixed(2)+'%</span></div>';
 h+='<div class="ab mono" style="left:36px;top:446px;font-size:52px;font-weight:700;color:'+(last>=44600?G:R)+'">'+last.toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:1})+'</div>';
 h+='<div class="ab" style="left:36px;top:520px;display:flex;gap:26px;font:600 19px Inter Tight;color:#7d858d">'+['15m','1H','4H','1D'].map((x,i)=>'<span style="'+(i===0?'color:#fff;background:#1e2329;padding:2px 10px;border-radius:6px':'')+'">'+x+'</span>').join('')+'</div>';
 h+='<div class="ab" style="right:36px;top:392px;text-align:right"><div style="font:600 18px Inter Tight;color:#7d858d;margin-bottom:6px">Cross · Long</div><div class="mono" style="display:inline-block;padding:8px 22px;border-radius:12px;background:'+col+'22;border:2px solid '+col+';font-size:'+(64+20*(1-pop))+'px;line-height:1;font-weight:700;color:'+col+'">'+lev+'x</div></div>';
 h+='<svg class="ab" width="1080" height="1350" style="left:0;top:0">'+c+'</svg>';
 h+=tag(Yv(last),fmt(last),touch?R:G,'#fff')+tag(lqY,'Liq. '+fmt(lq)+(below?' ↓':''),'#F0B90B','#0B0E11');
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
