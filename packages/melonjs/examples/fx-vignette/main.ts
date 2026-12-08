// A camera post effect: VignetteEffect darkens the frame edges
import { Application, Sprite, VignetteEffect } from 'melonjs';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';
import { paintScene } from '../../shared/art-props.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#101820' });
  await app.init();
  // The setting above only colours the letterbox; the frame itself clears to the renderer's colour.
  app.renderer.backgroundColor.parseCSS('#101820');

  // A backdrop to darken: a canvas painted in code, drawn by a Sprite.
  const scene = new Sprite(320, 180, { image: paintScene(640, 360) });
  app.world.addChild(scene, 1);

  // An effect on the viewport (the camera) covers everything the world draws.
  // Lower strength darkens harder; a larger size shrinks the clear centre.
  const vignette = new VignetteEffect(app.renderer, { strength: 0.15, size: 25 });
  app.viewport.addPostEffect(vignette);

  slider(stage.bar, 'strength', [0.02, 1, 0.01], 0.15, (v) => vignette.setStrength(v));
  slider(stage.bar, 'size', [1, 60, 1], 25, (v) => vignette.setSize(v));
  stage.caption('app.viewport.addPostEffect(new VignetteEffect(renderer))');
});
