// gameWorldX/Y for placing things in the world, gameScreenX/Y for anything that moves the camera
import { Application, input, type Pointer, Sprite, Stage, state, timer, Tween } from 'melonjs';
import { blockImage, discImage } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const readout = stage.readout();
  app.viewport.setBounds(0, 0, 960, 270);

  // The state must be in place before registering on the viewport.
  state.set(state.PLAY, new Stage());
  state.change(state.PLAY, true);
  for (let i = 0; i < 12; i++) app.world.addChild(new Sprite(i * 80 + 40, 240, { image: blockImage(60, 30, i % 2 ? '#2f4a6e' : '#3b5b86') }), 1);

  const drop = (wx: number, wy: number, sx: number, sy: number): void => {
    app.world.addChild(new Sprite(wx, wy, { image: discImage(8, '#ffd34d') }), 3);
    if (readout) readout.textContent = `gameWorldX/Y:  ${Math.round(wx)}, ${Math.round(wy)}\ngameScreenX/Y: ${Math.round(sx)}, ${Math.round(sy)}\ncamera x: ${Math.round(app.viewport.pos.x)}`;
  };
  const onDown = (p: Pointer): void => drop(p.gameWorldX, p.gameWorldY, p.gameScreenX, p.gameScreenY);
  input.registerPointerEvent('pointerdown', app.viewport, onDown);
  stage.onDispose(() => input.releasePointerEvent('pointerdown', app.viewport, onDown));

  // The camera pans back and forth; the same click lands in a different world spot each time.
  const pan = { x: 0 };
  new Tween(pan)
    .to({ x: 480 }, { duration: 4000, yoyo: true, repeat: Infinity })
    .easing(Tween.Easing.Sinusoidal.InOut)
    .onUpdate(() => app.viewport.moveTo(pan.x, 0))
    .start();

  if (stage.preview) timer.setInterval(() => drop(pan.x + 240, 120, 240, 120), 800);
  stage.caption('click while the camera pans: markers are placed with gameWorldX');
});
