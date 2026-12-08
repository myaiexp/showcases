// Split Channels: splitChannels draws each channel apart, and overlay stacks them on one baseline
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Mode = 'merged' | 'split' | 'overlay';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Left is bass pulses, right is a high melody. Merged draws left above and right below the centre line.' });
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('stereo'),
      height: stage.px(60), // per channel once split
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 3,
      barGap: 1,
    }),
  );

  const apply = (mode: Mode): void => {
    const overlay = mode === 'overlay';
    ws.setOptions({
      height: stage.px(mode === 'split' ? 55 : 110),
      splitChannels:
        mode === 'merged'
          ? undefined
          : [
              { waveColor: 'rgba(79,209,197,0.9)', progressColor: '#b2f5ea', overlay },
              { waveColor: 'rgba(246,173,85,0.8)', progressColor: '#feebc8', overlay },
            ],
    });
    stage.say(`splitChannels: ${mode === 'merged' ? 'off' : `[left, right]${overlay ? ' + overlay' : ''}`}`);
  };
  stage.select<Mode>('Channels', {
    options: [{ value: 'merged', label: 'Merged' }, { value: 'split', label: 'Split' }, { value: 'overlay', label: 'Overlay' }],
    onChange: apply,
  });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });

  stage.drift(ws, { speed: 1.5 });
  const modes: Mode[] = ['merged', 'split', 'overlay'];
  stage.every(2200, (i) => {
    if (stage.preview) apply(modes[i % 3]!);
  });
  return stage.dispose;
};

export default mount;
