// Typography.textWidthEstimator guesses text width without measuring: compared with the real width
import { CanvasSpace, Pt, Typography } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const LINES = ['Pts', 'Points and groups', 'Generative art on canvas', 'Wide wide MMMMM', 'iiiii lllll tttt', 'The quick brown fox jumps over the lazy dog'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'For each line: a white bar is the measured width, a blue bar the sampled estimate, an orange bar the per-character cache.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  let size = 14;

  space.add((time) => {
    const px = size + (stage.preview ? Math.sin(time / 900) * 2 : 0);
    form.font(px);
    const exact = (s: string): number => form.getTextWidth(s);
    const estimate = Typography.textWidthEstimator(exact); // samples "M", "n" and "." once
    const cached = Typography.charWidthCache(exact); // measures each character once
    const rowH = (space.height - 16) / LINES.length;
    const lines = stage.preview ? LINES.slice(0, 5) : LINES;
    let worst = 0;
    lines.forEach((s, i) => {
      const y = 16 + i * rowH + rowH * 0.5;
      const real = exact(s);
      const est = estimate(s);
      const chr = cached(s);
      worst = Math.max(worst, Math.abs(est - real) / real);
      form.fillOnly('rgba(255,255,255,0.85)').font(px).text(new Pt(8, y - 5), s);
      const x0 = 8;
      form.fillOnly('rgba(255,255,255,0.35)').rect([new Pt(x0, y + 2), new Pt(x0 + real, y + 6)]);
      form.fillOnly('#4dabff').rect([new Pt(x0, y + 8), new Pt(x0 + est, y + 12)]);
      form.fillOnly('#ff8f5a').rect([new Pt(x0, y + 14), new Pt(x0 + chr, y + 18)]);
    });
    stage.info(`font ${px.toFixed(0)} px; the sampled estimate is off by up to ${(worst * 100).toFixed(0)} %`);
  });

  space.play();
  stage.slider('font size', { min: 9, max: 22, step: 1, value: size, onInput: (v) => (size = v) });
  stage.say('Typography.textWidthEstimator( measure ), charWidthCache( measure )');
  return stage.dispose;
};

export default mount;
