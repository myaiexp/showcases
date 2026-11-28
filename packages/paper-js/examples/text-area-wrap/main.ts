// AreaText: an item with textWrap pushes the text of the area text beneath it aside
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const TEXT =
  'Items higher in the layer can push this paragraph out of their way. Give an item textWrap with an offset and every area text beneath it lays its lines around the item, leaving the gap you asked for. Move the item and the lines settle again around its new place, as they would around a picture in a magazine column.';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'circle.textWrap = { offset: 12 }. The circle sits above the AreaText in the same layer.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  await loadFonts();
  if (stage.disposed) return stage.dispose;
  stage.run(() => {
    const { AreaText, Path, Color } = paper;
    new AreaText({ textPath: new paper.Path.Rectangle({ rectangle: [40, 30, 480, 340], insert: false }), content: TEXT, fontFamily: 'Lora', fontSize: 20, fillColor: new Color('#dfe5f2'), justification: 'left' });
    const ball = new Path.Circle({ center: [280, 200], radius: 62, fillColor: new Color('#ff7a59') });
    ball.textWrap = { offset: 12 };
    let offset = 12;
    scope.view.onFrame = (event: { time: number; count: number }) => {
      if (stage.preview && event.count % 4 === 0) ball.position = new paper.Point(280 + Math.cos(event.time * 0.7) * 150, 200 + Math.sin(event.time * 0.9) * 60);
    };
    slider(stage, 'offset', 0, 40, 1, offset, (v) => (ball.textWrap = { offset: (offset = v) }));
    slider(stage, 'radius', 20, 120, 2, 62, (v) => {
      ball.scale(v / (ball.bounds.width / 2));
    });
  });
  return stage.dispose;
};

export default mount;
