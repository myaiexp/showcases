// HologramEffect and ShineEffect: two time-driven looks for a sprite
import { Application, event, HologramEffect, ShineEffect, Sprite, timer } from 'melonjs';
import { paintOrb, paintSlime } from '../../shared/art-props.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#0b1020' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#0b1020');

  const slime = new Sprite(200, 180, { image: paintSlime(200) });
  const holo = new HologramEffect(app.renderer, { color: [0.1, 0.8, 1], intensity: 0.7 });
  slime.addPostEffect(holo);

  const gem = new Sprite(450, 180, { image: paintOrb(170, 45) });
  const shine = new ShineEffect(app.renderer, { color: [1, 1, 1], speed: 0.6, width: 0.12, intensity: 0.8, angle: 0.6 });
  gem.addPostEffect(shine);

  app.world.addChild(slime, 1);
  app.world.addChild(gem, 1);

  event.on(event.GAME_UPDATE, () => {
    const t = timer.getTime() / 1000;
    holo.setTime(t);
    shine.setTime(t);
  });

  slider(stage.bar, 'shine bands', [1, 16, 1], 1, (v) => shine.setBands(v));
  slider(stage.bar, 'shine speed', [0, 3, 0.1], 0.6, (v) => shine.setSpeed(v));
  stage.caption('HologramEffect (left), ShineEffect (right)');
});
