// Item events: onClick toggles colour and onMouseDrag moves a card, scripted by a ghost pointer
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Drag a square to move it; click it to change colour. The handlers live on the items, not on a tool.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const squares = [0, 1, 2].map((i) => {
    const sq = new Path.Rectangle({ center: [140 + i * 140, 200], size: [100, 100], radius: 16, strokeColor: new Color('white'), strokeWidth: 2 });
    sq.data.hue = 200 + i * 60;
    const paint = (on: boolean): void => void (sq.fillColor = new Color({ hue: sq.data.hue as number, saturation: on ? 0.7 : 0.35, brightness: 1 }));
    paint(false);
    sq.onMouseDrag = (e: { delta: paper.Point }) => {
      sq.position = sq.position.add(e.delta);
    };
    sq.onMouseDown = () => sq.bringToFront();
    sq.onClick = () => {
      sq.data.hue = ((sq.data.hue as number) + 70) % 360;
      paint(true);
    };
    sq.onMouseLeave = () => paint(false);
    return sq;
  });
  const ghost = stage.ghost(scope.view);
  if (stage.preview) {
    stage.repeat(async () => {
      await ghost.drag([[140, 200], [200, 120], [260, 90]], 900);
      await ghost.click([420, 200]);
      await ghost.drag([[280, 200], [330, 300], [230, 320]], 900);
      await ghost.drag([[260, 90], [140, 200]], 700);
    }, 400);
  }
  void squares;
  return stage.dispose;
};

export default mount;
