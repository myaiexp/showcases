// registerPointerEvent only reaches renderables whose isKinematic is false
import { Application, input, Sprite, Stage, state, Text, timer, Tween } from 'melonjs';
import { blockImage } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

const COLORS = ['#4cc3ff', '#ffd34d', '#ff6b6b'];

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  state.set(state.PLAY, new Stage());
  state.change(state.PLAY, true);

  const counts = [0, 0, 0];
  const labels: Text[] = [];
  const buttons = COLORS.map((color, i) => {
    const b = new Sprite(90 + i * 150, 120, { image: blockImage(110, 80, color) });
    b.isKinematic = false; // required, or the handlers below never fire
    app.world.addChild(b, 1);
    const label = new Text(b.pos.x, 190, { font: 'Arial', size: 20, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text: 'clicks: 0' });
    app.world.addChild(label, 2);
    labels.push(label);
    return b;
  });

  const press = (i: number): void => {
    const b = buttons[i];
    if (!b) return;
    labels[i]?.setText(`clicks: ${++counts[i]!}`);
    // A small squash, so the press reads.
    const k = { s: 0.88 };
    new Tween(k)
      .to({ s: 1 }, { duration: 160 })
      .onUpdate(() => {
        b.currentTransform.identity();
        b.scale(k.s, k.s);
      })
      .start();
  };
  buttons.forEach((b, i) => {
    input.registerPointerEvent('pointerdown', b, () => press(i));
    stage.onDispose(() => input.releasePointerEvent('pointerdown', b));
  });

  // A card has no pointer: press the buttons on a timer instead.
  let n = 0;
  if (stage.preview) timer.setInterval(() => press(n++ % 3), 700);
  stage.caption('click the blocks');
});
