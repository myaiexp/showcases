// lerp(current, target, 0.1) per frame depends on the frame rate; damp takes seconds
import { Application, Renderable, Sprite, Text, Vector2d, type Renderer } from 'melonjs';
import { discImage } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  const rows = [
    { y: 70, label: 'lerp 0.1 @ 30 fps', color: '#ff6b6b', hz: 30, damp: false },
    { y: 110, label: 'lerp 0.1 @ 120 fps', color: '#ff9f6b', hz: 120, damp: false },
    { y: 150, label: 'damp @ 30 fps', color: '#4cc3ff', hz: 30, damp: true },
    { y: 190, label: 'damp @ 120 fps', color: '#39d98a', hz: 120, damp: true },
  ];

  class Target extends Renderable {
    t = 0;
    x = 240;
    constructor() {
      super(0, 0, 1, 1);
      this.anchorPoint.set(0, 0);
      this.alwaysUpdate = true;
    }
    override update(dt: number): boolean {
      this.t += dt;
      // A square wave: the target jumps, and each dot eases toward the new place.
      this.x = Math.floor(this.t / 1600) % 2 === 0 ? 120 : 400;
      return true;
    }
    override draw(renderer: Renderer): void {
      renderer.setColor('#ffffff');
      renderer.fillRect(this.x - 1, 50, 2, 160);
    }
  }
  const target = new Target();
  app.world.addChild(target, 1);

  const dots = rows.map((row) => {
    const dot = new Sprite(120, row.y, { image: discImage(9, row.color) });
    app.world.addChild(dot, 2);
    app.world.addChild(new Text(240, row.y - 18, { font: 'Arial', size: 13, fillStyle: '#9fb4d6', textAlign: 'center', textBaseline: 'middle', text: row.label }), 3);
    return { row, dot, pos: new Vector2d(120, row.y), acc: 0 };
  });

  // Each dot is stepped on its own simulated clock: every 1/hz seconds, as a slow or fast frame would.
  class Stepper extends Renderable {
    constructor() {
      super(0, 0, 1, 1);
      this.anchorPoint.set(0, 0);
      this.alwaysUpdate = true;
    }
    override update(dt: number): boolean {
      const goal = new Vector2d(target.x, 0);
      for (const d of dots) {
        d.acc += dt / 1000;
        const step = 1 / d.row.hz;
        while (d.acc >= step) {
          d.acc -= step;
          const to = new Vector2d(goal.x, d.pos.y);
          if (d.row.damp) d.pos.damp(to, 5, step); // seconds, not frames
          else d.pos.lerp(to, 0.1); // 0.1 of the gap, per frame
        }
        d.dot.setPosition(d.pos.x, d.row.y);
      }
      return true;
    }
  }
  app.world.addChild(new Stepper(), 0);
  stage.caption('same target, same code: only the frame rate differs');
});
