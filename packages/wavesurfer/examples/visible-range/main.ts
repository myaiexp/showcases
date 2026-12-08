// Visible Range: getRenderer().getVisibleRange() is a signal of the time window on screen
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The band shows where the visible window sits in the whole 48 seconds. Zoom and scroll move it.' });
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('song'),
      height: stage.px(90),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 2,
      barGap: 1,
      minPxPerSec: stage.preview ? 20 : 40,
      autoScroll: false,
    }),
  );

  // The whole clip as a track, with the visible window as a band on it.
  const track = document.createElement('div');
  track.style.cssText = `position:relative;height:${stage.px(24)}px;background:#1d2330;border-radius:4px;overflow:hidden`;
  const band = document.createElement('div');
  band.style.cssText = 'position:absolute;top:0;bottom:0;background:rgba(246,173,85,0.55);border:1px solid #f6ad55;box-sizing:border-box';
  track.append(band);
  stage.pane().append(track);

  const range = ws.getRenderer().getVisibleRange();
  const paint = ({ startTime, endTime }: { startTime: number; endTime: number }): void => {
    const d = ws.getDuration() || 1;
    band.style.left = `${(startTime / d) * 100}%`;
    band.style.width = `${((endTime - startTime) / d) * 100}%`;
    stage.info(`getVisibleRange().value\n{ startTime: ${startTime.toFixed(2)}, endTime: ${endTime.toFixed(2)} }`);
    stage.say(`${startTime.toFixed(1)} s to ${endTime.toFixed(1)} s on screen`);
  };
  stage.onDispose(range.subscribe(paint));
  ws.on('decode', () => paint(range.value));

  stage.slider('Zoom (px/s)', { min: 10, max: 200, step: 5, value: 40, onInput: (v) => ws.zoom(v) });
  stage.slider('Scroll to (s)', { min: 0, max: 48, step: 0.5, value: 0, onInput: (v) => ws.setScrollTime(v) });

  stage.drift(ws, { speed: 4 });
  stage.frame((now) => {
    if (stage.preview && ws.getDuration()) ws.setScrollTime(22 + 22 * Math.sin(now / 2200));
  });
  return stage.dispose;
};

export default mount;
