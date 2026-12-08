// Signal Driven Controls: a transport whose label, enabled state, scrubber and time text all come from state signals
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const fmt = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The button never touches the label itself: it only calls playPause(), and the signals do the rest.' });
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('song'),
      height: stage.px(70),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 2,
      barGap: 1,
    }),
  );
  const s = ws.getState();

  // Our own transport (not the stage's controls), so it also shows in a card.
  const bar = document.createElement('div');
  bar.style.cssText = `display:flex;align-items:center;gap:10px;font:${stage.preview ? 10 : 14}px ui-monospace,monospace;color:#e8e6df`;
  const play = document.createElement('button');
  play.style.cssText = `min-width:${stage.preview ? 54 : 80}px;padding:4px 8px;border-radius:6px;border:1px solid #4a5370;background:#252c3d;color:inherit;font:inherit`;
  const scrub = document.createElement('input');
  scrub.type = 'range';
  scrub.min = '0';
  scrub.max = '1';
  scrub.step = '0.001';
  scrub.style.cssText = 'flex:1;min-width:0';
  const time = document.createElement('span');
  bar.append(play, scrub, time);
  stage.pane().append(bar);

  play.addEventListener('click', () => void ws.playPause(), { signal: stage.signal });
  scrub.addEventListener('input', () => ws.seekTo(Number(scrub.value)), { signal: stage.signal });

  // Each piece subscribes to exactly the signals it shows.
  const paintPlay = (): void => {
    play.disabled = !s.canPlay.value;
    play.textContent = !s.canPlay.value ? 'Loading' : s.isPlaying.value ? 'Pause' : 'Play';
  };
  const paintTime = (): void => {
    scrub.disabled = !s.canPlay.value;
    scrub.value = String(s.progressPercent.value);
    time.textContent = `${fmt(s.currentTime.value)} / ${fmt(s.duration.value)}`;
  };
  for (const sig of [s.canPlay, s.isPlaying]) stage.onDispose(sig.subscribe(paintPlay));
  for (const sig of [s.currentTime, s.duration, s.canPlay]) stage.onDispose(sig.subscribe(paintTime));
  paintPlay();
  paintTime();

  stage.drift(ws, { speed: 5 });
  stage.say('label, scrubber and time are signals');
  return stage.dispose;
};

export default mount;
