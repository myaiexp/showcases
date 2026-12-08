// Colouring Regions: each region's colour is any CSS colour, and setOptions repaints it later
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin, { type Region } from 'wavesurfer.js/dist/plugins/regions.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const hsla = (h: number, a = 0.35): string => `hsla(${Math.round(h) % 360}, 75%, 55%, ${a})`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a region to pick it, then change its hue and opacity.' });
  const regions = RegionsPlugin.create();
  const made: Region[] = [];
  let picked: Region | null = null;
  let hue = 200;
  let alpha = 0.35;

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('melody'),
      height: stage.px(130),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      barWidth: 3,
      barGap: 1,
      barRadius: 2,
      plugins: [regions],
    }),
  );

  ws.on('decode', () => {
    for (let i = 0; i < 4; i++) {
      made.push(regions.addRegion({ start: i * 2 + 0.15, end: i * 2 + 1.85, content: `#${i + 1}`, color: hsla(i * 90) }));
    }
    picked = made[0] ?? null;
  });
  regions.on('region-clicked', (r, e) => {
    e.stopPropagation();
    picked = r;
    stage.say(`Picked ${r.content?.textContent}: its color is ${r.color}`);
  });

  const paint = (): void => picked?.setOptions({ color: hsla(hue, alpha) });
  stage.slider('Hue', { min: 0, max: 359, step: 1, value: hue, onInput: (v) => ((hue = v), paint()) });
  stage.slider('Opacity', { min: 0.1, max: 0.8, step: 0.05, value: alpha, onInput: (v) => ((alpha = v), paint()) });
  stage.color('Colour', {
    value: '#42a5f5',
    onInput: (hex) => picked?.setOptions({ color: `${hex}59` }), // #rrggbbaa: 0x59 is about 35% opaque
  });
  stage.say('Click a region, then recolour it.');

  // The card turns the hues round on its own.
  if (stage.preview) {
    stage.every(120, (i) => made.forEach((r, k) => r.setOptions({ color: hsla(i * 6 + k * 90) })));
  }
  stage.drift(ws);
  return stage.dispose;
};

export default mount;
