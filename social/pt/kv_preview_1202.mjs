// Preview of the new person layout on the two Ronaldinho key visuals (Spot #25, P2P December). Facts as in kv_1130.mjs / kv_1201.mjs.
// Run: PW_PATH=$(npm root -g)/playwright node social/pt/kv_preview_1202.mjs
import {createRequire} from 'module';
import {keyVisualPerson} from './kv_lib.mjs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const OUT = '/home/user/sandbox/social/pt/day-2026-12-02-br';
import fs from 'fs'; fs.mkdirSync(OUT, {recursive: true});
const a = keyVisualPerson({hero: 'spot-all-round-challenge-25-hero.png', chipTxt: 'Hotcoin Spot',
  h1: 'Desafio Spot #25. Jogue no time do Ronaldinho.', label: 'Prêmios em jogo', big: '300.000', unit: 'USDT',
  facts: ['1º lugar no ranking: 8.888 USDT', 'Metas de volume: de 2 a 50 USDT (vale a maior)', 'Clique em "Join Now" antes de operar'], deadline: 'Até 14/12, 12:59 (Brasília)', qr: 'qr-spot25.png'});
const b = keyVisualPerson({hero: 'p2p-december-hero.png', chipTxt: 'Hotcoin P2P',
  h1: 'P2P de dezembro: compre, convide e ganhe.', label: 'Só com convites, até', big: '200', unit: 'USDT',
  facts: ['Compras P2P: de 10 a 100 USDT (vale a maior meta)', 'Convites: até 200 USDT, e seu amigo ganha 10', 'Tudo pago em Futures Trial Funds'], deadline: 'Até 12/12, 20:59 (Brasília)', qr: 'qr-p2pdec.png'});
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
for (const [n, h] of [['kv-spot25-v2', a], ['kv-p2pdec-v2', b]]) {
  await pg.setContent(h, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400);
  await pg.screenshot({path: `${OUT}/${n}.png`}); console.log(n); }
await br.close();
