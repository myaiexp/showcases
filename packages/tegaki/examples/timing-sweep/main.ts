// A timing plugin that schedules strokes by where they are, not by their order in the text
import { type TegakiPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Direction = 'left to right' | 'right to left' | 'top to bottom';

// Every stroke takes 0.5s; its start is its centre's place along the axis, spread over `sweep` seconds.
const sweepPlugin = (direction: Direction, sweep: number): TegakiPlugin => ({
  name: 'sweep',
  timing({ strokes }) {
    const centres = strokes.map((s) => {
      const box = s.path.bounds();
      if (!box) return 0;
      const c = direction === 'top to bottom' ? (box.minY + box.maxY) / 2 : (box.minX + box.maxX) / 2;
      return direction === 'right to left' ? -c : c;
    });
    const lo = Math.min(...centres);
    const span = Math.max(...centres) - lo || 1;
    // `duration` is the timeline's length: it never ends before the last stroke does.
    return { strokes: centres.map((c) => ({ start: ((c - lo) / span) * sweep, duration: 0.5 })), duration: sweep + 0.5 };
  },
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Strokes of different letters overlap wherever they sit at the same place along the sweep.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '46px' : '96px';

  const state = { direction: 'left to right' as Direction, sweep: 2.5 };
  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'sweeping\nacross',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 },
      plugins: [sweepPlugin(state.direction, state.sweep)],
    }),
  );
  const apply = (): void => {
    engine.update({ plugins: [sweepPlugin(state.direction, state.sweep)] });
    engine.restart();
    stage.say(`timing → ${state.direction}, ${state.sweep}s sweep`);
  };
  apply();

  stage.select<Direction>('direction', {
    options: (['left to right', 'right to left', 'top to bottom'] as const).map((value) => ({ value, label: value })),
    onChange: (v) => ((state.direction = v), apply()),
  });
  stage.slider('sweep (s)', { min: 0.5, max: 6, step: 0.25, value: state.sweep, onInput: (v) => ((state.sweep = v), apply()) });
  if (stage.preview) stage.every(4500, (i) => ((state.direction = (['right to left', 'top to bottom', 'left to right'] as const)[i % 3]!), apply()));

  return stage.dispose;
};

export default mount;
