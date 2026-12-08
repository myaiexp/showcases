// scaleMethod: the same 320x180 test card under each way of filling its container
import { Application, Sprite, Text, timer } from 'melonjs';
import { paintGrid } from '../../shared/art-display.ts';
import { select } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

const METHODS = ['fit', 'fill-min', 'fill-max', 'flex', 'flex-width', 'flex-height', 'stretch'] as const;
type Method = (typeof METHODS)[number];

export default melonExample(import.meta.url, async (stage) => {
  // The design resolution is 320x180; scale: "auto" (in stage.settings) turns automatic scaling on.
  const app = new Application(320, 180, { ...stage.settings, scaleMethod: 'fit', backgroundColor: '#202838' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#101828');

  // A test card: a grid, a circle (it ovals under stretch) and the corners marked.
  const card = new Sprite(0, 0, { image: paintGrid(320, 180), anchorPoint: { x: 0, y: 0 } });
  app.world.addChild(card, 1);
  const info = new Text(160, 90, { font: 'monospace', size: 14, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text: '' });
  app.world.addChild(info, 5);

  const show = (m: string) => {
    const canvas = app.canvas;
    info.setText(`${m}\nrenderer ${app.renderer.width} x ${app.renderer.height}\ncanvas ${Math.round(canvas.getBoundingClientRect().width)} x ${Math.round(canvas.getBoundingClientRect().height)} css px`);
  };
  // Settings are read by the resize handler: change one and ask for a resize.
  const apply = (m: Method) => {
    app.settings.scaleMethod = m;
    app.resize();
    show(m);
  };
  show('fit');

  // The card walks through the methods on its own.
  let manual = false;
  let n = 0;
  timer.setInterval(() => {
    if (!manual) apply(METHODS[++n % METHODS.length] as Method);
  }, 1800);
  select(stage.bar, 'scaleMethod', METHODS, 'fit', (m) => {
    manual = true;
    apply(m);
  });
  stage.caption('scaleMethod: fit keeps the frame, the rest change what is visible');
});
