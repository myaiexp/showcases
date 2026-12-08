// Analyse Decoded Data: getDecodedData() gives the AudioBuffer, read here for an RMS loudness curve
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The curve is computed from the AudioBuffer, not from anything wavesurfer.js drew.' });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('song'),
      height: stage.px(70),
      waveColor: '#8aa0c8',
      progressColor: '#8aa0c8',
      barWidth: 2,
      barGap: 1,
    }),
  );

  const H = stage.px(60);
  const canvas = document.createElement('canvas');
  canvas.width = stage.width - (stage.preview ? 12 : 32);
  canvas.height = H;
  canvas.style.cssText = `width:100%;height:${H}px;background:#161b26;border-radius:4px;display:block`;
  stage.pane().append(canvas);

  let curve: number[] = [];
  const draw = (t = 0): void => {
    const g = canvas.getContext('2d')!;
    g.clearRect(0, 0, canvas.width, H);
    const w = canvas.width / (curve.length || 1);
    curve.forEach((v, i) => {
      g.fillStyle = v > 0.5 ? '#f6ad55' : '#4fd1c5';
      const h = v * (H - 4);
      g.fillRect(i * w, H - h - 2, Math.max(1, w - 1), h);
    });
    const d = ws.getDuration();
    if (d) {
      g.fillStyle = '#fff';
      g.fillRect((t / d) * canvas.width, 0, 2, H);
    }
  };

  ws.on('decode', () => {
    const buf = ws.getDecodedData()!;
    const data = buf.getChannelData(0);
    const windows = 96;
    const size = Math.floor(data.length / windows);
    curve = Array.from({ length: windows }, (_, w) => {
      let sum = 0;
      for (let i = w * size; i < (w + 1) * size; i++) sum += data[i]! * data[i]!;
      return Math.sqrt(sum / size);
    });
    const top = Math.max(...curve);
    curve = curve.map((v) => v / top);
    const peak = data.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    stage.info(`getDecodedData(): ${buf.numberOfChannels} channel, ${buf.sampleRate} Hz, ${buf.length} samples\npeak ${peak.toFixed(2)}, loudest window ${top.toFixed(3)} RMS`);
    draw();
  });
  ws.on('timeupdate', draw);

  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.drift(ws, { speed: 4 });
  stage.say('RMS curve of the AudioBuffer');
  return stage.dispose;
};

export default mount;
