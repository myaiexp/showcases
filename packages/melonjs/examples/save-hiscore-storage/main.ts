// Keep what save.add() returns: it is the typed handle (save.hiscore itself reads as unknown)
import { Application, device, save, Text, timer } from 'melonjs';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  // Registers the keys once (idempotent) and loads any stored values.
  const store = save.add({ hiscore: 0, visits: 0 });
  store.visits += 1; // plain assignment is the write
  const label = new Text(240, 100, { font: 'Arial', size: 26, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text: '' });
  const note = new Text(240, 150, { font: 'Arial', size: 16, fillStyle: '#9fb4d6', textAlign: 'center', textBaseline: 'middle', text: '' });
  app.world.addChild(label, 1);
  app.world.addChild(note, 1);
  const show = (): void => {
    label.setText(`hiscore ${store.hiscore}   visits ${store.visits}`);
    note.setText(device.localStorage ? 'kept in localStorage' : 'no localStorage here: kept in memory for this session');
  };
  show();

  const score = (): void => {
    const s = Math.floor(Math.random() * 500);
    if (s > store.hiscore) store.hiscore = s; // writes through to storage
    show();
  };
  button(stage.bar, 'play a round', score);
  button(stage.bar, 'save.remove("hiscore")', () => {
    save.remove('hiscore');
    store.hiscore = 0; // set it again and it is saved again
    show();
  });
  if (stage.preview) timer.setInterval(score, 1100);
  stage.caption('a round that beats the high score saves it');
});
