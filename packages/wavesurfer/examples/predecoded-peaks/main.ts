// Pre-decoded Peaks: peaks and duration draw a waveform with no url, the peaks computed here from raw samples
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { RATE, samplePcm } from '../../shared/samples.ts';

/** The loudest absolute sample in each of `count` equal slices of a channel. */
function peaksOf(channel: Float32Array, count: number): Float32Array {
  const out = new Float32Array(count);
  const size = channel.length / count;
  for (let i = 0; i < count; i++) {
    let max = 0;
    for (let j = Math.floor(i * size); j < Math.floor((i + 1) * size); j++) max = Math.max(max, Math.abs(channel[j]!));
    out[i] = max;
  }
  return out;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'No audio is loaded: the waveform is drawn from numbers alone, so there is nothing to play.' });
  const [left] = samplePcm('voice');
  const duration = left!.length / RATE;

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      peaks: [peaksOf(left!, 120)],
      duration,
      height: stage.px(100),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 3,
      barGap: 1,
      barRadius: 2,
    }),
  );
  const redraw = (count: number): void => {
    // peaks plus duration together rebuild the decoded data and redraw
    ws.setOptions({ peaks: [peaksOf(left!, count)], duration });
    stage.info(`peaks: [Float32Array(${count})], duration: ${duration} s`);
    stage.say(`peaks: ${count} values, no url`);
  };
  stage.slider('Peak count', { min: 20, max: 600, step: 10, value: 120, onInput: redraw });

  stage.drift(ws, { speed: 2 });
  stage.every(800, (i) => {
    if (stage.preview) redraw(40 + Math.round(120 * (1 + Math.sin(i / 3))));
  });
  return stage.dispose;
};

export default mount;
