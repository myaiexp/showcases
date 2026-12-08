// Playback Rate and Pitch: setPlaybackRate(rate, preservePitch) on a rising-and-falling sweep
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'With preserve pitch off, slowing the clip lowers its pitch like a tape machine.' });
  let keep = true;
  let rate = 1;

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('sweep'),
      height: stage.px(100),
      waveColor: '#9db4c0',
      progressColor: '#b46cff',
      barWidth: 3,
      barGap: 1,
      barRadius: 2,
    }),
  );

  const apply = (r: number): void => {
    rate = r;
    ws.setPlaybackRate(rate, keep);
    stage.info(`setPlaybackRate(${rate.toFixed(2)}, ${keep})\ngetPlaybackRate() ${ws.getPlaybackRate().toFixed(2)}`);
  };
  stage.slider('Rate', { min: 0.25, max: 2, step: 0.05, value: 1, onInput: apply });
  stage.toggle('Preserve pitch', { checked: true, onChange: (k) => ((keep = k), apply(rate)) });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });

  // A card plays nothing, so the cursor is moved at the same speed the rate says.
  if (stage.preview) {
    let t = 0;
    stage.frame((now, dt) => {
      const d = ws.getDuration();
      if (!d) return;
      const r = 1.1 + 0.9 * Math.sin(now / 1500);
      ws.setPlaybackRate(r, keep);
      t = (t + dt * r * 2) % d;
      ws.setTime(t);
      stage.say(`setPlaybackRate(${r.toFixed(2)}, true)`);
    });
  }
  return stage.dispose;
};

export default mount;
