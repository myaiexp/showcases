// BasePlugin Subclass: the class route to a plugin, with onInit, subscriptions and a custom event
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type ClockEvents = { destroy: []; tick: [second: number] };
interface ClockOptions {
  every: number;
}

// BasePlugin is deprecated in 8.x in favour of definePlugin, but still works: it is what definePlugin builds on.
class ClockPlugin extends WaveSurfer.BasePlugin<ClockEvents, ClockOptions> {
  private label = document.createElement('div');
  private lastTick = -1;

  static create(options: ClockOptions): ClockPlugin {
    return new ClockPlugin(options);
  }

  // Called by registerPlugin once this.wavesurfer exists.
  protected override onInit(): void {
    const ws = this.wavesurfer!;
    this.label.style.cssText =
      'position:absolute;right:6px;top:4px;z-index:7;font:12px ui-monospace,monospace;color:#fff;background:rgba(0,0,0,0.55);padding:1px 6px;border-radius:4px;pointer-events:none';
    ws.getWrapper().append(this.label);
    // Anything pushed to subscriptions is unsubscribed by BasePlugin.destroy().
    this.subscriptions.push(
      ws.on('timeupdate', (t) => {
        this.label.textContent = t.toFixed(1);
        const slot = Math.floor(t / this.options.every);
        if (slot !== this.lastTick) {
          this.lastTick = slot;
          this.emit('tick', slot * this.options.every);
        }
      }),
    );
  }

  public override destroy(): void {
    this.label.remove();
    super.destroy();
  }
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The label in the corner is the plugin; it emits tick every 2 seconds of audio.' });
  const clock = ClockPlugin.create({ every: 2 });
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('song'),
      height: stage.px(100),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 2,
      barGap: 1,
      plugins: [clock],
    }),
  );
  let ticks = 0;
  clock.on('tick', (s) => {
    ticks++;
    stage.say(`tick at ${s} s (${ticks} so far)`);
    stage.info(`clock.on('tick', (second) => …)\nlast tick: ${s} s, ${ticks} ticks`);
  });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });

  stage.drift(ws, { speed: 4 });
  return stage.dispose;
};

export default mount;
