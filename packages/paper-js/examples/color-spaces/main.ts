// Color: convert() moves a colour between rgb, hsb, hsl and gray, and each space edits differently
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Outer ring: HSB hues. Middle: each converted with convert("gray"). Inner: convert("hsl") with the lightness set from the slider.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Group } = paper;

  let lightness = 0.5;
  let shift = 0;
  const swatches = new Group();
  const draw = (): void => {
    swatches.removeChildren();
    const count = 24;
    const rings: [number, (c: paper.Color) => paper.Color][] = [
      [165, (c) => c],
      [112, (c) => c.convert('gray')],
      [62, (c) => {
        const hsl = c.convert('hsl');
        hsl.lightness = lightness;
        return hsl;
      }],
    ];
    for (const [radius, make] of rings) {
      for (let i = 0; i < count; i++) {
        const a = ((i + 0.5) / count) * Math.PI * 2;
        const hsb = new Color({ hue: ((i / count) * 360 + shift) % 360, saturation: 0.8, brightness: 1 });
        swatches.addChild(new Path.Circle({ center: [280 + Math.cos(a) * radius * 0.95, 200 + Math.sin(a) * radius * 0.95], radius: radius * 0.1 + 2, fillColor: make(hsb) }));
      }
    }
  };
  draw();
  scope.view.onFrame = (event: { time: number }) => {
    shift = event.time * 30;
    if (stage.preview) lightness = 0.5 + Math.sin(event.time) * 0.3;
    draw();
  };
  slider(stage, 'lightness', 0, 1, 0.01, lightness, (v) => (lightness = v));
  return stage.dispose;
};

export default mount;
