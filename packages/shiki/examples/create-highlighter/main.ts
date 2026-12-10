// createHighlighter: pay the loading once, then highlight synchronously as often as you like
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240 });

  const t0 = performance.now();
  const highlighter = stage.own(await createHighlighter({ themes: ['nord'], langs: ['javascript'] }));
  const setup = performance.now() - t0;

  const out = stage.pane();
  const render = (code: string) => {
    const t = performance.now();
    // No await: everything it needs is already loaded.
    const html = highlighter.codeToHtml(code, { lang: 'javascript', theme: 'nord' });
    const ms = performance.now() - t;
    stage.show(out, html);
    stage.say(`createHighlighter took ${setup.toFixed(0)} ms once; this codeToHtml took ${ms.toFixed(2)} ms.`);
  };

  const start = 'let total = 0\nfor (const n of [1, 2, 3]) total += n * n\nconsole.log(total)';
  stage.text('Code', { value: start, size: 50, onChange: render });
  render(start);
  if (stage.preview) {
    const steps = ['let a = 1', 'let a = 1\nlet b = a + 1', 'let a = 1\nlet b = a + 1\nconsole.log({ a, b })'];
    stage.every(1200, (i) => render(steps[i % steps.length]!));
  }
  return stage.dispose;
};

export default mount;
