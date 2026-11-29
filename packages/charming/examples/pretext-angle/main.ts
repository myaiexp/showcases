// angle: rotate the hachure direction the text is laid along
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { INTER, loadInter } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const TEXT = 'Rotate the lines and the text follows the shape at any angle you like. ';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 460 });
  await loadInter();
  const { width, height } = stage;
  const context = cm.context2d({ width, height, dpr: stage.dpi });
  stage.show(context.canvas);
  const fontSize = stage.preview ? 9 : 14;
  const R = Math.min(width, height) * 0.47;
  const hexagon = cm.pathPolygon(
    Array.from({ length: 6 }, (_, i): [number, number] => [width / 2 + Math.cos((i / 6) * Math.PI * 2) * R, height / 2 + Math.sin((i / 6) * Math.PI * 2) * R]),
  );

  let manual: number | null = null;
  slider(stage, 'angle', -90, 90, 1, 0, (v) => (manual = v), (v) => `${v}°`);

  stage.loop((t) => {
    const angle = Math.round(manual ?? Math.sin(t * 0.6) * 60);
    stage.say(`angle: ${angle}`);
    const layout = cm.layoutTextInPath({ text: TEXT, path: hexagon, fontSize, fontFamily: INTER, angle });
    context.fillStyle = '#0d0f14';
    context.fillRect(0, 0, width, height);
    context.strokeStyle = '#3a4150';
    context.stroke(new Path2D(layout.path));
    context.font = cm.cssFont({ fontSize: layout.fontSize, fontFamily: `"${layout.fontFamily}"` });
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = '#ff9ccf';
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
