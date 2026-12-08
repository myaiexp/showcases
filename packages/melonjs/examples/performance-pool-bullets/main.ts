// removeChild returns a pooled child to the pool that made it; onResetEvent must restore everything
import { Application, createPool, Sprite, timer } from 'melonjs';
import { blockImage, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const readout = stage.readout();
  const stats = { constructed: 0, spawned: 0 };

  class Bullet extends Sprite {
    constructor(x: number, y: number) {
      super(x, y, { image: blockImage(24, 8, '#ffd34d') });
      stats.constructed++;
    }
    // Everything the bullet's life mutates must be put back here.
    onResetEvent(x: number, y: number): void {
      this.setPosition(x, y, 0);
      this.alpha = 1;
    }
    override update(dt: number): boolean {
      this.pos.x += 0.45 * dt;
      this.alpha = 1 - this.pos.x / 600;
      if (this.pos.x > 500) app.world.removeChild(this); // pooled: it goes back to bulletPool
      return super.update(dt) || true;
    }
  }
  const bulletPool = createPool((x: number, y: number) => {
    const instance = new Bullet(x, y);
    return { instance, reset: (nx: number, ny: number) => instance.onResetEvent(nx, ny) };
  });

  const turret = new Sprite(40, 135, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  turret.scale(2, 2);
  app.world.addChild(turret, 1);

  let pooled = true;
  timer.setInterval(() => {
    const y = 60 + (stats.spawned++ % 7) * 25;
    const b = pooled ? bulletPool.get(80, y) : new Bullet(80, y);
    app.world.addChild(b, 2);
    if (readout) readout.textContent = `bullets fired: ${stats.spawned}\nBullet constructors run: ${stats.constructed}  (${pooled ? 'pooled: stops growing' : 'new each time: grows'})`;
  }, 90);
  toggle(stage.bar, 'use the pool', true, (v) => (pooled = v));
  stage.caption('constructors stop at about 20 with the pool');
});
