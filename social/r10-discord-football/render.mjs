// "R10 Event" carousel: daily eFootball Cup on the Hotcoin Discord (ongoing), 4:5 (1080x1350 @2x), 2 slides:
//   1 poster (hotcoin-r10-event-discord.png), 2 league rules (hotcoin-r10-event-rules.png).
// Facts and rules from Alex (Dec 1, 2026): daily eFootball Cup league, viewers watch and bet on their favourite player.
//   Rules copied as given (Win +3, Draw +1, Loss -3; times in UTC). Discord invite: discord.gg/hotcoin.
// Ronaldinho cutout: the official asset from the announcements template (Hotcoin x Ronaldinho partnership).
// Discord glyph: the same official Discord mark path used in social/discord/engage/tutorial.mjs.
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

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800;900&family=JetBrains+Mono:wght@700;800&display=block">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:'Inter Tight';color:#fff;background:#07090A}
.pitch{position:absolute;inset:0;background:repeating-linear-gradient(90deg,#0d1f14 0 135px,#0a1910 135px 270px)}
.shade{position:absolute;inset:0;background:radial-gradient(ellipse 900px 800px at 78% 70%,rgba(184,242,106,.20),transparent 60%),linear-gradient(180deg,rgba(7,9,10,.55) 0%,rgba(7,9,10,0) 35%,rgba(7,9,10,.2) 70%,rgba(7,9,10,.85) 100%)}
svg.lines{position:absolute;inset:0}
.logo{position:absolute;left:64px;top:60px;height:38px}
.live{position:absolute;right:64px;top:58px;display:flex;align-items:center;gap:10px;font:800 18px 'JetBrains Mono';letter-spacing:3px;background:rgba(7,9,10,.75);border:1.5px solid rgba(255,255,255,.18);padding:10px 16px;border-radius:99px}
.live i{width:12px;height:12px;border-radius:50%;background:#F6465D;box-shadow:0 0 0 5px rgba(246,70,93,.25)}
.tag{position:absolute;left:64px;top:170px;font:800 20px 'JetBrains Mono';letter-spacing:4px;color:#0B0E11;background:#B8F26A;padding:9px 16px;border-radius:10px}
h1{position:absolute;left:58px;top:222px;font:900 196px/0.86 'Inter Tight';letter-spacing:-8px}
h1 span{color:#B8F26A}
.sub{position:absolute;left:64px;top:592px;width:520px;font:700 38px/1.18 'Inter Tight';letter-spacing:-.5px}
.sub b{color:#B8F26A}
.rd{position:absolute;right:-70px;bottom:250px;width:640px;filter:drop-shadow(0 30px 60px rgba(0,0,0,.6))}
.steps{position:absolute;left:64px;right:64px;bottom:176px;display:flex;gap:14px}
.s{flex:1;height:178px;border-radius:22px;background:rgba(12,16,20,.92);border:1.5px solid #26302a;padding:22px 22px}
.s b{display:flex;align-items:center;justify-content:center;width:46px;height:46px;border-radius:13px;background:#B8F26A;color:#0B0E11;font:800 24px 'JetBrains Mono'}
.s p{font:800 27px/1.15 'Inter Tight';letter-spacing:-.3px;margin-top:16px}
.cta{position:absolute;left:64px;right:64px;bottom:62px;height:92px;border-radius:22px;background:#5865F2;display:flex;align-items:center;gap:18px;padding:0 30px}
.cta .t{font:800 34px 'Inter Tight';letter-spacing:-.5px}
.cta .u{margin-left:auto;font:800 30px 'JetBrains Mono';background:#fff;color:#0B0E11;padding:10px 20px;border-radius:14px}
</style></head><body>
<div class="pitch"></div>
<svg class="lines" viewBox="0 0 1080 1350" fill="none" stroke="#B8F26A" stroke-opacity=".22" stroke-width="4">
 <rect x="30" y="30" width="1020" height="1290" rx="6"/>
 <line x1="30" y1="760" x2="1050" y2="760"/>
 <circle cx="540" cy="760" r="150"/>
 <circle cx="540" cy="760" r="8" fill="#B8F26A" fill-opacity=".35"/>
 <rect x="250" y="1150" width="580" height="170"/>
</svg>
<div class="shade"></div>
<img class="rd" src="${f(DIR + 'ronaldinho-cutout.png')}">
<img class="logo" src="${f(BRAND + 'logo-official-white.png')}">
<p class="live"><i></i>LIVE EVERY DAY</p>
<p class="tag">eFOOTBALL CUP · DISCORD</p>
<h1>R10<br><span>Event</span></h1>
<p class="sub">Daily eFootball matches on our Discord. Come watch and <b>bet on your favourite player.</b></p>
<div class="steps">
 <div class="s"><b>1</b><p>Join the Hotcoin Discord</p></div>
 <div class="s"><b>2</b><p>Watch the eFootball matches live</p></div>
 <div class="s"><b>3</b><p>Bet on your favourite player</p></div>
</div>
<div class="cta">${dc(52, '#fff')}<span class="t">Join the match</span><span class="u">discord.gg/hotcoin</span></div>
</body></html>`;


const rules = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800;900&family=JetBrains+Mono:wght@700;800&display=block">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:'Inter Tight';color:#fff;background:#07090A}
.pitch{position:absolute;inset:0;background:repeating-linear-gradient(90deg,#0d1f14 0 135px,#0a1910 135px 270px);opacity:.75}
.shade{position:absolute;inset:0;background:radial-gradient(ellipse 800px 600px at 85% 0%,rgba(184,242,106,.16),transparent 60%),linear-gradient(180deg,rgba(7,9,10,.3),rgba(7,9,10,.75))}
.logo{position:absolute;left:64px;top:60px;height:38px}
.tag{position:absolute;right:64px;top:58px;font:800 18px 'JetBrains Mono';letter-spacing:3px;color:#0B0E11;background:#B8F26A;padding:10px 16px;border-radius:10px}
h1{position:absolute;left:62px;top:140px;font:900 92px/1 'Inter Tight';letter-spacing:-3px}
h1 span{color:#B8F26A}
.grid{position:absolute;left:64px;right:64px;top:268px;display:grid;grid-template-columns:1fr 1fr;gap:16px}
.c{border-radius:22px;background:rgba(12,16,20,.94);border:1.5px solid #26302a;padding:28px 28px}
.c.w{grid-column:1 / 3}
.c h2{font:800 17px 'JetBrains Mono';letter-spacing:3px;color:#B8F26A;margin-bottom:14px}
.c li{list-style:none;font:700 27px/1.3 'Inter Tight';padding:8px 0 8px 26px;position:relative;color:rgba(255,255,255,.92)}
.c li::before{content:'';position:absolute;left:0;top:19px;width:10px;height:10px;border-radius:3px;background:#B8F26A}
.pts{display:flex;gap:12px;margin-top:6px}
.pt{flex:1;border-radius:16px;padding:16px 18px;background:#141b17}
.pt b{display:block;font:900 60px/1 'Inter Tight';letter-spacing:-1px}
.pt span{font:800 18px 'JetBrains Mono';letter-spacing:2px;color:rgba(255,255,255,.7)}
.win b{color:#2DBD85}.draw b{color:#F7C531}.loss b{color:#F6465D}
.time{display:flex;flex-direction:column;gap:10px;margin-top:2px}
.tm{flex:1;border-radius:16px;padding:14px 18px;background:#141b17}
.tm b{display:block;font:800 30px/1.1 'JetBrains Mono';color:#fff;margin-top:6px;white-space:nowrap}
.tm span{font:700 18px 'Inter Tight';color:rgba(255,255,255,.7)}
.note{position:absolute;left:64px;right:64px;bottom:62px;height:84px;border-radius:20px;background:#B8F26A;color:#0B0E11;display:flex;align-items:center;gap:16px;padding:0 28px;font:800 26px 'Inter Tight'}
</style></head><body><div class="pitch"></div><div class="shade"></div>
<img class="logo" src="${f(BRAND + 'logo-official-white.png')}">
<p class="tag">R10 EVENT</p>
<h1>League <span>rules</span></h1>
<div class="grid">
 <div class="c w"><h2>MATCH RULES</h2><ul><li>Set the room timer to 10 minutes</li><li>No extra time or penalty shootouts. Play one match:</li></ul>
  <div class="pts"><div class="pt win"><b>+3</b><span>WIN</span></div><div class="pt draw"><b>+1</b><span>DRAW</span></div><div class="pt loss"><b>−3</b><span>LOSS</span></div></div></div>
 <div class="c"><h2>CONNECTION</h2><ul><li>Home and away both need an excellent connection</li><li>Connection problem: 10 to 40 minutes to fix it</li><li>After 40 minutes, the player with the issue loses</li></ul></div>
 <div class="c"><h2>SCHEDULE · UTC</h2><div class="time"><div class="tm"><span>Matches start</span><b>Mon 07:00</b></div><div class="tm"><span>Daily deadline</span><b>23:00</b></div></div><ul style="margin-top:8px"><li>Play earlier if both players agree</li></ul></div>
 <div class="c w"><h2>NO RESPONSE</h2><ul><li>Opponent doesn't respond or show up before the deadline? You get an automatic win.</li></ul></div>
</div>
<div class="note">${dc(40, '#0B0E11')}Use your registered Discord name as your team name</div>
</body></html>`;

fs.mkdirSync(DIR + 'out', {recursive: true});
const file = DIR + 'out/poster.html';
fs.writeFileSync(file, html);
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.goto('file://' + file);
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(1200);
await p.screenshot({path: DIR + 'hotcoin-r10-event-discord.png'});
fs.writeFileSync(DIR + 'out/rules.html', rules);
await p.goto('file://' + DIR + 'out/rules.html');
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(1200);
await p.screenshot({path: DIR + 'hotcoin-r10-event-rules.png'});
await b.close();
console.log('done');
