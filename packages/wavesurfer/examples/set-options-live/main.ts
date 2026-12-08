// Set Options Live: setOptions({...}) re-renders one instance with new bar and colour settings
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Every control is one setOptions call on the same instance.' });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('song'),
      height: stage.px(110),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 3,
      barGap: 2,
      barRadius: 2,
    }),
  );
  const set = (o: Parameters<typeof ws.setOptions>[0]): void => {
    ws.setOptions(o);
    stage.info(`ws.setOptions(${JSON.stringify(o)})`);
  };

  stage.slider('barWidth', { min: 1, max: 12, step: 1, value: 3, onInput: (v) => set({ barWidth: v }) });
  stage.slider('barGap', { min: 0, max: 8, step: 1, value: 2, onInput: (v) => set({ barGap: v }) });
  stage.slider('barRadius', { min: 0, max: 8, step: 1, value: 2, onInput: (v) => set({ barRadius: v }) });
  stage.slider('height', { min: 40, max: 200, step: 5, value: 110, onInput: (v) => set({ height: v }) });
  stage.slider('cursorWidth', { min: 1, max: 6, step: 1, value: 1, onInput: (v) => set({ cursorWidth: v }) });
  stage.color('waveColor', { value: '#8aa0c8', onInput: (c) => set({ waveColor: c }) });
  stage.color('progressColor', { value: '#e07a5f', onInput: (c) => set({ progressColor: c }) });

  stage.drift(ws, { speed: 4 });
  // A card walks through bar settings by itself.
  stage.every(220, (i) => {
    if (!stage.preview) return;
    const s = Math.sin(i / 7);
    ws.setOptions({ barWidth: Math.round(3 + 2.5 * s), barGap: Math.round(2 + 1.5 * Math.cos(i / 9)), barRadius: Math.round(2 + 2 * s) });
    stage.say(`setOptions({ barWidth: ${ws.options.barWidth} })`);
  });
  return stage.dispose;
};

export default mount;
