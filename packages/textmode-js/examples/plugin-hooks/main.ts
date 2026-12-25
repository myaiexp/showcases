// Plugin lifecycle hooks: a plugin records the order its hooks fire in and the sketch prints it
import { textmode, type TextmodePlugin } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The list on screen is the previous frame’s hook order, recorded by the plugin.' });

  const setupOrder: string[] = [];
  let frame: string[] = [];
  let lastFrame: string[] = [];

  // A plugin is an object with a name and a synchronous install(). Hooks are registered through
  // context.on(); the returned callbacks may not return promises, except for the setup hooks.
  const OrderPlugin: TextmodePlugin = {
    name: 'order',
    install(_t, context) {
      context.on('preSetup', async () => void setupOrder.push('preSetup'));
      context.on('postSetup', async () => void setupOrder.push('postSetup'));
      context.on('preDraw', () => {
        lastFrame = frame;
        frame = ['preDraw'];
      });
      context.on('layerPreRender', () => void frame.push('layerPreRender'));
      context.on('layerPostRender', () => void frame.push('layerPostRender'));
      context.on('layerOutput', ({ phase }) => void frame.push(`layerOutput (${phase})`));
      context.on('compositeOutput', () => void frame.push('compositeOutput'));
      context.on('postDraw', () => void frame.push('postDraw'));
    },
  };

  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [OrderPlugin] }));
  t.setup(() => void setupOrder.push('user setup()'));

  t.draw(() => {
    t.background(8, 12, 28);
    frame.push('user draw()');
    t.printAlign('left', 'top');
    const left = -Math.floor(t.grid!.cols / 2) + 1;
    const top = -Math.floor(t.grid!.rows / 2) + 1;
    t.charColor(140, 200, 255);
    if (!stage.preview) t.print(`setup: ${setupOrder.join(' > ')}`, left, top, { markup: false });
    lastFrame.forEach((name, i) => {
      // The sketch's own draw() lands between the layer hooks, where the diagram puts it.
      t.charColor(name.startsWith('user') ? 255 : 120, name.startsWith('user') ? 210 : 255, name.startsWith('user') ? 90 : 170);
      t.print(`${i + 1}. ${name}`, left, top + (stage.preview ? 0 : 2) + i, { markup: false });
    });
  });

  return stage.dispose;
};

export default mount;
