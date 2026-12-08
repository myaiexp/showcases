// UIPanel: a column layout, a scrolling grid of buttons, and scrolling driven from code
import { Application, Text, timer, UIPanel, UITextButton } from 'melonjs';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#0e1a2b' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#0e1a2b');

  // A card that places its children: layout "column", padding from the frame, gap between.
  const menu = new UIPanel(24, 24, {
    width: 250, height: 100, fillColor: '#0a1526', borderColor: 'rgba(130, 200, 240, 0.55)', borderWidth: 2, radius: 12,
    title: 'MENU', titleFontSize: 18, layout: 'column', padding: 14, gap: 10, align: 'stretch', autoSize: true,
    shadowColor: '#00000080', shadowOffsetY: 6, shadowBlur: 10,
  });
  for (const text of ['Play', 'Options', 'Quit']) menu.addChild(new UITextButton(0, 0, { text, height: 34, hoverScale: 1.04 }));
  app.world.addChild(menu, 2);

  // A scrolling panel: a grid of 5 columns, 30 buttons, a scrollbar while it does not fit.
  const list = new UIPanel(300, 24, {
    width: 316, height: 312, fillColor: '#0a1526', borderColor: 'rgba(130, 200, 240, 0.55)', borderWidth: 2, radius: 12,
    title: 'LEVELS', titleFontSize: 18, layout: 'grid', columns: 5, gap: 8, padding: 12, scroll: 'vertical',
  });
  const buttons: UITextButton[] = [];
  for (let i = 1; i <= 30; i++) {
    const level = new UITextButton(0, 0, { text: String(i), width: 46, height: 38, enabled: i <= 18 });
    list.addChild(level);
    buttons.push(level);
  }
  app.world.addChild(list, 2);

  // Drive the scroll from code: jump to the child a few rows down, then to the top again.
  const targets = [24, 12, 3, 17];
  let i = 0;
  timer.setInterval(() => {
    list.scrollToChild(buttons[(targets[i++ % targets.length] as number) - 1] as UITextButton);
  }, 1500);

  app.world.addChild(new Text(24, 232, { font: 'sans-serif', size: 13, fillStyle: '#8aa8c4', text: 'scroll with the wheel,\ndrag, or scrollTo / scrollToChild', textBaseline: 'top' }), 2);

  slider(stage.bar, 'scroll y', [0, 400, 5], 0, (v) => list.scrollTo(0, v));
  stage.caption('UIPanel { layout, columns, scroll }');
});
