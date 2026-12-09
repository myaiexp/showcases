// Font.getAdvanceWidth against Path.getBoundingBox: a trailing space and an overhanging script f
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Green: advance width, the pen\'s travel. Blue: bounding box of the ink. A trailing space moves only the first; the script f spills outside the second.' });
  const g = stage.ctx;
  const fira = opentype.parse(await fontFile('Fira Sans'));
  const vibur = opentype.parse(await fontFile('Vibur'));
  let spaces = 2;
  let word = 'Hello';

  function row(font: opentype.Font, text: string, top: number, height: number) {
    const size = Math.min(height * 0.62, (stage.width * 0.6) / font.getAdvanceWidth(text, 1));
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    const y = top + height * 0.68;
    const path = font.getPath(text, x, y, size);
    path.fill = INK;
    path.draw(g);
    const advance = font.getAdvanceWidth(text, size);
    const box = path.getBoundingBox();
    g.lineWidth = 2;
    g.strokeStyle = GUIDE;
    g.strokeRect(box.x1, box.y1, box.x2 - box.x1, box.y2 - box.y1);
    g.strokeStyle = ACCENT;
    g.beginPath();
    g.moveTo(x, y + 10);
    g.lineTo(x + advance, y + 10);
    g.moveTo(x, y + 4);
    g.lineTo(x, y + 16);
    g.moveTo(x + advance, y + 4);
    g.lineTo(x + advance, y + 16);
    g.stroke();
    g.lineWidth = 1;
    g.font = `${stage.preview ? 10 : 12}px ui-monospace, monospace`;
    g.fillStyle = ACCENT;
    g.fillText(`advance ${advance.toFixed(0)}px`, 12, top + 14);
    g.fillStyle = GUIDE;
    g.fillText(`box ${(box.x2 - box.x1).toFixed(0)}px wide`, 12, top + 28);
  }

  function draw() {
    stage.clear();
    row(fira, word + ' '.repeat(spaces), 0, stage.height / 2);
    row(vibur, 'ff', stage.height / 2, stage.height / 2);
  }

  draw();
  if (stage.preview) {
    stage.every(500, () => {
      spaces = (spaces + 1) % 6;
      draw();
    });
  } else {
    stage.text('Word', { value: word, onChange: (v) => { word = v || 'Hello'; draw(); } });
    stage.slider('Trailing spaces', { min: 0, max: 8, step: 1, value: spaces, onInput: (v) => { spaces = v; draw(); } });
  }
  return stage.dispose;
};

export default mount;
