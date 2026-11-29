// repeat: true cycles the text to fill the shape, repeat: false stops when it ends
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { INTER, loadInter } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const TEXT = 'Say it once. Say it again. ';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380 });
  await loadInter();
  const { width, height } = stage;
  stage.say('repeat: true  |  repeat: false');
  const context = cm.context2d({ width, height, dpr: stage.dpi });
  stage.show(context.canvas);
  const fontSize = stage.preview ? 9 : 14;

  stage.loop((t) => {
    context.fillStyle = '#0d0f14';
    context.fillRect(0, 0, width, height);
    context.font = cm.cssFont({ fontSize, fontFamily: `"${INTER}"` });
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    const R = Math.min(width / 4 - 6, height * 0.42) * (0.8 + 0.2 * Math.sin(t * 1.2));
    [true, false].forEach((repeat, k) => {
      const cx = width * (0.25 + 0.5 * k);
      const layout = cm.layoutTextInPath({
        text: TEXT,
        path: cm.pathCircle(cx, height / 2, R),
        fontSize,
        fontFamily: INTER,
        repeat,
      });
      context.strokeStyle = '#3a4150';
      context.stroke(new Path2D(layout.path));
      context.fillStyle = repeat ? '#7fe7ff' : '#ffd166';
      for (const frag of layout.texts) context.fillText(frag.text, frag.x, frag.y);
    });
  }, stage.preview ? 12 : 30);

  return stage.dispose;
};

export default mount;
