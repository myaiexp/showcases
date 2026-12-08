// FlashEffect (hit flash) and TintPulseEffect (a steady throb), two ColorMatrix presets
import { Application, event, FlashEffect, Sprite, timer, TintPulseEffect, Tween } from 'melonjs';
import { paintOrb, paintSlime } from '../../shared/art-props.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#1b2233' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#1b2233');

  const slime = new Sprite(200, 180, { image: paintSlime(180) });
  const flash = new FlashEffect(app.renderer, { color: [1, 1, 1] });
  slime.addPostEffect(flash);

  const orb = new Sprite(450, 180, { image: paintOrb(150, 140) });
  const pulse = new TintPulseEffect(app.renderer, { color: [1, 0.1, 0.1], speed: 1.5, intensity: 0.6 });
  orb.addPostEffect(pulse);

  app.world.addChild(slime, 1);
  app.world.addChild(orb, 1);

  // A hit: intensity jumps to 1 and fades back, repeated.
  const hit = { v: 1 };
  new Tween(hit)
    .to({ v: 0 }, { duration: 450, repeat: Infinity, repeatDelay: 700, easing: Tween.Easing.Quadratic.Out })
    .onUpdate(() => flash.setIntensity(hit.v))
    .start();

  // TintPulse is time-based: setTime takes seconds, timer.getTime() is milliseconds.
  event.on(event.GAME_UPDATE, () => pulse.setTime(timer.getTime() / 1000));

  stage.caption('FlashEffect (left), TintPulseEffect (right)');
});
