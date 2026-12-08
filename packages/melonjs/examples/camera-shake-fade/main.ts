// fadeIn fades the COLOUR in (the screen goes to it); fadeOut fades the colour away
import { Application, Sprite, timer, Tween } from 'melonjs';
import { blockImage, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const cam = app.viewport;

  for (let i = 0; i < 8; i++) app.world.addChild(new Sprite(30 + i * 60, 220, { image: blockImage(50, 30, '#3b5b86') }), 1);
  const hero = new Sprite(240, 160, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  hero.scale(4, 4);
  hero.addAnimation('idle', [4, 5], 400);
  hero.setCurrentAnimation('idle');
  app.world.addChild(hero, 2);
  new Tween(hero.pos).to({ x: 300 }, { duration: 2000, yoyo: true, repeat: Infinity }).easing(Tween.Easing.Sinusoidal.InOut).start();

  const shake = (): void => cam.shake(8, 400); // intensity in pixels, then milliseconds
  const blackout = (): void => {
    // fadeIn takes the screen to the colour; the completion callback then fades it back out.
    cam.fadeIn('#000000', 500, () => cam.fadeOut('#000000', 500));
  };
  button(stage.bar, 'shake(8, 400)', shake);
  button(stage.bar, 'fadeIn then fadeOut', blackout);
  button(stage.bar, 'shake again (forced)', () => cam.shake(14, 500, cam.AXIS.BOTH, undefined, true));
  if (stage.preview) {
    timer.setInterval(shake, 1600);
    timer.setTimeout(() => timer.setInterval(blackout, 3600), 800);
  }
  stage.caption('shake, then a fade to black and back');
});
