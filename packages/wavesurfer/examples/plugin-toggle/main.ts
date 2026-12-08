// Register at Runtime: registerPlugin adds a plugin to a live instance, unregisterPlugin destroys it
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type GridEvents = { destroy: [] };

// A plugin that lays a one-second grid over the waveform, and removes it with the scope on destroy.
const GridPlugin = WaveSurfer.definePlugin<{ color: string }, GridEvents, Record<string, never>>('grid', (ctx, options) => {
  const grid = document.createElement('div');
  grid.style.cssText = 'position:absolute;inset:0;z-index:6;pointer-events:none';
  ctx.wavesurfer.getWrapper().append(grid);
  ctx.scope.add(() => grid.remove());

  const draw = (): void => {
    const d = ctx.wavesurfer.getDuration();
    if (!d) return;
    grid.style.backgroundImage = `linear-gradient(to right, ${options.color} 1px, transparent 1px)`;
    grid.style.backgroundSize = `${100 / d}% 100%`;
  };
  draw();
  ctx.scope.add(ctx.wavesurfer.on('decode', draw));
  return {};
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each press adds or removes the plugin on the running instance.' });
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('beat'),
      height: stage.px(100),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 3,
      barGap: 1,
    }),
  );

  let grid: InstanceType<typeof GridPlugin> | null = null;
  const toggle = (): void => {
    if (grid) {
      ws.unregisterPlugin(grid); // destroys it: its scope removes the overlay
      grid = null;
    } else {
      grid = ws.registerPlugin(GridPlugin.create({ color: 'rgba(255,255,255,0.35)' }));
    }
    stage.say(grid ? 'registerPlugin(grid)' : 'unregisterPlugin(grid)');
    stage.info(`getActivePlugins().length = ${ws.getActivePlugins().length}`);
  };
  stage.button('Register / unregister', { onClick: toggle });
  stage.info('getActivePlugins().length = 0');

  stage.drift(ws, { speed: 1.5 });
  stage.every(1800, () => {
    if (stage.preview) toggle();
  });
  return stage.dispose;
};

export default mount;
