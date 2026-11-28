// Key events: Tool#onKeyDown and onKeyUp report event.key and event.character
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Click the canvas to focus it, then press keys: each key pops up large and a ring marks key up.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, PointText, Tool, Color } = paper;

  const label = new PointText({ point: [280, 235], content: 'press a key', justification: 'center', fontSize: 26, fillColor: '#8a95a5', fontFamily: 'sans-serif' });
  const ring = new Path.Circle({ center: [280, 200], radius: 110, strokeColor: '#5ad1ff', strokeWidth: 5 });
  ring.opacity = 0.35;

  const tool = new Tool();
  tool.onKeyDown = (event: paper.KeyEvent) => {
    label.content = event.key.length > 1 ? event.key : event.character;
    label.fontSize = event.key.length > 1 ? 44 : 110;
    label.point = new paper.Point(280, event.key.length > 1 ? 215 : 240);
    label.fillColor = new Color({ hue: (event.key.charCodeAt(0) * 37) % 360, saturation: 0.65, brightness: 1 });
    ring.opacity = 1;
    ring.scale(1.12);
  };
  tool.onKeyUp = () => {
    ring.opacity = 0.35;
    ring.scale(1 / 1.12);
  };

  if (stage.preview) {
    const ghost = stage.ghost(scope.view);
    const keys: [string, string?][] = [['a', 'a'], ['k', 'k'], ['space', ' '], ['z', 'z'], ['enter'], ['m', 'm']];
    let n = 0;
    stage.repeat(async () => {
      const [key, character] = keys[n++ % keys.length]!;
      ghost.key(key, character);
      await stage.wait(10);
    }, 700);
  }
  return stage.dispose;
};

export default mount;
