// Export Peaks: exportPeaks({ channels, maxLength, precision }) as plain arrays, redrawn as a bar chart
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The array under the waveform is exactly what exportPeaks returned.' });
  let maxLength = 48;
  let precision = 100;

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('voice'),
      height: stage.px(70),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
    }),
  );

  const canvas = document.createElement('canvas');
  const H = stage.px(70);
  canvas.width = stage.width - (stage.preview ? 12 : 32);
  canvas.height = H;
  canvas.style.cssText = `width:100%;height:${H}px;background:#161b26;border-radius:4px;display:block`;
  stage.pane().append(canvas);

  const redraw = (): void => {
    if (!ws.getDecodedData()) return;
    const [peaks] = ws.exportPeaks({ channels: 1, maxLength, precision });
    const g = canvas.getContext('2d')!;
    g.clearRect(0, 0, canvas.width, H);
    g.fillStyle = '#4fd1c5';
    const w = canvas.width / peaks!.length;
    peaks!.forEach((p, i) => {
      const h = Math.abs(p) * (H - 4);
      g.fillRect(i * w + 0.5, (H - h) / 2, Math.max(1, w - 1), Math.max(1, h));
    });
    stage.info(`exportPeaks({ channels: 1, maxLength: ${maxLength}, precision: ${precision} })\n[${peaks!.slice(0, 16).join(', ')}, …] ${peaks!.length} values`);
  };
  ws.on('decode', redraw);

  stage.slider('maxLength', { min: 8, max: 200, step: 1, value: maxLength, onInput: (v) => ((maxLength = v), redraw()) });
  stage.select('precision', {
    options: [{ value: 10, label: '10 (0.1)' }, { value: 100, label: '100 (0.01)' }, { value: 10000, label: '10000 (default)' }],
    value: 100,
    onChange: (v) => ((precision = v), redraw()),
  });

  stage.drift(ws, { speed: 2 });
  stage.every(250, (i) => {
    if (!stage.preview) return;
    maxLength = 12 + Math.round(40 * (1 + Math.sin(i / 8)));
    redraw();
    stage.say(`exportPeaks({ maxLength: ${maxLength} })`);
  });
  return stage.dispose;
};

export default mount;
