// Event Log: a live log of what wavesurfer.js emits, from load to finish, with repeated events folded together
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const EVENTS = [
  'init', 'load', 'decode', 'ready', 'redraw', 'redrawcomplete', 'play', 'pause', 'finish', 'timeupdate',
  'seeking', 'interaction', 'click', 'dblclick', 'dragstart', 'drag', 'dragend', 'scroll', 'zoom', 'resize',
] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Play, click, drag the cursor (with dragToSeek on), zoom and scroll: each event lands here.' });
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('melody'),
      height: stage.px(70),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 3,
      barGap: 1,
      dragToSeek: true,
    }),
  );

  const log = document.createElement('div');
  log.style.cssText = `font:${stage.preview ? 9 : 12}px/1.45 ui-monospace,monospace;color:#cbd3e6;background:#161b26;border-radius:4px;padding:4px 8px;min-height:${stage.px(150)}px;overflow:hidden`;
  stage.pane().append(log);

  const lines: { name: string; text: string; n: number }[] = [];
  const max = stage.preview ? 5 : 11;
  const push = (name: string, args: unknown[]): void => {
    const text = args.map((a) => (typeof a === 'number' ? +a.toFixed(2) : String(a))).join(', ');
    const last = lines[lines.length - 1];
    if (last?.name === name) {
      last.text = text;
      last.n++;
    } else {
      lines.push({ name, text, n: 1 });
      if (lines.length > max) lines.shift();
    }
    log.textContent = lines.map((l) => `${l.name}(${l.text})${l.n > 1 ? ` ×${l.n}` : ''}`).join('\n');
    log.style.whiteSpace = 'pre';
  };
  // Every event has the same on(name, fn) shape, so one loop subscribes to all of them.
  const on = ws.on.bind(ws) as (name: string, fn: (...args: unknown[]) => void) => void;
  // A card moves the cursor with setTime, which would flood the log with timeupdate and seeking.
  const quiet = stage.preview ? ['timeupdate', 'seeking'] : [];
  for (const name of EVENTS) if (!quiet.includes(name)) on(name, (...args) => push(name, args));
  ws.on('decode', () => ws.zoom(stage.preview ? 60 : 40));

  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.slider('Zoom (px/s)', { min: 20, max: 200, step: 5, value: 40, onInput: (v) => ws.zoom(v) });

  stage.drift(ws, { speed: 2 });
  stage.every(1700, (i) => {
    if (stage.preview && ws.getDuration()) ws.zoom(i % 2 ? 90 : 50);
  });
  stage.say('ws.on(name, fn) for every event');
  return stage.dispose;
};

export default mount;
