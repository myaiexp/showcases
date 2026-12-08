// A paint plugin that draws on stroke.unclipped, the layer clip-to-text does not cut
import { type TegakiPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const marker: TegakiPlugin = {
  name: 'unclipped-marker',
  paint(s, next) {
    const wide = s.stroke.path.map((p) => ({ ...p, width: p.width * 3.2 }));
    // The marker goes to the unclipped layer; the ink itself goes on the clipped one.
    next({ ...s, ctx: s.unclipped, style: 'rgba(255, 214, 64, 0.45)', stroke: { ...s.stroke, path: wide } });
    next(s);
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'Both panes clip the ink to the letters with quality.clipText. Only the second adds a marker that is allowed past the letter edges.' });
  const time = { mode: 'uncontrolled', loop: true, loopGap: 0.8 } as const;

  const plain = stage.pane({ label: 'clipText: true' });
  const marked = stage.pane({ label: 'clipText + unclipped marker' });
  plain.style.fontSize = marked.style.fontSize = stage.preview ? '40px' : '84px';
  stage.own(new TegakiEngine(plain, { text: 'marker', font: caveat, time, quality: { clipText: true } }));
  stage.own(new TegakiEngine(marked, { text: 'marker', font: caveat, time, quality: { clipText: true }, plugins: [marker] }));

  if (!stage.preview) stage.say('next({ ...s, ctx: s.unclipped, style, stroke: { …, path: wide } })');
  return stage.dispose;
};

export default mount;
