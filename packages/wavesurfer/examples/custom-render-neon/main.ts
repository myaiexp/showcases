// Neon Dot Field: a renderFunction that draws the peaks as glowing dots, with the progress canvas made from the same drawing
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The library hands renderFunction the peaks and a canvas; the played part is the same dots in a second colour.' });
  let spacing = 6; // CSS px between dot columns and rows
  let glow = 10;

  // Called once per canvas slice. `peaks` is one Float32Array per drawn channel.
  const neon = (peaks: Array<Float32Array | number[]>, c: CanvasRenderingContext2D): void => {
    const { width, height } = c.canvas;
    const dpr = Math.max(1, window.devicePixelRatio);
    const step = spacing * dpr;
    const data = peaks[0]!;
    const mid = height / 2;
    c.shadowColor = String(c.fillStyle); // the library set fillStyle to waveColor before calling us
    c.shadowBlur = glow * dpr;
    for (let x = step / 2; x < width; x += step) {
      // Loudest sample under this column, from either channel.
      const from = Math.floor((x / width) * data.length);
      const to = Math.max(from + 1, Math.floor(((x + step) / width) * data.length));
      let peak = 0;
      for (const ch of peaks) for (let i = from; i < to; i++) peak = Math.max(peak, Math.abs(ch[i] ?? 0));
      const reach = Math.min(1, peak / 0.9) * (mid - step / 2);
      for (let y = 0; y <= reach; y += step) {
        const fade = 1 - (y / (mid || 1)) * 0.6;
        c.globalAlpha = Math.max(0.25, fade);
        c.beginPath();
        c.arc(x, mid + y, 1.6 * dpr, 0, Math.PI * 2);
        if (y > 0) c.arc(x, mid - y, 1.6 * dpr, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  };

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('song'),
      height: stage.px(150),
      waveColor: '#22d3ee',
      progressColor: '#f472b6',
      cursorColor: '#fef08a',
      renderFunction: neon,
    }),
  );
  stage.root.style.background = '#05060f';

  // Any setOptions call redraws, so the sliders just reassign the function.
  stage.slider('Dot spacing', { min: 3, max: 14, step: 1, value: spacing, onInput: (v) => ((spacing = v), ws.setOptions({ renderFunction: neon })) });
  stage.slider('Glow', { min: 0, max: 24, step: 1, value: glow, onInput: (v) => ((glow = v), ws.setOptions({ renderFunction: neon })) });
  stage.color('Wave', { value: '#22d3ee', onInput: (v) => ws.setOptions({ waveColor: v }) });
  stage.color('Progress', { value: '#f472b6', onInput: (v) => ws.setOptions({ progressColor: v }) });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });

  stage.drift(ws, { speed: 4 });
  stage.say('renderFunction draws the dots');
  return stage.dispose;
};

export default mount;
