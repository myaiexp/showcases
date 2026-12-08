// State Readout: getState() signals for time, playback, volume, load phase and scroll, shown with no event handlers
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Every value on the right comes from a signal. There is not one ws.on() in this example.' });
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('sweep'),
      height: stage.px(70),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 3,
      barGap: 1,
      minPxPerSec: stage.preview ? 80 : 120,
      autoScroll: false,
    }),
  );
  const state = ws.getState();

  const table = document.createElement('div');
  table.style.cssText = `display:grid;grid-template-columns:auto 1fr;gap:${stage.preview ? 0 : 2}px 14px;font:${stage.preview ? 9 : 13}px/1.4 ui-monospace,monospace;color:#cbd3e6`;
  stage.pane().append(table);

  // One row per signal: .subscribe(fn) for changes, .value for the first paint.
  const row = <T,>(name: string, sig: { value: T; subscribe(cb: (v: T) => void): () => void }, fmt: (v: T) => string): void => {
    const key = document.createElement('span');
    key.textContent = name;
    key.style.color = '#8b93a7';
    const val = document.createElement('span');
    table.append(key, val);
    const paint = (v: T): void => {
      val.textContent = fmt(v);
    };
    paint(sig.value);
    stage.onDispose(sig.subscribe(paint));
  };
  row('currentTime', state.currentTime, (v) => `${v.toFixed(2)} s`);
  row('isPlaying', state.isPlaying, String);
  row('volume', state.volume, (v) => v.toFixed(2));
  row('muted', state.muted, String);
  row('loadPhase', state.loadPhase, String);
  row('scrollPosition', state.scrollPosition, (v) => `${v.toFixed(0)} px`);

  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.slider('Volume', { min: 0, max: 1, step: 0.05, value: 1, onInput: (v) => ws.setVolume(v) });
  stage.toggle('Muted', { checked: false, onChange: (m) => ws.setMuted(m) });
  stage.slider('Scroll (px)', { min: 0, max: 500, step: 5, value: 0, onInput: (v) => ws.setScroll(v) });

  stage.drift(ws, { speed: 1.2 });
  // A card moves the signals itself: volume breathes and the view pans.
  stage.frame((now) => {
    if (!stage.preview) return;
    ws.setVolume(0.5 + 0.5 * Math.sin(now / 900));
    ws.setMuted(Math.sin(now / 3100) > 0.7);
    ws.setScroll(150 + 150 * Math.sin(now / 1300));
  });
  return stage.dispose;
};

export default mount;
