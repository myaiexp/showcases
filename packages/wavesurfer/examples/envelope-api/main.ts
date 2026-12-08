// Envelope API: addPoint, removePoint, setPoints, getPoints and getCurrentVolume without touching the mouse
import WaveSurfer from 'wavesurfer.js';
import EnvelopePlugin, { type EnvelopePoint } from 'wavesurfer.js/dist/plugins/envelope.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const PRESETS: Record<string, EnvelopePoint[]> = {
  swell: [{ time: 0, volume: 0 }, { time: 4, volume: 1 }, { time: 8, volume: 0 }],
  pulse: [0, 1, 2, 3, 4, 5, 6, 7].map((t) => ({ time: t + 0.5, volume: t % 2 ? 0.15 : 1 })),
  duck: [{ time: 0.5, volume: 1 }, { time: 2.5, volume: 1 }, { time: 3, volume: 0.15 }, { time: 5, volume: 0.15 }, { time: 5.5, volume: 1 }],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Every button is one method call on the plugin. The readout is getPoints() and getCurrentVolume().' });
  const envelope = EnvelopePlugin.create({ lineColor: '#c77dff', lineWidth: '3', dragPointFill: '#f5e9ff', dragPointStroke: '#c77dff' });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('beat'),
      height: stage.px(140),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      cursorColor: '#fff3c4',
      barWidth: 2,
      barGap: 1,
      plugins: [envelope],
    }),
  );

  const show = (what: string): void => {
    stage.say(what);
    const pts = envelope.getPoints();
    stage.info(`${what}\ngetCurrentVolume() = ${envelope.getCurrentVolume()}\ngetPoints() = ${pts.length} points\n${pts.map((p) => `  ${p.time.toFixed(2)}s  ${p.volume.toFixed(2)}`).join('\n')}`);
  };
  const preset = (name: string): void => {
    envelope.setPoints(PRESETS[name]!.map((p) => ({ ...p })));
    show(`setPoints(${name})`);
  };
  const addAtPlayhead = (): void => {
    envelope.addPoint({ time: ws.getCurrentTime(), volume: 0.5 });
    show('addPoint at the playhead');
  };
  const removeLast = (): void => {
    const pts = envelope.getPoints();
    const last = pts[pts.length - 1];
    if (last) envelope.removePoint(last);
    show('removePoint(last)');
  };

  ws.on('decode', () => preset('swell'));
  envelope.on('volume-change', (v) => stage.preview && stage.say(`getCurrentVolume() = ${v}`));
  stage.select('setPoints', { options: Object.keys(PRESETS).map((k) => ({ value: k, label: k })), value: 'swell', onChange: preset });
  stage.button('addPoint', { onClick: addAtPlayhead });
  stage.button('removePoint', { onClick: removeLast });
  stage.slider('setVolume', { min: 0, max: 1, step: 0.05, value: 1, onInput: (v) => envelope.setVolume(v) });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });

  if (stage.preview) {
    const names = Object.keys(PRESETS);
    stage.every(2800, (i) => preset(names[i % names.length]!));
  }
  stage.drift(ws);
  return stage.dispose;
};

export default mount;
