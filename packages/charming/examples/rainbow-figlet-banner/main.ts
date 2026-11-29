// Rainbow figlet banner: ASCII-art words that scroll by under a moving rainbow
import * as cm from 'charmingjs';
import { interpolateSinebow } from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const WORDS = ['charming', 'ascii art', 'data driven', 'hello'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380 });
  const renderer = stage.own(
    cm.terminal({ width: stage.width, height: stage.height, fontSize: stage.preview ? 8 : 12, fontWeight: 'bold' }),
  );
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());
  const { width: cols, height: rows } = renderer._props;
  const text = WORDS.join('   *   ') + '   *   ';

  // How wide the banner is, in cells, so it can wrap around seamlessly.
  const { width: bannerWidth } = renderer.textBBox({ text, figlet: true });

  stage.loop((t) => {
    const shift = (t * 14) % bannerWidth;
    root.append(cm.clear, { fill: 'black' });
    // Two copies, one after the other, so the left edge is never empty.
    root.data([0, 1]).append(cm.figlet, {
      text,
      x: (k) => k * bannerWidth - shift,
      y: stage.preview ? rows / 2 : rows * 0.28,
      textBaseline: 'middle',
      // A fill function is returned from an accessor and called per character with its column.
      fill: () => (x: number) => interpolateSinebow(((x - shift + t * 30) / 60) % 1),
    });
    // The bundled ghost font, in the corner of the full view.
    if (!stage.preview) root.append(cm.figlet, {
      text: 'ghost',
      x: cols - 1,
      y: rows - 1,
      textAlign: 'end',
      textBaseline: 'bottom',
      fontFamily: 'ghost',
      fill: '#30363d',
    });
    root.render();
  }, 24);

  return stage.dispose;
};

export default mount;
