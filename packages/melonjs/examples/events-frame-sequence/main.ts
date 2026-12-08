// A frame draws only if something reported a change in update()
import { Application, event, Sprite, state, Text, timer, Tween } from 'melonjs';
import { discImage } from '../../shared/art-hero.ts';
import { button, toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const readout = stage.readout();
  const n = { before: 0, update: 0, after: 0, draw: 0, step: 0 };

  const handlers: [string, () => void][] = [
    [event.GAME_BEFORE_UPDATE, () => n.before++],
    [event.GAME_UPDATE, () => n.update++],
    [event.GAME_AFTER_UPDATE, () => n.after++],
    [event.GAME_BEFORE_DRAW, () => n.draw++],
    [event.WORLD_STEP, () => n.step++],
  ];
  for (const [name, fn] of handlers) (event.on as (e: string, f: () => void) => void)(name, fn);
  stage.onDispose(() => {
    for (const [name, fn] of handlers) (event.off as (e: string, f: () => void) => void)(name, fn);
  });

  const ball = new Sprite(60, 135, { image: discImage(16, '#ffd34d') });
  app.world.addChild(ball, 1);
  const tw = new Tween(ball.pos).to({ x: 420 }, { duration: 1500, yoyo: true, repeat: Infinity }).easing(Tween.Easing.Sinusoidal.InOut).start();

  // Text is updated on a timer, not every frame: changing it every frame would make every frame dirty.
  const label = new Text(240, 60, { font: 'Arial', size: 18, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text: '' });
  app.world.addChild(label, 5);
  timer.setInterval(
    () => {
      label.setText(`updates ${n.update}   draws ${n.draw}   steps ${n.step}`);
      if (readout)
        readout.textContent = `GAME_BEFORE_UPDATE ${n.before}\nGAME_UPDATE        ${n.update}  (not while paused)\nGAME_AFTER_UPDATE  ${n.after}\nWORLD_STEP         ${n.step}\nGAME_BEFORE_DRAW   ${n.draw}  (only frames that changed)`;
    },
    250,
    false,
  );
  if (stage.preview) timer.setInterval(() => (state.isPaused() ? state.resume() : state.pause()), 2500, false);

  button(stage.bar, 'state.pause()', () => state.pause());
  button(stage.bar, 'state.resume()', () => state.resume());
  toggle(stage.bar, 'ball moves (dirty frames)', true, (on) => (on ? tw.start() : tw.stop()));
  stage.caption('pausing stops GAME_UPDATE, and frames with nothing dirty are not drawn');
});
