// "R10 Event" carousel: daily eFootball Cup on the Hotcoin Discord (ongoing), 4:5 (1080x1350 @2x), 2 slides:
//   1 poster (hotcoin-r10-event-discord.png), 2 short league rules (hotcoin-r10-event-rules.png).
// Facts and rules from Alex (Dec 1, 2026): daily eFootball Cup league on Discord, viewers watch and bet on their favourite
//   player; Win +3, Draw +1, Loss -3; 10-minute matches, no extra time or penalties; daily deadline 23:00 UTC; no-show = auto win;
//   team name = registered Discord name. Discord invite: discord.gg/hotcoin.
// Background: stadium-bg.jpg, generated with fal nano-banana-2 (Dec 1, 2026, Alex approved), no people, text or logos.
// Ronaldinho cutout: the official asset from the announcements template (Hotcoin x Ronaldinho partnership).
// Discord glyph: the same official Discord mark path used in social/discord/engage/tutorial.mjs.
// Match screenshots: optional, from our own Discord matches (Alex). Put them in shots/ (01.jpg, 02.jpg) and rerun.
// Run: PW_PATH=$(npm root -g)/playwright node social/r10-discord-football/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const BRAND = DIR + '../../hotcoin-tradfi/public/brand/';
const DISCORD_PATH = fs.readFileSync(DIR + 'discord-path.txt', 'utf8').trim();
const dc = (s, c) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" style="flex:none"><path fill="${c}" d="${DISCORD_PATH}"/></svg>`;
const f = p => 'file://' + p;
const shots = fs.existsSync(DIR + 'shots') ? fs.readdirSync(DIR + 'shots').filter(n => /\.(jpe?g|png|webp)$/i.test(n)).sort().slice(0, 2) : [];

const HEAD = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800;900&family=JetBrains+Mono:wght@700;800&display=block">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:'Inter Tight';color:#fff;background:#07090A}
.bg{position:absolute;inset:0;background:url('${f(DIR + 'stadium-bg.jpg')}') center/cover}
.logo{position:absolute;left:64px;top:60px;height:38px}
.cta{position:absolute;left:64px;right:64px;bottom:60px;height:96px;border-radius:24px;background:#5865F2;display:flex;align-items:center;gap:18px;padding:0 30px;box-shadow:0 20px 50px rgba(0,0,0,.5)}
.cta .t{font:800 36px 'Inter Tight';letter-spacing:-.5px}
.cta .u{margin-left:auto;font:800 30px 'JetBrains Mono';background:#fff;color:#0B0E11;padding:10px 20px;border-radius:14px}
`;

const poster = `${HEAD}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,9,10,.78) 0%,rgba(7,9,10,.35) 34%,rgba(7,9,10,0) 52%,rgba(7,9,10,.25) 72%,rgba(7,9,10,.92) 100%)}
.live{position:absolute;right:64px;top:58px;display:flex;align-items:center;gap:10px;font:800 18px 'JetBrains Mono';letter-spacing:3px;background:rgba(7,9,10,.7);border:1.5px solid rgba(255,255,255,.2);padding:10px 16px;border-radius:99px}
.live i{width:12px;height:12px;border-radius:50%;background:#F6465D;box-shadow:0 0 0 5px rgba(246,70,93,.28)}
.tag{position:absolute;left:64px;top:168px;font:800 20px 'JetBrains Mono';letter-spacing:4px;color:#0B0E11;background:#B8F26A;padding:9px 16px;border-radius:10px}
h1{position:absolute;left:56px;top:218px;font:900 210px/0.84 'Inter Tight';letter-spacing:-9px;text-shadow:0 10px 40px rgba(0,0,0,.5)}
h1 span{color:#B8F26A}
.sub{position:absolute;left:64px;top:596px;width:540px;font:800 40px/1.16 'Inter Tight';letter-spacing:-.6px;text-shadow:0 4px 24px rgba(0,0,0,.7)}
.sub b{color:#B8F26A}
.rd{position:absolute;right:-90px;bottom:170px;width:680px;filter:drop-shadow(0 30px 60px rgba(0,0,0,.65));-webkit-mask-image:linear-gradient(180deg,#000 72%,transparent 98%);mask-image:linear-gradient(180deg,#000 72%,transparent 98%)}
.glow{position:absolute;right:60px;bottom:330px;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,rgba(184,242,106,.35),transparent 65%)}
.shots{position:absolute;left:64px;top:770px;display:flex;gap:16px}
.shots img{width:300px;height:169px;object-fit:cover;border-radius:16px;border:3px solid #B8F26A;box-shadow:0 20px 40px rgba(0,0,0,.6)}
.shots img:nth-child(1){transform:rotate(-3deg)}
.shots img:nth-child(2){transform:rotate(3deg) translateY(16px)}
.ft{position:absolute;left:64px;bottom:186px;display:flex;gap:12px}
.ft span{font:800 24px 'Inter Tight';background:rgba(7,9,10,.78);border:1.5px solid rgba(184,242,106,.45);padding:12px 18px;border-radius:14px}
.ft span b{color:#B8F26A}
</style></head><body>
<div class="bg"></div><div class="shade"></div><div class="glow"></div>
<img class="rd" src="${f(DIR + 'ronaldinho-cutout.png')}">
<img class="logo" src="${f(BRAND + 'logo-official-white.png')}">
<p class="live"><i></i>LIVE EVERY DAY</p>
<p class="tag">eFOOTBALL CUP · DISCORD</p>
<h1>R10<br><span>Event</span></h1>
<p class="sub">Daily eFootball on our Discord. Watch live and <b>bet on your favourite player.</b></p>
${shots.length ? `<div class="shots">${shots.map(n => `<img src="${f(DIR + 'shots/' + n)}">`).join('')}</div>` : ''}
<div class="ft"><span><b>1</b> Join</span><span><b>2</b> Watch</span><span><b>3</b> Bet</span></div>
<div class="cta">${dc(54, '#fff')}<span class="t">Join the match</span><span class="u">discord.gg/hotcoin</span></div>
</body></html>`;

const rules = `${HEAD}
.bg{filter:blur(6px) brightness(.55);transform:scale(1.05)}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,9,10,.6),rgba(7,9,10,.35) 45%,rgba(7,9,10,.85))}
.tag{position:absolute;right:64px;top:58px;font:800 18px 'JetBrains Mono';letter-spacing:3px;color:#0B0E11;background:#B8F26A;padding:10px 16px;border-radius:10px}
h1{position:absolute;left:62px;top:150px;font:900 110px/0.95 'Inter Tight';letter-spacing:-4px}
h1 span{color:#B8F26A}
.pts{position:absolute;left:64px;right:64px;top:318px;display:flex;gap:16px}
.pt{flex:1;height:250px;border-radius:26px;background:rgba(10,14,12,.88);border:1.5px solid rgba(255,255,255,.12);display:flex;flex-direction:column;justify-content:center;align-items:center}
.pt b{font:900 120px/1 'Inter Tight';letter-spacing:-4px}
.pt span{font:800 22px 'JetBrains Mono';letter-spacing:4px;color:rgba(255,255,255,.75);margin-top:10px}
.win b{color:#2DBD85}.draw b{color:#F7C531}.loss b{color:#F6465D}
.list{position:absolute;left:64px;right:64px;top:618px;display:flex;flex-direction:column;gap:18px}
.r{display:flex;align-items:center;gap:22px;height:132px;border-radius:24px;background:rgba(10,14,12,.88);border:1.5px solid rgba(255,255,255,.12);padding:0 30px}
.r i{font:800 30px 'JetBrains Mono';font-style:normal;color:#0B0E11;background:#B8F26A;border-radius:14px;min-width:150px;text-align:center;padding:12px 0}
.r p{font:800 34px/1.15 'Inter Tight';letter-spacing:-.4px}
</style></head><body>
<div class="bg"></div><div class="shade"></div>
<img class="logo" src="${f(BRAND + 'logo-official-white.png')}">
<p class="tag">R10 EVENT</p>
<h1>How it <span>works</span></h1>
<div class="pts"><div class="pt win"><b>+3</b><span>WIN</span></div><div class="pt draw"><b>+1</b><span>DRAW</span></div><div class="pt loss"><b>−3</b><span>LOSS</span></div></div>
<div class="list">
 <div class="r"><i>10 MIN</i><p>One match, no extra time or penalties</p></div>
 <div class="r"><i>23:00</i><p>Daily deadline (UTC)</p></div>
 <div class="r"><i>NO-SHOW</i><p>Your opponent misses it? You win</p></div>
</div>
<div class="cta">${dc(54, '#fff')}<span class="t" style="font-size:30px">Team name = your Discord name</span></div>
</body></html>`;

fs.mkdirSync(DIR + 'out', {recursive: true});
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
for (const [name, html] of [['hotcoin-r10-event-discord', poster], ['hotcoin-r10-event-rules', rules]]) {
  const file = DIR + 'out/' + name + '.html';
  fs.writeFileSync(file, html);
  await p.goto('file://' + file);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(1200);
  await p.screenshot({path: DIR + name + '.png'});
}
await b.close();
console.log('done', shots.length, 'shots');
