// one GrammarState from '.card {' reused for several declaration fragments
import { createHighlighter } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const fragments = ['color: #e0b04a;', 'margin: 0 auto;', 'transition: opacity 0.2s ease;'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const shiki = stage.own(await createHighlighter({ langs: ['css'], themes: ['vitesse-dark'] }));
  const opts = { lang: 'css', theme: 'vitesse-dark' } as const;
  const state = shiki.getLastGrammarState('.card {', opts);
  const views = fragments.map(() => stage.pane('gr-frag'));
  let on = true;
  const paint = () => {
    fragments.forEach((f, i) => {
      stage.show(views[i]!, shiki.codeToHtml(f, { ...opts, grammarState: on ? state : undefined }));
    });
    stage.say(on ? 'All three fragments share one state taken after ".card {".' : 'No state: the text is read as selectors.');
  };
  const t = stage.toggle('Use grammarState', { checked: on, onChange: (v) => { on = v; paint(); } });
  paint();
  stage.every(stage.preview ? 1500 : 2200, () => { on = !on; t?.set(on); paint(); });
  return stage.dispose;
};

export default mount;
