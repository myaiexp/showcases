// update(dt) advances; draw(renderer, w, h) paints over the view; isComplete ends it
import { Application, CameraEffect, math, Sprite, timer, Tween, type Camera2d, type Renderer } from 'melonjs';
import { blockImage, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

class Letterbox extends CameraEffect {
  elapsed = 0;
  readonly total: number;
  readonly bar: number;
  constructor(camera: Camera2d, total = 2400, bar = 46) {
    super(camera);
    this.total = total;
    this.bar = bar;
  }
  override update(dt: number): void {
    this.elapsed += dt;
    if (this.elapsed >= this.total) this.isComplete = true; // the camera destroys it this frame
  }
  override draw(renderer: Renderer, width: number, height: number): void {
    const k = this.elapsed / this.total;
    // In over the first fifth, out over the last fifth, held between.
    const open = k < 0.2 ? k / 0.2 : k > 0.8 ? (1 - k) / 0.2 : 1;
    const h = math.clamp(open, 0, 1) * this.bar;
    renderer.setColor('#000000');
    renderer.fillRect(0, 0, width, h);
    renderer.fillRect(0, height - h, width, h);
  }
}

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#2a3d5c');
  const cam = app.viewport;

  for (let i = 0; i < 8; i++) app.world.addChild(new Sprite(30 + i * 60, 190, { image: blockImage(50, 30, '#3b5b86') }), 1);
  const hero = new Sprite(240, 140, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  hero.scale(3, 3);
  hero.addAnimation('walk', [0, 1, 2, 3], 110);
  hero.setCurrentAnimation('walk');
  app.world.addChild(hero, 2);
  new Tween(hero.pos).to({ x: 320 }, { duration: 2000, yoyo: true, repeat: Infinity }).start();

  const start = (): void => {
    cam.addCameraEffect(new Letterbox(cam));
  };
  button(stage.bar, 'letterbox', start);
  start();
  if (stage.preview) timer.setInterval(start, 3200);
  stage.caption('a CameraEffect subclass: bars in, held, out');
});
