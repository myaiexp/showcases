// dispose() releases the highlighter; using the instance afterwards throws, so create a new one
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

type H = Awaited<ReturnType<typeof createHighlighter>>;
const code = `const greeting = 'hello'\nconsole.log(greeting)`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240 });
  const status = stage.pane('dh-status');
  const view = stage.pane('dh-view');
  let h: H | null = null;
  let busy = false;
  const show = (live: boolean) => {
    status.textContent = live ? 'highlighter: alive' : 'highlighter: disposed';
    status.dataset.live = String(live);
  };
  const create = async () => {
    if (busy) return;
    busy = true;
    h = stage.own(await createHighlighter({ langs: ['js'], themes: ['vitesse-dark'] }));
    busy = false;
    if (stage.disposed) return;
    show(true);
    stage.show(view, h.codeToHtml(code, { lang: 'js', theme: 'vitesse-dark' }));
    stage.say('Alive: codeToHtml works.');
  };
  const kill = () => {
    if (!h) return;
    h.dispose();
    show(false);
    try {
      stage.show(view, h.codeToHtml(code, { lang: 'js', theme: 'vitesse-dark' }));
    } catch (e) {
      view.replaceChildren(Object.assign(document.createElement('pre'), { className: 'dh-error', textContent: e instanceof Error ? e.message : String(e) }));
    }
    stage.say('After dispose() the same instance refuses to highlight.');
    h = null;
  };
  stage.button('dispose()', { onClick: kill });
  stage.button('createHighlighter()', { onClick: () => void create() });
  void create();
  stage.every(stage.preview ? 1800 : 2600, (n) => (n % 2 === 0 ? kill() : void create()));
  return stage.dispose;
};

export default mount;
