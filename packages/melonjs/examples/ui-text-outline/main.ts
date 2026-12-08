// Text outlines: behind or over the glyphs, with round, bevel and miter corners
import { Application, Text, Tween } from 'melonjs';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#3b6ea5' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#3b6ea5');

  // One style, varied one setting at a time. Half of lineWidth shows, so ask for twice what you want.
  const style = { font: 'sans-serif', size: 44, fillStyle: '#ffd23f', strokeStyle: '#1b1b1b', lineWidth: 10, textAlign: 'center', textBaseline: 'middle' } as const;
  const rows: [string, object][] = [
    ['BEHIND (default)', {}],
    ['OVER: paintOrder fill', { paintOrder: 'fill' }],
    ['MITER spikes', { lineJoin: 'miter' }],
    ['MITER limit 3', { lineJoin: 'miter', miterLimit: 3 }],
    ['BEVEL', { lineJoin: 'bevel' }],
  ];
  const texts = rows.map(([text]) => text);
  const labels = rows.map(([text, extra], i) => {
    const label = new Text(320, 38 + i * 58, { ...style, size: 40, ...extra, text });
    app.world.addChild(label, i);
    return label;
  });

  // Nudge each row sideways so the card is alive.
  labels.forEach((label, i) => {
    new Tween(label.pos)
      .to({ x: 340 }, { duration: 1400 + i * 160, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut })
      .start();
  });

  // lineWidth is read when the label bakes: setText re-bakes it.
  slider(stage.bar, 'lineWidth', [0, 24, 1], 10, (v) => {
    labels.forEach((label, i) => {
      label.lineWidth = v;
      label.setText(texts[i] as string);
    });
  });
  stage.caption('Text { paintOrder, lineJoin, miterLimit }');
});
