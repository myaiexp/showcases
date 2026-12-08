// BlurEffect and PixelateEffect on sprites, their strength driven by a tween
import { Application, BlurEffect, PixelateEffect, Sprite, Tween } from 'melonjs';
import { paintOrb, paintSlime } from '../../shared/art-props.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#1b2233' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#1b2233');

  const left = new Sprite(190, 180, { image: paintSlime(180) });
  const blur = new BlurEffect(app.renderer, { strength: 2 });
  left.addPostEffect(blur);

  const right = new Sprite(450, 180, { image: paintOrb(180, 30) });
  const pixel = new PixelateEffect(app.renderer, { size: 6 });
  right.addPostEffect(pixel);

  app.world.addChild(left, 1);
  app.world.addChild(right, 1);

  // Tween plain holder objects and push the value into the effects each frame.
  const k = { blur: 0, pixel: 1 };
  new Tween(k)
    .to({ blur: 6, pixel: 14 }, { duration: 1800, yoyo: true, repeat: Infinity, easing: Tween.Easing.Quadratic.InOut })
    .onUpdate(() => {
      if (live) return;
      blur.setStrength(k.blur);
      pixel.setSize(k.pixel);
    })
    .start();

  // In the full view the sliders take over from the tween.
  let live = false;
  slider(stage.bar, 'blur', [0, 10, 0.1], 2, (v) => ((live = true), blur.setStrength(v)));
  slider(stage.bar, 'pixel size', [1, 24, 1], 6, (v) => ((live = true), pixel.setSize(v)));
  stage.caption('BlurEffect (left), PixelateEffect (right)');
});
