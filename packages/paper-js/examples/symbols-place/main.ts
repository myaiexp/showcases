// SymbolDefinition#place: many instances of one definition, each placed, scaled and rotated alone
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'One star drawn once as a definition; every star on screen is an instance with its own position, scale and angle.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, SymbolDefinition, Color } = paper;

  const star = new Path.Star({ center: [0, 0], points: 5, radius1: 26, radius2: 11, fillColor: new Color('#ffc857'), strokeColor: new Color('#ffffff'), strokeWidth: 2 });
  // The source item leaves the scene and becomes the definition.
  const definition = new SymbolDefinition(star);

  const items = Array.from({ length: 28 }, (_, i) => {
    const item = definition.place([40 + (i % 7) * 80, 50 + Math.floor(i / 7) * 100]);
    item.scale(0.6 + (i % 4) * 0.25);
    item.rotate(i * 17);
    return item;
  });
  scope.view.onFrame = (event: { time: number }) => {
    items.forEach((item, i) => {
      item.rotate(i % 2 ? 1.5 : -1.5);
      item.opacity = 0.55 + Math.sin(event.time * 2 + i) * 0.45;
    });
  };
  return stage.dispose;
};

export default mount;
