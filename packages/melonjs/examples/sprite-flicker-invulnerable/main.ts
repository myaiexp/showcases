// flicker(duration, callback): the blink ends by itself and `this` in the callback is the sprite
import { Application, Sprite, timer } from 'melonjs';
import { heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  const hero = new Sprite(240, 135, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  hero.addAnimation('idle', [4, 5], 400);
  hero.addAnimation('hit', [7], 100);
  hero.setCurrentAnimation('idle');
  hero.scale(6, 6);
  app.world.addChild(hero, 1);

  const hurt = (): void => {
    if (hero.isFlickering()) return; // invulnerable: a second hit does nothing
    hero.setCurrentAnimation('hit', 'idle');
    // Blink for 1.2 s; the callback runs once the flicker has ended.
    hero.flicker(1200, function (this: Sprite) {
      this.setCurrentAnimation('idle');
    });
  };
  button(stage.bar, 'take a hit', hurt);
  if (stage.preview) timer.setInterval(hurt, 2200);
  stage.caption('a hit starts a 1.2 s flicker; hits during it are ignored');
});
