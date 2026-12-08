// Record and Play Back: startRecording and stopRecording on the real microphone, then record-end hands over a blob to play
import WaveSurfer from 'wavesurfer.js';
import RecordPlugin from 'wavesurfer.js/dist/plugins/record.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { syntheticMic } from './synthetic-mic.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Press Record and allow the microphone. Stop, then play your take back below.' });

  const live = stage.own(
    WaveSurfer.create({
      container: stage.pane({ label: 'live' }),
      height: stage.px(90),
      waveColor: '#ff7a59',
      progressColor: '#ff7a59',
      barWidth: 3,
      barGap: 2,
      barRadius: 2,
      plugins: [],
    }),
  );
  const record = live.registerPlugin(RecordPlugin.create({ scrollingWaveform: true, scrollingWaveformWindow: 5, renderRecordedAudio: false }));

  // A card never asks for the microphone: it draws a synthetic voice through the same plugin call.
  if (stage.preview) {
    const mic = syntheticMic();
    const drawn = record.renderMicStream(mic.stream);
    stage.onDispose(() => {
      drawn.onDestroy();
      mic.close();
    });
    stage.say('Open the full view to record from your microphone.');
    return stage.dispose;
  }

  // The take is played by a second waveform that loads the blob record-end delivers.
  const take = stage.own(
    WaveSurfer.create({
      container: stage.pane({ label: 'your take' }),
      height: 90,
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      barWidth: 3,
      barGap: 2,
      barRadius: 2,
    }),
  );

  let stream: MediaStream | null = null;
  // Whatever happens, the microphone is released when the example goes away.
  stage.onDispose(() => {
    if (record.isActive()) record.stopRecording();
    record.stopMic();
    stream?.getTracks().forEach((t) => t.stop());
  });

  record.on('record-progress', (ms) => stage.say(`recording ${(ms / 1000).toFixed(1)}s`));
  record.on('record-end', (blob) => {
    stage.say(`record-end: ${(blob.size / 1024).toFixed(1)} KB of ${blob.type || 'audio'}`);
    void take.load(stage.url(blob));
  });

  const recordBtn = stage.button('Record', {
    onClick: async () => {
      if (record.isRecording()) {
        record.stopRecording();
        if (recordBtn) recordBtn.textContent = 'Record';
        return;
      }
      try {
        stream ??= await record.startMic(); // asks for permission, on this click
        await record.startRecording();
        if (recordBtn) recordBtn.textContent = 'Stop';
      } catch (err) {
        stage.say(`No microphone: ${err instanceof Error ? err.message : String(err)}`);
      }
    },
  });
  stage.button('Play take', { onClick: () => void take.playPause() });
  stage.say('Press Record.');
  return stage.dispose;
};

export default mount;
