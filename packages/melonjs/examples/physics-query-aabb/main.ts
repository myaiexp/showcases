// queryAABB takes a Rect and returns the renderables whose bounds overlap it
import { Application, collision, Rect, Renderable, Sprite, Tween, type Renderer } from 'melonjs';
import { crateImage } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const readout = stage.readout();

  const crates: Sprite[] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 6; c++) {
      const s = new Sprite(50 + c * 76, 50 + r * 62, { image: crateImage(40) });
      s.bodyDef = { type: 'static', shapes: [new Rect(0, 0, 40, 40)], collisionType: collision.types.WORLD_SHAPE };
      app.world.addChild(s, 1);
      crates.push(s);
    }
  }

  const win = { x: 20, y: 20, w: 150, h: 110 };
  class Window extends Renderable {
    constructor() {
      super(0, 0, 1, 1);
      this.anchorPoint.set(0, 0);
      this.alwaysUpdate = true;
    }
    override update(): boolean {
      // The broadphase is rebuilt inside world.update(), so ask after the first frame.
      const found = app.world.adapter.queryAABB(new Rect(win.x, win.y, win.w, win.h));
      for (const c of crates) c.setTint(found.includes(c) ? '#ffd34d' : '#7f8aa3');
      if (readout) readout.textContent = `queryAABB found ${found.filter((f) => crates.includes(f as Sprite)).length} crates`;
      return true;
    }
    override draw(renderer: Renderer): void {
      renderer.lineWidth = 2; // a 1px line vanishes when the view is scaled down
      renderer.setColor('#39d98a');
      renderer.strokeRect(win.x, win.y, win.w, win.h);
    }
  }
  app.world.addChild(new Window(), 5);
  new Tween(win).to({ x: 300, y: 100 }, { duration: 3200, yoyo: true, repeat: Infinity }).easing(Tween.Easing.Sinusoidal.InOut).start();
  stage.caption('the green window is the Rect passed to queryAABB');
});
