import openWords from '../../public/vo/ep22-open-master.words.json';
import bodyWords from '../../public/vo/ep22-body-master.words.json';
import closeWords from '../../public/vo/ep22-close-master.words.json';
import {antonWidth, ANTON_METRICS} from '../notebook/anton';
import {endGeo, makeTimeline} from '../notebook/runner';

export const T = makeTimeline(openWords, bodyWords, {close: closeWords, closeGap: 30, tail: 90});
const {w} = T;

export const S = {
  open: 0,
  title: T.TITLE_AT,
  memory: T.BODY_AT - 4,
  round: w('Round') - 8,
  hundred: w('In') - 8,
  flip: w('And') - 8,
  brk: w('Which') - 8,
  close: T.CLOSE_AT - 24,
  end: T.END_AT,
};

/** a chart box: x,y is the bottom-left corner, prices lo..hi map onto the height */
export type Box = {x: number; y: number; w: number; h: number; lo: number; hi: number};

export const TITLE = 'MEMORY, NOT MAGIC';

export const geo = (W: number, H: number, v: boolean) => {
  const cx = W / 2;
  const cy = v ? H * 0.46 : H * 0.55;
  const r = v ? 48 : 46;
  const kickerY = v ? H * 0.165 : 122;
  const head = v ? {x: 0, y: cy - 500, w: W, size: 130} : {x: 120, y: 160, w: 0, size: 140};

  // cold open: the last six weeks, real daily candles
  const now: Box = v ? {x: 110, y: cy + 520, w: 820, h: 800, lo: 54000, hi: 86000} : {x: 200, y: 930, w: 1440, h: 560, lo: 54000, hi: 86000};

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

  // memory: a sketched price path between a ceiling and a floor
  const mem = v ? {x: 90, y: cy + 560, w: 900, h: 760} : {x: 160, y: 985, w: 1600, h: 560};

  // round numbers: the paper, and orders stacking at .00
  const paper = v ? {x: cx, y: cy - 170, w: 980} : {x: 600, y: cy - 10, w: 1000};
  const hist = v ? {x: 140, y: cy + 640, w: 800, h: 440} : {x: 1200, y: cy + 300, w: 600, h: 520};

  // $100K: real daily candles and the news card
  const hun: Box = v ? {x: 110, y: cy + 530, w: 820, h: 520, lo: 66000, hi: 110000} : {x: 170, y: 950, w: 1080, h: 620, lo: 66000, hi: 110000};
  const news = v ? {x: cx, y: cy - 140, w: 640, h: 360} : {x: 1560, y: cy + 10, w: 520, h: 420};

  // $30K: weekly 2021 to 2023
  const flip: Box = v ? {x: 110, y: cy + 530, w: 820, h: 820, lo: 14000, hi: 70000} : {x: 200, y: 960, w: 1480, h: 640, lo: 14000, hi: 70000};

  // the break: weekly 2017 to 2022
  const brk: Box = v ? {x: 110, y: cy + 530, w: 820, h: 820, lo: 2000, hi: 70000} : {x: 200, y: 960, w: 1480, h: 640, lo: 2000, hi: 70000};

  // close: today again
  const cnow: Box = v ? {x: 110, y: cy + 500, w: 700, h: 720, lo: 54000, hi: 86000} : {x: 200, y: 930, w: 1200, h: 560, lo: 54000, hi: 86000};

  return {
    W, H, v, cx, cy, r, kickerY, head,
    now,
    t1S, tS, tTop, tW, tBase, tDot, t1Top, subS, subTop,
    mem,
    paper, hist,
    hun, news,
    flip,
    brk,
    cnow,
    ...endGeo(W, H, v),
  };
};
export type Geo = ReturnType<typeof geo>;
