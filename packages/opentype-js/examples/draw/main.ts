// Font.draw straight onto a canvas context: text under ordinary canvas rotation and scale
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { createStage, PAPER_INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, {
    paper: true,
    hint: 'Font.draw is path.draw(ctx) on the text path, always in black: the pane is light for that. Move the sliders to transform the context under it.',
  });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Roboto Black'));
  let text = 'Font.draw';
  let angle = -8;
  let size = 90;

  function render() {
    stage.clear();
    const fontSize = Math.min(size, (stage.width * 0.88) / font.getAdvanceWidth(text, 1));
    g.save();
    // Plain canvas transforms: Font.draw only issues moveTo / lineTo / curve calls on ctx.
    g.translate(stage.width / 2, stage.height / 2);
    g.rotate((angle * Math.PI) / 180);
    font.draw(g, text, -font.getAdvanceWidth(text, fontSize) / 2, fontSize * 0.3, fontSize);
    g.restore();
    g.font = '12px ui-monospace, monospace';
    g.fillStyle = PAPER_INK;
    g.fillText(`font.draw(ctx, '${text}', x, y, ${fontSize.toFixed(0)})`, 12, stage.height - 12);
  }

  if (stage.preview) {
    stage.frame((t) => {
      angle = 12 * Math.sin(t / 900);
      size = 80 + 14 * Math.sin(t / 600);
      render();
    });
  } else {
    render();
    stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; render(); } });
    stage.slider('Angle', { min: -90, max: 90, step: 1, value: angle, onInput: (v) => { angle = v; render(); } });
    stage.slider('Font size', { min: 16, max: 220, step: 1, value: size, onInput: (v) => { size = v; render(); } });
  }
  return stage.dispose;
};

export default mount;
