// A Container is a group: child positions are relative to it
import { Application, Container, Sprite, Tween } from 'melonjs';
import { coinSheet, COIN_FRAME, crateImage, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  // The frame clears to the renderer's own colour; backgroundColor above only tints the letterbox.
  app.renderer.backgroundColor.parseCSS('#161c28');

  // Give the group a size of its own: its bounds do not follow its children by themselves.
  // A Container anchors at (0, 0), so x and y are its top-left corner.
  const group = new Container(40, 60, 160, 120);
  const hero = new Sprite(40, 60, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  hero.scale(2, 2);
  const crate = new Sprite(110, 70, { image: crateImage(36) });
  const coin = new Sprite(80, 20, { image: coinSheet(), framewidth: COIN_FRAME, frameheight: COIN_FRAME });
  coin.addAnimation('spin', [0, 1, 2, 3, 4, 5], 90);
  coin.setCurrentAnimation('spin');
  // These coordinates are inside the group, not the screen.
  group.addChild(hero, 1);
  group.addChild(crate, 2);
  group.addChild(coin, 3);
  app.world.addChild(group, 1);

  // One tween on the group moves all three, and its alpha multiplies into each child.
  new Tween(group.pos).to({ x: 280 }, { duration: 2200, yoyo: true, repeat: Infinity }).easing(Tween.Easing.Quadratic.InOut).start();
  const fade = { a: 1 };
  new Tween(fade)
    .to({ a: 0.3 }, { duration: 1100, yoyo: true, repeat: Infinity })
    .onUpdate(() => {
      group.alpha = fade.a;
    })
    .start();
  stage.caption('one Container, three children: the tween moves and fades the group');
});
