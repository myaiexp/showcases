// render() returns a promise that resolves when the animation ends; a log shows when each one finished
import { codeToKeyedTokens, createMagicMoveMachine } from '@shikijs/magic-move/core';
import { MagicMoveRenderer } from '@shikijs/magic-move/renderer';
import '@shikijs/magic-move/style.css';
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const steps = [
  `let n = 0`,
  `let n = 0
n += 1`,
  `let n = 0
n += 1
n *= 10`,
  `let n = 0
n += 1
n *= 10
log(n)`,
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const highlighter = stage.own(await createHighlighter({ themes: ['solarized-dark'], langs: ['js'] }));
  const machine = createMagicMoveMachine((code, ln) =>
    codeToKeyedTokens(highlighter, code, { lang: 'js', theme: 'solarized-dark' }, ln),
  );
  const pre = document.createElement('pre');
  pre.className = 'shiki-magic-move-container';
  stage.pane('mm-frame').append(pre);
  const logPane = stage.pane('mm-tag');
  const renderer = new MagicMoveRenderer(pre, { duration: 900, stagger: 6 });
  renderer.replace(machine.commit(steps[0]!).current);

  const lines: string[] = [];
  let i = 0;
  const run = async () => {
    i = (i + 1) % steps.length;
    const to = i;
    const started = performance.now();
    const { previous, current } = machine.commit(steps[to]!);
    renderer.replace(previous);
    // Resolves when every token has finished moving, entering or leaving.
    await renderer.render(current);
    lines.push(`step ${to + 1}: render() resolved after ${Math.round(performance.now() - started)} ms`);
    logPane.replaceChildren(...lines.slice(-3).map((l) => Object.assign(document.createElement('div'), { textContent: l })));
  };

  // On: wait for each promise, then pause. Off: start the next render 300 ms in, which settles
  // the one still running at once, so its promise resolves early.
  let waitForIt = true;
  stage.say('A render that is interrupted by the next one resolves early: the log shows how long each really took.');
  stage.toggle('Await each render()', { checked: true, onChange: (on) => (waitForIt = on) });
  stage.play(async () => {
    for (;;) {
      if (waitForIt) {
        await run();
        await stage.wait(600);
      } else {
        void run();
        await stage.wait(300);
      }
    }
  });

  return stage.dispose;
};

export default mount;
