// zoom and roll are plain properties; roll owns the camera's currentTransform
import { Application, Sprite, Tween } from 'melonjs';
import { blockImage, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const cam = app.viewport;

  for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) app.world.addChild(new Sprite(30 + c * 60, 28 + r * 54, { image: blockImage(50, 44, (r + c) % 2 ? '#2f4a6e' : '#3b5b86') }), 1);
  const hero = new Sprite(240, 135, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  hero.scale(2, 2);
  hero.addAnimation('walk', [0, 1, 2, 3], 120);
  hero.setCurrentAnimation('walk');
  app.world.addChild(hero, 2);

  const view = { zoom: 1, roll: 0 };
  const apply = (): void => {
    cam.zoom = view.zoom;
    cam.roll = view.roll; // absolute: assigning the same angle twice changes nothing
  };
  const tween = new Tween(view)
    .to({ zoom: 1.8, roll: Math.PI / 16 }, { duration: 2600, yoyo: true, repeat: Infinity })
    .easing(Tween.Easing.Sinusoidal.InOut)
    .onUpdate(apply)
    .start();
  slider(stage.bar, 'zoom', [0.5, 3, 0.05], 1, (v) => {
    tween.stop();
    view.zoom = v;
    apply();
  });
  slider(stage.bar, 'roll (rad)', [-0.6, 0.6, 0.02], 0, (v) => {
    tween.stop();
    view.roll = v;
    apply();
  });
  stage.caption('zoom 1 to 1.8 with a slight dutch angle');
});
