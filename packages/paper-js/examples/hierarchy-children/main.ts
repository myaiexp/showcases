// Project hierarchy: activeLayer.children by index, firstChild, lastChild and name
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Five circles share the active layer. The highlight walks through them by index, firstChild, lastChild and a name.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  for (let i = 0; i < 5; i++) {
    new Path.Circle({ center: [80 + i * 100, 200], radius: 38, fillColor: new Color({ hue: 200 + i * 25, saturation: 0.35, brightness: 0.75 }) });
  }
  // A name makes an item reachable with children['name'].
  scope.project.activeLayer.children[2]!.name = 'middle';
  const layer = scope.project.activeLayer;

  const picks: [string, () => paper.Item][] = [
    ['children[1]', () => layer.children[1]!],
    ['firstChild', () => layer.firstChild],
    ['children["middle"]', () => (layer.children as unknown as Record<string, paper.Item>)['middle']!],
    ['lastChild', () => layer.lastChild],
    ['children[3]', () => layer.children[3]!],
  ];
  const mark = new Path.Circle({ center: [0, 0], radius: 52, strokeColor: '#ffffff', strokeWidth: 5, dashArray: [10, 8] });
  let n = 0;
  const step = (): void => {
    const item = picks[n++ % picks.length]![1]();
    item.fillColor = new Color({ hue: 20 + n * 55, saturation: 0.75, brightness: 1 });
    mark.position = item.position;
  };
  step();
  stage.every(900, step);
  scope.view.onFrame = () => mark.rotate(2);
  return stage.dispose;
};

export default mount;
