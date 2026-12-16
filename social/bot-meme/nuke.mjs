// "My trading bot trying to stop me from nuking my portfolio" meme v4 (Dec 16, 2026), 1080x1350 @30fps, 15.5 s.
// Template: viral "What really happened at Chernobyl" edit (x.com/litteralyme0/status/2132776576467227034), supplied by the user.
// People cut out per frame (nuke-cut.py, rembg u2net_human_seg) in front of an app-style BTCUSDT Perp screen: a leverage slider
// (like a PC volume fader) he drags from 2x to 200x, then he hits Sell / Short, price pumps into the liquidation line, boom
// (template explosion, slowed), LIQUIDATED, and a white end card with one line at a time.
// Est. liq. for a short: entry x (1 + 1/leverage - 0.4% maintenance margin), entry 44,600 (BTC about 44.6k, Dec 15 2026).
// Illustrative joke numbers, not data. Audio (mix-nuke.py): his voice separated from the template with demucs, original music
// (make-nuke-beat.py) ducked under it, uisfx 0.4.0 CC0 sounds; mastered to -16 LUFS in the encode.
// Run: PW_PATH=$(npm root -g)/playwright node social/bot-meme/nuke.mjs <cutDir> <templateFramesDir> <outDir> [frames]
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url); const { chromium } = require(process.env.PW_PATH || 'playwright');
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '../..');
const CUT = process.argv[2], TPL = process.argv[3], OUT = process.argv[4]; fs.mkdirSync(OUT, { recursive: true });
const d64 = p => 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
const A = { btc: d64(`${ROOT}/social/app-update-nov-b/assets/coins/btc.png`), logo: d64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-black.png`), sym: d64(`${ROOT}/hotcoin-tradfi/public/brand/symbol-mono-white.png`) };
const BOOM = 244, LIQ = 284, END = 314, N = 464, SELL = 222;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Unbounded:wght@600;700&family=Inter+Tight:wght@600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1350px;overflow:hidden;background:#fff}
.ab{position:absolute}.mono{font-family:'JetBrains Mono',monospace}
.lab{position:absolute;text-align:center;font:900 54px/1 'Inter Tight';color:#fff;-webkit-text-stroke:12px #000;paint-order:stroke;z-index:20}
</style></head><body><div id="st" class="ab" style="inset:0"></div><script>
const A=${JSON.stringify(A)};const BOOM=${BOOM},LIQ=${LIQ},END=${END},N=${N},SELL=${SELL};
const R='#F6465D',G='#2DBD85',Y='#F0B90B',L='#B8F26A';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,eo=t=>1-Math.pow(1-t,3),eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const STEPS=[[0,2],[40,10],[70,25],[100,50],[130,100],[170,150],[205,200]];
const levAt=f=>{let i=0;for(let k=0;k<STEPS.length;k++)if(f>=STEPS[k][0])i=k;const a=i?STEPS[i-1][1]:STEPS[0][1];return lerp(a,STEPS[i][1],eio(cl((f-STEPS[i][0])/9)))};
const zone=l=>l<=5?G:l<=20?Y:R;const E=44600,liqOf=l=>E*(1+1/l-.004);
const fmt=v=>Math.round(v).toLocaleString('en-US');
const base=f=>44600+70*Math.sin(f*.09)+42*Math.sin(f*.23+1)+18*Math.sin(f*.61);
function price(f){if(f<=SELL)return base(f);return lerp(base(SELL),44705,eio(cl((f-SELL)/20)))+6*Math.sin(f*1.3)}
function caption(){return '<div class="ab" style="left:0;top:0;width:1080px;height:360px;background:#fff;display:grid;place-items:center;padding:0 54px"><div style="font:800 60px/1.18 Inter Tight;color:#000;text-align:center">My trading bot trying to stop me from nuking my portfolio with my manual setup:</div></div>'}
function chart(f){const lev=levAt(f);const col=zone(lev);const lq=liqOf(Math.max(2,lev));const sold=f>=SELL;
 const X0=36,X1=870,CF=9,NC=28,CW=(X1-X0)/NC,mn=44420,mx=44760,Y0=618,Y1=785;const Yv=v=>Y1-(Y1-Y0)*(v-mn)/(mx-mn);
 let c='';for(let g=0;g<4;g++){const y=Y0+g*(Y1-Y0)/3;c+='<line x1="'+X0+'" x2="'+X1+'" y1="'+y+'" y2="'+y+'" stroke="#1c2228" stroke-width="1"/>'}
 const nC=Math.floor(f/CF)+1;const first=Math.max(0,nC-NC);
 for(let i=first;i<nC;i++){const a=i*CF,b=Math.min(f,(i+1)*CF);let hi=-1e9,lo=1e9;for(let k=a;k<=b;k++){hi=Math.max(hi,price(k)+5);lo=Math.min(lo,price(k)-5)}
  const o=price(a),cc=price(b);const colr=cc>=o?G:R;const x=X0+(i-first)*CW+CW/2;
  c+='<line x1="'+x+'" x2="'+x+'" y1="'+Yv(hi)+'" y2="'+Yv(lo)+'" stroke="'+colr+'" stroke-width="2.5"/><rect x="'+(x-CW*.36)+'" y="'+Yv(Math.max(o,cc))+'" width="'+CW*.72+'" height="'+Math.max(3,Math.abs(Yv(o)-Yv(cc)))+'" rx="2" fill="'+colr+'"/>'}
 const p=price(f);const above=Yv(lq)<Y0-6;const lqY=Math.max(Y0-6,Yv(lq));const touch=f>=BOOM-3;
 c+='<line x1="'+X0+'" x2="'+X1+'" y1="'+lqY+'" y2="'+lqY+'" stroke="#F0B90B" stroke-width="3" stroke-dasharray="10 8"/>';
 c+='<line x1="'+X0+'" x2="'+X1+'" y1="'+Yv(p)+'" y2="'+Yv(p)+'" stroke="'+(p>=E?G:R)+'" stroke-width="1.5" stroke-dasharray="4 5"/>';
 const tag=(y,txt,bg,fg)=>'<div class="ab mono" style="left:876px;top:'+(y-18)+'px;width:180px;height:36px;border-radius:8px;background:'+bg+';color:'+fg+';font-size:20px;font-weight:700;display:grid;place-items:center">'+txt+'</div>';
 let h='<div class="ab" style="left:0;top:360px;width:1080px;height:990px;background:#0B0E11"></div>';
 // row 1: pair + price, Buy/Sell buttons
 const pc=p>=E?G:R;h+='<div class="ab" style="left:36px;top:386px;display:flex;align-items:center;gap:12px"><img src="'+A.btc+'" style="width:44px;height:44px"><span style="font:800 34px Inter Tight;color:#fff">BTCUSDT</span><span style="font:600 17px Inter Tight;color:#aeb4ba;background:#1e2329;padding:4px 9px;border-radius:6px">Perp</span><span class="mono" style="font-size:36px;font-weight:700;color:'+pc+';margin-left:8px">'+p.toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:1})+'</span></div>';
 const pr=f>=SELL&&f<SELL+7;const rp=cl((f-SELL)/12);
 h+='<div class="ab" style="left:648px;top:380px;width:190px;height:58px;border-radius:14px;background:'+G+';opacity:.45;display:grid;place-items:center;font:800 23px Inter Tight;color:#fff">Buy / Long</div>';
 h+='<div class="ab" style="left:852px;top:380px;width:192px;height:58px;border-radius:14px;background:'+R+';display:grid;place-items:center;font:800 23px Inter Tight;color:#fff;transform:scale('+(pr?.9:1)+');box-shadow:0 0 '+(sold?40:0)+'px rgba(246,70,93,.8)">Sell / Short</div>';
 if(f>=SELL&&rp<1)h+='<div class="ab" style="left:'+(948-90*rp)+'px;top:'+(409-90*rp)+'px;width:'+(180*rp)+'px;height:'+(180*rp)+'px;border-radius:50%;border:5px solid rgba(246,70,93,'+(1-rp)+')"></div>';
 // row 2: leverage slider, like a volume fader
 const u=(lev-2)/198,TX0=210,TX1=1030,kx=TX0+(TX1-TX0)*u;
 h+='<div class="ab" style="left:36px;top:518px;font:700 24px Inter Tight;color:#aeb4ba">Leverage</div>';
 h+='<div class="ab" style="left:'+TX0+'px;top:524px;width:'+(TX1-TX0)+'px;height:20px;border-radius:10px;background:#232a31"></div>';
 h+='<div class="ab" style="left:'+TX0+'px;top:524px;width:'+(kx-TX0)+'px;height:20px;border-radius:10px;background:linear-gradient(90deg,'+G+' 0px,'+Y+' 140px,'+R+' 330px,'+R+' 100%)"></div>';
 [2,25,50,100,150,200].forEach(v=>{const x=TX0+(TX1-TX0)*(v-2)/198;h+='<div class="ab mono" style="left:'+(x-30)+'px;width:60px;text-align:center;top:556px;font-size:19px;color:#6d757d">'+v+'x</div>'});
 h+='<div class="ab" style="left:'+(kx-27)+'px;top:507px;width:54px;height:54px;border-radius:50%;background:#fff;box-shadow:0 0 0 6px '+col+'55,0 6px 16px rgba(0,0,0,.6)"></div>';
 h+='<div class="ab mono" style="left:'+Math.min(950,Math.max(150,kx-62))+'px;top:452px;width:124px;height:46px;border-radius:10px;background:'+col+';color:#0B0E11;font-size:30px;font-weight:700;display:grid;place-items:center">'+Math.round(lev)+'x</div>';
 h+='<svg class="ab" width="1080" height="1350" style="left:0;top:0">'+c+'</svg>';
 h+=tag(Yv(p),fmt(p),touch?R:pc,'#fff')+tag(lqY,'Liq. '+fmt(lq)+(above?' ↑':''),'#F0B90B','#0B0E11');
 if(sold)h+='<div class="ab mono" style="left:36px;top:452px;font-size:22px;font-weight:700;color:#fff;background:'+R+';padding:6px 12px;border-radius:8px">Short 200x · filled</div>';
 return h}
function endCard(f){const k=f-END;let h='<div class="ab" style="inset:0;background:#fff"></div><div class="ab" style="inset:0;background-image:radial-gradient(rgba(11,14,17,.08) 1.5px,transparent 1.8px);background-size:26px 26px;-webkit-mask:radial-gradient(circle at 50% 50%,transparent 30%,#000 80%)"></div><div class="ab" style="left:-200px;top:-200px;width:700px;height:700px;border-radius:50%;background:radial-gradient(rgba(184,242,106,.22),transparent 65%)"></div><div class="ab" style="right:-220px;bottom:-220px;width:760px;height:760px;border-radius:50%;background:radial-gradient(rgba(126,194,90,.18),transparent 65%)"></div>';
 const words=["Should've",'trusted','your','bot.'];
 if(k<76){const out=cl((k-64)/11);h+='<div class="ab" style="left:0;right:0;top:640px;text-align:center;white-space:nowrap;font:700 50px/1.2 Unbounded;color:#0B0E11;letter-spacing:-.5px">'+words.map((w,i)=>{const a=cl((k-i*4)/8);const y=(1-eo(a))*30-out*30;return '<span style="display:inline-block;margin:0 8px;opacity:'+(a*(1-out))+';transform:translateY('+y+'px);filter:blur('+((1-a)*6+out*6)+'px);'+(w==='bot.'?'color:#3E7A22':'')+'">'+w+'</span>'}).join('')+'</div>'}
 else{const a=cl((k-80)/10),b=cl((k-90)/10);h+='<div class="ab" style="left:0;right:0;top:520px;text-align:center"><img src="'+A.logo+'" style="height:78px;opacity:'+a+';transform:translateY('+(1-eo(a))*20+'px)"><div style="white-space:nowrap;font:700 50px/1.2 Unbounded;color:#0B0E11;margin-top:64px;opacity:'+a+';transform:translateY('+(1-eo(a))*24+'px)">Trading bots on Hotcoin</div><div style="display:inline-block;margin-top:40px;padding:14px 32px;border-radius:999px;background:#B8F26A;font:800 34px Inter Tight;color:#0B0E11;opacity:'+b+';transform:scale('+(.85+.15*eo(b))+')">Available now</div></div>'}
 return h}
window.renderFrame=(f,cut,tpl)=>{const st=document.getElementById('st');let h='';
 if(f<BOOM){h=caption()+chart(f)+'<img src="'+cut+'" class="ab" style="left:-54px;top:585px;width:1188px;height:765px;z-index:10">'+
  '<div class="lab" style="left:40px;top:1150px;width:330px">Me</div><div class="lab" style="left:470px;top:1150px;width:440px">My Hotcoin bot</div>'}
 else if(f<LIQ){const k=f-BOOM;const sh=k<14?(k%2?10:-10)*(1-k/14):0;h=caption()+'<div class="ab" style="left:0;top:360px;width:1080px;height:990px;overflow:hidden;background:#fff"><img src="'+tpl+'" style="position:absolute;left:50%;top:0;height:990px;width:1538px;transform:translateX(-50%) translate('+sh+'px,'+(-sh)+'px) scale('+(1+k*.006)+')"></div>'+(k<2?'<div class="ab" style="left:0;top:360px;width:1080px;height:990px;background:rgba(255,255,255,'+(1-k*.5)+')"></div>':'')}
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
  const cut = f < BOOM ? d64(`${CUT}/${p3}.png`) : null;
  const tf = BOOM + Math.min(12, Math.floor((f - BOOM) * 13 / (LIQ - BOOM))); // 13 explosion frames slowed to fill BOOM..LIQ
  const tpl = f >= BOOM && f < LIQ ? d64(`${TPL}/${String(tf).padStart(3, '0')}.png`) : null;
  await page.evaluate(([f, c, t]) => window.renderFrame(f, c, t), [f, cut, tpl]);
  await page.screenshot({ path: `${OUT}/${String(f).padStart(4, '0')}.png` });
}
await browser.close(); console.log('frames done');
