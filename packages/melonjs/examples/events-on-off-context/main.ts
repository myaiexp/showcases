// off() matches on the handler AND the context: on(E, fn, ctx) then off(E, fn) removes nothing
import { Application, event, Text, timer } from 'melonjs';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  const counts = { ctx: 0, returned: 0, once: 0, plain: 0 };
  const owner = {
    tickCtx(): void {
      counts.ctx++;
    },
  };
  const plain = (): void => {
    counts.plain++;
  };
  event.on(event.GAME_UPDATE, owner.tickCtx, owner); // handler + context
  const unsubscribe = event.on(event.GAME_UPDATE, () => counts.returned++); // keeps its own off()
  event.once(event.GAME_UPDATE, () => counts.once++); // removes itself after one call
  event.on(event.GAME_UPDATE, plain);
  stage.onDispose(() => {
    event.off(event.GAME_UPDATE, owner.tickCtx, owner);
    event.off(event.GAME_UPDATE, plain);
    unsubscribe();
  });

  const label = new Text(240, 110, { font: 'Arial', size: 18, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text: '' });
  app.world.addChild(label, 1);
  const show = (): void => {
    label.setText(`context handler: ${counts.ctx}   returned off: ${counts.returned}   once: ${counts.once}   plain: ${counts.plain}`);
  };
  timer.setInterval(show, 100);

  const wrong = (): void => event.off(event.GAME_UPDATE, owner.tickCtx); // no context: matches nothing
  const right = (): void => event.off(event.GAME_UPDATE, owner.tickCtx, owner);
  button(stage.bar, 'off(fn) (no context: nothing happens)', wrong);
  button(stage.bar, 'off(fn, ctx)', right);
  button(stage.bar, 'unsubscribe()', unsubscribe);
  button(stage.bar, 'off(plain)', () => event.off(event.GAME_UPDATE, plain));
  if (stage.preview) {
    timer.setTimeout(wrong, 1000);
    timer.setTimeout(right, 2000);
    timer.setTimeout(unsubscribe, 3000);
    timer.setTimeout(() => event.off(event.GAME_UPDATE, plain), 4000);
  }
  stage.caption('once removes itself after one call; the others run every frame until removed');
});
