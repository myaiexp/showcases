// Font.getPath turns a string into one Path: drawn with its bounding box and command count
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const WORDS = ['getPath', 'one Path', 'Typography', 'outlines'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'getPath(text, x, y, fontSize) gives back y-down canvas pixels: x, y is the left end of the baseline.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Fira Sans'));
  let text = WORDS[0]!;
  let size = 96;
  let phase = 0;

  function draw() {
    stage.clear();
    const fit = (stage.width * 0.9) / font.getAdvanceWidth(text, 1);
    const fontSize = Math.min(size, fit);
    const x = (stage.width - font.getAdvanceWidth(text, fontSize)) / 2;
    const y = stage.height * 0.55;

    const path = font.getPath(text, x, y, fontSize);
    path.fill = INK;
    path.draw(g);

    // Path.getBoundingBox: the tight box round the ink, in the same pixels.
    const box = path.getBoundingBox();
    g.strokeStyle = GUIDE;
    g.setLineDash([5, 4]);
    g.strokeRect(box.x1, box.y1, box.x2 - box.x1, box.y2 - box.y1);
    g.setLineDash([]);
    g.strokeStyle = ACCENT;
    g.beginPath();
    g.moveTo(x - 12, y);
    g.lineTo(x + 12, y);
    g.stroke();

    g.font = `${stage.preview ? 11 : 13}px ui-monospace, monospace`;
    g.fillStyle = GUIDE;
    g.fillText(`${path.commands.length} commands · ${fontSize.toFixed(0)}px · x ${x.toFixed(0)}, y ${y.toFixed(0)}`, 12, stage.height - 12);
  }

  if (stage.preview) {
    let n = 0;
    stage.every(1600, () => (text = WORDS[++n % WORDS.length]!));
    stage.frame((t) => {
      phase = t;
      size = 60 + 40 * Math.sin(phase / 900);
      draw();
    });
  } else {
    draw();
    stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; draw(); } });
    stage.slider('Font size', { min: 12, max: 240, step: 1, value: size, onInput: (v) => { size = v; draw(); } });
  }
  return stage.dispose;
};

export default mount;
