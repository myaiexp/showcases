// new ColorLayer(name, color) is a backdrop; with a size it fills only that rectangle
import { Application, ColorLayer, Sprite, Tween } from 'melonjs';
import { blockImage, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.viewport.setBounds(0, 0, 1000, 270);

  app.world.addChild(new ColorLayer('sky', '#2a3d5c'), 0); // fills the canvas wherever the camera is

  const cave = new ColorLayer('cave', '#1b1026');
  cave.floating = false; // a place in the world, not on the screen
  cave.anchorPoint.set(0, 0); // placed by its top-left corner
  cave.pos.x = 560;
  cave.pos.y = 60;
  cave.resize(320, 160);
  app.world.addChild(cave, 1);

  for (let i = 0; i < 25; i++) app.world.addChild(new Sprite(i * 40 + 20, 235, { image: blockImage(36, 30, '#2f4a6e') }), 2);
  const hero = new Sprite(80, 190, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  hero.scale(2, 2);
  hero.addAnimation('walk', [0, 1, 2, 3], 100);
  hero.setCurrentAnimation('walk');
  app.world.addChild(hero, 3);
  new Tween(hero.pos).to({ x: 900 }, { duration: 6000, yoyo: true, repeat: Infinity }).easing(Tween.Easing.Sinusoidal.InOut).start();
  app.viewport.follow(hero, app.viewport.AXIS.HORIZONTAL, 0.1);
  stage.caption('the dark cave is a sized ColorLayer placed in the world');
});
