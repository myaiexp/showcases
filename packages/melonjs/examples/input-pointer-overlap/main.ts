// Handlers consume by returning false (the DOM sense, reading backwards)
import { Application, input, Sprite, Stage, state, Text, timer } from 'melonjs';
import { blockImage } from '../../shared/art-hero.ts';
import { toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  state.set(state.PLAY, new Stage());
  state.change(state.PLAY, true);
  let consume = true;
  const log = new Text(240, 215, { font: 'Arial', size: 18, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text: 'click where they overlap' });
  app.world.addChild(log, 5);
  const lines: string[] = [];
  const say = (s: string): void => {
    lines.push(s);
    log.setText(lines.slice(-2).join('  >  '));
  };

  const low = new Sprite(190, 110, { image: blockImage(150, 110, '#4cc3ff') });
  const high = new Sprite(280, 110, { image: blockImage(150, 110, '#ff6b6b') });
  low.isKinematic = false;
  high.isKinematic = false;
  app.world.addChild(low, 1);
  app.world.addChild(high, 2); // higher z: drawn on top, and asked first

  const onLow = (): boolean | void => {
    say('blue got it');
  };
  const onHigh = (): boolean | void => {
    say('red got it');
    if (consume) return false; // handled: nothing underneath hears it
    return undefined; // anything else lets the walk go on to the block below
  };
  input.registerPointerEvent('pointerdown', low, onLow);
  input.registerPointerEvent('pointerdown', high, onHigh);
  stage.onDispose(() => {
    input.releasePointerEvent('pointerdown', low);
    input.releasePointerEvent('pointerdown', high);
  });
  toggle(stage.bar, 'red returns false (consumes)', true, (v) => (consume = v));

  if (stage.preview) {
    // The same walk, replayed: top first, and the second only if the first did not consume.
    timer.setInterval(() => {
      consume = !consume;
      onHigh();
      if (!consume) onLow();
    }, 1500);
  }
  stage.caption(stage.preview ? 'red asked first; blue only when red does not return false' : 'click the overlap, then flip the toggle');
});
