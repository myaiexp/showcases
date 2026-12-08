// Timeline Intervals: timeInterval, primaryLabelInterval and secondaryLabelInterval set the ticks and which ones get numbers
import WaveSurfer from 'wavesurfer.js';
import TimelinePlugin, { type TimelinePluginOptions } from 'wavesurfer.js/dist/plugins/timeline.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const PRESETS: { label: string; opts: TimelinePluginOptions }[] = [
  { label: 'tick 1s, label 2s', opts: { timeInterval: 1, primaryLabelInterval: 2 } },
  { label: 'tick 0.5s, label 1s, small 0.5s', opts: { timeInterval: 0.5, primaryLabelInterval: 1, secondaryLabelInterval: 0.5 } },
  { label: 'tick 0.25s, label 2s, small 1s', opts: { timeInterval: 0.25, primaryLabelInterval: 2, secondaryLabelInterval: 1 } },
  { label: 'tick 2s, label 4s', opts: { timeInterval: 2, primaryLabelInterval: 4 } },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each preset is a new TimelinePlugin with different intervals, registered on the same waveform.' });
  const style = { color: '#c8cfdd', fontSize: stage.preview ? '9px' : '11px' };
  const make = (i: number): TimelinePluginOptions => ({ height: stage.px(26), style, ...PRESETS[i]!.opts });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('melody'),
      height: stage.px(110),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      barWidth: 3,
      barGap: 1,
      barRadius: 2,
      plugins: [],
    }),
  );

  // A timeline cannot change its intervals once made: destroy it and register a new one.
  let timeline = ws.registerPlugin(TimelinePlugin.create(make(0)));
  const use = (i: number): void => {
    timeline.destroy();
    timeline = ws.registerPlugin(TimelinePlugin.create(make(i)));
    stage.say(PRESETS[i]!.label);
  };
  stage.select('Intervals', { options: PRESETS.map((p, i) => ({ value: i, label: p.label })), value: 0, onChange: use });
  stage.say(PRESETS[0]!.label);

  if (stage.preview) stage.every(2200, (i) => use((i + 1) % PRESETS.length));
  stage.drift(ws, { speed: 0.8 });
  return stage.dispose;
};

export default mount;
