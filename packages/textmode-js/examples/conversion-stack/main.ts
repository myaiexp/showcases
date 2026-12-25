// Conversion stack: conversions() runs several brightness bands as separate passes with their own glyphs and colours
import { textmode, type TextmodeImage } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { portrait, toDataUrl } from '../../shared/images.ts';

const BAND = (from: number, to: number, characters: string, ink: [number, number, number], paper: [number, number, number]) => ({
  mode: 'brightness',
  brightnessStart: from,
  brightnessEnd: to,
  characters,
  charColorMode: 'fixed' as const,
  cellColorMode: 'fixed' as const,
  charColor: ink,
  cellColor: paper,
});
const SHADOW = BAND(0, 85, '.:-', [90, 170, 255], [8, 16, 40]);
const MID = BAND(86, 170, '=+*', [90, 235, 150], [10, 30, 22]);
const LIGHT = BAND(171, 255, '#%@', [255, 210, 90], [60, 16, 24]);
const VIEWS = [
  { name: 'all three bands', steps: [SHADOW, MID, LIGHT] },
  { name: 'shadows only', steps: [SHADOW] },
  { name: 'mid-tones only', steps: [MID] },
  { name: 'highlights only', steps: [LIGHT] },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each step is one pass over the same picture; later passes draw over earlier ones.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  let image: TextmodeImage | undefined;
  const show = (i: number): void => {
    image?.conversions(VIEWS[i]!.steps);
    stage.say(VIEWS[i]!.name);
  };
  t.setup(async () => {
    image = await t.loadImage(toDataUrl(portrait()));
    show(0);
  });
  stage.select('Stack', { options: VIEWS.map((v, i) => ({ value: i, label: v.name })), value: 0, onChange: show });
  stage.button('clearConversions()', { onClick: () => (image?.clearConversions(), image?.characters(' .:-=+*#%@'), stage.say('stack cleared: single brightness pass')) });
  if (stage.preview) stage.every(1300, (i) => show(i % VIEWS.length));

  t.draw(() => {
    t.background(0);
    if (image) t.image(image);
  });

  return stage.dispose;
};

export default mount;
