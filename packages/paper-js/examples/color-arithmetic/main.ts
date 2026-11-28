// Color: add, subtract, multiply and divide combine two colours, or a colour and a number
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Top row: colour a and colour b. Below: a.add(b), a.subtract(b), a.multiply(b), a.divide(b), then the same with the number from the slider. Channels are clamped.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Group } = paper;

  const swatches = new Group();
  let amount = 0.5;
  let hue = 20;
  const swatch = (x: number, y: number, color: paper.Color): void => {
    swatches.addChild(new Path.Rectangle({ point: [x, y], size: [90, 70], radius: 10, fillColor: color, strokeColor: new Color(1, 1, 1, 0.35) }));
  };
  const draw = (): void => {
    swatches.removeChildren();
    const a = new Color({ hue, saturation: 0.7, brightness: 0.9 }).convert('rgb');
    const b = new Color('#3a8fff');
    swatch(185, 20, a);
    swatch(285, 20, b);
    const ops: [string, paper.Color, paper.Color][] = [
      ['add', a.add(b), a.add(amount * 0.4)],
      ['subtract', a.subtract(b), a.subtract(amount * 0.4)],
      ['multiply', a.multiply(b), a.multiply(amount * 2)],
      ['divide', a.divide(b), a.divide(amount * 2 + 0.3)],
    ];
    ops.forEach(([, withColour, withNumber], i) => {
      swatch(185, 110 + i * 70 - (i ? 0 : 0), withColour);
      swatch(285, 110 + i * 70, withNumber);
    });
  };
  draw();
  scope.view.onFrame = (event: { time: number; count: number }) => {
    if (stage.preview && event.count % 3 === 0) {
      hue = (event.time * 40) % 360;
      amount = 0.5 + Math.sin(event.time) * 0.4;
      draw();
    }
  };
  slider(stage, 'number', 0, 1, 0.01, amount, (v) => ((amount = v), draw()));
  slider(stage, 'hue of a', 0, 360, 1, hue, (v) => ((hue = v), draw()));
  return stage.dispose;
};

export default mount;
