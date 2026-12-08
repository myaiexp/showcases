// A frame can carry its own delay as { name, delay } in place of a bare index
import { Application, Sprite, timer } from 'melonjs';
import { COIN_FRAME, coinSheet } from '../../shared/art-hero.ts';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const readout = stage.readout();

  const coin = new Sprite(240, 135, { image: coinSheet(), framewidth: COIN_FRAME, frameheight: COIN_FRAME });
  // Frame 0 (face-on) holds for 700 ms, frame 3 (edge-on) is a blink, the rest take 90 ms.
  coin.addAnimation('spin', [
    { name: 0, delay: 700 },
    { name: 1, delay: 90 },
    { name: 2, delay: 90 },
    { name: 3, delay: 50 },
    { name: 4, delay: 90 },
    { name: 5, delay: 90 },
  ]);
  coin.setCurrentAnimation('spin');
  coin.scale(8, 8);
  app.world.addChild(coin, 1);

  timer.setInterval(() => {
    if (readout) readout.textContent = `current frame: ${coin.getCurrentAnimationFrame()}`;
  }, 100);
  button(stage.bar, 'pause()', () => coin.pause());
  button(stage.bar, 'play()', () => coin.play());
  button(stage.bar, 'stop() (rewind)', () => coin.stop());
  button(stage.bar, 'setAnimationFrame(3)', () => coin.setAnimationFrame(3));
  stage.caption('{ name, delay } frames: the face-on frame lingers');
});
