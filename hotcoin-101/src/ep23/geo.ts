import openWords from '../../public/vo/ep23-open-master.words.json';
import bodyWords from '../../public/vo/ep23-body-master.words.json';
import closeWords from '../../public/vo/ep23-close-master.words.json';
import {antonWidth, ANTON_METRICS} from '../notebook/anton';
import {endGeo, makeTimeline} from '../notebook/runner';

export const T = makeTimeline(openWords, bodyWords, {close: closeWords, closeGap: 30, tail: 90});
const {w} = T;

export const S = {
  open: 0,
  title: T.TITLE_AT,
  route: T.BODY_AT - 4,
  pfof: w('They') - 8,
  money: w('And') - 8,
  conflict: w('The', 2) - 8,
  rules: w('So') - 8,
  book: w('Most') - 8,
  close: T.CLOSE_AT - 24,
  end: T.END_AT,
};

export const TITLE = 'FOLLOW THE ORDER';

type Pt = {x: number; y: number};

export const geo = (W: number, H: number, v: boolean) => {
  const cx = W / 2;
  const cy = v ? H * 0.46 : H * 0.55;
  const r = v ? 48 : 46;
  const kickerY = v ? H * 0.165 : 122;
  const head = v ? {x: 0, y: cy - 500, w: W, size: 130} : {x: 120, y: 160, w: 0, size: 140};

  // cold open: the app
  const phone = v ? {x: cx, y: 1060, w: 320, h: 620} : {x: 1290, y: 600, w: 340, h: 660};
  const badge = v ? {x: cx + 200, y: 770, r: 110} : {x: 1560, y: 330, r: 120};

  // title
  const t1S = v ? 54 : 64;
  const tS = Math.min(v ? 150 : 250, (W * (v ? 0.8 : 0.78)) / antonWidth(TITLE, 1, 0.005));
  const tTop = v ? H * 0.33 : H * 0.31;
  const tW = antonWidth(TITLE, tS, 0.005);
  const tBase = tTop + ANTON_METRICS.baseline * tS;
  const tr = tS * 0.1;
  const tDot = {x: cx + tW / 2 + tS * 0.03 + tr, y: tBase - tr, r: tr};
  const t1Top = tTop - t1S * 1.3;
  const subS = v ? 50 : 72;
  const subTop = tTop + tS * 1.1;

  // route: you -> broker -> exchange or wholesalers (floor points of each building)
  const route = v
    ? {you: {x: cx, y: 770}, broker: {x: cx, y: 1010}, exch: {x: 270, y: 1370}, whole: {x: 810, y: 1370}, s: 0.62, phone: {w: 110, h: 210}}
    : {you: {x: 250, y: 760}, broker: {x: 700, y: 760}, exch: {x: 1440, y: 500}, whole: {x: 1440, y: 900}, s: 0.85, phone: {w: 150, h: 290}};

  // payment for order flow: the wholesaler fills, then pays the broker
  const pf = v
    ? {whole: {x: 290, y: 1380}, broker: {x: 810, y: 1380}, s: 0.78, ticket: {x: cx, y: 720}}
    : {whole: {x: 520, y: 880}, broker: {x: 1260, y: 880}, s: 0.95, ticket: {x: 1500, y: 470}};

  // money: Robinhood's 2020 revenue, and who paid it
  const money = v
    ? {news: {x: cx, y: 700, w: 600, h: 330}, bars: {x: 120, y1: 1020, y2: 1260, w: 840, h: 88}}
    : {news: {x: 1520, y: cy - 20, w: 560, h: 440}, bars: {x: 130, y1: 520, y2: 800, w: 1000, h: 100}};

  // conflict: the scale, then the SEC order
  const scale = v ? {x: cx, y: 600, s: 0.85} : {x: 500, y: 430, s: 1};
  const sec = v ? {x: cx, y: 1180, w: 960} : {x: 1410, y: cy + 60, w: 860};

  // rules: three jurisdictions
  const cards: Pt[] = v
    ? [{x: cx, y: 670}, {x: cx, y: 930}, {x: cx, y: 1190}]
    : [{x: 380, y: cy + 40}, {x: 960, y: cy + 40}, {x: 1540, y: cy + 40}];
  const card = v ? {w: 860, h: 220} : {w: 500, h: 470};

  // order book
  const book = v ? {x: 250, y: 600, w: 640, rowH: 64, size: 40} : {x: 1120, y: 390, w: 580, rowH: 64, size: 36};

  // close: the app again
  const cphone = v ? {x: cx, y: 1000, w: 320, h: 620} : {x: 1350, y: 600, w: 320, h: 620};

  return {
    W, H, v, cx, cy, r, kickerY, head,
    phone, badge,
    t1S, tS, tTop, tW, tBase, tDot, t1Top, subS, subTop,
    route, pf, money, scale, sec, cards, card, book, cphone,
    ...endGeo(W, H, v),
  };
};
export type Geo = ReturnType<typeof geo>;
