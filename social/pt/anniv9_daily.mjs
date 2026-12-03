// PT daily #Hotcoin9 series (owner 03/12: one daily 9th-anniversary post for PT, like the IG branch; landing page first).
// Facts: announcement hotcoin.com/en_US/announcement/9th-anniversary-kicks-off/ (main 30/11 08:00 to 30/12 08:00 UTC = 05:00 Brasília;
//  Early Bird to 07/12 08:00 UTC; 6,000,000 USDT total; Championship up to 4,000,000 USDT; Lucky Draw BTC/Rolex/Porsche; Career Recap; Trading Arena)
//  and the landing page rules read 03/12 (pt_PT/campaign/anniversary9/, rendered): pool unlocks in tiers with all registered users' futures volume,
//  max 4,000,000 USDT; Solo + Team, rewards from both; teams up to 1,000 members, teams under 9 members dissolved 3 days before the end.
// Usage: PW_PATH=$(npm root -g)/playwright node social/pt/anniv9_daily.mjs <config.json>   config: {out, chip, h1, label, big, unit, facts[], deadline}
import {createRequire} from 'module';
import fs from 'fs';
import {keyVisualPerson} from './kv_lib.mjs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const c = JSON.parse(fs.readFileSync(process.argv[2]));
const html = keyVisualPerson({hero: c.hero || 'anniversary9-hero.png', heroH: c.heroH || 560, chipTxt: c.chip, h1: c.h1, label: c.label, big: c.big, unit: c.unit,
  facts: c.facts, deadline: c.deadline, qr: c.qr || 'qr-anniv9-pt.png'});
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await pg.setContent(html, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400);
fs.mkdirSync(c.out.replace(/\/[^/]+$/, ''), {recursive: true}); await pg.screenshot({path: c.out}); await br.close(); console.log(c.out);
