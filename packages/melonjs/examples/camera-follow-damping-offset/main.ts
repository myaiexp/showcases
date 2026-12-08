// follow(renderable, axis, damping): 1 snaps, lower is smoother. Bounds default to the screen.
import { Application, Sprite, Tween } from 'melonjs';
import { blockImage, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const cam = app.viewport;
  cam.setBounds(0, 0, 1600, 270);

  for (let i = 0; i < 40; i++) app.world.addChild(new Sprite(i * 40 + 20, 205, { image: blockImage(36, 30, i % 5 === 0 ? '#ffd34d' : '#2f4a6e') }), 1);
  const hero = new Sprite(100, 155, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  hero.scale(2, 2);
  hero.addAnimation('walk', [0, 1, 2, 3], 100);
  hero.setCurrentAnimation('walk');
  app.world.addChild(hero, 3);
  // The hero lurches: fast, then slow, so the camera's lag is easy to see.
  new Tween(hero.pos).to({ x: 1500 }, { duration: 9000, yoyo: true, repeat: Infinity }).easing(Tween.Easing.Quartic.InOut).start();

  let damping = 0.08;
  const follow = (): void => cam.follow(hero, cam.AXIS.HORIZONTAL, damping); // pass the renderable, not hero.pos
  follow();
  slider(stage.bar, 'damping', [0.02, 1, 0.02], damping, (v) => {
    damping = v;
    follow();
  });
  slider(stage.bar, 'offset.x (look ahead)', [-120, 120, 5], 0, (v) => {
    cam.offset.x = v;
  });
  toggle(stage.bar, 'world-sized bounds', true, (on) => {
    cam.setBounds(0, 0, on ? 1600 : 480, 270);
  });
  stage.caption('the camera trails the hero; offset shifts the framing');
});
