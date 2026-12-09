// The hinting render option on Roboto Black at 8-16 px, zoomed to pixels so the grid fitting shows
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Hinted outlines snap stems and heights to whole pixels (TrueType instructions); the unhinted ones just scale. Compare the stem edges.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Roboto Black'));
  let text = 'Hamburg';
  let size = 12;

  // A tiny offscreen canvas for the real-size text; the stage canvas then shows it enlarged.
  const small = document.createElement('canvas');
  const sg = small.getContext('2d')!;

  function render(hinting: boolean) {
    const w = Math.ceil(font.getAdvanceWidth(text, size)) + 4;
    const h = Math.ceil(size * 1.5);
    small.width = w;
    small.height = h;
    const path = font.getPath(text, 2, Math.round(size * 1.1), size, { hinting });
    path.fill = '#ffffff';
    path.draw(sg);
    return { w, h };
  }

  function draw() {
    stage.clear();
    const half = stage.height / 2;
    g.imageSmoothingEnabled = false;
    [false, true].forEach((hinting, i) => {
      const { w, h } = render(hinting);
      const zoom = Math.max(1, Math.floor(Math.min((stage.width - 20) / w, (half - 26) / h)));
      const dx = (stage.width - w * zoom) / 2;
      const dy = i * half + 22 + (half - 26 - h * zoom) / 2;
      g.drawImage(small, dx, dy, w * zoom, h * zoom);
      g.fillStyle = hinting ? ACCENT : INK;
      g.font = '12px ui-monospace, monospace';
      g.fillText(`hinting: ${hinting} · ${size}px · zoom ${zoom}x`, 10, i * half + 15);
      // pixel grid, faint
      g.strokeStyle = GUIDE;
      g.globalAlpha = 0.12;
      for (let x = 0; x <= w; x++) {
        g.beginPath();
        g.moveTo(dx + x * zoom, dy);
        g.lineTo(dx + x * zoom, dy + h * zoom);
        g.stroke();
      }
      for (let y = 0; y <= h; y++) {
        g.beginPath();
        g.moveTo(dx, dy + y * zoom);
        g.lineTo(dx + w * zoom, dy + y * zoom);
        g.stroke();
      }
      g.globalAlpha = 1;
    });
    g.imageSmoothingEnabled = true;
  }

  draw();
  if (stage.preview) {
    stage.every(700, () => {
      size = size >= 16 ? 8 : size + 1;
      draw();
    });
  }
  stage.slider('Size', { min: 8, max: 16, step: 1, value: size, onInput: (v) => { size = v; draw(); } });
  stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; draw(); } });
  return stage.dispose;
};

export default mount;
