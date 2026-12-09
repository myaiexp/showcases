// glyph.fromSVG(pathData, options) fills a glyph's path from SVG path data
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const SHAPES: Record<string, string> = {
  star: 'M500 40L618 380L980 385L690 600L795 950L500 745L205 950L310 600L20 385L382 380Z',
  heart: 'M500 900C150 640 40 400 160 250C260 120 430 150 500 290C570 150 740 120 840 250C960 400 850 640 500 900Z',
  arrow: 'M100 400H600V150L950 500L600 850V600H100Z',
  wave: 'M50 500Q200 100 350 500Q500 900 650 500Q800 100 950 500L950 650Q800 250 650 650Q500 1050 350 650Q200 250 50 650Z',
};

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'SVG y runs down, glyph y runs up: flipY (on by default) turns the shape the right way up. Only M L H V Q C Z are supported.' });
  const names = Object.keys(SHAPES);
  let shape = 'star';
  let scale = 1;
  let flipY = true;
  let error = '';

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    // A glyph with no outline yet; fromSVG fills glyph.path from the SVG data.
    const glyph = new opentype.Glyph({ name: shape, advanceWidth: 1000 });
    try {
      glyph.fromSVG(SHAPES[shape]!, { scale, flipY, x: (1 - scale) * 500, y: (1 - scale) * 500 });
      error = '';
    } catch (e) {
      error = String(e);
    }
    const size = Math.min(stage.height * 0.7, stage.width * 0.6);
    const x = (stage.width - size) / 2;
    const y = stage.height * 0.12 + size * 0.95;
    c.strokeStyle = '#2a3040';
    c.strokeRect(x, y - size, size, size);
    glyph.getPath(x, y, size, { fill: INK }).draw(c);
    c.fillStyle = ACCENT;
    c.font = `${stage.preview ? 11 : 14}px ui-monospace, monospace`;
    c.textAlign = 'center';
    c.fillText(error || `fromSVG('${SHAPES[shape]!.slice(0, 22)}…', { scale: ${scale.toFixed(2)}, flipY: ${flipY} })`, stage.width / 2, stage.height - 12);
  };

  render();
  if (stage.preview) {
    stage.every(1100, (i) => {
      shape = names[(i + 1) % names.length]!;
      flipY = i % 6 !== 4;
      render();
    });
  }
  stage.select('Shape', { options: names.map((n) => ({ value: n, label: n })), value: shape, onChange: (v) => ((shape = v), render()) });
  stage.slider('scale', { min: 0.3, max: 1, step: 0.01, value: scale, onInput: (v) => ((scale = v), render()) });
  stage.toggle('flipY', { checked: flipY, onChange: (v) => ((flipY = v), render()) });
  return stage.dispose;
};

export default mount;
