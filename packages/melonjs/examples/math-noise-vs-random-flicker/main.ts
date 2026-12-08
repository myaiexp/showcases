// getNoise1d(time) returns a smooth value in about -1..1 that never visibly repeats
import { Application, math, Noise, Renderable, Sprite, Text, type Renderer } from 'melonjs';
import { discImage } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

const N = 150;

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  const noise = new Noise({ seed: 7, frequency: 1.5, octaves: 3 });
  const rows = [
    { y: 60, label: 'Math.random each frame', color: '#ff6b6b', f: (_t: number): number => math.randomFloat(-0.6, 0.6) },
    { y: 125, label: 'sum of sines', color: '#ffd34d', f: (t: number): number => 0.35 * Math.sin(t * 5) + 0.25 * Math.sin(t * 8.3) },
    { y: 190, label: 'Noise.getNoise1d(t)', color: '#39d98a', f: (t: number): number => noise.getNoise1d(t) },
  ];
  const history = rows.map(() => new Array<number>(N).fill(0));
  const flames = rows.map((r) => {
    const s = new Sprite(430, r.y, { image: discImage(16, r.color) });
    app.world.addChild(s, 3);
    app.world.addChild(new Text(120, r.y - 36, { font: 'Arial', size: 14, fillStyle: '#9fb4d6', textAlign: 'center', textBaseline: 'middle', text: r.label }), 3);
    return s;
  });

  class Traces extends Renderable {
    t = 0;
    constructor() {
      super(0, 0, 1, 1);
      this.anchorPoint.set(0, 0);
      this.alwaysUpdate = true;
    }
    override update(dt: number): boolean {
      this.t += dt / 1000;
      rows.forEach((r, i) => {
        const h = history[i];
        if (!h) return;
        const v = r.f(this.t);
        h.push(v);
        h.shift();
        const s = flames[i];
        if (s) {
          s.currentTransform.identity();
          s.scale(1 + v, 1 + v);
        }
      });
      return true;
    }
    override draw(renderer: Renderer): void {
      rows.forEach((r, i) => {
        renderer.setColor(r.color);
        history[i]?.forEach((v, k) => renderer.fillRect(20 + k * 2.5, r.y - v * 40, 2, 2));
      });
    }
  }
  app.world.addChild(new Traces(), 1);
  stage.caption('red jitters, yellow repeats, green drifts: all three light the dot at the right');
});
