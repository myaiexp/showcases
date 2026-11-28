// Item#tween: animate position, scale and color between two states over a duration
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'tween(from, to, options) moves a rounded square back and forth, scaling and shifting its hue on the way.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Point } = paper;

  const box = new Path.Rectangle({ point: [-40, -40], size: [80, 80], radius: 14, fillColor: new Color({ hue: 190, saturation: 0.75, brightness: 1 }), applyMatrix: false });
  box.position = new Point(90, 200);
  let right = true;
  const go = (): void => {
    const hsb = (hue: number): paper.Color => new Color({ hue, saturation: 0.75, brightness: 1 });
    box.tween(
      { position: box.position.clone(), scaling: right ? 1 : 2.2, rotation: box.rotation, fillColor: hsb(right ? 190 : 330) },
      { position: new Point(right ? 470 : 90, 200), scaling: right ? 2.2 : 1, rotation: right ? 180 : 0, fillColor: hsb(right ? 330 : 190) },
      { duration: 1300, easing: 'easeInOutCubic' },
    );
    right = !right;
  };
  go();
  stage.every(1700, go);
  button(stage, 'Tween now', go);
  return stage.dispose;
};

export default mount;
