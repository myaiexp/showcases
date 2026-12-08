// Scrolling Mic Waveform: renderMicStream with scrollingWaveform draws a moving window of the live level
import WaveSurfer from 'wavesurfer.js';
import RecordPlugin from 'wavesurfer.js/dist/plugins/record.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { syntheticMic } from './synthetic-mic.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A synthetic voice stands in for the microphone: the plugin draws any MediaStream you give it.' });

  // No url: the waveform is filled by the Record plugin.
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      height: stage.px(140),
      waveColor: '#7ee0a8',
      progressColor: '#7ee0a8',
      barWidth: 3,
      barGap: 2,
      barRadius: 2,
      plugins: [],
    }),
  );

  const mic = syntheticMic();
  stage.onDispose(() => mic.close());

  let record = ws.registerPlugin(RecordPlugin.create({ scrollingWaveform: true, scrollingWaveformWindow: 4, renderRecordedAudio: false }));
  let live = record.renderMicStream(mic.stream);
  stage.onDispose(() => live.onDestroy());

  // The window length is a creation option, so a new length means a new plugin on the same stream.
  const setWindow = (seconds: number): void => {
    live.onDestroy();
    record.destroy();
    record = ws.registerPlugin(RecordPlugin.create({ scrollingWaveform: true, scrollingWaveformWindow: seconds, renderRecordedAudio: false }));
    live = record.renderMicStream(mic.stream);
    stage.say(`scrollingWaveformWindow: ${seconds}s`);
  };
  stage.slider('Window (s)', { min: 1, max: 10, step: 1, value: 4, onInput: setWindow });
  stage.say('scrollingWaveform: the newest sound enters on the right.');
  return stage.dispose;
};

export default mount;
