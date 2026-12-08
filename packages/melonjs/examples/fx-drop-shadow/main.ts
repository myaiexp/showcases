// DropShadowEffect: an offset, tinted copy of the sprite drawn behind it
import { Application, DropShadowEffect, Sprite, Tween } from 'melonjs';
import { paintOrb, paintTree } from '../../shared/art-props.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#d9d3c3' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#d9d3c3');

  const tree = new Sprite(200, 180, { image: paintTree(160, 200) });
  const orb = new Sprite(440, 180, { image: paintOrb(140, 280) });
  const shadows = [tree, orb].map((sprite) => {
    const fx = new DropShadowEffect(app.renderer, { offsetX: 6, offsetY: 6, color: [0, 0, 0], opacity: 0.45 });
    sprite.addPostEffect(fx);
    app.world.addChild(sprite, 1);
    return fx;
  });

  // Swing the offset around in a circle, as if a lamp circled the scene.
  const k = { a: 0 };
  let manual = false;
  const R = 10;
  new Tween(k)
    .to({ a: Math.PI * 2 }, { duration: 4000, repeat: Infinity })
    .onUpdate(() => !manual && shadows.forEach((fx) => fx.setOffset(Math.cos(k.a) * R, Math.sin(k.a) * R)))
    .start();

  slider(stage.bar, 'offset x', [-20, 20, 1], 6, (v) => ((manual = true), shadows.forEach((fx) => fx.setOffset(v, 6))));
  slider(stage.bar, 'offset y', [-20, 20, 1], 6, (v) => ((manual = true), shadows.forEach((fx) => fx.setOffset(6, v))));
  stage.caption('DropShadowEffect { offsetX, offsetY, opacity }');
});
