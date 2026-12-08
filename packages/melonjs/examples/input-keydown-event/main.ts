// event.KEYDOWN cannot be missed between frames, and it reports unbound keys too
import { Application, event, input, Text, timer } from 'melonjs';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  input.bindKey(input.KEY.ENTER, 'start'); // bound: the handler gets 'start'
  // KEY.Q is left unbound: the handler still hears it, with action undefined.

  const title = new Text(240, 90, { font: 'Arial', size: 34, fillStyle: '#ffd34d', textAlign: 'center', textBaseline: 'middle', text: 'PRESS ANY KEY' });
  const info = new Text(240, 160, { font: 'Arial', size: 20, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text: 'waiting...' });
  app.world.addChild(title, 1);
  app.world.addChild(info, 1);

  let presses = 0;
  const onKey = (action: string | undefined, keyCode: number, edge: boolean): void => {
    if (!edge) return; // KEYDOWN repeats while held: edge is true on the first one only
    presses++;
    info.setText(`#${presses}  keyCode ${keyCode}  action ${action ?? 'undefined (unbound)'}`);
    if (action === 'start') title.setText('STARTING...');
  };
  event.on(event.KEYDOWN, onKey);
  // It does not remove itself.
  stage.onDispose(() => event.off(event.KEYDOWN, onKey));

  if (stage.preview) {
    const keys = [input.KEY.Q, input.KEY.ENTER, input.KEY.Q];
    let i = 0;
    timer.setInterval(() => {
      const k = keys[i++ % keys.length] ?? input.KEY.Q;
      title.setText('PRESS ANY KEY');
      input.triggerKeyEvent(k, true);
      timer.setTimeout(() => input.triggerKeyEvent(k, false), 120);
    }, 1200);
  }
  stage.caption('click the game and press any key; Enter is bound to "start"');
});
