// bindKey(code, action, true) locks the action until the key is released
import { Application, event, input, Sprite, Text, timer } from 'melonjs';
import { blockImage } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const n = { jump: 0, fire: 0 };

  input.bindKey(input.KEY.SPACE, 'jump', true); // locked: true once per press
  input.bindKey(input.KEY.X, 'fire'); // unlocked: true on every poll while held

  const lamp = (x: number, color: string): Sprite => {
    const s = new Sprite(x, 100, { image: blockImage(120, 90, color) });
    app.world.addChild(s, 1);
    return s;
  };
  const jumpLamp = lamp(130, '#4cc3ff');
  const fireLamp = lamp(350, '#ff6b6b');
  const text = (x: number, y: number, t: string): Text => {
    const label = new Text(x, y, { font: 'Arial', size: 20, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text: t });
    app.world.addChild(label, 2);
    return label;
  };
  text(130, 30, 'jump: locked (Space)');
  text(350, 30, 'fire: unlocked (X)');
  const jumpCount = text(130, 170, '0');
  const fireCount = text(350, 170, '0');

  // Poll once per frame, on the engine's own update event.
  const poll = (): void => {
    const j = input.isKeyPressed('jump');
    const f = input.isKeyPressed('fire');
    if (j) jumpCount.setText(String(++n.jump));
    if (f) fireCount.setText(String(++n.fire));
    jumpLamp.alpha = j ? 1 : 0.25;
    fireLamp.alpha = f ? 1 : 0.25;
  };
  event.on(event.GAME_UPDATE, poll);
  stage.onDispose(() => event.off(event.GAME_UPDATE, poll));

  if (stage.preview) {
    // Hold both keys for 600 ms at a time.
    timer.setInterval(() => {
      input.triggerKeyEvent(input.KEY.SPACE, true);
      input.triggerKeyEvent(input.KEY.X, true);
      timer.setTimeout(() => {
        input.triggerKeyEvent(input.KEY.SPACE, false);
        input.triggerKeyEvent(input.KEY.X, false);
      }, 600);
    }, 1400);
  }
  stage.caption('hold Space and X: the locked jump counts once, the fire counts every frame');
});
