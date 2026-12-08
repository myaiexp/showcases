// Build on renderer.path2D, then fill() with no argument; a Gradient goes to setColor
import { Application, Renderable, type Renderer } from 'melonjs';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  class Art extends Renderable {
    t = 0;
    constructor() {
      super(0, 0, 1, 1);
      this.anchorPoint.set(0, 0);
      this.alwaysUpdate = true;
    }
    override update(dt: number): boolean {
      this.t += dt * 0.0015;
      return true;
    }
    override draw(renderer: Renderer): void {
      // Absolute commands only: M L H V Q C A Z. A relative (lowercase) one would be read as absolute.
      renderer.path2D.parseSVGPath('M 40 190 L 100 50 L 160 190 L 40 190 Z');
      renderer.setColor('#4CAF50');
      renderer.fill();

      // A second path: a quadratic curve and a cubic one in one outline.
      renderer.path2D.parseSVGPath('M 200 190 Q 240 40 280 190 C 300 230 220 230 200 190 Z');
      renderer.setColor('#ffd34d');
      renderer.fill();

      // A Gradient goes to setColor, then a fill uses it.
      const g = renderer.createLinearGradient(330, 40, 450, 40);
      g.addColorStop(0, '#ff6b6b');
      g.addColorStop(0.5, '#ffd34d');
      g.addColorStop(1, '#4cc3ff');
      renderer.setColor(g);
      renderer.fillRect(330, 40, 120, 60);

      // A path built call by call, as the browser's Path2D methods allow.
      renderer.path2D.beginPath();
      renderer.path2D.arc(390, 160, 40 + Math.sin(this.t) * 10, 0, Math.PI * 2);
      renderer.setColor('#8a7cff');
      renderer.fill();
    }
  }
  app.world.addChild(new Art(), 1);
  stage.caption('an SVG path, a path curve, a gradient rect and an arc');
});
