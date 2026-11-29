// Figlet banners in the two bundled fonts, standard and ghost
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const WORDS = ['hello', 'charm', 'ascii'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380 });
  const cols = 44;
  const rows = 18;
  // Fit the grid to the pane: a cell is about 0.62 em wide and 1.3 em tall.
  const fontSize = Math.min(20, Math.floor(Math.min(stage.width / (cols * 0.62), stage.height / (rows * 1.3))));
  const renderer = stage.own(cm.terminal({ cols, rows, fontSize }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  let n = 0;
  const word = (): string => WORDS[n % WORDS.length]!;
  stage.every(2000, () => n++);

  stage.loop((t) => {
    root.append(cm.clear, { fill: '#10131c' });
    root.append(cm.figlet, {
      text: word(),
      x: cols / 2,
      y: 1,
      textAlign: 'center',
      fontFamily: 'standard',
      fill: '#ffd166',
    });
    root.append(cm.figlet, {
      text: word(),
      x: cols / 2,
      y: rows - 1,
      textAlign: 'center',
      textBaseline: 'bottom',
      fontFamily: 'ghost',
      fill: `hsl(${(t * 50) % 360}, 90%, 70%)`,
    });
    root.render();
  }, 10);

  return stage.dispose;
};

export default mount;
