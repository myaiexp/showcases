// GradientMapEffect: the same slime in three team palettes, from brightness alone
import { Application, GradientMapEffect, Sprite, Tween } from 'melonjs';
import { paintSlime } from '../../shared/art-props.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#1b2233' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#1b2233');

  // Darkest pixels take the first colour, brightest the last. Alpha 0 on the first drops the outline.
  const palettes: number[][][] = [
    [[0.2, 0, 0.05], [0.55, 0.05, 0.1], [0.9, 0.25, 0.2], [1, 0.8, 0.7]],
    [[0.05, 0.05, 0.3], [0.1, 0.25, 0.65], [0.3, 0.6, 0.95], [0.85, 0.95, 1]],
    [[0.2, 0.12, 0], [0.6, 0.4, 0.05], [0.95, 0.75, 0.2], [1, 0.97, 0.75]],
  ];
  const effects = palettes.map((colors, i) => {
    const slime = new Sprite(110 + i * 210, 180, { image: paintSlime(190) });
    const fx = new GradientMapEffect(app.renderer, { colors, smooth: false });
    slime.addPostEffect(fx);
    app.world.addChild(slime, 1);
    return fx;
  });

  // Fade between the sprite's own colours and the palette with setIntensity.
  const k = { i: 1 };
  let manual = false;
  new Tween(k)
    .to({ i: 0.15 }, { duration: 1500, yoyo: true, repeat: Infinity, repeatDelay: 700 })
    .onUpdate(() => !manual && effects.forEach((fx) => fx.setIntensity(k.i)))
    .start();

  slider(stage.bar, 'intensity', [0, 1, 0.01], 1, (v) => {
    manual = true;
    for (const fx of effects) fx.setIntensity(v);
  });
  toggle(stage.bar, 'smooth', false, (on) => effects.forEach((fx) => fx.setSmooth(on)));
  stage.caption('GradientMapEffect { colors, smooth: false }');
});
