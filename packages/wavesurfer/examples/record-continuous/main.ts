// Continuous Mic Waveform: renderMicStream with continuousWaveform keeps every sample, so the picture fills left to right
import WaveSurfer from 'wavesurfer.js';
import RecordPlugin from 'wavesurfer.js/dist/plugins/record.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { syntheticMic } from './synthetic-mic.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Unlike the scrolling window, nothing is dropped: the waveform grows until it fills continuousWaveformDuration.' });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      height: stage.px(140),
      waveColor: '#4cc9f0',
      progressColor: '#4cc9f0',
      barWidth: 2,
      barGap: 1,
      barRadius: 1,
      plugins: [],
    }),
  );

  const mic = syntheticMic();
  stage.onDispose(() => mic.close());

  const start = (seconds: number): { record: ReturnType<typeof RecordPlugin.create>; live: { onDestroy(): void } } => {
    const record = ws.registerPlugin(RecordPlugin.create({ continuousWaveform: true, continuousWaveformDuration: seconds, renderRecordedAudio: false }));
    return { record, live: record.renderMicStream(mic.stream) };
  };
  let run = start(8);
  stage.onDispose(() => run.live.onDestroy());

  stage.select('Duration', {
    options: [6, 10, 20].map((s) => ({ value: s, label: `${s} s` })),
    value: 10,
    onChange: (seconds) => {
      run.live.onDestroy();
      run.record.destroy();
      run = start(seconds);
      stage.say(`continuousWaveformDuration: ${seconds}s`);
    },
  });
  stage.say('continuousWaveform: the picture fills from the left.');

  // Restart now and then so a card keeps filling instead of showing one full picture.
  if (stage.preview) {
    stage.every(9000, () => {
      run.live.onDestroy();
      run.record.destroy();
      run = start(8);
    });
  }
  return stage.dispose;
};

export default mount;
