// onChangeTimeline: called whenever the engine recomputes the timeline, logged as it happens
import { type TegakiBundle, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import tangerine from 'tegaki/fonts/tangerine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Change the text or the font and watch the log. Shaping is async, so one change can report more than once.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '48px' : '90px';

  const log: string[] = [];
  let calls = 0;
  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'Timeline',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 },
      // The timeline it hands over is the one that drives the drawing.
      onChangeTimeline: (timeline) => {
        calls++;
        log.unshift(`#${calls}  ${timeline.entries.length} entries, totalDuration ${timeline.totalDuration.toFixed(2)}s`);
        stage.info(log.slice(0, 8).join('\n'));
        stage.say(`onChangeTimeline fired ${calls}×, last: ${timeline.totalDuration.toFixed(2)}s`);
      },
    }),
  );

  stage.text('text', { value: 'Timeline', onChange: (text) => engine.update({ text }) });
  stage.select<TegakiBundle>('font', {
    options: [
      { value: caveat, label: 'Caveat' },
      { value: tangerine, label: 'Tangerine' },
    ],
    onChange: (font) => engine.update({ font }),
  });
  // Cards: swap the text so the counter climbs.
  if (stage.preview) stage.every(2600, (i) => engine.update({ text: ['Timeline', 'Changed', 'Again'][(i + 1) % 3]! }));

  return stage.dispose;
};

export default mount;
