// path.getBoundingBox() boxes a whole text path, in the path's own pixels
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Type anything: the box is path.getBoundingBox() of the text path, so it hugs the ink, not the advance.' });
  const font = opentype.parse(await fontFile('Abril Fatface'));
  const words = ['Boxed', 'jazz', 'Typography', 'fly'];
  let text = words[0]!;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const size = Math.min(stage.height * 0.45, (stage.width - 60) / Math.max(font.getAdvanceWidth(text, 1), 0.1));
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    const path = font.getPath(text, x, stage.height / 2 + size * 0.25, size);
    path.fill = INK;
    path.draw(c);
    const box = path.getBoundingBox();
    c.strokeStyle = GUIDE;
    c.lineWidth = 1.5;
    c.setLineDash([6, 4]);
    c.strokeRect(box.x1, box.y1, box.x2 - box.x1, box.y2 - box.y1);
    c.setLineDash([]);
    c.fillStyle = ACCENT;
    c.font = `${stage.preview ? 11 : 13}px ui-monospace, monospace`;
    c.textAlign = 'center';
    c.fillText(`x1 ${box.x1.toFixed(0)}  y1 ${box.y1.toFixed(0)}  x2 ${box.x2.toFixed(0)}  y2 ${box.y2.toFixed(0)}`, stage.width / 2, stage.height - 12);
  };

  render();
  if (stage.preview) stage.every(1300, (i) => ((text = words[(i + 1) % words.length]!), render()));
  stage.text('Text', { value: text, onChange: (v) => ((text = v || ' '), render()) });
  return stage.dispose;
};

export default mount;
