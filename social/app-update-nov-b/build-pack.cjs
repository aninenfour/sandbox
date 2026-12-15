// Builds the posting pack (EN + ZH): named images per post, one zip with EN/ and ZH/ folders, posts.md / posts-zh.md,
// and a Word doc per language with the post table and full-quality graphics.
// Run: node social/app-update-nov-b/build-pack.cjs
const fs = require('fs');
const path = require('path');
const {execSync} = require('child_process');
const {Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType, HeadingLevel, BorderStyle, PageBreak} = require('docx');
const DIR = __dirname;
const ROOT = path.join(DIR, 'pack');
const PACK = path.join(ROOT, 'Hotcoin-App-Update-Posts');
fs.rmSync(ROOT, {recursive: true, force: true});

const LANGS = [
  {code: 'EN', posts: require('./posts.cjs'), img: 'rich-en', doc: 'Hotcoin App Update Posts (EN).docx', md: 'posts.md', ea: 'Arial',
    L: {title: 'Hotcoin app update: release posts', intro: '4 posts for the week of Dec 15, 2026. Posts 1 to 3 start with the same cover image; Post 4 (trading bots) has its own set. Files in the zip (EN folder) are named postN-picN so they can be uploaded in order. Graphics below are embedded at full resolution (2160 x 2700).',
      head: ['Post', 'Day', 'Theme', 'Images (upload in this order)'], post: 'Post', day: 'Suggested day', copy: 'Post copy', plat: 'Platform', text: 'Copy', x: 'X (thread)',
      long: 'Telegram, Facebook, Instagram', album: 'All images as one album / carousel', igOnly: 'Instagram only, add: ', li: 'LinkedIn', img: 'image', noimg: 'no image'}},
  {code: 'ZH', posts: require('./posts-zh.cjs'), img: 'rich-zh', doc: 'Hotcoin App Update Posts (中文).docx', md: 'posts-zh.md', ea: 'Microsoft YaHei',
    L: {title: 'Hotcoin App 版本更新：发布帖子', intro: '2026 年 12 月 15 日当周共 4 篇帖子。帖子 1~3 的第 1 张图为同一张封面；帖子 4（交易机器人）使用独立图片。压缩包 ZH 文件夹中的图片按 postN-picN 命名，按顺序上传即可。下方图片均为原图画质（2160 x 2700）。',
      head: ['帖子', '日期', '主题', '图片（按此顺序上传）'], post: '帖子', day: '建议发布日期', copy: '帖子文案', plat: '平台', text: '文案', x: 'X（Thread）',
      long: 'Telegram、Facebook、Instagram', album: '全部图片作为相册 / 轮播图发布', igOnly: '仅 Instagram 加上：', li: 'LinkedIn', img: '图片', noimg: '无图片'}},
];

// X weighted length: URLs = 23, CJK and emoji count 2
const xlen = s => [...s.replace(/\bhotcoin(v5)?\.com\b/g, 'x'.repeat(23))].reduce((n, ch) => n + (/[ᄀ-￿]|[\u{1F000}-\u{1FFFF}]/u.test(ch) ? 2 : 1), 0);

const W = 10466;
const hair = {style: BorderStyle.SINGLE, size: 4, color: 'D9DCE1'};
const none = {style: BorderStyle.NONE, size: 0, color: 'FFFFFF'};
const borders = {top: hair, bottom: hair, left: hair, right: hair, insideHorizontal: hair, insideVertical: hair};
const noB = {top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none};

(async () => {
  for (const G of LANGS) {
    const {posts, L} = G;
    const font = {ascii: 'Arial', hAnsi: 'Arial', eastAsia: G.ea, cs: 'Arial'};
    const R = (text, o = {}) => new TextRun({text, font, ...o});
    const lines = s => s.split('\n').map(l => new Paragraph({spacing: {after: 40, line: 276}, children: [R(l, {size: 19})]}));
    const cell = (children, w, fill) => new TableCell({width: {size: w, type: WidthType.DXA}, margins: {top: 100, bottom: 100, left: 120, right: 120},
      shading: fill ? {type: ShadingType.CLEAR, color: 'auto', fill} : undefined, children});
    const P = (text, o = {}) => new Paragraph({children: [R(text, {size: 19, ...o})]});

    // images
    const files = {};
    for (const p of posts) {
      const d = path.join(PACK, G.code, `Post${p.n}`);
      fs.mkdirSync(d, {recursive: true});
      files[p.n] = p.pics.map(([s, name], k) => { const f = path.join(d, `post${p.n}-pic${k + 1}-${name}.png`); fs.copyFileSync(path.join(DIR, G.img, `hotcoin-app-update-${s}.png`), f); return f; });
    }
    // length check
    for (const p of posts) p.x.forEach(([s], k) => { const n = xlen(s); console.log(`${G.code} post${p.n} tweet${k + 1}: ${n}`); if (n > 280) throw new Error(`${G.code} post${p.n} tweet${k + 1} too long`); });
    // markdown
    const md = [`# ${L.title}`, ''];
    for (const p of posts) {
      md.push(`## ${L.post} ${p.n} (${p.day}): ${p.theme}`, '', files[p.n].map(f => path.basename(f)).join(', '), '', `### ${L.x}`, '');
      p.x.forEach(([s, pic], k) => md.push(`**${k + 1}/** ${pic ? `[${L.img}: ${path.basename(files[p.n][pic - 1])}]` : `[${L.noimg}]`}`, '', s, ''));
      md.push(`### ${L.long}`, '', p.long, '', `${L.igOnly}${p.ig}`, '', `### ${L.li}`, '', p.li, '');
    }
    fs.writeFileSync(path.join(DIR, G.md), md.join('\n'));
    // docx
    const cw = [900, 1700, 3100, 4766];
    const children = [
      new Paragraph({heading: HeadingLevel.TITLE, children: [R(L.title)]}),
      new Paragraph({spacing: {after: 200}, children: [R(L.intro, {color: '5F6368', size: 19})]}),
      new Table({width: {size: W, type: WidthType.DXA}, columnWidths: cw, borders, rows: [
        new TableRow({tableHeader: true, children: L.head.map((h, k) => cell([P(h, {bold: true})], cw[k], 'E9F6D6'))}),
        ...posts.map(p => new TableRow({children: [cell([P(String(p.n), {bold: true})], cw[0]), cell([P(p.day)], cw[1]), cell([P(p.theme)], cw[2]),
          cell(files[p.n].map(f => new Paragraph({children: [new TextRun({text: path.basename(f), size: 17, font: 'Consolas'})]})), cw[3])]}))]}),
    ];
    for (const p of posts) {
      children.push(new Paragraph({children: [new PageBreak()]}), new Paragraph({heading: HeadingLevel.HEADING_1, children: [R(`${L.post} ${p.n}: ${p.theme}`)]}),
        new Paragraph({spacing: {after: 120}, children: [R(`${L.day}: ${p.day}`, {color: '5F6368', size: 19})]}));
      const per = 3, w = 205;
      for (let k = 0; k < files[p.n].length; k += per) {
        const chunk = files[p.n].slice(k, k + per);
        children.push(new Table({width: {size: W, type: WidthType.DXA}, columnWidths: Array(per).fill(Math.floor(W / per)), borders: noB,
          rows: [new TableRow({children: Array.from({length: per}, (_, q) => cell(chunk[q] ? [new Paragraph({alignment: AlignmentType.CENTER, children: [new ImageRun({type: 'png', data: fs.readFileSync(chunk[q]), transformation: {width: w, height: Math.round(w * 1.25)}})]}),
            new Paragraph({alignment: AlignmentType.CENTER, children: [new TextRun({text: path.basename(chunk[q]), size: 15, font: 'Consolas', color: '5F6368'})]})] : [new Paragraph('')], Math.floor(W / per)))})]}));
      }
      children.push(new Paragraph({spacing: {before: 200, after: 100}, children: [R(L.copy, {bold: true, size: 24})]}));
      const xCell = p.x.flatMap(([s, pic], k) => [new Paragraph({spacing: {before: k ? 160 : 0, after: 40}, children: [R(`${k + 1}/  `, {bold: true, size: 19}),
        new TextRun({text: pic ? `${L.img}: ${path.basename(files[p.n][pic - 1])}` : L.noimg, size: 16, font: 'Consolas', color: '3E7A22'})]}), ...lines(s)]);
      children.push(new Table({width: {size: W, type: WidthType.DXA}, columnWidths: [1700, 8766], borders, rows: [
        new TableRow({tableHeader: true, children: [cell([P(L.plat, {bold: true})], 1700, 'E9F6D6'), cell([P(L.text, {bold: true})], 8766, 'E9F6D6')]}),
        new TableRow({children: [cell([P(L.x, {bold: true})], 1700), cell(xCell, 8766)]}),
        new TableRow({children: [cell([P(L.long, {bold: true}), new Paragraph({spacing: {before: 80}, children: [R(L.album, {size: 16, color: '5F6368'})]})], 1700),
          cell([...lines(p.long), new Paragraph({spacing: {before: 120}, children: [R(L.igOnly, {bold: true, size: 18}), R(p.ig, {size: 18})]})], 8766)]}),
        new TableRow({children: [cell([P(L.li, {bold: true})], 1700), cell(lines(p.li), 8766)]}),
      ]}));
    }
    const doc = new Document({creator: 'Hotcoin Marketing', title: L.title, styles: {default: {document: {run: {font, size: 20}}}},
      sections: [{properties: {page: {size: {width: 11906, height: 16838}, margin: {top: 1080, bottom: 1080, left: 720, right: 720}}}, children}]});
    const buf = await Packer.toBuffer(doc);
    fs.writeFileSync(path.join(ROOT, G.doc), buf);
    console.log(G.code, 'docx', (buf.length / 1e6).toFixed(1), 'MB');
  }
  execSync(`cd "${ROOT}" && zip -qr Hotcoin-App-Update-Posts.zip Hotcoin-App-Update-Posts`);
  for (const G of LANGS) execSync(`cd "${ROOT}" && zip -q -d "${G.doc}" '*/' || true`);
  console.log('zip done');
})();
