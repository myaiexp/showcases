// Sample Rate: sampleRate sets the rate a clip is decoded at, which changes the data the waveform is drawn from
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const RATES = [500, 2000, 8000, 22050];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The option is read when decoding, so each change reloads the clip. Playback is not affected.' });
  const src = stage.audio('voice');
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: src,
      height: stage.px(100),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      sampleRate: 8000,
    }),
  );
  ws.on('ready', () => {
    const buf = ws.getDecodedData()!;
    stage.info(`sampleRate option: ${ws.options.sampleRate}\ndecoded: ${buf.sampleRate} Hz, ${buf.length} samples`);
    stage.say(`sampleRate ${ws.options.sampleRate}: ${buf.length} samples`);
  });
  const use = (rate: number): void => {
    ws.setOptions({ sampleRate: rate });
    ws.load(src).catch(() => undefined);
  };
  stage.select('sampleRate', { options: RATES.map((r) => ({ value: r, label: `${r} Hz` })), value: 8000, onChange: use });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });

  stage.drift(ws, { speed: 2 });
  stage.every(2200, (i) => {
    if (stage.preview) use(RATES[i % RATES.length]!);
  });
  return stage.dispose;
};

export default mount;
