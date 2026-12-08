// random(lo, hi) is an integer with hi EXCLUDED; weightedRandom leans toward lo
import { Application, math, Renderable, Text, type Renderer } from 'melonjs';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

const BINS = 10;

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const uniform = new Array<number>(BINS).fill(0);
  const weighted = new Array<number>(BINS).fill(0);
  app.world.addChild(new Text(120, 25, { font: 'Arial', size: 15, fillStyle: '#fff', textAlign: 'center', textBaseline: 'middle', text: 'math.random(0, 10)' }), 5);
  app.world.addChild(new Text(360, 25, { font: 'Arial', size: 15, fillStyle: '#fff', textAlign: 'center', textBaseline: 'middle', text: 'math.weightedRandom(0, 10)' }), 5);

  class Bars extends Renderable {
    constructor() {
      super(0, 0, 1, 1);
      this.anchorPoint.set(0, 0);
      this.alwaysUpdate = true;
    }
    override update(): boolean {
      for (let i = 0; i < 8; i++) {
        const u = math.random(0, BINS); // 0..9, never 10
        const w = math.weightedRandom(0, BINS);
        uniform[u] = (uniform[u] ?? 0) + 1;
        weighted[w] = (weighted[w] ?? 0) + 1;
      }
      return true;
    }
    override draw(renderer: Renderer): void {
      const peak = Math.max(1, ...uniform, ...weighted);
      const draw = (data: number[], x0: number, color: string): void => {
        renderer.setColor(color);
        data.forEach((count, i) => {
          const h = (count / peak) * 150;
          renderer.fillRect(x0 + i * 22, 210 - h, 18, h);
        });
      };
      draw(uniform, 10, '#4cc3ff');
      draw(weighted, 250, '#ffd34d');
    }
  }
  app.world.addChild(new Bars(), 1);
  button(stage.bar, 'clear', () => {
    uniform.fill(0);
    weighted.fill(0);
  });
  stage.caption('bins 0 to 9: the upper bound is excluded in both');
});
