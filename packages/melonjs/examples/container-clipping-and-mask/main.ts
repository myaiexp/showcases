// clipping needs a container with a size; mask takes a shape you own
import { Application, Container, Ellipse, Sprite, Tween } from 'melonjs';
import { crateImage, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  // A window 200x140 at (30, 60): its children are cropped to that rectangle.
  const win = new Container(30, 60, 200, 140);
  win.clipping = true;
  const wide = new Sprite(100, 70, { image: crateImage(120) });
  win.addChild(wide, 1);
  app.world.addChild(win, 1);
  new Tween(wide.pos).to({ x: 200 }, { duration: 1800, yoyo: true, repeat: Infinity }).easing(Tween.Easing.Sinusoidal.InOut).start();

  // A mask on one object: only the part inside the ellipse is shown.
  const hero = new Sprite(360, 130, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  hero.scale(5, 5);
  hero.addAnimation('walk', [0, 1, 2, 3], 120);
  hero.setCurrentAnimation('walk');
  // In the sprite's own coordinates (its 32x32 frame), as the mask docs place a shape at width / 2.
  const shape = new Ellipse(16, 16, 20, 26);
  hero.mask = shape; // yours to keep: destroy() does not recycle it
  app.world.addChild(hero, 2);

  toggle(stage.bar, 'window clipping', true, (v) => (win.clipping = v));
  toggle(stage.bar, 'ellipse mask', true, (v) => {
    if (v) hero.mask = shape;
    else (hero as { mask?: unknown }).mask = undefined;
  });
  stage.caption('left: Container.clipping; right: Renderable.mask = new Ellipse(...)');
});
