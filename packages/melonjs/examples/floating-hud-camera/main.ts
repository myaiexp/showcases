// floating = true pins a renderable to the screen instead of the world
import { Application, Sprite, Text, Tween } from 'melonjs';
import { blockImage, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  // The camera's bounds default to the screen: widen them to the world or it never scrolls.
  app.viewport.setBounds(0, 0, 1600, 270);

  for (let i = 0; i < 20; i++) app.world.addChild(new Sprite(i * 80 + 40, 235, { image: blockImage(60, 30, i % 2 ? '#2f4a6e' : '#3b5b86') }), 1);
  const hero = new Sprite(100, 190, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  hero.scale(2, 2);
  hero.addAnimation('walk', [0, 1, 2, 3], 100);
  hero.setCurrentAnimation('walk');
  app.world.addChild(hero, 3);
  new Tween(hero.pos).to({ x: 1500 }, { duration: 7000, yoyo: true, repeat: Infinity }).easing(Tween.Easing.Sinusoidal.InOut).start();
  // Pass the renderable, not hero.pos.
  app.viewport.follow(hero, app.viewport.AXIS.HORIZONTAL, 0.1);

  const fixed = new Text(20, 20, { font: 'Arial', size: 20, fillStyle: '#ffd34d', textAlign: 'left', textBaseline: 'top', text: 'HUD: floating = true' });
  fixed.floating = true;
  app.world.addChild(fixed, 10);
  const worldText = new Text(400, 100, { font: 'Arial', size: 20, fillStyle: '#ff6b6b', textAlign: 'left', textBaseline: 'top', text: 'a sign in the world' });
  app.world.addChild(worldText, 10);

  toggle(stage.bar, 'HUD floating', true, (v) => (fixed.floating = v));
  stage.caption('the yellow label is floating; the red sign scrolls with the world');
});
