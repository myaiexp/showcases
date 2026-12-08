// Region handlers stop at the region's edge; the global pointer events do not
import { Application, event, input, type Pointer, Sprite, Stage, state, Tween } from 'melonjs';
import { discImage } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  state.set(state.PLAY, new Stage());
  state.change(state.PLAY, true);

  const handle = new Sprite(240, 135, { image: discImage(26, '#ffd34d') });
  handle.isKinematic = false;
  app.world.addChild(handle, 1);

  let dragging = false;
  const follow = (p: Pointer): void => {
    // Screen coordinates: right for anything that is not tied to a moving camera.
    if (dragging) handle.setPosition(p.gameScreenX, p.gameScreenY);
  };
  const drop = (): void => {
    dragging = false;
    handle.setTint('#ffffff');
  };
  input.registerPointerEvent('pointerdown', handle, () => {
    dragging = true;
    handle.setTint('#ff8000');
    return false;
  });
  event.on(event.POINTERMOVE, follow);
  event.on(event.POINTERUP, drop); // heard anywhere, even outside the window
  event.on(event.POINTERCANCEL, drop); // a touch the browser turned into a scroll
  stage.onDispose(() => {
    input.releasePointerEvent('pointerdown', handle);
    event.off(event.POINTERMOVE, follow);
    event.off(event.POINTERUP, drop);
    event.off(event.POINTERCANCEL, drop);
  });

  if (stage.preview) new Tween(handle.pos).to({ x: 380, y: 90 }, { duration: 1500, yoyo: true, repeat: Infinity }).easing(Tween.Easing.Sinusoidal.InOut).start();
  stage.caption('drag the disc; keep dragging past its edge and release anywhere');
});
