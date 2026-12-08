// characters the bundle has no strokes for are drawn from its full font, without animation
import { TegakiEngine, type TegakiBundle } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import hersheyScript from 'tegaki/fonts/hershey-script';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'Watch the accented letters: in Caveat they appear at once, in the full font.' });
  const fontSize = stage.preview ? '30px' : '58px';
  const make = (label: string, font: TegakiBundle): TegakiEngine => {
    const container = stage.pane({ label });
    container.style.fontSize = fontSize;
    return stage.own(
      new TegakiEngine(container, { text: 'Café déjà vu, señor', font, time: { mode: 'uncontrolled', loop: true } }),
    );
  };
  const subset = make('caveat: ASCII strokes only', caveat);
  const wide = make('hershey-script: has Latin-1 strokes', hersheyScript);

  const missing = (e: TegakiEngine): number => e.timeline.entries.filter((en) => !en.hasGlyph && en.char.trim()).length;
  const report = (): string => `characters with no strokes: caveat ${missing(subset)}, hershey-script ${missing(wide)}`;
  stage.every(400, () => {
    stage.info(report());
    if (stage.preview) stage.say(report());
  });
  return stage.dispose;
};

export default mount;
