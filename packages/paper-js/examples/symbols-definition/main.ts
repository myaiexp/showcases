// SymbolDefinition#item: editing the definition's item changes every placed instance at once
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Each frame the definition\'s own path is rotated and its stroke hue shifted; all the placed copies follow.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, SymbolDefinition } = paper;

  const path = new Path.Rectangle({ point: [-30, -30], size: [60, 60], radius: 12, strokeColor: '#ff6fb5', strokeWidth: 8, strokeCap: 'round' });
  const definition = new SymbolDefinition(path);
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 4; j++) {
      const item = definition.place([70 + i * 84, 60 + j * 93]);
      item.scale(0.5 + ((i + j) % 3) * 0.28);
    }
  }
  scope.view.onFrame = () => {
    // The definition's item is an ordinary path: change it and every instance redraws.
    const inner = definition.item;
    inner.rotate(1.5);
    inner.strokeColor!.hue += 0.8;
  };
  return stage.dispose;
};

export default mount;
