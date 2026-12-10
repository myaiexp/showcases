// Steps are tokenised once, frozen to JSON, the highlighter is thrown away, and the animation plays from the text alone
import { codeToKeyedTokens, createMagicMoveMachine, type KeyedTokensInfo } from '@shikijs/magic-move/core';
import { MagicMoveRenderer } from '@shikijs/magic-move/renderer';
import '@shikijs/magic-move/style.css';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const codeSteps = [
  `const hello = 'world'`,
  `let hi = 'hello'
hi += '!'`,
  `let hi = 'hello'
hi += '!'
log(hi)`,
];

/** What a build script does: tokenise every step and keep only plain data. */
async function compile(stage: ReturnType<typeof createStage>): Promise<string> {
  const highlighter = stage.own(await createHighlighter({ themes: ['nord'], langs: ['ts'] }));
  const machine = createMagicMoveMachine((code, ln) => codeToKeyedTokens(highlighter, code, { lang: 'ts', theme: 'nord' }, ln));
  // Each commit's `current` is already synced with the step before it, and is plain JSON.
  const compiled = codeSteps.map((code) => machine.commit(code).current);
  highlighter.dispose();
  return JSON.stringify(compiled);
}

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240 });
  const json = await compile(stage);
  if (stage.disposed) return stage.dispose;

  // From here on nothing imports the highlighter: only the stored text is used.
  const steps = JSON.parse(json) as KeyedTokensInfo[];
  const pre = document.createElement('pre');
  pre.className = 'shiki-magic-move-container';
  stage.pane('mm-frame').append(pre);
  stage.pane('mm-tag').textContent = `${steps.length} steps, ${(json.length / 1024).toFixed(1)} KB of JSON, no highlighter`;

  const renderer = new MagicMoveRenderer(pre, { duration: 800, stagger: 5 });
  renderer.replace(steps[0]!);
  let i = 0;
  const go = (to: number) => {
    const from = steps[i]!;
    i = (to + steps.length) % steps.length;
    // The animation needs the step it starts from as well as the one it ends on.
    renderer.replace(from);
    void renderer.render(steps[i]!);
    stage.say(`Step ${i + 1} of ${steps.length}`);
  };
  stage.say(`Step 1 of ${steps.length}`);
  stage.button('◀ Back', { onClick: () => go(i - 1) });
  stage.button('Next ▶', { onClick: () => go(i + 1) });
  stage.every(stage.preview ? 2400 : 3000, () => go(i + 1));

  return stage.dispose;
};

export default mount;
