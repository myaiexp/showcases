// a.add(b) IS now the sum; the original a is gone unless you copied it first
import { Application, Renderable, Vector2d, type Renderer } from 'melonjs';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const readout = stage.readout();
  const O = { x: 150, y: 190 };

  class Arrows extends Renderable {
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
      const a = new Vector2d(110, 0);
      const b = new Vector2d(0, -70).rotate(Math.sin(this.t) * 0.9);
      const keep = new Vector2d().copy(a); // a copy that survives the next line
      const sum = a.add(b); // `a` itself is now the sum; `sum === a`
      const unit = new Vector2d().copy(sum).normalize().scale(60);
      const cross = keep.cross(b); // 2D cross: a NUMBER, not a vector
      const line = (v: { x: number; y: number }, color: string): void => {
        renderer.setColor(color);
        renderer.strokeLine(O.x, O.y, O.x + v.x, O.y + v.y);
      };
      line(keep, '#4cc3ff');
      line(b, '#ff6b6b');
      line(sum, '#ffd34d');
      line(unit, '#39d98a');
      if (readout) readout.textContent = `original a (copy) ${keep.x.toFixed(0)}, ${keep.y.toFixed(0)}\na after a.add(b)   ${a.x.toFixed(0)}, ${a.y.toFixed(0)}   (a === sum: ${a === sum})\nkeep.cross(b) = ${cross.toFixed(0)} (a number)\nblue a, red b, yellow a+b, green its unit * 60`;
    }
  }
  app.world.addChild(new Arrows(), 1);
  stage.caption('add() changed a; the blue arrow is the copy taken before it');
});
