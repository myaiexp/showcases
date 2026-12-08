// Frame indices index the framewidth x frameheight grid; the third argument is ms per frame
import { Application, Sprite, timer } from 'melonjs';
import { heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { select, slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  const hero = new Sprite(240, 135, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  hero.addAnimation('walk', [0, 1, 2, 3], 120);
  hero.addAnimation('idle', [4, 5], 400);
  hero.addAnimation('jump', [6]);
  hero.addAnimation('hit', [7, 4], 160);
  hero.setCurrentAnimation('walk');
  hero.scale(6, 6);
  app.world.addChild(hero, 1);

  const names = hero.getAnimationNames();
  select(stage.bar, 'animation', names as ['walk'], 'walk', (name) => hero.setCurrentAnimation(name));
  // Adding an id that exists replaces it, so this changes the walk's speed while it plays.
  slider(stage.bar, 'walk ms per frame', [40, 400, 10], 120, (ms) => hero.addAnimation('walk', [0, 1, 2, 3], ms));

  let i = 0;
  if (stage.preview) timer.setInterval(() => hero.setCurrentAnimation(names[++i % names.length] ?? 'walk'), 1500);
  stage.caption('walk, idle, jump and hit from one 8-frame sheet');
});
