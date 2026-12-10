// A function refactored in four steps; magic-move slides every token from one version to the next
import { codeToKeyedTokens, createMagicMoveMachine } from '@shikijs/magic-move/core';
import { MagicMoveRenderer } from '@shikijs/magic-move/renderer';
import '@shikijs/magic-move/style.css';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const steps = [
  `function total(items) {
  let sum = 0
  for (let i = 0; i < items.length; i++) {
    sum += items[i].price
  }
  return sum
}`,
  `function total(items) {
  let sum = 0
  for (const item of items) {
    sum += item.price
  }
  return sum
}`,
  `function total(items) {
  return items.reduce(
    (sum, item) => sum + item.price,
    0,
  )
}`,
  `const total = (items: Item[]): number =>
  items.reduce(
    (sum, item) => sum + item.price * item.qty,
    0,
  )`,
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });

  // One highlighter for the whole animation, freed with the stage.
  const highlighter = stage.own(await createHighlighter({ themes: ['vitesse-dark'], langs: ['ts'] }));

  // The machine diffs each new version against the last and gives every token a stable key;
  // the renderer moves tokens whose key survived, fades out the rest and fades in the new ones.
  const machine = createMagicMoveMachine(
    (code, lineNumbers) => codeToKeyedTokens(highlighter, code, { lang: 'ts', theme: 'vitesse-dark' }, lineNumbers),
    { lineNumbers: !stage.preview },
  );
  const pre = document.createElement('pre');
  pre.className = 'shiki-magic-move-container';
  stage.pane('cm-frame').append(pre);
  const renderer = new MagicMoveRenderer(pre, { duration: 800, stagger: 3 });
  renderer.replace(machine.commit(steps[0]!).current);

  const labels = ['for loop', 'for…of', 'reduce()', 'typed arrow'];
  let i = 0;
  const go = (to: number) => {
    i = (to + steps.length) % steps.length;
    const { previous, current } = machine.commit(steps[i]!);
    renderer.replace(previous);
    void renderer.render(current);
    stage.say(`Step ${i + 1} of ${steps.length}: ${labels[i]}`);
  };
  stage.say(`Step 1 of ${steps.length}: ${labels[0]}`);
  stage.button('◀ Back', { onClick: () => go(i - 1) });
  stage.button('Next ▶', { onClick: () => go(i + 1) });
  stage.every(stage.preview ? 2400 : 3200, () => go(i + 1));

  return stage.dispose;
};

export default mount;
