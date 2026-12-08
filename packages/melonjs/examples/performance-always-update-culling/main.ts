// update() is gated on inViewport || alwaysUpdate; a container culls by the camera
import { Application, Sprite, Text, timer, Tween } from 'melonjs';
import { heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  app.viewport.setBounds(0, 0, 1500, 270);
  const readout = stage.readout();

  class Counter extends Sprite {
    updates = 0;
    override update(dt: number): boolean {
      this.updates++;
      return super.update(dt) || true;
    }
  }
  const make = (x: number, always: boolean): Counter => {
    const s = new Counter(x, 140, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
    s.addAnimation('walk', [0, 1, 2, 3], 100);
    s.setCurrentAnimation('walk');
    s.scale(2, 2);
    s.alwaysUpdate = always;
    app.world.addChild(s, 1);
    return s;
  };
  const sleeper = make(900, false);
  const keeper = make(1100, true);
  app.world.addChild(new Text(900, 80, { font: 'Arial', size: 16, fillStyle: '#fff', textAlign: 'center', textBaseline: 'middle', text: 'alwaysUpdate = false' }), 2);
  app.world.addChild(new Text(1100, 80, { font: 'Arial', size: 16, fillStyle: '#fff', textAlign: 'center', textBaseline: 'middle', text: 'alwaysUpdate = true' }), 2);

  const view = { x: 0 };
  const pan = (to: number): void => {
    new Tween(view).to({ x: to }, { duration: 900 }).onUpdate(() => app.viewport.moveTo(view.x, 0)).start();
  };
  timer.setInterval(() => {
    if (readout) readout.textContent = `updates while off screen:\n  alwaysUpdate false: ${sleeper.updates}\n  alwaysUpdate true:  ${keeper.updates}`;
  }, 200);
  button(stage.bar, 'camera to the walkers', () => pan(800));
  button(stage.bar, 'camera back', () => pan(0));
  if (stage.preview) {
    pan(800);
    timer.setInterval(() => pan(view.x > 400 ? 0 : 800), 2600);
  }
  stage.caption('the flagged walker keeps counting off screen; the other waits');
});
