// Phrase Finder: reads the decoded samples, finds the silences between phrases and labels each phrase as a region
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin, { type Region } from 'wavesurfer.js/dist/plugins/regions.esm.js';
import TimelinePlugin from 'wavesurfer.js/dist/plugins/timeline.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

interface Phrase {
  start: number;
  end: number;
}

/**
 * Loudness in 10 ms windows, then runs of loud windows. A window is loud when its RMS passes
 * `threshold` of the loudest window; a silence has to last `minGap` seconds to split two phrases.
 */
function findPhrases(data: Float32Array, rate: number, threshold: number, minGap: number): Phrase[] {
  const win = Math.round(rate * 0.01);
  const rms: number[] = [];
  for (let i = 0; i + win <= data.length; i += win) {
    let sum = 0;
    for (let k = i; k < i + win; k++) sum += data[k]! * data[k]!;
    rms.push(Math.sqrt(sum / win));
  }
  const limit = Math.max(...rms) * threshold;
  const phrases: Phrase[] = [];
  let open: Phrase | null = null;
  let quiet = 0;
  rms.forEach((v, i) => {
    const t = i * 0.01;
    if (v > limit) {
      if (!open) phrases.push((open = { start: t, end: t }));
      open.end = t + 0.01;
      quiet = 0;
    } else if (open && (quiet += 0.01) >= minGap) {
      open = null;
    }
  });
  return phrases.filter((p) => p.end - p.start > 0.2);
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a phrase to play it. Move the sliders to change what counts as a silence.' });
  const regions = RegionsPlugin.create();
  let loop = false;
  let playing: Region | null = null;
  let threshold = 0.08;
  let minGap = 0.3;

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('voice'),
      height: stage.px(150),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      cursorColor: '#fff3c4',
      barWidth: 2,
      barGap: 1,
      barRadius: 2,
      plugins: [regions, TimelinePlugin.create({ height: stage.px(20), style: { color: '#9aa3b5' } })],
    }),
  );

  // The decoded samples are plain floats: find the phrases, then draw one region for each.
  function label(): void {
    const data = ws.getDecodedData();
    if (!data) return;
    regions.clearRegions();
    const phrases = findPhrases(data.getChannelData(0), data.sampleRate, threshold, minGap);
    phrases.forEach((p, i) => {
      regions.addRegion({
        start: p.start,
        end: p.end,
        content: `Phrase ${i + 1}`,
        color: `hsla(${(i * 67 + 200) % 360}, 70%, 55%, 0.28)`,
        drag: false,
        resize: false,
      });
    });
    stage.say(`${phrases.length} phrases found`);
    stage.info(phrases.map((p, i) => `${i + 1}  ${p.start.toFixed(2)}s to ${p.end.toFixed(2)}s  (${(p.end - p.start).toFixed(2)}s)`).join('\n'));
  }

  ws.on('decode', label);
  regions.on('region-clicked', (region, e) => {
    e.stopPropagation(); // otherwise the waveform's own click seeks to the click point
    playing = region;
    region.play(true);
  });
  regions.on('region-in', (region) => stage.say(`Playing ${region.content?.textContent ?? ''}`));
  regions.on('region-out', (region) => {
    if (loop && region === playing) region.play(true);
  });

  stage.slider('Silence level', { min: 0.02, max: 0.4, step: 0.01, value: threshold, onInput: (v) => ((threshold = v), label()) });
  stage.slider('Shortest gap (s)', { min: 0.1, max: 1.2, step: 0.05, value: minGap, onInput: (v) => ((minGap = v), label()) });
  stage.toggle('Loop the phrase', { checked: false, onChange: (on) => (loop = on) });
  stage.button('Pause', { onClick: () => ws.pause() });

  stage.drift(ws, { speed: 1.4 });
  return stage.dispose;
};

export default mount;
