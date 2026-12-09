// Path.fromSVG(d, options) builds a Path; path.fromSVG(d) refills an existing one
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const HEART = 'M500 900C150 640 40 400 160 250C260 120 430 150 500 290C570 150 740 120 840 250C960 400 850 640 500 900Z';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Amber: the static Path.fromSVG. White: an instance refilled with path.fromSVG. SVG y runs down like the canvas, so flipY is false here.' });
  let scale = 0.2;
  let x = 40;
  let y = 30;
  let auto = true;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    // Static form: a new Path, scaled and moved by the options.
    const a = opentype.Path.fromSVG(HEART, { flipY: false, scale, x, y });
    a.fill = ACCENT;
    a.draw(c);
    // Instance form: fills an existing Path, here a second, smaller copy.
    const b = new opentype.Path();
    b.fromSVG(HEART, { flipY: false, scale: scale / 2, x: x + 1000 * scale + 20, y: y + 250 * scale });
    b.fill = INK;
    b.draw(c);
    if (stage.preview) return;
    c.fillStyle = '#9aa3b5';
    c.font = `${stage.preview ? 11 : 13}px ui-monospace, monospace`;
    c.textAlign = 'left';
    c.fillText(`fromSVG(d, { scale: ${scale.toFixed(2)}, x: ${Math.round(x)}, y: ${Math.round(y)} })`, 10, stage.height - 12);
  };

  stage.frame((t) => {
    if (!auto) return;
    scale = stage.preview ? 0.12 + 0.03 * Math.sin(t / 700) : 0.2 + 0.06 * Math.sin(t / 700);
    x = 30 + 10 * Math.sin(t / 1100);
    y = (stage.preview ? 24 : 20) + 8 * Math.cos(t / 900);
    render();
  });
  render();
  const manual = (set: (v: number) => void) => (v: number) => ((auto = false), set(v), render());
  stage.slider('scale', { min: 0.05, max: 0.4, step: 0.01, value: scale, onInput: manual((v) => (scale = v)) });
  stage.slider('x', { min: 0, max: 200, step: 1, value: x, onInput: manual((v) => (x = v)) });
  stage.slider('y', { min: 0, max: 150, step: 1, value: y, onInput: manual((v) => (y = v)) });
  return stage.dispose;
};

export default mount;
