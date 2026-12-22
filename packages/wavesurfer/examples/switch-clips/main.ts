// Switch Clips: load(url) and loadBlob(blob) swap the audio on one live instance
import WaveSurfer from 'wavesurfer.js';
import { wavBlob } from '@/assets/wav.ts';
import type { Mount } from '@/types.ts';
import { createStage, SAMPLES, type SampleName } from '../../shared/stage.ts';
import { RATE } from '../../shared/samples.ts';

const NAMES = Object.keys(SAMPLES) as SampleName[];

/** Two seconds of a falling sine, as a WAV Blob built right here. */
function tone(): Blob {
  const pcm = new Float32Array(RATE * 2);
  for (let i = 0; i < pcm.length; i++) {
    const t = i / RATE;
    pcm[i] = Math.sin(2 * Math.PI * (660 - 220 * t) * t) * Math.exp(-t * 1.2) * 0.8;
  }
  return wavBlob([pcm], RATE);
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each choice calls load() on the same instance; the last button uses loadBlob() with a WAV made in code.' });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('beat'),
      height: stage.px(100),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 2,
      barGap: 1,
    }),
  );

  // A newer load supersedes an older one, which rejects with AbortError: not a failure.
  const swap = (name: SampleName): void => {
    stage.say(`load(${SAMPLES[name].title})`);
    ws.load(stage.audio(name)).catch(() => undefined);
  };
  ws.on('ready', (d) => stage.info(`ready: ${d.toFixed(1)} s, ${ws.getDecodedData()?.numberOfChannels} channel(s)`));

  stage.select('Clip', { options: NAMES.map((n) => ({ value: n, label: SAMPLES[n].title })), value: 'beat', onChange: swap });
  stage.button('loadBlob(tone)', {
    onClick: () => {
      stage.say('loadBlob(a WAV built in code)');
      ws.loadBlob(tone()).catch(() => undefined);
    },
  });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });

  stage.drift(ws, { speed: 3 });
  stage.every(2600, (i) => swap(NAMES[(i + 1) % NAMES.length]!));
  stage.say('load(url) swaps the clip');
  return stage.dispose;
};

export default mount;
