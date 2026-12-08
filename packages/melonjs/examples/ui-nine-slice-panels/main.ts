// NineSliceSprite: one 48x48 painted frame, stretched to panels of any size
import { Application, NineSliceSprite, Text, Tween } from 'melonjs';
import { makeCanvas } from '../../shared/art-props.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#243044' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#243044');

  // The frame: 12px corners that must not stretch, a plain middle that may.
  const [frame, g] = makeCanvas(48, 48);
  g.fillStyle = '#1b2a4a';
  g.fillRect(0, 0, 48, 48);
  g.strokeStyle = '#ffd23f';
  g.lineWidth = 4;
  g.strokeRect(2, 2, 44, 44);
  g.fillStyle = '#ffd23f';
  for (const [x, y] of [[4, 4], [32, 4], [4, 32], [32, 32]] as const) g.fillRect(x, y, 12, 12);

  // insetx / insety: the width and height of a corner left unscaled.
  const sizes: [number, number, number, number][] = [
    [30, 30, 150, 100],
    [210, 30, 400, 70],
    [30, 160, 90, 170],
    [150, 160, 220, 170],
    [390, 140, 220, 190],
  ];
  sizes.forEach(([x, y, width, height], i) => {
    const panel = new NineSliceSprite(x, y, { image: frame, width, height, insetx: 12, insety: 12, anchorPoint: { x: 0, y: 0 } });
    app.world.addChild(panel, 1);
    app.world.addChild(new Text(x + 12, y + 10, { font: 'sans-serif', size: 14, fillStyle: '#e8f1f8', textBaseline: 'top', text: `${width} x ${height}` }), 2);
    new Tween(panel.pos).to({ y: y + (i % 2 ? 10 : -10) }, { duration: 1200 + i * 200, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut }).start();

  });
  stage.caption('NineSliceSprite { insetx: 12, insety: 12 }');
});
