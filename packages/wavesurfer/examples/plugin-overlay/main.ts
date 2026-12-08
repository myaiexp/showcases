// Overlay Plugin: a definePlugin plugin that draws a glowing comet on a canvas over the waveform, redrawn on timeupdate
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type CometEvents = { destroy: [] };

const CometPlugin = WaveSurfer.definePlugin<{ color: string; tail: number }, CometEvents, Record<string, never>>('comet', (ctx, options) => {
  const ws = ctx.wavesurfer;
  const wrapper = ws.getWrapper();
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:6;pointer-events:none';
  wrapper.append(canvas);
  ctx.scope.add(() => canvas.remove());

  // Loudness around a moment, read straight from the decoded samples.
  const loudness = (t: number): number => {
    const buf = ws.getDecodedData();
    if (!buf) return 0;
    const data = buf.getChannelData(0);
    const at = Math.floor(t * buf.sampleRate);
    let peak = 0;
    for (let i = Math.max(0, at - 200); i < Math.min(data.length, at + 200); i++) peak = Math.max(peak, Math.abs(data[i]!));
    return peak;
  };

  const draw = (t: number): void => {
    const d = ws.getDuration();
    if (!d) return;
    canvas.width = wrapper.clientWidth;
    canvas.height = wrapper.clientHeight;
    const g = canvas.getContext('2d')!;
    const x = (t / d) * canvas.width;
    const tail = options.tail;
    const trail = g.createLinearGradient(x - tail, 0, x, 0);
    trail.addColorStop(0, 'rgba(0,0,0,0)');
    trail.addColorStop(1, options.color);
    g.globalAlpha = 0.45;
    g.fillStyle = trail;
    g.fillRect(x - tail, 0, tail, canvas.height);
    g.globalAlpha = 1;
    g.shadowColor = options.color;
    g.shadowBlur = 16;
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(x, canvas.height / 2, 3 + loudness(t) * 14, 0, Math.PI * 2);
    g.fill();
  };
  ctx.scope.add(ws.on('timeupdate', draw));
  return {};
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The plugin owns a canvas on top of the waveform; its size follows the loudness under the cursor.' });
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('beat'),
      height: stage.px(110),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      cursorWidth: 0,
      barWidth: 3,
      barGap: 1,
      plugins: [CometPlugin.create({ color: '#f6ad55', tail: stage.px(120) })],
    }),
  );
  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.drift(ws, { speed: 1.5 });
  stage.say('definePlugin: comet drawn on timeupdate');
  return stage.dispose;
};

export default mount;
