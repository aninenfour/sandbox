// Downloads crowd coin logos from CoinGecko (the only allowed source for coin logos, see CLAUDE.md) into social/dot-club/coins/.
// Re-run if the folder is missing (it is gitignored). Exchange tokens are left out on purpose (never show other exchanges' marks),
// and green coins are left out so nothing competes with the green dot.
// Usage: node social/dot-club/fetch-coins.mjs
import fs from 'fs';
import path from 'path';
const DIR = path.join(path.dirname(new URL(import.meta.url).pathname), 'coins');
export const COINS = ['bitcoin', 'ethereum', 'solana', 'ripple', 'dogecoin', 'cardano', 'the-open-network', 'avalanche-2', 'chainlink', 'litecoin', 'tron', 'sui', 'polkadot', 'shiba-inu'];
fs.mkdirSync(DIR, {recursive: true});
const url = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${COINS.join(',')}`;
let data;
for (let k = 0; k < 5; k++) { const r = await fetch(url, {headers: {accept: 'application/json'}}); if (r.ok) { data = await r.json(); break; } console.log('retry', r.status); await new Promise((s) => setTimeout(s, 4000 * (k + 1))); }
if (!data) throw new Error('CoinGecko unavailable');
const meta = {};
for (const c of data) {
  const img = c.image.replace('/large/', '/large/'), r = await fetch(img);
  const ext = (img.split('?')[0].match(/\.(png|jpe?g|webp)$/i) || ['', 'png'])[1].toLowerCase();
  const f = path.join(DIR, `${c.id}.${ext}`); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  meta[c.id] = {symbol: c.symbol.toUpperCase(), file: `${c.id}.${ext}`, source: img};
  console.log(c.id, c.symbol, fs.statSync(f).size, 'bytes');
}
fs.writeFileSync(path.join(DIR, 'coins.json'), JSON.stringify({fetched: new Date().toISOString(), source: 'api.coingecko.com /coins/markets image', coins: meta}, null, 1));
