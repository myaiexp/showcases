// The variation render option takes axis values per call: {wght: 200…800}
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag wght: getPath(text, x, y, size, { variation: { wght } }). Any value on the axis works, not just the named instances.' });
  const font = opentype.parse(await fontFile('Changa Variable'));
  const axis = font.variation!.fvar()!.axes.find((a) => a.tag === 'wght')!;
  let text = 'Weight';
  let wght = 400;
  let auto = stage.preview;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    // getPath is what writes the varied advances (HVAR) onto the glyphs, so call it before measuring.
    font.getPath(text, 0, 0, 1, { variation: { wght: axis.maxValue } });
    const size = Math.min(stage.height * 0.55, (stage.width - 40) / Math.max(font.getAdvanceWidth(text, 1), 1));
    const options = { variation: { wght } };
    font.getPath(text, 0, 0, size, options);
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    const path = font.getPath(text, x, stage.height / 2 + size * 0.25, size, options);
    path.fill = INK;
    path.draw(c);
    // The axis as a track with the current value.
    const x0 = 30;
    const x1 = stage.width - 30;
    const y = stage.height - 36;
    c.strokeStyle = GUIDE;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x0, y);
    c.lineTo(x1, y);
    c.stroke();
    c.fillStyle = ACCENT;
    c.beginPath();
    c.arc(x0 + ((wght - axis.minValue) / (axis.maxValue - axis.minValue)) * (x1 - x0), y, 7, 0, Math.PI * 2);
    c.fill();
    c.font = '13px ui-monospace, monospace';
    c.textAlign = 'center';
    c.fillText(`wght ${Math.round(wght)}`, stage.width / 2, stage.height - 12);
  };

  render();
  stage.frame((t) => {
    if (!auto) return;
    wght = axis.minValue + (axis.maxValue - axis.minValue) * (0.5 - 0.5 * Math.cos(t / 900));
    render();
  });
  stage.text('Text', { value: text, onChange: (v) => ((text = v || ' '), render()) });
  stage.slider('wght', {
    min: axis.minValue,
    max: axis.maxValue,
    step: 1,
    value: wght,
    onInput: (v) => {
      auto = false;
      wght = v;
      render();
    },
  });
  return stage.dispose;
};

export default mount;
