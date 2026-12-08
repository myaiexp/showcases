// A gradient fill for Text: built on the renderer, restarted per line or spread over the block
import { Application, Text, timer } from 'melonjs';
import { toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#161a2b' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161a2b');

  // The ramp is authored for one line: (0, 0) is the top-left of the label's own box.
  const ramp = app.renderer.createLinearGradient(0, 0, 0, 56);
  ramp.addColorStop(0, '#fffdf0');
  ramp.addColorStop(1, '#f0a020');
  const title = new Text(320, 80, { font: 'sans-serif', size: 52, fillStyle: ramp, textAlign: 'center', textBaseline: 'middle', text: 'GOLDEN HOUR' });
  app.world.addChild(title, 1);

  // A two-line label: by default the ramp restarts on every line.
  const cool = app.renderer.createLinearGradient(0, 0, 0, 48);
  cool.addColorStop(0, '#9ff0ff');
  cool.addColorStop(1, '#3a6cff');
  const twoLines = new Text(320, 230, {
    font: 'sans-serif',
    size: 44,
    fillStyle: cool,
    textAlign: 'center',
    textBaseline: 'middle',
    strokeStyle: '#0a0f24',
    lineWidth: 6, // the outline keeps its own colour: the ramp colours the fill only
    text: 'COLD START\nWARM FINISH',
  });
  app.world.addChild(twoLines, 1);

  // gradientPerLine: false spreads one ramp across the whole block instead.
  const setPerLine = (on: boolean) => {
    twoLines.gradientPerLine = on;
    twoLines.setText('COLD START\nWARM FINISH');
  };
  let on = true;
  toggle(stage.bar, 'gradientPerLine', true, (v) => setPerLine(v));
  // The card flips it on its own.
  timer.setInterval(() => {
    on = !on;
    setPerLine(on);
    stage.caption(`gradientPerLine: ${on}`);
  }, 1800);
  stage.caption('fillStyle: renderer.createLinearGradient()');
});
