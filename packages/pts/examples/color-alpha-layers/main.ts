// Translucent discs: Color.alpha and the .rgba string, optionally blended with composite("lighter")
import { CanvasSpace, Color, Const } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Lower the alpha to see through the discs. Turn on "lighter" to add the light instead of covering it.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0d1018', retina: true }));
  const form = space.getForm();

  let alpha = 0.5;
  let lighter = false;
  const count = 6;

  space.add((time) => {
    const t = time / 1000;
    const r = Math.min(space.width, space.height) * 0.26;
    let sample = '';
    form.composite(lighter ? 'lighter' : 'source-over');
    for (let i = 0; i < count; i++) {
      const a = t * 0.5 + (i * Const.two_pi) / count;
      const p = space.center.$add([Math.cos(a) * r * 0.9, Math.sin(a * 1.4) * r * 0.7]);
      const c = Color.oklch(0.6, 0.17, (i * 360) / count).toMode('rgb', true);
      c.alpha = alpha; // the fourth channel, 0 to 1
      sample = c.rgba;
      form.fillOnly(c.rgba).point(p, r, 'circle');
    }
    form.composite('source-over');
    stage.info(`last disc: ${sample}`);
  });

  space.bindMouse().bindTouch().play();
  stage.slider('Alpha', { min: 0.05, max: 1, step: 0.05, value: alpha, onInput: (v) => (alpha = v) });
  stage.toggle('lighter', { checked: lighter, onChange: (v) => (lighter = v) });
  stage.every(2400, () => {
    if (stage.preview) lighter = !lighter;
  });
  stage.say('color.alpha = 0.5; fill(color.rgba)');
  return stage.dispose;
};

export default mount;
