// The application skips the draw pass while nothing reports itself dirty
import { Application, event, Sprite, timer } from 'melonjs';
import { crateImage } from '../../shared/art-hero.ts';
import { toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const readout = stage.readout();
  let draws = 0;
  let updates = 0;
  let always = false;

  class Still extends Sprite {
    override update(dt: number): boolean {
      updates++;
      const changed = super.update(dt); // false: nothing about this crate changes
      return always ? true : changed;
    }
  }
  app.world.addChild(new Still(240, 135, { image: crateImage(90) }), 1);

  const onDraw = (): void => {
    draws++;
  };
  event.on(event.GAME_BEFORE_DRAW, onDraw);
  stage.onDispose(() => event.off(event.GAME_BEFORE_DRAW, onDraw));

  timer.setInterval(
    () => {
      if (readout) readout.textContent = `last second:  updates ${updates}   draw passes ${draws}\nupdate returns true always: ${always}`;
      updates = 0;
      draws = 0;
    },
    1000,
    false,
  );
  toggle(stage.bar, 'update() returns true every frame', false, (v) => (always = v));
  if (stage.preview) timer.setInterval(() => (always = !always), 2500, false);
  stage.caption('a still crate: draw passes follow what update() returns');
});
