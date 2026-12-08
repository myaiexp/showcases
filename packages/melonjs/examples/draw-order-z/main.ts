// The z argument of addChild is the draw order; depth set later does not re-sort
import { Application, Sprite, Text, Tween } from 'melonjs';
import { blockImage } from '../../shared/art-hero.ts';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  // The frame clears to the renderer's own colour; backgroundColor above only tints the letterbox.
  app.renderer.backgroundColor.parseCSS('#161c28');

  const block = (x: number, color: string): Sprite => new Sprite(x, 135, { image: blockImage(130, 130, color) });
  const red = block(190, '#ff6b6b');
  const yellow = block(240, '#ffd34d');
  const blue = block(290, '#4cc3ff');

  // The second argument is the draw order, and it is the only form that sticks:
  // blue (2) is over yellow (1), red (3) is over both, whatever order they were added in.
  app.world.addChild(yellow, 1);
  app.world.addChild(blue, 2);
  app.world.addChild(red, 3);

  for (const [s, label] of [[red, 'z 3'], [yellow, 'z 1'], [blue, 'z 2']] as const) {
    const t = new Text(s.pos.x, 135, { font: 'Arial', size: 22, fillStyle: '#10151f', textAlign: 'center', textBaseline: 'middle', text: label });
    app.world.addChild(t, 10);
  }

  // Sway the blocks sideways so the overlap is visible without any input.
  for (const [s, dx] of [[red, 60], [yellow, 0], [blue, -60]] as const) {
    new Tween(s.pos).to({ x: s.pos.x + dx }, { duration: 1600, yoyo: true, repeat: Infinity }).easing(Tween.Easing.Sinusoidal.InOut).start();
  }

  button(stage.bar, 'red.depth = 0 (no re-sort)', () => {
    red.depth = 0; // pos.z changes, but nothing sorts the container until it next adds a child
  });
  button(stage.bar, 'world.sort()', () => app.world.sort());
  button(stage.bar, 'moveToTop(yellow)', () => app.world.moveToTop(yellow));
  stage.caption('z comes from addChild(child, z); depth = n alone is not enough');
});
