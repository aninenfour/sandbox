// PT video 02/12/2026: Warren Buffett tribute, square 1080x1080, 30 s, no voice, pt-BR on-screen captions, original music.
// Sources (verified 02/12):
//  - Death: Berkshire Hathaway press release 01/12/2026 (berkshirehathaway.com/news/dec0126.pdf): "passed away peacefully today at the age of 96".
//  - Returns: Berkshire 2025 annual letter, "Berkshire's Performance vs. the S&P 500" table (letters/2025ltr.pdf): yearly % changes 1965-2025,
//    Compounded Annual Gain 1965-2025 19.7% vs 10.5%; Overall Gain 1964-2025 6,099,294% vs 46,061% -> US$1,000 = ~US$61.0M vs ~US$462K.
//    The yearly series (berkshire.json, compounded from the rounded yearly figures) is rescaled so its 2025 end matches the letter's overall gain.
//  - "60 years": same letter, "Berkshire treated its shareholders as true partners for 60 years".
// Footage (stills, Wikimedia Commons): Senior yearbook photo (public domain, Woodrow Wilson High School); "Warren Buffett at the 2015 SelectUSA
//  Investment Summit" (public domain, US International Trade Administration); "Warren Buffett KU Visit" (Mark Hirschey, CC BY-SA 2.0).
//  Obama Oval Office photo deliberately not used (politically neutral). No implied endorsement: tribute/news, Hotcoin logo small at the end only.
// Music v2 (owner 02/12: real track, not generated): "Skyline" by Eugenio Mininni, Mixkit Stock Music Free License (commercial use OK, no attribution needed; the mp3 is not committed).
// Run: PW_PATH=$(npm root -g)/playwright node social/pt/video/buffett/render.mjs   (writes frames, then ffmpeg in make.sh)
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const D = '/home/user/sandbox/social/pt/video/buffett';
const FPS = 30, DUR = 30, N = FPS * DUR;
const img = (f) => 'data:image/jpeg;base64,' + fs.readFileSync(`${D}/img/${f}`).toString('base64');
const L = 'data:image/png;base64,' + fs.readFileSync('/home/user/sandbox/hotcoin-tradfi/public/brand/logo-official-white.png').toString('base64');
const raw = JSON.parse(fs.readFileSync(`${D}/berkshire.json`));
const kb = 61000 / raw.at(-1).b, ks = 461.6 / raw.at(-1).s; // thousands of US$ at the end, per the letter's overall gain
const series = raw.map((r) => ({y: r.y, b: r.b * kb / 1000 * 1000 / 1000, s: r.s * ks / 1000}));
// b, s in thousands of US$ scaled so 2025 = 61,000 and 461.6
series.forEach((r, i) => { r.b = raw[i].b * (61000000 / raw.at(-1).b) / 1000; r.s = raw[i].s * (461610 / raw.at(-1).s) / 1000; });
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&family=Inter+Tight:wght@500;600;700&family=Martian+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1080px;overflow:hidden;position:relative;background:#0B0E11;color:#fff}
.ph{position:absolute;inset:0;background-size:cover;background-position:center;opacity:0}
.cap{position:absolute;left:0;right:0;bottom:0;padding:34px 70px 44px;background:linear-gradient(180deg,rgba(11,14,17,0),rgba(11,14,17,.92) 32%);font-family:'Inter Tight';font-weight:600;font-size:46px;line-height:1.18;text-align:center;opacity:0}
#chart{position:absolute;inset:0;opacity:0}
.mono{font-family:'Martian Mono';}
.b{font-family:'Bricolage Grotesque';font-variation-settings:'opsz' 96}
</style></head><body>
<div class="ph" id="p1" style="background-image:url(${img('m_yearbook.jpg')})"></div>
<div class="ph" id="p2" style="background-image:url(${img('m_selectusa.jpg')})"></div>
<div class="ph" id="p3" style="background-image:url(${img('m_ku.jpg')})"></div>
<div class="ph" id="p4" style="background-image:url(${img('m_selectusa.jpg')})"></div>
<div id="chart">
  <div class="mono" style="position:absolute;left:70px;top:70px;font-size:22px;letter-spacing:2px;color:rgba(255,255,255,.6)">US$ 1.000 INVESTIDOS EM 1964</div>
  <div class="b" id="yr" style="position:absolute;left:70px;top:108px;font-size:120px;font-weight:800;letter-spacing:-3px">1964</div>
  <svg id="svg" width="1080" height="1080" style="position:absolute;inset:0"></svg>
  <div id="lb" class="b" style="position:absolute;font-size:48px;font-weight:800;color:#B8F26A;opacity:0">US$ 61 milhões</div>
  <div class="mono" id="lbk" style="position:absolute;font-size:20px;color:#B8F26A;opacity:0;letter-spacing:1px">BERKSHIRE</div>
  <div id="ls" class="b" style="position:absolute;font-size:36px;font-weight:800;color:rgba(255,255,255,.75);opacity:0">US$ 462 mil</div>
  <div class="mono" id="lsk" style="position:absolute;font-size:20px;color:rgba(255,255,255,.6);opacity:0;letter-spacing:1px">S&amp;P 500</div>
</div>
<div class="cap" id="cap"></div>
<div id="end" style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0">
  <div class="b" style="font-size:96px;font-weight:800;letter-spacing:-2px">Obrigado, Buffett.</div>
  <div class="mono" style="font-size:24px;color:rgba(255,255,255,.6);margin-top:18px;letter-spacing:2px">1930 · 2026</div>
  <img src="${L}" style="position:absolute;bottom:70px;height:34px;opacity:.9">
</div>
<script>
const S=${JSON.stringify(series)};
const CAPS=[[0.3,4.4,'Warren Buffett, ainda no colégio.'],[4.6,9.0,'Na Berkshire, ele fez história por 60 anos.'],
 [9.2,19.6,''],[19.8,24.0,'19,7% ao ano por 61 anos.<br>O S&amp;P 500: 10,5%.'],[24.2,28.2,'Morreu em 1º de dezembro, aos 96.']];
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)), ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
const fade=(t,a,b,f=.45)=>cl(Math.min((t-a)/f,(b-t)/f),0,1);
const X0=110,X1=830,Y0=930,Y1=330, maxB=S[S.length-1].b;
const px=i=>X0+(X1-X0)*i/(S.length-1), py=v=>Y0-(Y0-Y1)*v/maxB;
window.render=(t)=>{
  const ph=[['p1',0,4.6,1.0,1.12],['p2',4.4,9.2,1.05,1.15],['p3',19.6,24.2,1.12,1.02],['p4',24.0,28.4,1.2,1.32]];
  for(const [id,a,b,z0,z1] of ph){const e=document.getElementById(id);e.style.opacity=fade(t,a,b,.5);const k=cl((t-a)/(b-a),0,1);e.style.transform='scale('+(z0+(z1-z0)*k)+')';}
  const c=CAPS.find(c=>t>=c[0]&&t<=c[1]); const cap=document.getElementById('cap');
  if(c&&c[2]){cap.innerHTML=c[2];cap.style.opacity=fade(t,c[0],c[1],.3);}else cap.style.opacity=0;
  const ch=document.getElementById('chart'); ch.style.opacity=fade(t,9.0,19.8,.5);
  const k=ease(cl((t-9.6)/7.4,0,1)), n=1+k*(S.length-1), i=Math.floor(n-1e-9), fr=n-1-i;
  const pts=(key)=>{let p=[];for(let j=0;j<=i&&j<S.length;j++)p.push([px(j),py(S[j][key])]);
    if(i+1<S.length){const a=S[i][key],b=S[i+1][key];p.push([px(i+fr),py(a+(b-a)*fr)]);}return p;};
  const pb=pts('b'), ps=pts('s'), d=p=>'M'+p.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' L');
  const lb=pb[pb.length-1], ls=ps[ps.length-1];
  document.getElementById('svg').innerHTML='<line x1="'+X0+'" y1="'+Y0+'" x2="'+X1+'" y2="'+Y0+'" stroke="rgba(255,255,255,.18)" stroke-width="2"/>'+
   '<path d="'+d(ps)+'" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="5" stroke-linejoin="round"/>'+
   '<path d="'+d(pb)+'" fill="none" stroke="#B8F26A" stroke-width="7" stroke-linejoin="round"/>'+
   '<circle cx="'+lb[0]+'" cy="'+lb[1]+'" r="11" fill="#B8F26A"/><circle cx="'+ls[0]+'" cy="'+ls[1]+'" r="8" fill="#fff"/>';
  const yi=Math.min(S.length-1,Math.round(n-1)); document.getElementById('yr').textContent=S[yi].y;
  const done=cl((t-17.0)/0.6,0,1);
  const L1=document.getElementById('lb'),K1=document.getElementById('lbk'),L2=document.getElementById('ls'),K2=document.getElementById('lsk');
  L1.style.opacity=K1.style.opacity=L2.style.opacity=K2.style.opacity=done;
  L1.style.left='110px';L1.style.top=(Y1+40)+'px';K1.style.left='110px';K1.style.top=(Y1+10)+'px';
  L2.style.left='110px';L2.style.top=(Y1+170)+'px';K2.style.left='110px';K2.style.top=(Y1+140)+'px';
  document.getElementById('end').style.opacity=cl((t-28.3)/0.6,0,1);
};
</script></body></html>`;
fs.mkdirSync(`${D}/frames`, {recursive: true});
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1080, height: 1080}, deviceScaleFactor: 1});
await pg.setContent(html, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(500);
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
for (let f = 0; f < N; f++) {
  if (only && !only.includes(f)) continue;
  await pg.evaluate((t) => window.render(t), f / FPS);
  await pg.screenshot({path: `${D}/frames/f${String(f).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92});
}
await br.close(); console.log('frames done');
