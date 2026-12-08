// Derived Signals: progress, progressPercent, canPlay, isReady and isPaused, computed from the base signals
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'progress is seconds here (an alias of currentTime); progressPercent is the 0 to 1 fraction.' });
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('melody'),
      height: stage.px(70),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 3,
      barGap: 1,
    }),
  );
  const s = ws.getState();

  const box = document.createElement('div');
  box.style.cssText = `display:grid;grid-template-columns:auto 1fr auto;gap:${stage.preview ? 1 : 4}px 10px;align-items:center;font:${stage.preview ? 9 : 12}px ui-monospace,monospace;color:#cbd3e6`;
  stage.pane().append(box);

  /** A labelled meter that follows a signal; `frac` maps the value to 0..1. */
  const meter = <T,>(name: string, sig: { value: T; subscribe(cb: (v: T) => void): () => void }, frac: (v: T) => number, text: (v: T) => string): void => {
    const label = document.createElement('span');
    label.textContent = name;
    const track = document.createElement('div');
    track.style.cssText = 'height:8px;background:#1d2330;border-radius:4px;overflow:hidden';
    const fill = document.createElement('div');
    fill.style.cssText = 'height:100%;background:#4fd1c5';
    track.append(fill);
    const out = document.createElement('span');
    out.style.minWidth = stage.preview ? '34px' : '60px';
    box.append(label, track, out);
    const paint = (v: T): void => {
      fill.style.width = `${Math.max(0, Math.min(1, frac(v))) * 100}%`;
      out.textContent = text(v);
    };
    paint(sig.value);
    stage.onDispose(sig.subscribe(paint));
  };
  const flag = (v: boolean): number => (v ? 1 : 0);
  meter('progress', s.progress, (v) => v / (ws.getDuration() || 1), (v) => `${v.toFixed(1)} s`);
  meter('progressPercent', s.progressPercent, (v) => v, (v) => v.toFixed(2));
  meter('canPlay', s.canPlay, flag, String);
  meter('isReady', s.isReady, flag, String);
  meter('isPaused', s.isPaused, flag, String);

  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.button('Reload', { onClick: () => void ws.load(stage.audio('melody')).catch(() => undefined) });

  stage.drift(ws, { speed: 1.5 });
  stage.say('computed signals follow the base ones');
  return stage.dispose;
};

export default mount;
