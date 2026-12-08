// Bar Shape: barWidth, barGap, barRadius and barMinHeight turn the outline into bars
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const PRESETS = [
  { barWidth: 1, barGap: 1, barRadius: 0, barMinHeight: 1 },
  { barWidth: 3, barGap: 2, barRadius: 3, barMinHeight: 1 },
  { barWidth: 8, barGap: 3, barRadius: 4, barMinHeight: 4 },
  { barWidth: 2, barGap: 6, barRadius: 1, barMinHeight: 2 },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'barMinHeight keeps silent stretches visible as a row of dots.' });
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('voice'),
      height: stage.px(110),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      ...PRESETS[1]!,
    }),
  );
  const set = (o: Partial<(typeof PRESETS)[number]>): void => {
    ws.setOptions(o);
    const { barWidth, barGap, barRadius, barMinHeight } = ws.options;
    stage.info(`barWidth ${barWidth}  barGap ${barGap}  barRadius ${barRadius}  barMinHeight ${barMinHeight}`);
  };

  stage.slider('barWidth', { min: 1, max: 16, step: 1, value: 3, onInput: (v) => set({ barWidth: v }) });
  stage.slider('barGap', { min: 0, max: 10, step: 1, value: 2, onInput: (v) => set({ barGap: v }) });
  stage.slider('barRadius', { min: 0, max: 8, step: 1, value: 3, onInput: (v) => set({ barRadius: v }) });
  stage.slider('barMinHeight', { min: 0, max: 10, step: 1, value: 1, onInput: (v) => set({ barMinHeight: v }) });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });

  stage.drift(ws, { speed: 2 });
  stage.every(1800, (i) => {
    if (!stage.preview) return;
    const p = PRESETS[i % PRESETS.length]!;
    ws.setOptions(p);
    stage.say(`barWidth ${p.barWidth}, barGap ${p.barGap}, barRadius ${p.barRadius}`);
  });
  return stage.dispose;
};

export default mount;
