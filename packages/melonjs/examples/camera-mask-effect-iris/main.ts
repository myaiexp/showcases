// A completed camera effect destroys itself unless it is persistent
import { Application, Ellipse, MaskEffect, Sprite, timer, Tween } from 'melonjs';
import { blockImage, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#2a3d5c');
  const cam = app.viewport;

  for (let i = 0; i < 8; i++) app.world.addChild(new Sprite(30 + i * 60, 190, { image: blockImage(50, 30, '#3b5b86') }), 1);
  const hero = new Sprite(180, 140, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  hero.scale(3, 3);
  hero.addAnimation('walk', [0, 1, 2, 3], 110);
  hero.setCurrentAnimation('walk');
  app.world.addChild(hero, 2);
  new Tween(hero.pos).to({ x: 320 }, { duration: 2600, yoyo: true, repeat: Infinity }).easing(Tween.Easing.Sinusoidal.InOut).start();

  let busy = false;
  const irisClose = (): void => {
    if (busy) return;
    busy = true;
    // The shape is a unit ellipse; it is grown until the whole screen is inside it, closing on `center`.
    const hide = cam.addCameraEffect(
      new MaskEffect(cam, {
        shape: new Ellipse(0, 0, 1, 1),
        color: '#000000',
        duration: 900,
        direction: 'hide',
        center: hero, // read once, where the hero is on screen right now
        onComplete: () => {
          // Open again from the same place, then drop the held cover.
          cam.addCameraEffect(new MaskEffect(cam, { shape: new Ellipse(0, 0, 1, 1), color: '#000000', duration: 900, direction: 'reveal', center: hero, onComplete: () => (busy = false) }));
          cam.removeCameraEffect(hide);
        },
      }),
    );
    hide.isPersistent = true; // otherwise the screen would snap back the moment it finished
  };
  button(stage.bar, 'iris close and open', irisClose);
  if (stage.preview) timer.setInterval(irisClose, 3600);
  stage.caption('the iris closes on the hero, holds, then opens');
});
