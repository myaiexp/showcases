// Color channels as data: each pixel's gray value sets the radius of a black dot
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import { portrait } from '../../shared/images.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'A halftone: the darker the pixel (color.gray), the bigger the dot. The slider changes the contrast.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Raster, Path, Group, Size } = paper;

  const raster = new Raster(portrait(160, 200));
  raster.size = new Size(32, 40);
  raster.visible = false;

  const cell = 9.6;
  const dots = new Group();
  const lights: number[] = [];
  for (let y = 0; y < 40; y++) {
    for (let x = 0; x < 32; x++) {
      lights.push(raster.getPixel(x, y).gray ?? 0.5);
      dots.addChild(new Path.Circle({ center: [x * cell, y * cell], radius: cell / 2, fillColor: '#f4efe6', applyMatrix: false }));
    }
  }
  dots.position = new paper.Point(280, 200);
  new Path.Rectangle({ rectangle: dots.bounds.expand(16), fillColor: '#1c2230', radius: 10 }).sendToBack();

  let contrast = 1.4;
  const apply = (phase: number): void => {
    dots.children.forEach((dot, i) => {
      const dark = 1 - Math.min(1, Math.max(0, (lights[i]! - 0.5) * contrast + 0.5));
      dot.scaling = new paper.Point(1, 1).multiply(0.08 + dark * 1.0 + Math.sin(phase + i * 0.01) * 0.02);
    });
  };
  apply(0);
  let auto = true;
  scope.view.onFrame = (event: { time: number }) => {
    if (auto) {
      contrast = 1.4 + Math.sin(event.time * 0.8) * 0.9;
      apply(event.time);
    }
  };
  slider(stage, 'contrast', 0.3, 3, 0.05, contrast, (v) => {
    auto = false;
    contrast = v;
    apply(0);
  }, (v) => v.toFixed(2));
  return stage.dispose;
};

export default mount;
