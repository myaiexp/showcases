// sortOn = "y" draws the smaller pos.y first; anchor at the feet so pos.y is the ground line
import { Application, Sprite, Tween } from 'melonjs';
import { crateImage, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { select } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  // "bottom" anchors at the feet, which is the point a top-down sort should use.
  const post = new Sprite(240, 170, { image: crateImage(70, '#8a5a2b'), anchorPoint: 'bottom' });
  const hero = new Sprite(240, 100, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME, anchorPoint: 'bottom' });
  hero.scale(3, 3);
  hero.addAnimation('walk', [0, 1, 2, 3], 100);
  hero.setCurrentAnimation('walk');
  // Added post-first, so under z order the hero is always on top.
  app.world.addChild(post, 1);
  app.world.addChild(hero, 2);
  app.world.sortOn = 'y';

  // The hero walks up and down past the post's own y (170): above it, the post covers it.
  new Tween(hero.pos).to({ y: 240 }, { duration: 1800, yoyo: true, repeat: Infinity }).easing(Tween.Easing.Sinusoidal.InOut).start();
  new Tween(hero.pos).to({ x: 270 }, { duration: 2600, yoyo: true, repeat: Infinity }).easing(Tween.Easing.Sinusoidal.InOut).start();

  select(stage.bar, 'world.sortOn', ['y', 'z'] as const, 'y', (v) => {
    app.world.sortOn = v;
    app.world.sort();
  });
  stage.caption('sorted on y: the hero is behind the post until it walks below its base');
});
