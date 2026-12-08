// m.identity().translate().rotate(): rotate acts first on the vertex, translate last
import { Application, Matrix2d, Renderable, Text, Vector2d, type Renderer } from 'melonjs';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  app.world.addChild(new Text(120, 40, { font: 'Arial', size: 15, fillStyle: '#fff', textAlign: 'center', textBaseline: 'middle', text: 'translate(c).rotate(a)' }), 5);
  app.world.addChild(new Text(360, 40, { font: 'Arial', size: 15, fillStyle: '#fff', textAlign: 'center', textBaseline: 'middle', text: 'translate(c).rotate(a).translate(70, 0)' }), 5);

  const CORNERS: [number, number][] = [[-30, -30], [30, -30], [30, 30], [-30, 30]];
  class Shapes extends Renderable {
    t = 0;
    constructor() {
      super(0, 0, 1, 1);
      this.anchorPoint.set(0, 0);
      this.alwaysUpdate = true;
    }
    override update(dt: number): boolean {
      this.t += dt * 0.001;
      return true;
    }
    override draw(renderer: Renderer): void {
      renderer.lineWidth = 2; // a 1px line vanishes when the view is scaled down
      const angle = this.t * 0.8;
      const outline = (m: Matrix2d, color: string): void => {
        renderer.setColor(color);
        const pts = CORNERS.map(([x, y]) => m.apply(new Vector2d(x, y)) as Vector2d);
        pts.forEach((p, i) => {
          const q = pts[(i + 1) % pts.length];
          if (q) renderer.strokeLine(p.x, p.y, q.x, q.y);
        });
      };
      // Post-multiplied: the last call made applies to the corner first.
      // Spins on its own spot: rotate acts first, then the move to (120, 150).
      const a = new Matrix2d().identity().translate(120, 150).rotate(angle);
      // Orbits (360, 150): the corner is first moved 70 out, and only then rotated about the pivot.
      const b = new Matrix2d().identity().translate(360, 150).rotate(angle).translate(70, 0);
      outline(a, '#4cc3ff');
      outline(b, '#ffd34d');
      renderer.setColor('#ffffff55');
      renderer.fillRect(359, 149, 2, 2);
    }
  }
  app.world.addChild(new Shapes(), 1);
  stage.caption('left spins in place; right moves out first, so it orbits');
});
