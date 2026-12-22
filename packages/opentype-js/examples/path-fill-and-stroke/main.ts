// Path.fill, Path.stroke and Path.strokeWidth are plain properties that Path.draw reads
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Set path.fill, path.stroke and path.strokeWidth, then path.draw(ctx). A null fill leaves the letters hollow.' });
  const font = opentype.parse(await fontFile('Abril Fatface'));
  let text = 'Outline';
  let fill: string | null = ACCENT;
  let stroke: string | null = GUIDE;
  let width = 4;
  let auto = stage.preview;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const size = Math.min(stage.height * 0.5, (stage.width - 30) / Math.max(font.getAdvanceWidth(text, 1), 0.1));
    const path = font.getPath(text, (stage.width - font.getAdvanceWidth(text, size)) / 2, stage.height / 2 + size * 0.3, size);
    path.fill = fill;
    path.stroke = stroke;
    path.strokeWidth = width;
    path.draw(c);
    c.fillStyle = '#9aa3b5';
    c.font = `${stage.preview ? 11 : 13}px ui-monospace, monospace`;
    c.textAlign = 'center';
    c.fillText(stage.preview ? `strokeWidth ${width.toFixed(1)}  fill ${fill ? 'on' : 'null'}` : `fill ${fill}   stroke ${stroke}   strokeWidth ${width.toFixed(1)}`, stage.width / 2, stage.height - 12);
  };

  stage.frame((t) => {
    if (!auto) return;
    width = 1 + 7 * (0.5 + 0.5 * Math.sin(t / 600));
    fill = Math.sin(t / 1900) > 0.6 ? null : `hsl(${Math.round(t / 25) % 360}, 85%, 60%)`;
    stroke = `hsl(${Math.round(t / 25 + 180) % 360}, 85%, 70%)`;
    render();
  });
  render();
  stage.text('Text', { value: text, onChange: (v) => ((text = v || ' '), render()) });
  stage.color('fill', { value: '#ffc857', onInput: (v) => {
    auto = false;
    fill = v;
    render();
  } });
  stage.color('stroke', { value: '#5ad1ff', onInput: (v) => {
    auto = false;
    stroke = v;
    render();
  } });
  stage.slider('strokeWidth', { min: 0, max: 12, step: 0.5, value: width, onInput: (v) => {
    auto = false;
    width = v;
    render();
  } });
  stage.toggle('Fill', { checked: true, onChange: (v) => {
    auto = false;
    fill = v ? '#ffc857' : null;
    render();
  } });
  return stage.dispose;
};

export default mount;
