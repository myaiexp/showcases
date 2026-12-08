// "wheel" is one of the eight pointer event names; deltaY carries the scroll
import { Application, input, math, type Pointer, Sprite, Stage, state, Tween } from 'melonjs';
import { blockImage, heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  state.set(state.PLAY, new Stage());
  state.change(state.PLAY, true);

  for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) app.world.addChild(new Sprite(30 + c * 60, 30 + r * 52, { image: blockImage(50, 40, (r + c) % 2 ? '#2f4a6e' : '#3b5b86') }), 1);
  const hero = new Sprite(240, 135, { image: heroSheet(), framewidth: HERO_FRAME, frameheight: HERO_FRAME });
  hero.scale(2, 2);
  app.world.addChild(hero, 2);

  const onWheel = (p: Pointer): boolean => {
    app.viewport.zoom = math.clamp(app.viewport.zoom - p.deltaY * 0.001, 0.5, 3);
    return false; // consumed: the page does not scroll
  };
  input.registerPointerEvent('wheel', app.viewport, onWheel);
  stage.onDispose(() => input.releasePointerEvent('wheel', app.viewport, onWheel));

  if (stage.preview) {
    const z = { k: 1 };
    new Tween(z)
      .to({ k: 2 }, { duration: 2200, yoyo: true, repeat: Infinity })
      .easing(Tween.Easing.Sinusoidal.InOut)
      .onUpdate(() => {
        app.viewport.zoom = z.k;
      })
      .start();
  }
  stage.caption('scroll the wheel over the game to zoom');
});
