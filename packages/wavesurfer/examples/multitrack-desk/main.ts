// Multitrack Desk: four stems in four instances, kept in step by one transport
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage, type SampleName } from '../../shared/stage.ts';

const TRACKS: { name: SampleName; label: string; wave: string; progress: string }[] = [
  { name: 'beat', label: 'Drums', wave: '#5b6478', progress: '#f6ad55' },
  { name: 'melody', label: 'Melody', wave: '#4f6b78', progress: '#4fd1c5' },
  { name: 'stereo', label: 'Stereo pad', wave: '#6b5b78', progress: '#b794f4' },
  { name: 'sweep', label: 'Sweeps', wave: '#78605b', progress: '#fc8181' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click any waveform to move all four tracks. Mute or fade a stem from the desk below.' });

  // One instance per stem, stacked. All are 8 seconds long, so the time axes line up.
  const tracks = TRACKS.map((t) =>
    stage.own(
      WaveSurfer.create({
        container: stage.pane({ label: t.label }),
        url: stage.audio(t.name),
        height: stage.px(54),
        waveColor: t.wave,
        progressColor: t.progress,
        cursorColor: '#ffffff',
        barWidth: 2,
        barGap: 1,
        barRadius: 2,
      }),
    ),
  );
  const lead = tracks[0]!;
  const each = (fn: (ws: WaveSurfer) => void): void => tracks.forEach(fn);

  // A click or drag on one waveform seeks that instance; hand the same time to the others.
  tracks.forEach((ws) => ws.on('interaction', (t) => each((o) => o !== ws && o.setTime(t))));

  // While playing, the first track is the clock: pull any stem that drifts back onto it.
  lead.on('timeupdate', (t) => {
    if (!lead.isPlaying()) return;
    for (const o of tracks) if (o !== lead && Math.abs(o.getCurrentTime() - t) > 0.12) o.setTime(t);
  });
  lead.on('finish', () => each((ws) => ws.stop()));

  stage.button('Play / pause', {
    onClick: () => (lead.isPlaying() ? each((ws) => ws.pause()) : void Promise.all(tracks.map((ws) => ws.play()))),
  });
  stage.button('Stop', { onClick: () => each((ws) => ws.stop()) });
  tracks.forEach((ws, i) => {
    const label = TRACKS[i]!.label;
    stage.toggle(`Mute ${label}`, { checked: false, onChange: (m) => ws.setMuted(m) });
    stage.slider(`${label} volume`, { min: 0, max: 1, step: 0.05, value: 1, onInput: (v) => ws.setVolume(v) });
  });

  tracks.forEach((ws, i) => stage.drift(ws, { speed: 1.5 + i * 0.01 }));
  stage.say('Four stems, one transport');
  return stage.dispose;
};

export default mount;
