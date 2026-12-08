// pointerenter / pointerleave follow one pointer per region
import { Application, input, Sprite, Stage, state, timer } from 'melonjs';
import { blockImage } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  state.set(state.PLAY, new Stage());
  state.change(state.PLAY, true);
  const readout = stage.readout();

  const tiles: Sprite[] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 5; c++) {
      const t = new Sprite(60 + c * 90, 40 + r * 70, { image: blockImage(80, 60, '#ffffff') });
      t.setTint('#34456a');
      t.isKinematic = false;
      const light = (on: boolean): void => {
        t.setTint(on ? '#ffd34d' : '#34456a');
      };
      input.registerPointerEvent('pointerenter', t, () => light(true));
      input.registerPointerEvent('pointerleave', t, () => light(false));
      input.registerPointerEvent('pointermove', t, (p) => {
        if (readout) readout.textContent = `tile ${r},${c}  pointer ${Math.round(p.gameWorldX)}, ${Math.round(p.gameWorldY)}`;
      });
      stage.onDispose(() => ['pointerenter', 'pointerleave', 'pointermove'].forEach((e) => input.releasePointerEvent(e, t)));
      app.world.addChild(t, 1);
      tiles.push(t);
    }
  }
  // Cards: a ghost pointer walks the tiles and lights each in turn.
  let i = 0;
  if (stage.preview) {
    timer.setInterval(() => {
      tiles.forEach((t, k) => t.setTint(k === i % tiles.length ? '#ffd34d' : '#34456a'));
      i++;
    }, 220);
  }
  stage.caption('move the pointer over the tiles');
});
