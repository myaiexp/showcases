// Volume and Mute: setVolume(0..1) and setMuted(boolean), read back with getVolume and getMuted
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Play the clip and drag the volume; the meter shows what getVolume() reports.' });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('beat'),
      height: stage.px(80),
      waveColor: '#9db4c0',
      progressColor: '#e8a33d',
      barWidth: 3,
      barGap: 1,
    }),
  );

  // A meter that is nothing more than the getter's answer.
  const meter = document.createElement('div');
  meter.style.cssText = 'height:14px;border-radius:7px;background:#1d2330;overflow:hidden';
  const fill = document.createElement('div');
  fill.style.cssText = 'height:100%;background:#e8a33d;transition:width 80ms';
  meter.append(fill);
  stage.pane().append(meter);
  const show = (): void => {
    fill.style.width = `${ws.getVolume() * 100}%`;
    fill.style.opacity = ws.getMuted() ? '0.25' : '1';
    stage.info(`getVolume() ${ws.getVolume().toFixed(2)}\ngetMuted()  ${ws.getMuted()}`);
  };

  const vol = stage.slider('Volume', { min: 0, max: 1, step: 0.05, value: 1, onInput: (v) => (ws.setVolume(v), show()) });
  const mute = stage.toggle('Muted', { checked: false, onChange: (m) => (ws.setMuted(m), show()) });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  void vol;
  void mute;
  show();

  stage.drift(ws, { speed: 2 });
  // In a card the volume breathes up and down, so the meter has something to show.
  stage.every(120, (i) => {
    if (!stage.preview) return;
    ws.setVolume(0.5 + 0.5 * Math.sin(i / 6));
    ws.setMuted(Math.sin(i / 20) > 0.8);
    show();
  });
  stage.say('setVolume() and setMuted()');
  return stage.dispose;
};

export default mount;
