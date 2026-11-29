// cm.prepare once, layoutTextInPath({ prepared }) for every shape and every frame
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { INTER, loadInter } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const TEXT = 'One measurement, many shapes: Pretext lays the same prepared text through every path. ';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 460 });
  await loadInter();
  const { width, height } = stage;
  const context = cm.context2d({ width, height, dpr: stage.dpi });
  stage.show(context.canvas);
  const fontSize = stage.preview ? 7 : 12;

  // Measured here, once.
  const prepared = cm.prepare(TEXT, { fontSize, fontFamily: INTER });
  const cw = width / 2;
  const ch = height / 2;
  const R = Math.min(cw, ch) * 0.44;
  const colors = ['#7fe7ff', '#ffd166', '#ff9ccf', '#b8f2a1'];

  stage.loop((t) => {
    const k = 0.85 + 0.15 * Math.sin(t * 1.3);
    const c = (i: number): [number, number] => [cw * (0.5 + (i % 2)), ch * (0.5 + Math.floor(i / 2))];
    const paths = [
      cm.pathCircle(...c(0), R * k),
      cm.pathRect(c(1)[0] - R * k, c(1)[1] - R * 0.7 * k, 2 * R * k, 1.4 * R * k),
      cm.pathEllipse(...c(2), R * k, R * 0.6),
      cm.pathPolygon([
        [c(3)[0], c(3)[1] - R * k],
        [c(3)[0] + R * k, c(3)[1] + R * 0.8],
        [c(3)[0] - R * k, c(3)[1] + R * 0.8],
      ]),
    ];
    context.fillStyle = '#0d0f14';
    context.fillRect(0, 0, width, height);
    context.font = cm.cssFont({ fontSize, fontFamily: `"${INTER}"` });
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    paths.forEach((path, i) => {
      const layout = cm.layoutTextInPath({ text: TEXT, prepared, path });
      context.strokeStyle = '#2f3646';
      context.stroke(new Path2D(path));
      context.fillStyle = colors[i]!;
      for (const frag of layout.texts) context.fillText(frag.text, frag.x, frag.y);
    });
  }, stage.preview ? 12 : 30);

  return stage.dispose;
};

export default mount;
