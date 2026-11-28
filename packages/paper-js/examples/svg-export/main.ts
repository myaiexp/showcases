// Project: exportSVG turns the scene into SVG markup, shown live under the drawing
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'project.exportSVG({ asString: true, precision: 1 }) after every few frames. Gradients become <linearGradient> elements.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const badge = new Path.Rectangle({ center: [280, 200], size: [300, 180], radius: 30, strokeColor: new Color('white'), strokeWidth: 4 });
  badge.fillColor = new Color({ gradient: { stops: ['#ff7eb3', '#7cc4ff'], radial: false }, origin: [130, 110], destination: [430, 290] });
  badge.name = 'badge';
  const ring = new Path.Circle({ center: [280, 200], radius: 50, strokeColor: new Color('#ffd166'), strokeWidth: 8, dashArray: [14, 10] });
  ring.name = 'ring';
  const info = readout(stage);
  scope.view.onFrame = (event: { time: number; count: number }) => {
    ring.rotate(1);
    ring.scale(1 + Math.sin(event.time * 2) * 0.004);
    if (info && event.count % 20 === 0) {
      const svg = scope.project.exportSVG({ asString: true, precision: 1 }) as string;
      info.textContent = `${svg.length} characters\n${svg.slice(0, 640)}…`;
    }
  };
  return stage.dispose;
};

export default mount;
