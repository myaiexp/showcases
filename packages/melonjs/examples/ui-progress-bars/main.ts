// ProgressBar: value drives it; the fill colour follows by mutating the Color you passed
import { Application, Color, ProgressBar, Tween } from 'melonjs';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#1d2433' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#1d2433');

  // A rounded bar with a percentage label and a drop shadow.
  const hp = new ProgressBar(40, 40, {
    width: 360, height: 30, min: 0, max: 100, value: 100,
    trackColor: '#0000004d', fillColor: '#c0392b', borderColor: 'black', borderWidth: 2, padding: 3, radius: 10,
    showLabel: true, labelFormat: (value) => `${Math.round(value)} HP`, fontSize: 16, labelFillStyle: 'white',
    shadowColor: '#00000080', shadowOffsetY: 3, shadowBlur: 5,
  });
  app.world.addChild(hp, 1);

  // The colour follows the value: the bar re-reads fillColor every frame, so mutate it.
  const full = new Color().parseCSS('#7fe0ff');
  const empty = new Color().parseCSS('#ff2a1e');
  const mixed = new Color();
  const shield = new ProgressBar(40, 100, {
    width: 360, height: 16, trackColor: null, borderColor: 'rgba(122, 190, 235, 0.8)', padding: 2, fillColor: mixed, // KEPT, not copied
  });
  app.world.addChild(shield, 1);

  // Directions: each grows from its own edge.
  const dirs = ['left-to-right', 'right-to-left', 'bottom-to-top', 'top-to-bottom'] as const;
  const bars = dirs.map((direction, i) => {
    const vertical = direction.includes('bottom') || direction.startsWith('top');
    const bar = new ProgressBar(40 + i * 110, 160, {
      width: vertical ? 28 : 90, height: vertical ? 150 : 28, direction, value: 1, fillColor: ['#3aa86b', '#d6a02c', '#4a86e0', '#b45fd6'][i],
      trackColor: '#00000066', radius: 6,
    });
    app.world.addChild(bar, 1);
    return bar;
  });

  // Drain and refill, setting value (it clamps; ratio reads back 0..1).
  const k = { v: 1 };
  let manual = false;
  const apply = (v: number) => {
    hp.value = v * 100;
    shield.value = v;
    mixed.copy(empty).lerp(full, v);
    for (const b of bars) b.value = v;
  };
  new Tween(k).to({ v: 0.05 }, { duration: 2600, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut }).onUpdate(() => !manual && apply(k.v)).start();

  slider(stage.bar, 'value', [0, 1, 0.01], 1, (v) => {
    manual = true;
    apply(v);
  });
  stage.caption('ProgressBar.value, fillColor, direction, showLabel');
});
