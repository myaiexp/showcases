// Terminal fonts: the same grid in three fontSize, fontWeight and fontFamily settings
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const TEXT = 'Charming draws shapes from data. ';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const k = stage.preview ? 0.5 : 1;
  stage.say('fontSize 10 | bold 16 | Georgia');
  const cols = 14;
  const rows = 5;

  const variants = [
    { fontSize: 10 * k, color: '#7fe7ff' },
    { fontSize: 16 * k, fontWeight: 'bold', color: '#ffd166' },
    { fontSize: 14 * k, fontFamily: 'Georgia, serif', color: '#ff8fab' },
  ];
  const panes = variants.map(({ color, ...font }) => {
    const renderer = stage.own(cm.terminal({ cols, rows, ...font }));
    renderer.node().style.marginRight = '8px';
    stage.show(renderer.node());
    return { root: cm.flow().renderer(renderer), color };
  });

  stage.loop((t) => {
    const shift = Math.floor(t * 6);
    for (const { root, color } of panes) {
      root.append(cm.clear, { fill: '#10131c' });
      for (let r = 0; r < rows; r++) {
        // Each row shows a different window of the (looped) text.
        const line = Array.from({ length: cols }, (_, c) => TEXT[(c + shift + r * 7) % TEXT.length]).join('');
        root.append(cm.text, { text: line, x: 0, y: r, fill: color });
      }
      root.render();
    }
  }, 12);

  return stage.dispose;
};

export default mount;
