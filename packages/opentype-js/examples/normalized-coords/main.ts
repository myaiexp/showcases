// process.getNormalizedCoords({wght}) returns an array: the avar-mapped value per axis
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Curve: user wght to normalized value after avar. Dashed: the straight line without avar.' });
  const font = opentype.parse(await fontFile('Changa Variable'));
  const process = font.variation!.process;
  const axis = font.variation!.fvar()!.axes[0]!;
  let wght = 400;
  let auto = stage.preview;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const pad = stage.preview ? 26 : 50;
    const w = stage.width - pad * 2;
    const h = stage.height - pad * 2;
    const X = (v: number) => pad + ((v - axis.minValue) / (axis.maxValue - axis.minValue)) * w;
    const Y = (n: number) => pad + h - n * h;
    c.strokeStyle = '#3a4050';
    c.lineWidth = 1;
    c.strokeRect(pad, pad, w, h);
    c.setLineDash([5, 5]);
    c.beginPath();
    c.moveTo(X(axis.minValue), Y(0));
    c.lineTo(X(axis.maxValue), Y(1));
    c.stroke();
    c.setLineDash([]);
    c.strokeStyle = GUIDE;
    c.lineWidth = 2.5;
    c.beginPath();
    for (let v = axis.minValue; v <= axis.maxValue; v += 10) {
      const n = process.getNormalizedCoords({ wght: v })[0]!;
      if (v === axis.minValue) c.moveTo(X(v), Y(n));
      else c.lineTo(X(v), Y(n));
    }
    c.stroke();
    const n = process.getNormalizedCoords({ wght })[0]!;
    c.fillStyle = ACCENT;
    c.beginPath();
    c.arc(X(wght), Y(n), 7, 0, Math.PI * 2);
    c.fill();
    c.font = `${stage.preview ? 11 : 13}px ui-monospace, monospace`;
    c.fillStyle = INK;
    c.textAlign = 'center';
    c.fillText(stage.preview ? `wght ${Math.round(wght)} -> ${n.toFixed(3)}` : `getNormalizedCoords({ wght: ${Math.round(wght)} })[0] = ${n.toFixed(3)}`, stage.width / 2, stage.height - 8);
    if (stage.preview) return;
    c.textAlign = 'right';
    c.fillText(`wght ${axis.maxValue}`, stage.width - pad, pad + h + 14);
    c.textAlign = 'left';
    c.fillText(`${axis.minValue}`, pad, pad + h + 14);
  };

  render();
  stage.frame((t) => {
    if (!auto) return;
    wght = axis.minValue + (axis.maxValue - axis.minValue) * (0.5 - 0.5 * Math.cos(t / 1100));
    render();
  });
  stage.slider('wght', { min: axis.minValue, max: axis.maxValue, step: 1, value: wght, onInput: (v) => {
    auto = false;
    wght = v;
    render();
  } });
  return stage.dispose;
};

export default mount;
