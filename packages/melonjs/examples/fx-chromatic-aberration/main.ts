// ChromaticAberrationEffect: red, green and blue sampled at different offsets
import { Application, ChromaticAberrationEffect, Sprite, Tween } from 'melonjs';
import { paintScene } from '../../shared/art-props.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#000000' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#000000');

  const scene = new Sprite(320, 180, { image: paintScene(640, 360) });
  app.world.addChild(scene, 1);

  // On the camera it fringes the whole frame; the offset is in texels of the screen.
  const fx = new ChromaticAberrationEffect(app.renderer, { offset: 3 });
  app.viewport.addPostEffect(fx);

  // Pump the offset like a hit reaction.
  const k = { offset: 1 };
  let manual = false;
  new Tween(k)
    .to({ offset: 7 }, { duration: 700, yoyo: true, repeat: Infinity, repeatDelay: 500, easing: Tween.Easing.Back.Out })
    .onUpdate(() => !manual && fx.setOffset(k.offset))
    .start();

  slider(stage.bar, 'offset', [0, 12, 0.1], 3, (v) => {
    manual = true;
    fx.setOffset(v);
  });
  stage.caption('ChromaticAberrationEffect offset pulse');
});
