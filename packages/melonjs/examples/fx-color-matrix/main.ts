// ColorMatrixEffect: one matrix, many chainable colour operations
import { Application, ColorMatrixEffect, Sprite, Tween } from 'melonjs';
import { paintScene } from '../../shared/art-props.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#000000' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#000000');
  app.world.addChild(new Sprite(320, 180, { image: paintScene(640, 360) }), 1);

  const fx = new ColorMatrixEffect(app.renderer);
  app.viewport.addPostEffect(fx);

  // The values the matrix is built from. Every change resets and rebuilds the chain.
  const v = { brightness: 1, contrast: 1, saturate: 1, hue: 0, sepia: 0 };
  const rebuild = () =>
    fx.reset().brightness(v.brightness).contrast(v.contrast).saturate(v.saturate).hueRotate(v.hue).sepia(v.sepia);

  // On its own the card swings the hue round the wheel.
  let manual = false;
  const spin = { hue: 0 };
  new Tween(spin)
    .to({ hue: Math.PI * 2 }, { duration: 6000, repeat: Infinity })
    .onUpdate(() => {
      if (manual) return;
      v.hue = spin.hue;
      rebuild();
    })
    .start();

  const bind = (label: string, range: [number, number, number], key: keyof typeof v) =>
    slider(stage.bar, label, range, v[key], (x) => {
      manual = true;
      v[key] = x;
      rebuild();
    });
  bind('brightness', [0.3, 2, 0.05], 'brightness');
  bind('contrast', [0.3, 2.5, 0.05], 'contrast');
  bind('saturate', [0, 3, 0.05], 'saturate');
  bind('hue (rad)', [0, 6.28, 0.05], 'hue');
  bind('sepia', [0, 1, 0.05], 'sepia');
  stage.caption('fx.reset().brightness().contrast().saturate().hueRotate()');
});
