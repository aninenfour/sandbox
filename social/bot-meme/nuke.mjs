// "My trading bot trying to stop me from nuking my portfolio" meme (Dec 15, 2026), 1080x1350 @30fps.
// Template: viral "What really happened at Chernobyl" edit (x.com/litteralyme0/status/2132776576467227034), supplied by the user.
// The two people are cut out per frame (nuke-cut.py, rembg u2net_human_seg) and placed in front of our own trading-room scene.
// The bot popup shows the real Martingale bot leverage check (>20x "Liquidation risk", from the PRD). Screen numbers are a joke
// about manual over-leverage, not data. No Hotcoin UI on the "manual" screens.
// Run: PW_PATH=$(npm root -g)/playwright node social/bot-meme/nuke.mjs <cutDir> <outDir>
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url); const { chromium } = require(process.env.PW_PATH || 'playwright');
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '../..');
const CUT = process.argv[2], OUT = process.argv[3]; fs.mkdirSync(OUT, { recursive: true });
const d64 = p => 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
const A = { logo: d64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-white.png`), sym: d64(`${ROOT}/hotcoin-tradfi/public/brand/symbol-mono-white.png`) };
const NCUT = 257, BOOM = 238, N = 293; // template frames, liquidation start, total frames (adds a 1.2s end tag)

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1350px;overflow:hidden;background:#fff}
.ab{position:absolute}.mono{font-family:'JetBrains Mono',monospace}
.mon{position:absolute;border-radius:14px;background:#06080a;border:6px solid #1b2026;box-shadow:0 0 40px rgba(246,70,93,.18),inset 0 0 30px rgba(0,0,0,.8);overflow:hidden}
.lab{position:absolute;text-align:center;font:900 54px/1 'Inter Tight';color:#fff;-webkit-text-stroke:12px #000;paint-order:stroke;z-index:20}
</style></head><body><div id="st" class="ab" style="inset:0"></div><script>
const A=${JSON.stringify(A)};const BOOM=${BOOM},NCUT=${NCUT};
const R='#F6465D',G='#2DBD85',L='#B8F26A';
let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function candles(f,w,h){seed=5;let p=100,s='';const n=22,cw=w/n;const vis=Math.min(n,8+Math.floor(f/14));const ps=[];for(let i=0;i<n;i++){const o=p;p=p-(rnd()*3.2-.9);ps.push([o,p,Math.max(o,p)+rnd()*1.2,Math.min(o,p)-rnd()*1.2])}
 const mn=Math.min(...ps.slice(0,vis).map(c=>c[3]))-2,mx=Math.max(...ps.slice(0,vis).map(c=>c[2]))+2;const Y=v=>12+(h-24)*(1-(v-mn)/(mx-mn));
 for(let i=0;i<vis;i++){const [o,c,hi,lo]=ps[i];const col=c>=o?G:R;const x=i*cw+cw/2;s+='<line x1="'+x+'" x2="'+x+'" y1="'+Y(hi)+'" y2="'+Y(lo)+'" stroke="'+col+'" stroke-width="2"/><rect x="'+(x-cw*.32)+'" y="'+Y(Math.max(o,c))+'" width="'+cw*.64+'" height="'+Math.max(2,Math.abs(Y(o)-Y(c)))+'" fill="'+col+'"/>'}
 return '<svg width="'+w+'" height="'+h+'">'+s+'</svg>'}
const LOG=['MARKET LONG 125x','REMOVE STOP LOSS','ADD MARGIN','MARKET LONG 125x','AVERAGE DOWN','MAX LEVERAGE','IGNORE WARNING','ALL IN','MARKET LONG 125x','CANCEL TAKE PROFIT'];
function scene(f){const t=f/30;const panic=cl((t-1)/6.5);const pnl=-(12.4+85.4*Math.pow(cl(t/7.9),1.6));const liq=Math.max(.1,2.4-2.3*cl(t/7.6));
 const shake=panic*panic*9;const sx=Math.sin(f*1.7)*shake,sy=Math.cos(f*2.3)*shake*.6;const alarm=.5+.5*Math.sin(f*.9);
 let h='<div class="ab" style="left:0;top:360px;width:1080px;height:990px;overflow:hidden;background:radial-gradient(circle at 50% 30%,#1a0b0e,#07090A 70%)"><div class="ab" style="inset:-20px;transform:translate('+sx+'px,'+sy+'px)">';
 // monitors: one row above the heads
 h+='<div class="mon" style="left:720px;top:30px;width:330px;height:250px;padding:12px"><div class="mono" style="font-size:17px;color:#aaa">BTCUSDT PERP · 1m</div>'+candles(f,300,200)+'</div>';
 h+='<div class="mon" style="left:30px;top:30px;width:330px;height:250px;display:grid;place-items:center;text-align:center"><div><div class="mono" style="font-size:19px;color:#aaa">UNREALIZED PNL</div><div class="mono" style="font-size:76px;font-weight:700;color:'+R+';text-shadow:0 0 24px rgba(246,70,93,.5)">'+pnl.toFixed(1)+'%</div><div class="mono" style="font-size:19px;color:'+(liq<1?R:'#F0B90B')+';margin-top:8px">LIQ. DISTANCE '+liq.toFixed(1)+'%</div></div></div>';
 h+='<div class="mon" style="left:375px;top:30px;width:330px;height:250px;display:grid;place-items:center;text-align:center"><div><div class="mono" style="font-size:19px;color:#aaa">LEVERAGE</div><div class="mono" style="font-size:110px;font-weight:700;color:'+R+';text-shadow:0 0 '+(20+30*alarm)+'px '+R+'">125x</div></div></div>';
 // scrolling margin call banner behind the heads
 const off=(f*14)%560;h+='<div class="ab" style="left:-20px;top:300px;width:1140px;height:64px;background:'+(t>3&&alarm>.5?'#5a0a16':'#2a0a10')+';overflow:hidden;border-top:2px solid '+R+';border-bottom:2px solid '+R+'"><div class="mono" style="white-space:nowrap;font-size:34px;font-weight:700;color:'+R+';line-height:60px;transform:translateX(-'+off+'px)">'+'MARGIN CALL ⚠ MARGIN CALL ⚠ MARGIN CALL ⚠ MARGIN CALL ⚠ MARGIN CALL ⚠ MARGIN CALL ⚠ '.repeat(2)+'</div></div>';
 // console with buttons behind the hands
 const BT=[['LONG 125x',R],['ALL IN',R],['REMOVE SL','#F0B90B'],['ADD MARGIN','#F0B90B'],['CLOSE',G]];
 h+='<div class="ab" style="left:0;top:800px;width:1120px;height:200px;background:linear-gradient(180deg,#1c2229,#0d1014);border-top:4px solid #2c333b"></div>';
 BT.forEach(([b,c],i)=>{const on=((f>>2)+i*3)%5===0&&t>.5;h+='<div class="ab mono" style="left:'+(36+i*212)+'px;top:'+(826)+'px;width:190px;height:74px;border-radius:14px;display:grid;place-items:center;font-size:22px;font-weight:700;color:#0B0E11;background:'+c+';opacity:'+(on?1:.55)+';box-shadow:0 0 '+(on?40:8)+'px '+c+'">'+b+'</div>'});
 h+='</div>';
 // red alarm
 h+='<div class="ab" style="inset:0;background:radial-gradient(ellipse at 50% 40%,transparent 40%,rgba(246,70,93,'+(panic*.55*alarm)+') 100%)"></div></div>';
 return h}
function popup(f){const t=f/30;if(t<2.2||f>=BOOM)return '';const k=cl((t-2.2)*5);const pulse=.5+.5*Math.sin(f*.8);
 return '<div class="ab" style="left:712px;top:376px;width:356px;z-index:15;padding:16px 18px;border-radius:24px;background:linear-gradient(180deg,rgba(30,36,42,.97),rgba(14,17,20,.97));border:2px solid '+R+';box-shadow:0 0 '+(30+30*pulse)+'px rgba(246,70,93,.6);transform:scale('+(.7+.3*k)+');opacity:'+k+';transform-origin:80% 0">'+
 '<div style="display:flex;align-items:center;gap:12px;margin-bottom:10px"><div style="width:44px;height:44px;border-radius:12px;background:'+L+';display:grid;place-items:center"><img src="'+A.sym+'" style="width:26px;filter:invert(1)"></div><span style="font:800 22px Inter Tight;color:#fff">Hotcoin bot</span></div>'+
 '<div style="display:flex;align-items:center;gap:12px"><span style="width:16px;height:16px;border-radius:50%;background:'+R+';box-shadow:0 0 14px '+R+'"></span><span class="mono" style="font-size:24px;font-weight:700;color:'+R+'">&gt;20x</span><span style="font:700 23px Inter Tight;color:#fff">Liquidation risk</span></div>'+
 '<div style="font:600 19px/1.3 Inter Tight;color:#aeb4ba;margin-top:8px">'+(t<5?'Let me run the rules: 0.5% steps, 1% TP, 5x.':'Bro. Please. Stop pressing buttons.')+'</div></div>'}
function caption(){return '<div class="ab" style="left:0;top:0;width:1080px;height:360px;background:#fff;display:grid;place-items:center;padding:0 54px"><div style="font:800 60px/1.18 Inter Tight;color:#000;text-align:center">My trading bot trying to stop me from nuking my portfolio with my manual setup:</div></div>'}
window.renderFrame=(f,cut)=>{const st=document.getElementById('st');let h='';
 if(f<BOOM){h=caption()+scene(f)+'<img src="'+cut+'" class="ab" style="left:-135px;top:481px;width:1350px;height:869px;z-index:10">'+popup(f)+
  '<div class="lab" style="left:40px;top:1150px;width:330px">Me</div><div class="lab" style="left:470px;top:1150px;width:440px">My Hotcoin bot</div>'}
 else if(f<NCUT){const k=f-BOOM;const flash=k<3;const g=(k%4<2)?6:-6;
  h=caption()+'<div class="ab" style="left:0;top:360px;width:1080px;height:990px;background:'+(flash?'#fff':'#B0122A')+';display:grid;place-items:center;text-align:center">'+(flash?'':'<div style="transform:translateX('+g+'px)"><div style="font:900 132px/1 Inter Tight;color:#fff;text-shadow:'+(-g)+'px 0 0 #00e5ff,'+g+'px 0 0 #ff0040">LIQUIDATED</div><div class="mono" style="font-size:110px;font-weight:700;color:#fff;margin-top:30px">-100%</div><div style="font:700 36px Inter Tight;color:#ffd0d6;margin-top:30px">Position closed by the market</div></div>')+'</div>'}
 else{const k=f-NCUT;const a=cl(k/5);
  h='<div class="ab" style="inset:0;background:radial-gradient(circle at 50% 40%,#16201a,#07090A 70%)"></div><div class="ab" style="left:0;right:0;top:420px;text-align:center;opacity:'+a+';transform:translateY('+(1-a)*24+'px)"><img src="'+A.logo+'" style="height:84px"><div style="font:900 84px/1.08 Inter Tight;color:#fff;margin-top:60px">Should&#39;ve let<br>the <span style="color:'+L+';text-shadow:0 0 30px rgba(184,242,106,.6)">bot</span> drive.</div><div style="font:600 36px Inter Tight;color:#aeb4ba;margin-top:36px">Futures Martingale bot, now in Trading bots</div></div>'}
 st.innerHTML=h};
window.ready=document.fonts.ready.then(()=>1);
</script></body></html>`;
const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
await page.setContent(html, { waitUntil: 'networkidle' }); await page.evaluate(() => window.ready);
const ONLY = process.argv[4] ? process.argv[4].split(',').map(Number) : null;
for (let f = 0; f < N; f++) {
  if (ONLY && !ONLY.includes(f)) continue;
  const cut = f < BOOM ? d64(`${CUT}/${String(f).padStart(3, '0')}.png`) : null;
  await page.evaluate(([f, c]) => window.renderFrame(f, c), [f, cut]);
  await page.screenshot({ path: `${OUT}/${String(f).padStart(4, '0')}.png` });
}
await browser.close(); console.log('frames done');
