// DissolveEffect: progress 0 is whole, 1 is gone, with a coloured burning edge
import { Application, DissolveEffect, Sprite, Tween } from 'melonjs';
import { paintOrb, paintSlime } from '../../shared/art-props.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#1b2233' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#1b2233');

  const slime = new Sprite(200, 180, { image: paintSlime(190) });
  const burn = new DissolveEffect(app.renderer, { progress: 0, edgeColor: [1, 0.5, 0], edgeWidth: 0.12 });
  slime.addPostEffect(burn);

  const orb = new Sprite(450, 180, { image: paintOrb(160, 200) });
  const ice = new DissolveEffect(app.renderer, { progress: 0, edgeColor: [0.4, 0.9, 1], edgeWidth: 0.2 });
  orb.addPostEffect(ice);

  app.world.addChild(slime, 1);
  app.world.addChild(orb, 1);

  // Dissolve out, dissolve back in, forever. Both read the same holder.
  const k = { p: 0 };
  let manual = false;
  new Tween(k)
    .to({ p: 1 }, { duration: 2200, yoyo: true, repeat: Infinity, repeatDelay: 400, easing: Tween.Easing.Quadratic.InOut })
    .onUpdate(() => {
      if (manual) return;
      burn.setProgress(k.p);
      ice.setProgress(k.p);
    })
    .start();

  slider(stage.bar, 'progress', [0, 1, 0.01], 0, (v) => {
    manual = true;
    burn.setProgress(v);
    ice.setProgress(v);
  });
  stage.caption('DissolveEffect.setProgress(0..1)');
});
