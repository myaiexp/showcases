// The kerning render option overlaid: kerning false (cyan) and true (ink) on one baseline
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Cyan is kerning: false (plain advance widths), amber is the default. They only agree where a pair has no kerning.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Roboto Black'));
  let text = 'AVATAR To Ty LT';
  let mix = 1;

  function draw() {
    stage.clear();
    const size = Math.min(stage.height * 0.4, (stage.width * 0.9) / font.getAdvanceWidth(text, 1, { kerning: false }));
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    const y = stage.height * 0.58;
    // The same call twice, differing only in the kerning option.
    const plain = font.getPath(text, x, y, size, { kerning: false });
    const kerned = font.getPath(text, x, y, size, { kerning: true });
    plain.fill = GUIDE;
    kerned.fill = ACCENT;
    g.globalAlpha = 0.55;
    plain.draw(g);
    g.globalAlpha = mix;
    kerned.draw(g);
    g.globalAlpha = 1;
    g.font = '12px ui-monospace, monospace';
    g.fillStyle = GUIDE;
    g.fillText(`width ${font.getAdvanceWidth(text, size, { kerning: false }).toFixed(0)}px without kerning, ${font.getAdvanceWidth(text, size).toFixed(0)}px with`, 12, stage.height - 12);
  }

  if (stage.preview) {
    stage.frame((t) => {
      mix = Math.max(0, Math.min(1, 0.5 + 1.2 * Math.sin(t / 700)));
      draw();
    });
  } else {
    draw();
    stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; draw(); } });
    stage.slider('Kerned layer opacity', { min: 0, max: 1, step: 0.05, value: mix, onInput: (v) => { mix = v; draw(); } });
  }
  return stage.dispose;
};

export default mount;
