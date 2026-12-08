// timer.setInterval / setTimeout are pause-aware and die with the app, unlike window timers
import { Application, math, Sprite, timer, Tween } from 'melonjs';
import { COIN_FRAME, coinSheet } from '../../shared/art-hero.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const sheet = coinSheet();

  const spawn = (): void => {
    const coin = new Sprite(math.random(30, 450), 20, { image: sheet, framewidth: COIN_FRAME, frameheight: COIN_FRAME });
    coin.addAnimation('spin', [0, 1, 2, 3, 4, 5], 80);
    coin.setCurrentAnimation('spin');
    coin.scale(1.5, 1.5);
    app.world.addChild(coin, 1);
    new Tween(coin.pos).to({ y: 250 }, { duration: 1500 }).easing(Tween.Easing.Bounce.Out).start();
    // Remove it later; removeChild is deferred, so it is safe wherever it is called from.
    timer.setTimeout(() => app.world.removeChild(coin), 2600);
  };

  let id = timer.setInterval(spawn, 450);
  slider(stage.bar, 'spawn every (ms)', [150, 1200, 50], 450, (ms) => {
    timer.clearInterval(id); // stop the old interval before starting another
    id = timer.setInterval(spawn, ms);
  });
  stage.caption('setInterval spawns, setTimeout removes, clearInterval changes the rate');
});
