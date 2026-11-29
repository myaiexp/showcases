// layout.lines: the hachure segments the text is laid along, drawn under the text
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { INTER, loadInter } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const TEXT = 'Lines are the scaffolding behind every layout. ';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 460 });
  await loadInter();
  const { width, height } = stage;
  const context = cm.context2d({ width, height, dpr: stage.dpi });
  stage.show(context.canvas);
  const fontSize = stage.preview ? 8 : 13;

  stage.loop((t) => {
    const angle = Math.round(Math.sin(t * 0.5) * 40);
    const lineHeight = Math.round(fontSize * (1.5 + 0.6 * Math.sin(t * 0.9)));
    stage.say(`angle ${angle}°, lineHeight ${lineHeight}`);
    const layout = cm.layoutTextInPath({
      text: TEXT,
      path: cm.pathEllipse(width / 2, height / 2, width * 0.44, height * 0.42),
      fontSize,
      fontFamily: INTER,
      angle,
      lineHeight,
    });
    context.fillStyle = '#0d0f14';
    context.fillRect(0, 0, width, height);
    // Each line is [[x1, y1], [x2, y2]].
    context.strokeStyle = 'rgba(255, 209, 102, 0.55)';
    context.lineWidth = 1;
    for (const [[x1, y1], [x2, y2]] of layout.lines) cm.strokeLine(context, x1, y1, x2, y2);
    context.font = cm.cssFont({ fontSize, fontFamily: `"${INTER}"` });
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = '#ffffff';
    for (const frag of layout.texts) {
      context.save();
      context.translate(frag.x, frag.y);
      context.rotate((frag.angle * Math.PI) / 180);
      context.fillText(frag.text, 0, 0);
      context.restore();
    }
  }, stage.preview ? 12 : 30);

  return stage.dispose;
};

export default mount;
