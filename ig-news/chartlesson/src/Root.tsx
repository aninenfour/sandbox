import React from 'react';
import {Composition} from 'remotion';
import {ChartLesson, FPS, Props} from './ChartLesson';

const empty: Props = {
  spec: {id: 'empty', topic: 'Chart lesson', asset: {pair: 'BTC/USDT', ticker: 'BTC', logo_file: 'asset-logo.svg'}, interval: '1M', indicators: [],
    steps: [{title: 'Run build.py'}], sowhat: {title: 'So what?', points: []}},
  data: {rows: [['2026-01', 1, 2, 0.5, 1.5, 0]], series: {}, last_final: 0},
  timeline: {starts: [0], sowhat: 60, total: 90, cta_at: 80},
  cta: true,
};

export const Root: React.FC = () => (
  <Composition id="ChartLesson" component={ChartLesson} fps={FPS} width={1080} height={1920} durationInFrames={90} defaultProps={empty}
    calculateMetadata={({props}) => ({durationInFrames: props.timeline.total})} />
);
