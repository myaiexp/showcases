// textBBox: measure a figlet banner in cells, then frame it with a rect
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const WORDS = ['hi', 'charming', 'ASCII', 'cells'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const cols = 64;
  const rows = 16;
  // Fit the grid to the pane: a cell is about 0.62 em wide and 1.3 em tall.
  const fontSize = Math.min(20, Math.floor(Math.min(stage.width / (cols * 0.62), stage.height / (rows * 1.3))));
  const renderer = stage.own(cm.terminal({ cols, rows, fontSize }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  let n = 0;
  stage.every(1800, () => n++);

  stage.loop((t) => {
    const text = WORDS[n % WORDS.length]!;
    const anchor = { text, figlet: true, textAlign: 'center', textBaseline: 'middle', x: cols / 2, y: rows / 2 } as const;
    const box = renderer.textBBox(anchor); // { x, y, width, height } in cells
    stage.say(`textBBox → x ${box.x}, y ${box.y}, width ${box.width}, height ${box.height}`);
    root.append(cm.clear, { fill: '#10131c' });
    root.append(cm.figlet, { ...anchor, fill: `hsl(${(t * 40) % 360}, 80%, 70%)` });
    root.append(cm.rect, {
      x: box.x - 2,
      y: box.y - 1,
      width: box.width + 4,
      height: box.height + 2,
      stroke: { ch: '·', fg: '#ffd166' },
    });
    root.render();
  }, 10);

  return stage.dispose;
};

export default mount;
