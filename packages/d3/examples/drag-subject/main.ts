// drag.subject: picking what is dragged
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

interface Dot { x: number; y: number; r: number; c: string }

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const { canvas, context } = stage.canvas();
      const random = d3.randomUniform.source(d3.randomLcg(10))(0, 1);
      const color = d3.scaleSequential(d3.interpolateCool).domain([0, 1]);
      const dots: Dot[] = d3.range(stage.preview ? 50 : 120).map(() => ({ x: random() * width, y: random() * height, r: 8 + random() * 14, c: color(random()) }));
      let held: Dot | undefined;
      function render(): void {
        context.clearRect(0, 0, width, height);
        for (const d of dots) {
          context.beginPath();
          context.arc(d.x, d.y, d.r, 0, 2 * Math.PI);
          context.fillStyle = d.c;
          context.globalAlpha = d === held ? 1 : 0.8;
          context.fill();
          if (d === held) { context.lineWidth = 3; context.strokeStyle = '#fff'; context.stroke(); }
        }
        context.globalAlpha = 1;
      }
      render();
      d3.select(canvas).call(
        d3.drag<HTMLCanvasElement, unknown, Dot | undefined>()
          // the subject: the topmost circle under the pointer, or undefined to ignore the press
          .subject((event) => d3.least(dots.filter((d) => Math.hypot(d.x - event.x, d.y - event.y) < d.r), (d) => Math.hypot(d.x - event.x, d.y - event.y)))
          .on('start', (event) => { held = event.subject; dots.splice(dots.indexOf(held!), 1); dots.push(held!); render(); })
          .on('drag', (event) => { event.subject!.x = event.x; event.subject!.y = event.y; render(); })
          .on('end', () => { held = undefined; render(); }),
      );
      if (stage.preview) {
        const g = stage.ghost();
        const go = async (): Promise<void> => {
          const d = dots[dots.length - 1 - Math.floor(random() * 5)]!;
          await g.drag(canvas, [[d.x, d.y], [d.x + (random() - 0.5) * 140, d.y + (random() - 0.5) * 100], [random() * width, random() * height]], 1100);
        };
        stage.every(1600, () => void go());
      }
    },
    { height: 400 },
  );

export default mount;
