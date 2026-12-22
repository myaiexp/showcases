// effect.enabled: switch an effect off and on without destroying it
import { Application, GlowEffect, OutlineEffect, Sprite, timer } from 'melonjs';
import { paintSlime } from '../../shared/art-props.ts';
import { toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#1b2233' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#1b2233');

  const slime = new Sprite(320, 180, { image: paintSlime(240) });
  const outline = new OutlineEffect(app.renderer, { color: [1, 1, 1], width: 3 });
  const glow = new GlowEffect(app.renderer, { color: [1, 0.7, 0.2], width: 12, intensity: 1.5 });
  slime.addPostEffect(outline);
  slime.addPostEffect(glow);
  app.world.addChild(slime, 1);

  // removePostEffect(outline) would destroy it for good; enabled is the switch.
  let manual = false;
  let tick = 0;
  timer.setInterval(() => {
    if (manual) return;
    tick++;
    outline.enabled = tick % 4 < 2;
    glow.enabled = tick % 2 === 0;
    stage.caption(`outline.enabled = ${outline.enabled}, glow.enabled = ${glow.enabled}`);
  }, 900);

  toggle(stage.bar, 'outline', true, (on) => {
    manual = true;
    outline.enabled = on;
  });
  toggle(stage.bar, 'glow', true, (on) => {
    manual = true;
    glow.enabled = on;
  });
  stage.caption('effect.enabled, not removePostEffect');
});
