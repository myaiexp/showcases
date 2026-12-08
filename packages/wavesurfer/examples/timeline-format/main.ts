// Custom Time Format: formatTimeCallback turns each label's seconds into any text, such as bars and beats
import WaveSurfer from 'wavesurfer.js';
import TimelinePlugin, { type TimelinePluginOptions } from 'wavesurfer.js/dist/plugins/timeline.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// The drum loop runs at 120 bpm: a beat lasts 0.5 s and a bar has four.
const FORMATS: { label: string; fn: (s: number) => string }[] = [
  { label: 'bars.beats', fn: (s) => `${Math.floor(s / 2) + 1}.${Math.floor((s % 2) / 0.5) + 1}` },
  { label: 'milliseconds', fn: (s) => `${Math.round(s * 1000)}ms` },
  { label: 'm:ss.d', fn: (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}` },
  { label: 'beat numbers', fn: (s) => `#${Math.round(s / 0.5)}` },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Same timeline, four formatTimeCallback functions.' });
  const make = (i: number): TimelinePluginOptions => ({
    height: stage.px(26),
    timeInterval: 0.5,
    primaryLabelInterval: 1,
    secondaryLabelInterval: 0.5,
    formatTimeCallback: FORMATS[i]!.fn,
    style: { color: '#c8cfdd', fontSize: stage.preview ? '9px' : '12px' },
  });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('beat'),
      height: stage.px(110),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      barWidth: 2,
      barGap: 1,
      plugins: [],
    }),
  );

  let timeline = ws.registerPlugin(TimelinePlugin.create(make(0)));
  const use = (i: number): void => {
    timeline.destroy();
    timeline = ws.registerPlugin(TimelinePlugin.create(make(i)));
    stage.say(`formatTimeCallback: ${FORMATS[i]!.label}`);
  };
  stage.select('Format', { options: FORMATS.map((f, i) => ({ value: i, label: f.label })), value: 0, onChange: use });
  stage.say(`formatTimeCallback: ${FORMATS[0]!.label}`);

  if (stage.preview) stage.every(2300, (i) => use((i + 1) % FORMATS.length));
  stage.drift(ws);
  return stage.dispose;
};

export default mount;
