// Builds the posting pack: named images per post, a zip, posts.md and a Word doc with the post table and full-quality graphics.
// Run: node social/app-update-nov-b/build-pack.cjs
const fs = require('fs');
const path = require('path');
const {execSync} = require('child_process');
const {Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType, HeadingLevel, BorderStyle, PageBreak} = require('docx');
const POSTS = require('./posts.cjs');
const DIR = __dirname;
const PACK = path.join(DIR, 'pack', 'Hotcoin-App-Update-Posts');
fs.rmSync(path.join(DIR, 'pack'), {recursive: true, force: true});

// 1) named images
const files = {};
for (const p of POSTS) {
  const d = path.join(PACK, `Post${p.n}`);
  fs.mkdirSync(d, {recursive: true});
  files[p.n] = p.pics.map(([s, name], k) => {
    const f = path.join(d, `post${p.n}-pic${k + 1}-${name}.png`);
    fs.copyFileSync(path.join(DIR, 'rich-en', `hotcoin-app-update-${s}.png`), f);
    return f;
  });
}

// 2) X length check (URLs count as 23)
const xlen = s => [...s.replace(/\bhotcoin\.com\b/g, 'x'.repeat(23))].length;
for (const p of POSTS) p.x.forEach(([s], k) => { const n = xlen(s); console.log(`post${p.n} tweet${k + 1}: ${n}`); if (n > 280) throw new Error('tweet too long'); });

// 3) posts.md
const md = ['# Hotcoin app update: 3 release posts', '', 'Images: pack/Hotcoin-App-Update-Posts/PostN/. pic1 of every post is the cover. UI numbers in the graphics are examples.', ''];
for (const p of POSTS) {
  md.push(`## Post ${p.n} (${p.day}): ${p.theme}`, '', `Images: ${files[p.n].map(f => path.basename(f)).join(', ')}`, '', '### X thread', '');
  p.x.forEach(([s, pic], k) => md.push(`**${k + 1}/** ${pic ? `[image: ${path.basename(files[p.n][pic - 1])}]` : '[no image]'}`, '', s, ''));
  md.push('### Telegram / Facebook / Instagram', '', p.long, '', `Instagram hashtags: ${p.ig}`, '', '### LinkedIn', '', p.li, '');
}
fs.writeFileSync(path.join(DIR, 'posts.md'), md.join('\n'));

// 4) zip
execSync(`cd "${path.join(DIR, 'pack')}" && zip -qr Hotcoin-App-Update-Posts.zip Hotcoin-App-Update-Posts`);

// 5) docx
const FONT = 'Arial';
const R = (text, o = {}) => new TextRun({text, font: FONT, ...o});
const lines = (s, o = {}) => s.split('\n').map(l => new Paragraph({spacing: {after: 40, line: 276}, children: [R(l, {size: 19, ...o})]}));
const W = 10466; // A4 content width at 0.75in margins (DXA)
const hair = {style: BorderStyle.SINGLE, size: 4, color: 'D9DCE1'};
const borders = {top: hair, bottom: hair, left: hair, right: hair, insideHorizontal: hair, insideVertical: hair};
const cell = (children, w, fill) => new TableCell({width: {size: w, type: WidthType.DXA}, margins: {top: 100, bottom: 100, left: 120, right: 120},
  shading: fill ? {type: ShadingType.CLEAR, color: 'auto', fill} : undefined, children});
const img = (f, w) => new ImageRun({type: 'png', data: fs.readFileSync(f), transformation: {width: w, height: Math.round(w * 1.25)}});

const children = [
  new Paragraph({heading: HeadingLevel.TITLE, children: [R('Hotcoin app update: release posts')]}),
  new Paragraph({spacing: {after: 200}, children: [R('3 posts for the week of Dec 15, 2026. Pic 1 of every post is the same cover image. Files in the zip are named postN-picN so they can be uploaded in order. Graphics below are embedded at full resolution (2160 x 2700).', {color: '5F6368', size: 19})]}),
  new Table({width: {size: W, type: WidthType.DXA}, columnWidths: [900, 1500, 3200, 4866], borders, rows: [
    new TableRow({tableHeader: true, children: ['Post', 'Day', 'Theme', 'Images (upload in this order)'].map((h, k) => cell([new Paragraph({children: [R(h, {bold: true, size: 19})]})], [900, 1500, 3200, 4866][k], 'E9F6D6'))}),
    ...POSTS.map(p => new TableRow({children: [
      cell([new Paragraph({children: [R(String(p.n), {bold: true, size: 19})]})], 900),
      cell([new Paragraph({children: [R(p.day, {size: 19})]})], 1500),
      cell([new Paragraph({children: [R(p.theme, {size: 19})]})], 3200),
      cell(files[p.n].map(f => new Paragraph({children: [R(path.basename(f), {size: 17, font: 'Consolas'})]})), 4866)]}))]}),
];
for (const p of POSTS) {
  children.push(new Paragraph({children: [new PageBreak()]}), new Paragraph({heading: HeadingLevel.HEADING_1, children: [R(`Post ${p.n}: ${p.theme}`)]}),
    new Paragraph({spacing: {after: 120}, children: [R(`Suggested day: ${p.day}`, {color: '5F6368', size: 19})]}));
  // graphics row(s), full-quality files shown small
  const per = 3, w = 205;
  for (let k = 0; k < files[p.n].length; k += per) {
    const chunk = files[p.n].slice(k, k + per);
    children.push(new Table({width: {size: W, type: WidthType.DXA}, columnWidths: Array(per).fill(Math.floor(W / per)), borders: {top: {style: BorderStyle.NONE, size: 0, color: 'FFFFFF'}, bottom: {style: BorderStyle.NONE, size: 0, color: 'FFFFFF'}, left: {style: BorderStyle.NONE, size: 0, color: 'FFFFFF'}, right: {style: BorderStyle.NONE, size: 0, color: 'FFFFFF'}, insideHorizontal: {style: BorderStyle.NONE, size: 0, color: 'FFFFFF'}, insideVertical: {style: BorderStyle.NONE, size: 0, color: 'FFFFFF'}},
      rows: [new TableRow({children: Array.from({length: per}, (_, q) => cell(chunk[q] ? [new Paragraph({alignment: AlignmentType.CENTER, children: [img(chunk[q], w)]}), new Paragraph({alignment: AlignmentType.CENTER, children: [R(path.basename(chunk[q]), {size: 15, font: 'Consolas', color: '5F6368'})]})] : [new Paragraph('')], Math.floor(W / per)))})]}));
  }
  children.push(new Paragraph({spacing: {before: 200, after: 100}, children: [R('Post copy', {bold: true, size: 24})]}));
  const xCell = p.x.flatMap(([s, pic], k) => [new Paragraph({spacing: {before: k ? 160 : 0, after: 40}, children: [R(`${k + 1}/  `, {bold: true, size: 19}), R(pic ? `image: ${path.basename(files[p.n][pic - 1])}` : 'no image', {size: 16, font: 'Consolas', color: '3E7A22'})]}), ...lines(s)]);
  children.push(new Table({width: {size: W, type: WidthType.DXA}, columnWidths: [1700, 8766], borders, rows: [
    new TableRow({tableHeader: true, children: [cell([new Paragraph({children: [R('Platform', {bold: true, size: 19})]})], 1700, 'E9F6D6'), cell([new Paragraph({children: [R('Copy', {bold: true, size: 19})]})], 8766, 'E9F6D6')]}),
    new TableRow({children: [cell([new Paragraph({children: [R('X (thread)', {bold: true, size: 19})]})], 1700), cell(xCell, 8766)]}),
    new TableRow({children: [cell([new Paragraph({children: [R('Telegram, Facebook, Instagram', {bold: true, size: 19})]}), new Paragraph({spacing: {before: 80}, children: [R('All images as one album / carousel', {size: 16, color: '5F6368'})]})], 1700), cell([...lines(p.long), new Paragraph({spacing: {before: 120}, children: [R('Instagram only, add: ', {bold: true, size: 18}), R(p.ig, {size: 18})]})], 8766)]}),
    new TableRow({children: [cell([new Paragraph({children: [R('LinkedIn', {bold: true, size: 19})]})], 1700), cell(lines(p.li), 8766)]}),
  ]}));
}
const doc = new Document({creator: 'Hotcoin Marketing', title: 'Hotcoin app update: release posts',
  styles: {default: {document: {run: {font: FONT, size: 20}}}, paragraphStyles: [],
    title: undefined},
  sections: [{properties: {page: {size: {width: 11906, height: 16838}, margin: {top: 1080, bottom: 1080, left: 720, right: 720}}}, children}]});
Packer.toBuffer(doc).then(b => { const out = path.join(DIR, 'pack', 'Hotcoin App Update Posts.docx'); fs.writeFileSync(out, b); console.log('docx', (b.length / 1e6).toFixed(1), 'MB'); });
