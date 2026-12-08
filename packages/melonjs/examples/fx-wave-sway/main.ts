// WaveEffect (ripple) and SwayEffect (a plant leaning in the wind), both time driven
import { Application, event, Sprite, SwayEffect, timer, WaveEffect } from 'melonjs';
import { paintOrb, paintTree } from '../../shared/art-props.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#9fd0f0' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#9fd0f0');

  // Sway: the top moves most, everything from the anchor row (1 = the bottom) down stays put.
  const sways: SwayEffect[] = [];
  [120, 260].forEach((x, i) => {
    const tree = new Sprite(x, 200, { image: paintTree(120, 200) });
    const sway = new SwayEffect(app.renderer, { strength: 0.04 + i * 0.03, anchor: 0.9, speed: 1.5 + i });
    tree.addPostEffect(sway);
    sways.push(sway);
    app.world.addChild(tree, 1);
  });

  // Wave: a ripple down the height of the sprite, like a reflection in water.
  const orb = new Sprite(470, 180, { image: paintOrb(170, 20) });
  const wave = new WaveEffect(app.renderer, { amplitude: 0.03, frequency: 14, speed: 3 });
  orb.addPostEffect(wave);
  app.world.addChild(orb, 1);

  // Both want seconds; timer.getTime() is milliseconds.
  event.on(event.GAME_UPDATE, () => {
    const t = timer.getTime() / 1000;
    for (const s of sways) s.setTime(t);
    wave.setTime(t);
  });

  slider(stage.bar, 'wave amplitude', [0, 0.1, 0.002], 0.03, (v) => wave.setAmplitude(v));
  slider(stage.bar, 'sway strength', [0, 0.15, 0.005], 0.04, (v) => sways.forEach((s) => s.setStrength(v)));
  stage.caption('SwayEffect (trees), WaveEffect (orb)');
});
