// RadialGradientEffect on a white pixel: a soft spot with no baked disc
import { Application, Color, RadialGradientEffect, Renderer, Sprite, Tween } from 'melonjs';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#14101c' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#14101c');

  // The engine's 1x1 white pixel, stretched. The effect paints the spot over it:
  // round on a square, elliptical for free on a wide sprite.
  const hues: [number, number, number][] = [[255, 90, 60], [80, 220, 255], [255, 230, 90]];
  const spots = hues.map(([r, g, b], i) => {
    const spot = new Sprite(130 + i * 190, 180, { image: Renderer.getWhitePixel() });
    spot.scale(i === 1 ? 260 : 190, i === 1 ? 110 : 190);
    const fx = new RadialGradientEffect(app.renderer, { color: new Color(r, g, b), intensity: 1 });
    spot.addPostEffect(fx);
    spot.blendMode = 'additive';
    app.world.addChild(spot, 1);
    return { spot, fx };
  });

  // Breathe the peak alpha out of phase.
  const k = { a: 0 };
  let manual = false;
  new Tween(k)
    .to({ a: Math.PI * 2 }, { duration: 3000, repeat: Infinity })
    .onUpdate(() => {
      if (manual) return;
      spots.forEach(({ fx }, i) => fx.setIntensity(0.65 + 0.35 * Math.sin(k.a + i * 2)));
    })
    .start();

  slider(stage.bar, 'intensity', [0, 1.5, 0.05], 1, (v) => {
    manual = true;
    for (const { fx } of spots) fx.setIntensity(v);
  });
  stage.caption('RadialGradientEffect on getWhitePixel()');
});
