// A custom diffCleanup turns short matches into changes, so small coincidences stop pulling tokens around
import type { MagicMoveDifferOptions } from '@shikijs/magic-move/core';
import { codeToKeyedTokens, createMagicMoveMachine } from '@shikijs/magic-move/core';
import { MagicMoveRenderer } from '@shikijs/magic-move/renderer';
import '@shikijs/magic-move/style.css';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const steps = [
  `const sum = (a, b) => a + b
const diff = (a, b) => a - b
const mul = (a, b) => a * b`,
  `const total = (xs) => xs.length
const delta = (a, b) => b - a
const scale = (n) => n * 2`,
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280 });
  const highlighter = stage.own(await createHighlighter({ themes: ['rose-pine'], langs: ['js'] }));
  const row = stage.pane('mm-row');

  // A diff is a list of [op, text]: 0 keeps, -1 removes, 1 adds. Rewriting a short "keep" as
  // a remove plus an add leaves less text matched, so fewer tokens travel.
  const cleanup = (minKeep: number): MagicMoveDifferOptions['diffCleanup'] => (diffs) =>
    diffs.flatMap(([op, text]): [number, string][] =>
      op === 0 && text.length < minKeep ? [[-1, text], [1, text]] : [[op, text]],
    ) as ReturnType<NonNullable<MagicMoveDifferOptions['diffCleanup']>>;

  const block = (minKeep: number) => {
    const machine = createMagicMoveMachine(
      (code, ln) => codeToKeyedTokens(highlighter, code, { lang: 'js', theme: 'rose-pine' }, ln),
      // enhanceMatching is off so the diff alone decides what moves.
      { diffCleanup: minKeep ? cleanup(minKeep) : undefined, enhanceMatching: false },
    );
    const pre = document.createElement('pre');
    pre.className = 'shiki-magic-move-container';
    stage.pane('mm-frame', row).append(pre);
    stage.pane('mm-tag', row).textContent = minKeep ? `diffCleanup: drop matches under ${minKeep} chars` : 'no diffCleanup';
    const renderer = new MagicMoveRenderer(pre, { duration: 1100, stagger: 2 });
    renderer.replace(machine.commit(steps[0]!).current);
    let i = 0;
    return () => {
      i = (i + 1) % steps.length;
      const { previous, current } = machine.commit(steps[i]!);
      renderer.replace(previous);
      void renderer.render(current);
    };
  };
  const goRaw = block(0);
  const goClean = block(6);

  stage.say('The diff pairs stray "=> " and "a" fragments between unrelated lines; the cleanup keeps only long matches.');
  const both = () => (goRaw(), goClean());
  stage.button('Rewrite', { onClick: both });
  stage.every(stage.preview ? 2800 : 3600, both);

  return stage.dispose;
};

export default mount;
