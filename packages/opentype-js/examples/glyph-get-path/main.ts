// glyph.getPath(x, y, fontSize) places one glyph: x and y are its origin, on the baseline
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag the sliders: x, y and fontSize go straight into glyph.getPath. The cross is the glyph origin.' });
  const font = opentype.parse(await fontFile('Roboto Black'));
  const glyph = font.charToGlyph('R');
  let px = 0.3;
  let py = 0.7;
  let size = 120;
  let auto = stage.preview;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const x = stage.width * px;
    const y = stage.height * py;
    const path = glyph.getPath(x, y, size);
    path.fill = INK;
    path.draw(c);
    c.strokeStyle = GUIDE;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x - 12, y);
    c.lineTo(x + 12, y);
    c.moveTo(x, y - 12);
    c.lineTo(x, y + 12);
    c.stroke();
    c.fillStyle = ACCENT;
    c.font = `${stage.preview ? 11 : 14}px ui-monospace, monospace`;
    c.textAlign = 'center';
    c.fillText(`getPath(${Math.round(x)}, ${Math.round(y)}, ${Math.round(size)})`, stage.width / 2, stage.height - 12);
  };

  stage.frame((t) => {
    if (!auto) return;
    px = 0.2 + 0.25 * (0.5 + 0.5 * Math.sin(t / 1300));
    py = 0.55 + 0.25 * (0.5 + 0.5 * Math.sin(t / 900));
    size = 70 + 90 * (0.5 + 0.5 * Math.sin(t / 1700));
    render();
  });
  render();
  const manual = (set: (v: number) => void) => (v: number) => ((auto = false), set(v), render());
  stage.slider('x', { min: 0, max: 0.8, step: 0.01, value: px, onInput: manual((v) => (px = v)) });
  stage.slider('y', { min: 0.3, max: 1, step: 0.01, value: py, onInput: manual((v) => (py = v)) });
  stage.slider('fontSize', { min: 20, max: 360, step: 1, value: size, onInput: manual((v) => (size = v)) });
  return stage.dispose;
};

export default mount;
