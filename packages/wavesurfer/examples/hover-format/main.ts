// Hover Time Format: formatTimeCallback writes the label as bars and beats, milliseconds or a percentage
import WaveSurfer from 'wavesurfer.js';
import HoverPlugin from 'wavesurfer.js/dist/plugins/hover.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { createGhost } from '../../shared/ghost.ts';

// The drum loop is 8 s long at 120 bpm: a bar every 2 s and a beat every 0.5 s.
const FORMATS: { label: string; fn: (s: number) => string }[] = [
  { label: 'bar.beat', fn: (s) => `bar ${Math.floor(s / 2) + 1}, beat ${Math.floor((s % 2) / 0.5) + 1}` },
  { label: 'seconds.cs', fn: (s) => `${s.toFixed(2)} s` },
  { label: 'percent', fn: (s) => `${Math.round((s / 8) * 100)}%` },
  { label: 'sample frame', fn: (s) => `#${Math.round(s * 22050)}` },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move over the waveform: the label is whatever formatTimeCallback returns for that second.' });
  const make = (i: number) => ({ lineColor: '#fff3c4', labelBackground: '#222', labelColor: '#fff3c4', labelSize: stage.preview ? 11 : 13, formatTimeCallback: FORMATS[i]!.fn });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('beat'),
      height: stage.px(140),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      barWidth: 2,
      barGap: 1,
      plugins: [],
    }),
  );

  let hover = ws.registerPlugin(HoverPlugin.create(make(0)));
  const use = (i: number): void => {
    hover.destroy();
    hover = ws.registerPlugin(HoverPlugin.create(make(i)));
    stage.say(`formatTimeCallback: ${FORMATS[i]!.label}`);
  };
  stage.select('Format', { options: FORMATS.map((f, i) => ({ value: i, label: f.label })), value: 0, onChange: use });
  stage.say(`formatTimeCallback: ${FORMATS[0]!.label}`);

  if (stage.preview) {
    createGhost(stage, ws.getWrapper()).wander();
    stage.every(3000, (i) => use((i + 1) % FORMATS.length));
  }
  stage.drift(ws, { speed: 0.7 });
  return stage.dispose;
};

export default mount;
