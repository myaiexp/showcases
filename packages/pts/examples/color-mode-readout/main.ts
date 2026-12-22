// One colour converted from rgb to every other mode with toMode(mode, true), values printed beside it
import { CanvasSpace, Color, type ColorType } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const MODES: ColorType[] = ['rgb', 'hsl', 'hsb', 'lab', 'lch', 'luv', 'xyz', 'oklab', 'oklch'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag the sliders: the colour is made in Oklch, turned into rgb, then converted to each space.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#10131f', retina: true }));
  const form = space.getForm();

  let lightness = 0.7;
  let chroma = 0.16;
  let hue = 30;
  let auto = true;

  space.add((time) => {
    if (auto) hue = (time / 40) % 360;
    const rgb = Color.oklch(lightness, chroma, hue).toMode('rgb', true);

    const rowH = (space.height - 16) / MODES.length;
    form.fillOnly(rgb.hex).rect([[10, 10], [space.width * 0.3, space.height - 10]]);
    form.font(stage.preview ? 10 : 13).fillOnly('#f4f1e8');
    const lines: string[] = [];
    MODES.forEach((mode, i) => {
      // Convert a fresh copy so every mode starts from the same rgb colour.
      const c = rgb.clone().toMode(mode, true);
      const nums = [c[0], c[1], c[2]].map((n) => n!.toFixed(mode === 'oklab' || mode === 'oklch' ? 3 : 1)).join('  ');
      const y = 20 + i * rowH;
      form.fillOnly('#8fa0c8').text([space.width * 0.33, y], mode.padEnd(6));
      form.fillOnly('#f4f1e8').text([space.width * 0.33 + (stage.preview ? 40 : 56), y], nums);
      lines.push(`${mode.padEnd(6)} ${nums}`);
    });
    stage.info(`${rgb.hex}  ${rgb.rgb}\n` + lines.join('\n'));
  });

  space.bindMouse().bindTouch().play();
  stage.slider('Lightness', { min: 0, max: 1, step: 0.01, value: lightness, onInput: (v) => {
    lightness = v;
    auto = false;
  } });
  stage.slider('Chroma', { min: 0, max: 0.35, step: 0.005, value: chroma, onInput: (v) => {
    chroma = v;
    auto = false;
  } });
  stage.slider('Hue', { min: 0, max: 360, step: 1, value: hue, onInput: (v) => {
    hue = v;
    auto = false;
  } });
  stage.toggle('Auto hue', { checked: auto, onChange: (v) => (auto = v) });
  stage.say(stage.preview ? 'toMode(mode, true)' : 'Color.oklch(...).toMode("rgb", true), then rgb.clone().toMode(mode, true)');
  return stage.dispose;
};

export default mount;
