// Geometry classes can be filled or stroked directly; colour and alpha are separate
import { Application, Polygon, Renderable, RoundRect, type Renderer } from 'melonjs';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  let width = 3;
  const round = new RoundRect(30, 130, 120, 70, 16);
  const tri = new Polygon(0, 0, [190, 200, 270, 200, 230, 130]);

  class Shapes extends Renderable {
    t = 0;
    constructor() {
      super(0, 0, 1, 1);
      this.anchorPoint.set(0, 0);
      this.alwaysUpdate = true;
    }
    override update(dt: number): boolean {
      this.t += dt * 0.002;
      return true;
    }
    override draw(renderer: Renderer): void {
      renderer.lineWidth = width; // a property, not setLineWidth()
      renderer.setColor('#4cc3ff');
      renderer.fillRect(30, 30, 100, 70);
      renderer.setColor('#ffffff');
      renderer.strokeRect(30, 30, 100, 70);

      renderer.setColor('#ffd34d');
      renderer.fillEllipse(210, 65, 45, 32); // centre, then the two radii
      renderer.setColor('#ffffff');
      renderer.strokeEllipse(210, 65, 45, 32);

      renderer.setColor('#39d98a');
      renderer.fill(round); // geometry objects are filled and stroked directly
      renderer.setColor('#ffffff');
      renderer.stroke(round);
      renderer.setColor('#ff6b6b');
      renderer.fill(tri);
      renderer.setColor('#ffffff');
      renderer.stroke(tri);

      // Fading a translucent shape: lower the global alpha, keep the colour opaque.
      renderer.setColor('#8a7cff');
      renderer.setGlobalAlpha(0.35 + 0.35 * Math.sin(this.t));
      renderer.fillRect(320, 40, 120, 160);
      renderer.setGlobalAlpha(1);
      renderer.setColor('#ffffff');
      for (let i = 0; i < 6; i++) renderer.strokeLine(320, 210 + i * 7, 440, 210 + i * 7 - Math.sin(this.t + i) * 6);
    }
  }
  app.world.addChild(new Shapes(), 1);
  slider(stage.bar, 'lineWidth', [1, 10, 1], width, (v) => (width = v));
  stage.caption('fillRect, strokeRect, fillEllipse, fill(shape), setGlobalAlpha, strokeLine');
});
