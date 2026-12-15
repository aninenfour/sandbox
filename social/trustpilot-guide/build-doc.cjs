// Team doc: Trustpilot "Rate us" integration, free vs paid (EN + ZH). Dec 15, 2026.
// Sources (checked Dec 15, 2026):
//  - Pricing, per-domain, 12-month contract, In-App Review Collector clicks: https://business.trustpilot.com/pricing
//  - Widget code goes in the BODY where it should show: https://business.trustpilot.com/features/trustbox-widgets
//  - Bootstrap script in <head>, once per page: Trustpilot widget docs as quoted by platform guides (Framer, Webflow, WordPress support)
//  - In-App Review Collector (logged-in users, name/email/reference ID, same domain, ~2h to publish, no Trustpilot account):
//    https://help.trustpilot.com/s/article/Add-a-Verified-Review-Collector-widget?language=en_US
//  - Free plan includes Review Collector widget + 50 invites/month: Trustpilot business blog (free plan article) and pricing FAQ
// Run: node social/trustpilot-guide/build-doc.cjs   (after render-images.mjs)
const fs = require('fs');
const path = require('path');
const {Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType,
  HeadingLevel, LevelFormat, BorderStyle, ExternalHyperlink} = require('docx');

const DIR = __dirname;
const pngSize = f => { const b = fs.readFileSync(f); return {w: b.readUInt32BE(16), h: b.readUInt32BE(20)}; };
const INK = '0B0E11', GREEN = '2E7D32', GREY = '5F6368';

const C = {
  en: {
    font: 'Arial', ea: 'Arial', file: 'Hotcoin Trustpilot integration (EN).docx',
    title: 'Trustpilot integration: "Rate us" on our website and app',
    sub: 'Prepared Dec 15, 2026. Prices from Trustpilot\'s pricing page (USD), checked Dec 15, 2026.',
    h_sum: 'In short',
    sum: [
      ['Free: ', 'a "Review us on Trustpilot" button on the website, a "Rate us" link in the app, and 50 free email review invites a month. Cost: $0.'],
      ['Paid: ', 'the In-App Review Collector, a star-rating window inside our website or app for logged-in Hotcoin users. Reviews are Verified. From $319 a month (12-month contract).'],
      ['Recommendation: ', 'start with the free setup now. Move to paid once our active user numbers are solid and the dev team can integrate it from day one, so we don\'t pay for months we can\'t use.'],
    ],
    h_free: '1. Free option: Review Collector button',
    free_img: 'free', free_cap: 'How the free button would look in our website footer (illustration).',
    free_p: 'Trustpilot gives every account a free "Review us on Trustpilot" button (the Review Collector widget). We place it on the website and anyone can click it. We found no limit on visitors or clicks.',
    free_how: 'How it works for the user:',
    free_steps: ['Clicks "Review us on Trustpilot" on our site.', 'Trustpilot opens in a new tab.', 'Logs in or signs up to Trustpilot (this is where most people drop off).', 'Writes the review. It shows on our profile as a normal, not verified, review.'],
    free_also: 'Also free, and can run at the same time:',
    free_more: [
      ['50 email invites a month: ', 'Trustpilot emails up to 50 customers a month asking for a review. These reviews get the "Verified" label.'],
      ['App: ', 'a simple "Rate us on Trustpilot" button that opens our Trustpilot page (trustpilot.com/review/hotcoin.com). No integration needed.'],
      ['Our channels: ', 'link in the newsletter, pinned post in Telegram and Discord.'],
    ],
    h_paid: '2. Paid option: In-App Review Collector',
    paid_img: 'paid', paid_cap: 'How the paid star window would look in our app after a successful withdrawal (illustration).',
    why: 'Why it matters: it removes the main problem of the free button.',
    why_p: 'With the free button, users must leave Hotcoin and log in to Trustpilot before they can write anything, and many give up at that step. With the In-App Review Collector, a user who is already logged in to Hotcoin taps the stars and writes the review right inside our site or app. No Trustpilot account, no new tab. Trustpilot receives the user\'s name, email and a reference ID from our system, so the review is published as Verified (about 2 hours later).',
    off_cap: 'Trustpilot\'s own product image of the In-App Review Collector and its styling options.',
    tech: 'What the devs need to know:',
    tech_l: ['Works only for logged-in Hotcoin users: our backend passes name, email and a reference ID (encrypted) to the widget.',
      'Must run on the same domain as our Trustpilot profile (hotcoin.com). In the native app it runs on a page of our domain opened inside the app (WebView).',
      'Setup is done in Trustpilot Business under review invitation methods; the devs add Trustpilot\'s "verified review collector" element to the page.'],
    price_h: 'What it costs',
    th: ['Plan', 'Price', 'Per year', 'Star window clicks'],
    rows: [['Free', '$0', '$0', 'Not included'], ['Plus', '$319 / month', 'about $3,828', '300 per month'], ['Premium', '$799 / month', 'about $9,588', '1,000 per month'], ['Enterprise', 'Quote', 'Quote', 'Unlimited']],
    price_note: 'All paid plans are per domain, billed annually, with a 12-month commitment. With thousands of active users, 300 clicks a month runs out fast, so Premium or Enterprise is the realistic tier.',
    exp: 'The downside: it is expensive and paid a year upfront. If few users leave reviews in the first months, or the integration is not live yet, we pay for nothing.',
    h_code: '3. How it is added to the website',
    code_img: 'code', code_cap: 'Two small pieces of code. Trustpilot generates both for our account.',
    code_steps: [
      'In Trustpilot Business, open the widgets (TrustBox) library, choose "Review Collector" and copy the code.',
      'Snippet 1 (Trustpilot script) goes in the <head> of every page. Add it once, even if we use several widgets.',
      'Snippet 2 (the widget) goes in the <body>, exactly where the button should appear, e.g. the footer or the withdrawal success page.',
      'Check that the site domain matches the domain on our Trustpilot profile (hotcoin.com).'],
    s1: 'Snippet 1, in <head>:', s2: 'Snippet 2, in <body> where the button shows:',
    code_note: 'Example only. Always copy the exact code from our Trustpilot account: it contains our own business ID.',
    h_rec: '4. Recommendation and next steps',
    rec: [
      ['Now (free): ', 'add the button to the website footer and the deposit/withdrawal success page; add a "Rate us" link in the app (Settings, after a withdrawal, after a closed support chat); use the 50 free invites every month; share the link in our channels.'],
      ['Every month: ', 'check Trustpilot analytics for clicks vs. finished reviews.'],
      ['Go paid when: ', 'our active user numbers are solid and the devs are ready to integrate from day one. If many users click but few finish a review, that is the Trustpilot login drop-off the paid tool fixes.'],
      ['Before signing: ', 'ask Trustpilot sales for a trial, a shorter first contract, or the In-App Review Collector without the full plan.'],
    ],
    rules_h: 'Trustpilot rules we must follow',
    rules: ['No rewards for reviews (no vouchers, trial funds or bonuses in exchange for a review).', 'Don\'t invite only happy users: invite everyone or a random group.'],
    src_h: 'Sources',
  },
  zh: {
    font: 'Arial', ea: 'Microsoft YaHei', file: 'Hotcoin Trustpilot 接入方案（中文）.docx',
    title: 'Trustpilot 接入方案：网站和 App 的“给我们评价”',
    sub: '编写日期：2026 年 12 月 15 日。价格来自 Trustpilot 官方价格页（美元），查询于 2026 年 12 月 15 日。',
    h_sum: '概要',
    sum: [
      ['免费方案：', '网站放置“Review us on Trustpilot”按钮，App 内放“给我们评价”链接，另有每月 50 封免费邀评邮件。费用：0 美元。'],
      ['付费方案：', 'In-App Review Collector，在我们的网站或 App 内为已登录 Hotcoin 的用户弹出星级评价窗口，评价带“已认证”标识。每月 319 美元起（12 个月合约）。'],
      ['建议：', '现在先上线免费方案。等活跃用户量稳定、并且开发团队能从第一天就完成接入时，再考虑付费，避免付了钱却用不上。'],
    ],
    h_free: '1. 免费方案：Review Collector 按钮',
    free_img: 'free', free_cap: '免费按钮在我们网站页脚的效果（示意图）。',
    free_p: 'Trustpilot 为每个账户免费提供“Review us on Trustpilot”按钮（Review Collector 组件）。放到网站上后任何人都可以点击，我们没有找到访问量或点击次数的限制。',
    free_how: '用户操作流程：',
    free_steps: ['在我们网站点击“Review us on Trustpilot”。', '新标签页打开 Trustpilot。', '需要登录或注册 Trustpilot 账号（大部分用户会在这一步流失）。', '撰写评价，显示为普通评价（未认证）。'],
    free_also: '同样免费、可同时使用：',
    free_more: [
      ['每月 50 封邀评邮件：', 'Trustpilot 每月最多向 50 位用户发送邀评邮件，这些评价带“已认证”标识。'],
      ['App：', '放一个简单的“在 Trustpilot 评价我们”按钮，打开我们的 Trustpilot 页面（trustpilot.com/review/hotcoin.com），无需技术对接。'],
      ['自有渠道：', 'Newsletter 中加入链接，Telegram 和 Discord 置顶消息。'],
    ],
    h_paid: '2. 付费方案：In-App Review Collector',
    paid_img: 'paid', paid_cap: '付费星级窗口在 App 提币成功页的效果（示意图）。',
    why: '价值所在：解决免费按钮的最大问题。',
    why_p: '使用免费按钮时，用户必须离开 Hotcoin 并登录 Trustpilot 才能写评价，很多人在这一步放弃。使用 In-App Review Collector，已登录 Hotcoin 的用户直接在我们的网站或 App 内点击星级并填写评价，无需 Trustpilot 账号，也不用跳转页面。我们的系统会把用户姓名、邮箱和一个参考 ID 发送给 Trustpilot，因此评价会以“已认证”身份发布（约 2 小时后显示）。',
    off_cap: 'Trustpilot 官方的 In-App Review Collector 产品图及样式选项。',
    tech: '开发需要了解：',
    tech_l: ['仅适用于已登录的 Hotcoin 用户：后端需向组件传递用户姓名、邮箱和参考 ID（加密）。',
      '必须运行在与 Trustpilot 主页绑定的同一域名（hotcoin.com）。原生 App 中需通过 WebView 打开我们域名下的页面。',
      '在 Trustpilot Business 的邀评方式中完成设置，开发将 Trustpilot 的 verified review collector 组件添加到页面。'],
    price_h: '费用',
    th: ['方案', '价格', '每年', '星级窗口点击数'],
    rows: [['Free 免费版', '0 美元', '0 美元', '不包含'], ['Plus', '319 美元 / 月', '约 3,828 美元', '每月 300 次'], ['Premium', '799 美元 / 月', '约 9,588 美元', '每月 1,000 次'], ['Enterprise', '需询价', '需询价', '不限']],
    price_note: '所有付费方案按域名计费，按年付费，需签 12 个月合约。我们有数千活跃用户，每月 300 次点击很快会用完，实际可选的是 Premium 或 Enterprise。',
    exp: '缺点：价格高，且需预付一年。如果前几个月评价很少，或接入还没上线，这笔钱就白花了。',
    h_code: '3. 如何接入网站',
    code_img: 'code', code_cap: '两段简短代码，均由 Trustpilot 为我们的账户自动生成。',
    code_steps: [
      '在 Trustpilot Business 中打开组件（TrustBox）库，选择“Review Collector”，复制代码。',
      '代码 1（Trustpilot 脚本）放在每个页面的 <head> 中。即使使用多个组件，也只需添加一次。',
      '代码 2（组件代码）放在 <body> 中按钮要显示的位置，例如页脚或提币成功页。',
      '确认网站域名与 Trustpilot 主页绑定的域名（hotcoin.com）一致。'],
    s1: '代码 1，放在 <head>：', s2: '代码 2，放在 <body> 中按钮显示的位置：',
    code_note: '以上仅为示例。请务必从我们的 Trustpilot 账户复制完整代码，其中包含我们自己的商家 ID。',
    h_rec: '4. 建议与下一步',
    rec: [
      ['现在（免费）：', '在网站页脚和充值/提币成功页添加按钮；在 App 中添加“给我们评价”链接（设置页、提币成功后、客服对话结束后）；每月用完 50 封免费邀评；在自有渠道分享链接。'],
      ['每月：', '在 Trustpilot 后台查看点击数与完成评价数。'],
      ['何时付费：', '活跃用户量稳定，且开发能从第一天完成接入时。如果点击很多但完成评价很少，说明用户卡在 Trustpilot 登录这一步，这正是付费工具要解决的问题。'],
      ['签约前：', '向 Trustpilot 销售询问试用、更短的首期合约，或单独购买 In-App Review Collector。'],
    ],
    rules_h: '必须遵守的 Trustpilot 规则',
    rules: ['不得以奖励换取评价（不能用代金券、体验金或奖金换评价）。', '不能只邀请满意的用户：要邀请全部用户或随机抽取。'],
    src_h: '资料来源',
  },
};
const SRC = [
  ['Trustpilot pricing', 'https://business.trustpilot.com/pricing'],
  ['Trustpilot widgets (TrustBox)', 'https://business.trustpilot.com/features/trustbox-widgets'],
  ['Set up an In-app review collector', 'https://help.trustpilot.com/s/article/Add-a-Verified-Review-Collector-widget?language=en_US'],
  ['Trustpilot product updates (In-App Review Collector)', 'https://business.trustpilot.com/blog/releases-and-updates/product-updates'],
];
const S1 = ['<script type="text/javascript"', '  src="//widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js"', '  async></script>'];
const S2 = ['<div class="trustpilot-widget"', '  data-template-id="56278e9abfbbba0bdcd568bc"', '  data-businessunit-id="OUR_ID_FROM_TRUSTPILOT"',
  '  data-style-height="52px" data-style-width="100%">', '  <a href="https://www.trustpilot.com/review/hotcoin.com">Trustpilot</a>', '</div>'];

function build(lang) {
  const t = C[lang];
  const font = {ascii: t.font, hAnsi: t.font, eastAsia: t.ea, cs: t.font};
  const R = (text, o = {}) => new TextRun({text, font, ...o});
  const P = (children, o = {}) => new Paragraph({children: Array.isArray(children) ? children : [R(children)], spacing: {after: 120, line: 300}, ...o});
  const H1 = text => new Paragraph({heading: HeadingLevel.HEADING_1, children: [R(text)]});
  const H2 = text => new Paragraph({heading: HeadingLevel.HEADING_2, children: [R(text)]});
  const bullet = (parts, ref = 'b') => new Paragraph({numbering: {reference: ref, level: 0}, spacing: {after: 80, line: 290},
    children: Array.isArray(parts) ? [R(parts[0], {bold: true}), R(parts[1])] : [R(parts)]});
  const num = (text, ref) => new Paragraph({numbering: {reference: ref, level: 0}, spacing: {after: 80, line: 290}, children: [R(text)]});
  const img = (file, maxW) => {
    const {w, h} = pngSize(file); const W = maxW; const H = Math.round(W * h / w);
    return new Paragraph({alignment: AlignmentType.CENTER, keepNext: true, spacing: {before: 120, after: 60},
      children: [new ImageRun({type: 'png', data: fs.readFileSync(file), transformation: {width: W, height: H}})]});
  };
  const cap = text => new Paragraph({alignment: AlignmentType.CENTER, spacing: {after: 240}, children: [R(text, {italics: true, color: GREY, size: 19})]});
  const code = lines => lines.map((l, i) => new Paragraph({keepNext: i < lines.length - 1, keepLines: true, shading: {type: ShadingType.CLEAR, color: 'auto', fill: 'F3F4F6'},
    spacing: {before: i === 0 ? 60 : 0, after: i === lines.length - 1 ? 160 : 0, line: 260}, indent: {left: 200, right: 200},
    children: [new TextRun({text: l, font: 'Consolas', size: 18, color: '1F3D0C'})]}));
  const callout = (text, fill, bar) => new Paragraph({shading: {type: ShadingType.CLEAR, color: 'auto', fill},
    border: {left: {style: BorderStyle.SINGLE, size: 24, color: bar, space: 8}}, indent: {left: 160, right: 160}, spacing: {before: 120, after: 200, line: 300},
    children: [R(text, {bold: true})]});

  const widths = [1900, 2000, 2000, 2460];
  const cell = (text, i, head) => new TableCell({width: {size: widths[i], type: WidthType.DXA},
    shading: head ? {type: ShadingType.CLEAR, color: 'auto', fill: 'E9F6D6'} : undefined,
    margins: {top: 90, bottom: 90, left: 120, right: 120},
    children: [new Paragraph({children: [R(text, {bold: head || i === 0, size: 20})]})]});
  const hair = {style: BorderStyle.SINGLE, size: 4, color: 'D9DCE1'};
  const table = new Table({width: {size: 8360, type: WidthType.DXA}, columnWidths: widths,
    borders: {top: hair, bottom: hair, left: {style: BorderStyle.NONE, size: 0, color: 'FFFFFF'}, right: {style: BorderStyle.NONE, size: 0, color: 'FFFFFF'}, insideHorizontal: hair, insideVertical: {style: BorderStyle.NONE, size: 0, color: 'FFFFFF'}},
    rows: [new TableRow({tableHeader: true, children: t.th.map((x, i) => cell(x, i, true))}), ...t.rows.map(r => new TableRow({children: r.map((x, i) => cell(x, i, false))}))]});

  const I = n => path.join(DIR, 'img', `${n}-${lang}.png`);
  const children = [
    new Paragraph({heading: HeadingLevel.TITLE, children: [R(t.title)]}),
    new Paragraph({spacing: {after: 240}, border: {bottom: {style: BorderStyle.SINGLE, size: 6, color: 'B8F26A', space: 8}}, children: [R(t.sub, {color: GREY, size: 19})]}),
    H1(t.h_sum), ...t.sum.map(s => bullet(s)),
    H1(t.h_free), img(I('free'), 600), cap(t.free_cap), P(t.free_p),
    P([R(t.free_how, {bold: true})], {keepNext: true, spacing: {before: 120, after: 80}}), ...t.free_steps.map(s => num(s, 'n1')),
    P([R(t.free_also, {bold: true})], {keepNext: true, spacing: {before: 160, after: 80}}), ...t.free_more.map(s => bullet(s)),
    H1(t.h_paid), img(I('paid'), 530), cap(t.paid_cap),
    callout(t.why, 'F1F9E6', '7EC25A'), P(t.why_p),
    img(path.join(DIR, 'assets', 'inapp-official.png'), 240), cap(t.off_cap),
    P([R(t.tech, {bold: true})], {keepNext: true, spacing: {before: 120, after: 80}}), ...t.tech_l.map(s => bullet(s)),
    H2(t.price_h), table, P(t.price_note, {spacing: {before: 160, after: 120, line: 300}}),
    callout(t.exp, 'FDECEE', 'F6465D'),
    H1(t.h_code), img(I('code'), 600), cap(t.code_cap), ...t.code_steps.map(s => num(s, 'n2')),
    P([R(t.s1, {bold: true})], {keepNext: true, spacing: {before: 160, after: 40}}), ...code(S1),
    P([R(t.s2, {bold: true})], {keepNext: true, spacing: {before: 60, after: 40}}), ...code(S2),
    P([R(t.code_note, {italics: true, color: GREY})]),
    H1(t.h_rec), ...t.rec.map(s => bullet(s)),
    H2(t.rules_h), ...t.rules.map(s => bullet(s)),
    H2(t.src_h), ...SRC.map(([n, u]) => new Paragraph({numbering: {reference: 'b', level: 0}, spacing: {after: 60},
      children: [new ExternalHyperlink({link: u, children: [new TextRun({text: n, style: 'Hyperlink', font, size: 19})]})]})),
  ];
  const hd = (size, before, after, color = INK) => ({run: {font, size, bold: true, color}, paragraph: {spacing: {before, after}, keepNext: true}});
  const numbering = {config: [
    {reference: 'b', levels: [{level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: {paragraph: {indent: {left: 500, hanging: 280}}}}]},
    ...['n1', 'n2'].map(reference => ({reference, levels: [{level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: {paragraph: {indent: {left: 500, hanging: 320}}}}]})),
  ]};
  const doc = new Document({
    creator: 'Hotcoin Marketing', title: t.title,
    styles: {default: {document: {run: {font, size: 21, color: '1F2328'}},
      title: hd(40, 0, 120), heading1: hd(30, 360, 140), heading2: hd(24, 240, 100, GREEN)},
      paragraphStyles: [{id: 'Hyperlink', name: 'Hyperlink', run: {color: '1A73E8', underline: {}}}]},
    numbering,
    sections: [{properties: {page: {size: {width: 11906, height: 16838}, margin: {top: 1134, bottom: 1134, left: 1300, right: 1300}}}, children}],
  });
  return Packer.toBuffer(doc).then(buf => { fs.writeFileSync(path.join(DIR, t.file), buf); console.log('wrote', t.file); });
}
(async () => { for (const l of ['en', 'zh']) await build(l); })();
