// layoutTextInPath + Canvas: each fragment is translated and rotated, then filled
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { INTER, loadInter } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const TEXT = 'Hello, Charming Pretext! I love generative art! ';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 460 });
  await loadInter(); // the layout is measured with the canvas font
  const { width, height } = stage;
  const context = cm.context2d({ width, height, dpr: stage.dpi });
  stage.show(context.canvas);
  const fontSize = stage.preview ? 9 : 14;

  stage.loop((t) => {
    const R = Math.min(width, height) * (0.46 + 0.03 * Math.sin(t * 1.5));
    const layout = cm.layoutTextInPath({
      text: TEXT,
      path: cm.pathCircle(width / 2, height / 2, R), // a closed path string
      fontSize,
      fontFamily: INTER,
    });
    context.fillStyle = '#0d0f14';
    context.fillRect(0, 0, width, height);
    context.strokeStyle = '#2f3646';
    context.stroke(new Path2D(layout.path));
    context.font = cm.cssFont({ fontSize: layout.fontSize, fontFamily: `"${layout.fontFamily}"` });
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    layout.texts.forEach((frag, i) => {
      context.fillStyle = `hsl(${180 + (i % 8) * 18}, 85%, 70%)`;
      context.save();
      context.translate(frag.x, frag.y);
      context.rotate((frag.angle * Math.PI) / 180); // angle is in degrees
      context.fillText(frag.text, 0, 0);
      context.restore();
    });
  }, stage.preview ? 12 : 30);

  return stage.dispose;
};

export default mount;
