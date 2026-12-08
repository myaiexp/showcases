// The key needs its bindKey first, or bindPointer throws
import { Application, event, input, Sprite, Stage, state, timer, Tween } from 'melonjs';
import { blockImage, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  state.set(state.PLAY, new Stage());
  state.change(state.PLAY, true);

  input.bindKey(input.KEY.X, 'fire', true); // locked: one bolt per press
  input.bindPointer(input.KEY.X); // the left button now presses X

  const ship = new Sprite(60, 135, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  ship.scale(3, 3);
  ship.addAnimation('idle', [4, 5], 400);
  ship.setCurrentAnimation('idle');
  app.world.addChild(ship, 1);

  const shoot = (): void => {
    if (!input.isKeyPressed('fire')) return;
    const bolt = new Sprite(ship.pos.x + 40, ship.pos.y, { image: blockImage(22, 6, '#ffd34d') });
    app.world.addChild(bolt, 2);
    new Tween(bolt.pos).to({ x: 520 }, { duration: 700 }).onComplete(() => app.world.removeChild(bolt)).start();
  };
  event.on(event.GAME_UPDATE, shoot);
  stage.onDispose(() => event.off(event.GAME_UPDATE, shoot));

  if (stage.preview) {
    timer.setInterval(() => {
      input.triggerKeyEvent(input.KEY.X, true);
      timer.setTimeout(() => input.triggerKeyEvent(input.KEY.X, false), 100);
    }, 450);
  }
  stage.caption('click the game: the left button fires, and so does X');
});
