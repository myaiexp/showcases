// A word drawn as rings of outlines: one path stroked again and again at shrinking widths
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { createStage, PANE } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'One Path from Font.getPath, stroked many times from the widest line to the thinnest, with the pane colour in between.' });
  const font = opentype.parse(await fontFile('Roboto Black'));
  let text = 'ECHO';
  let rings = 7;

  stage.frame((t) => {
    const c = stage.ctx;
    stage.clear();
    const size = Math.min(stage.height * 0.55, (stage.width * 0.72) / font.getAdvanceWidth(text, 1));
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    const y = stage.height / 2 + size * 0.36;
    const path = font.getPath(text, x, y, size);

    // Widest stroke first: each ring is a coloured stroke with a slightly narrower stroke in
    // the pane colour on top, which leaves a band. Breathing widths make the rings ripple.
    c.lineJoin = 'round';
    const gap = size / 22;
    for (let i = rings; i >= 1; i--) {
      const w = i * gap * 2 + Math.sin(t / 500 - i * 0.6) * gap * 0.6;
      path.fill = null;
      path.stroke = `hsl(${(200 + i * 26 + t / 40) % 360}, 85%, ${68 - i * 3}%)`;
      path.strokeWidth = w;
      path.draw(c);
      path.stroke = PANE;
      path.strokeWidth = Math.max(0, w - gap);
      path.draw(c);
    }
    // The letters themselves on top.
    path.stroke = null;
    path.fill = '#f4f1ea';
    path.draw(c);
  });

  stage.text('Text', { value: text, onChange: (v) => (text = v || ' ') });
  stage.slider('Rings', { min: 1, max: 14, step: 1, value: rings, onInput: (v) => (rings = v) });
  return stage.dispose;
};

export default mount;
