// visibleRatio typewriter over wrapped Text: left-aligned, so nothing slides as it types
import { Application, Text, Tween, timer } from 'melonjs';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

const LINES = [
  'CONTROLS\nArrows move, Space jumps, Esc pauses the game.',
  'The door is locked. The keeper has the key, and the keeper is asleep upstairs.',
  'A very long word: supercalifragilisticexpialidocious, wider than the box, takes a line of its own.',
];

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#14202b' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#14202b');

  // wordWrapWidth only ADDS breaks, between words: explicit newlines survive.
  const wrap = { value: 380 };
  const line = new Text(40, 60, {
    font: 'sans-serif',
    size: 24,
    fillStyle: '#e8f1f8',
    textAlign: 'left', // a centred Text aligns only the part shown, so it would slide
    textBaseline: 'top',
    wordWrapWidth: wrap.value,
    lineHeight: 1.3,
    text: LINES[0] as string,
  });
  line.visibleRatio = 0;
  app.world.addChild(line, 1);

  let current = 0;
  const type = () => {
    line.setText(LINES[current % LINES.length] as string);
    line.visibleRatio = 0;
    // The ratio is tweened, so a long line takes as long as a short one.
    new Tween(line).to({ visibleRatio: 1 }, { duration: 1800 }).start();
    current++;
  };
  type();
  timer.setInterval(type, 3200);

  slider(stage.bar, 'wordWrapWidth', [120, 560, 10], 380, (v) => {
    line.wordWrapWidth = v;
    line.setText(LINES[(current - 1) % LINES.length] as string);
  });
  stage.caption('Tween visibleRatio 0 to 1; wordWrapWidth adds breaks');
});
