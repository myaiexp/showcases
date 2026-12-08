// SepiaEffect, DesaturateEffect and InvertEffect: presets driven by setIntensity
import { Application, DesaturateEffect, InvertEffect, SepiaEffect, Sprite, Tween } from 'melonjs';
import { paintOrb } from '../../shared/art-props.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#1b2233' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#1b2233');

  // Three gems of the same art, one preset each.
  const effects = [new SepiaEffect(app.renderer), new DesaturateEffect(app.renderer), new InvertEffect(app.renderer)];
  effects.forEach((fx, i) => {
    const gem = new Sprite(120 + i * 200, 180, { image: paintOrb(140, 10 + i * 130) });
    gem.addPostEffect(fx);
    app.world.addChild(gem, 1);
  });

  // All three presets share setIntensity(0..1).
  const k = { i: 0 };
  let manual = false;
  new Tween(k)
    .to({ i: 1 }, { duration: 1600, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut })
    .onUpdate(() => !manual && effects.forEach((fx) => fx.setIntensity(k.i)))
    .start();

  slider(stage.bar, 'intensity', [0, 1, 0.01], 0, (v) => {
    manual = true;
    for (const fx of effects) fx.setIntensity(v);
  });
  stage.caption('Sepia, Desaturate, Invert: setIntensity(0..1)');
});
