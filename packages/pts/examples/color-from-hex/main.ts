// Color.fromHex parses a hex string; the colour is read back as hex, rgb(), rgba() and in other modes
import { CanvasSpace, Color } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const SAMPLES = ['#ff6b6b', '#ffd166', '#06d6a0', '#4cc9f0', '#9b5de5', '#f15bb5'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Type a hex colour such as #f60 or #3366cc.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#10131f', retina: true }));
  const form = space.getForm();

  let hex = SAMPLES[0]!;
  let auto = true;

  space.add((time) => {
    if (auto) hex = SAMPLES[Math.floor(time / 1800) % SAMPLES.length]!;
    const c = Color.fromHex(hex); // an rgb Color, channels 0..255
    const hsl = Color.RGBtoHSL(c);
    const lch = Color.RGBtoLCH(c);
    const half = c.clone();
    half.alpha = 0.5;

    form.fillOnly(c.hex).rect([[10, 10], [space.width * 0.4, space.height - 10]]);
    form.fillOnly('#f4f1e8').rect([[space.width * 0.2, 10], [space.width * 0.4, space.height * 0.5]]);
    form.fillOnly(half.rgba).rect([[space.width * 0.2, 10], [space.width * 0.4, space.height * 0.5]]);
    const lines = [
      `hex   ${c.hex}`,
      `rgb   ${c.rgb}`,
      `rgba  ${half.rgba}`,
      `hsl   ${hsl[0]!.toFixed(0)}° ${(hsl[1]! * 100).toFixed(0)}% ${(hsl[2]! * 100).toFixed(0)}%`,
      `lch   ${lch[0]!.toFixed(1)} ${lch[1]!.toFixed(1)} ${lch[2]!.toFixed(0)}°`,
    ];
    form.font(stage.preview ? 10 : 14).fillOnly('#f4f1e8');
    lines.forEach((s, i) => form.text([space.width * 0.44, 36 + i * (stage.preview ? 24 : 32)], s));
    stage.info(lines.join('\n'));
  });

  space.bindMouse().bindTouch().play();
  stage.text('Hex', { value: hex, onChange: (v) => {
    try {
      Color.fromHex(v);
      hex = v;
      auto = false;
    } catch { /* keep the last good colour */ }
  } });
  stage.toggle('Cycle samples', { checked: auto, onChange: (v) => (auto = v) });
  stage.say(stage.preview ? 'Color.fromHex' : 'Color.fromHex("#ff6b6b") → .hex  .rgb  .rgba  RGBtoHSL');
  return stage.dispose;
};

export default mount;
