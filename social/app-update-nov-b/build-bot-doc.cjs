// One Word doc with only the trading bot post (Post 4), English and Chinese, images embedded at full resolution.
// Also exports the 6 images named for posting. Run: node social/app-update-nov-b/build-bot-doc.cjs
const fs = require('fs'), path = require('path');
const {Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType, HeadingLevel, BorderStyle, PageBreak} = require('docx');
const DIR = __dirname, OUT = path.join(DIR, 'pack', 'bot-post'); fs.mkdirSync(OUT, {recursive: true});
const LANGS = [
  {code: 'EN', p: require('./posts.cjs').find(p => p.n === 4), img: 'rich-en', ea: 'Arial', L: {h: 'English', copy: 'Post copy', plat: 'Platform', text: 'Copy', x: 'X (thread)', long: 'Telegram, Facebook, Instagram', album: 'All 3 images as one album / carousel', igOnly: 'Instagram only, add: ', li: 'LinkedIn', img: 'image', noimg: 'no image', day: 'Suggested day'}},
  {code: 'ZH', p: require('./posts-zh.cjs').find(p => p.n === 4), img: 'rich-zh', ea: 'Microsoft YaHei', L: {h: '中文', copy: '帖子文案', plat: '平台', text: '文案', x: 'X（Thread）', long: 'Telegram、Facebook、Instagram', album: '3 张图片作为相册 / 轮播图发布', igOnly: '仅 Instagram 加上：', li: 'LinkedIn', img: '图片', noimg: '无图片', day: '建议发布日期'}},
];
const W = 10466, hair = {style: BorderStyle.SINGLE, size: 4, color: 'D9DCE1'}, none = {style: BorderStyle.NONE, size: 0, color: 'FFFFFF'};
const borders = {top: hair, bottom: hair, left: hair, right: hair, insideHorizontal: hair, insideVertical: hair};
const noB = {top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none};
(async () => {
  const children = [];
  for (const [gi, G] of LANGS.entries()) {
    const {p, L} = G; const font = {ascii: 'Arial', hAnsi: 'Arial', eastAsia: G.ea, cs: 'Arial'};
    const R = (text, o = {}) => new TextRun({text, font, ...o});
    const lines = s => s.split('\n').map(l => new Paragraph({spacing: {after: 40, line: 276}, children: [R(l, {size: 19})]}));
    const cell = (ch, w, fill) => new TableCell({width: {size: w, type: WidthType.DXA}, margins: {top: 100, bottom: 100, left: 120, right: 120}, shading: fill ? {type: ShadingType.CLEAR, color: 'auto', fill} : undefined, children: ch});
    const P = (text, o = {}) => new Paragraph({children: [R(text, {size: 19, ...o})]});
    const files = p.pics.map(([s, name], k) => { const f = path.join(OUT, `${G.code.toLowerCase()}-pic${k + 1}-${name}.png`); fs.copyFileSync(path.join(DIR, G.img, `hotcoin-app-update-${s}.png`), f); return f; });
    if (gi) children.push(new Paragraph({children: [new PageBreak()]}));
    else children.push(new Paragraph({heading: HeadingLevel.TITLE, children: [R('Hotcoin Futures Martingale bot post')]}));
    children.push(new Paragraph({heading: HeadingLevel.HEADING_1, children: [R(`${L.h}: ${p.theme}`)]}), new Paragraph({spacing: {after: 120}, children: [R(`${L.day}: ${p.day}`, {color: '5F6368', size: 19})]}));
    const per = 3, w = 205;
    children.push(new Table({width: {size: W, type: WidthType.DXA}, columnWidths: Array(per).fill(Math.floor(W / per)), borders: noB, rows: [new TableRow({children: files.map(f => cell([
      new Paragraph({alignment: AlignmentType.CENTER, children: [new ImageRun({type: 'png', data: fs.readFileSync(f), transformation: {width: w, height: Math.round(w * 1.25)}})]}),
      new Paragraph({alignment: AlignmentType.CENTER, children: [new TextRun({text: path.basename(f), size: 15, font: 'Consolas', color: '5F6368'})]})], Math.floor(W / per)))})]}));
    children.push(new Paragraph({spacing: {before: 200, after: 100}, children: [R(L.copy, {bold: true, size: 24})]}));
    const xCell = p.x.flatMap(([s, pic], k) => [new Paragraph({spacing: {before: k ? 160 : 0, after: 40}, children: [R(`${k + 1}/  `, {bold: true, size: 19}), new TextRun({text: pic ? `${L.img}: ${path.basename(files[pic - 1])}` : L.noimg, size: 16, font: 'Consolas', color: '3E7A22'})]}), ...lines(s)]);
    children.push(new Table({width: {size: W, type: WidthType.DXA}, columnWidths: [1700, 8766], borders, rows: [
      new TableRow({tableHeader: true, children: [cell([P(L.plat, {bold: true})], 1700, 'E9F6D6'), cell([P(L.text, {bold: true})], 8766, 'E9F6D6')]}),
      new TableRow({children: [cell([P(L.x, {bold: true})], 1700), cell(xCell, 8766)]}),
      new TableRow({children: [cell([P(L.long, {bold: true}), new Paragraph({spacing: {before: 80}, children: [R(L.album, {size: 16, color: '5F6368'})]})], 1700), cell([...lines(p.long), new Paragraph({spacing: {before: 120}, children: [R(L.igOnly, {bold: true, size: 18}), R(p.ig, {size: 18})]})], 8766)]}),
      new TableRow({children: [cell([P(L.li, {bold: true})], 1700), cell(lines(p.li), 8766)]})]}));
  }
  const doc = new Document({creator: 'Hotcoin Marketing', title: 'Hotcoin Futures Martingale bot post', styles: {default: {document: {run: {font: {ascii: 'Arial', hAnsi: 'Arial', eastAsia: 'Microsoft YaHei'}, size: 20}}}},
    sections: [{properties: {page: {size: {width: 11906, height: 16838}, margin: {top: 1080, bottom: 1080, left: 720, right: 720}}}, children}]});
  const buf = await Packer.toBuffer(doc); fs.writeFileSync(path.join(OUT, 'Hotcoin Martingale Bot Post (EN + 中文).docx'), buf); console.log('docx', (buf.length / 1e6).toFixed(1), 'MB');
})();
