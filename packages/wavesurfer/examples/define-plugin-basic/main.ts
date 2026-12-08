// definePlugin Basics: a functional plugin that ripples where you click, using ctx.scope.listen and ctx.emit
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { createGhost } from '../../shared/ghost.ts';

interface RippleOptions {
  color: string;
}
type RippleEvents = { destroy: []; ripple: [time: number] };
interface RippleApi {
  /** Ripples at a position as if clicked there (0..1 across). */
  rippleAt(ratio: number): void;
}

// setup(ctx, options) runs when the plugin is registered. What it returns becomes the plugin's own methods.
const RipplePlugin = WaveSurfer.definePlugin<RippleOptions, RippleEvents, RippleApi>('ripple', (ctx, options) => {
  const wrapper = ctx.wavesurfer.getWrapper();

  const rippleAt = (ratio: number, y = 0.5): void => {
    const dot = document.createElement('div');
    dot.style.cssText = `position:absolute;left:${ratio * 100}%;top:${y * 100}%;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;
      border:2px solid ${options.color};pointer-events:none;z-index:6`;
    wrapper.append(dot);
    const grow = dot.animate([{ transform: 'scale(0.3)', opacity: 1 }, { transform: 'scale(4)', opacity: 0 }], { duration: 700 });
    grow.onfinish = () => dot.remove();
    ctx.scope.add(() => dot.remove()); // a ripple still running when the plugin is destroyed goes too
    ctx.emit('ripple', ratio * ctx.wavesurfer.getDuration());
  };

  // scope.listen is addEventListener plus removal when the plugin is destroyed.
  ctx.scope.listen(wrapper, 'click', (e) => {
    const r = wrapper.getBoundingClientRect();
    const m = e as MouseEvent;
    rippleAt((m.clientX - r.left) / r.width, (m.clientY - r.top) / r.height);
  });
  return { rippleAt };
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the waveform: the plugin draws the ripple and emits its own ripple event.' });
  const ripple = RipplePlugin.create({ color: '#f6ad55' });
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('beat'),
      height: stage.px(100),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 3,
      barGap: 1,
      plugins: [ripple],
    }),
  );
  ripple.on('ripple', (t) => {
    stage.say(`plugin event: ripple at ${t.toFixed(2)} s`);
    stage.info(`ripple.on('ripple', (time) => …)\ntime = ${t.toFixed(3)} s`);
  });
  stage.button('ripple.rippleAt(0.5)', { onClick: () => ripple.rippleAt(0.5) });

  if (stage.preview) {
    const ghost = createGhost(stage, ws.getWrapper());
    stage.play(async () => {
      for (let i = 0; ; i++) {
        await stage.wait(300);
        const r = ws.getWrapper().getBoundingClientRect();
        if (r.width) await ghost.tap(r.width * (0.15 + 0.7 * ((i * 0.43) % 1)), r.height * (0.3 + 0.4 * ((i * 0.29) % 1)));
        await stage.wait(500);
      }
    });
  }
  return stage.dispose;
};

export default mount;
