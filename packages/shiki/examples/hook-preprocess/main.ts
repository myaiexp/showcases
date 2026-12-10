// preprocess returns new source before tokenizing: var becomes const, tabs become two spaces
import { codeToHtml, type ShikiTransformer } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `var total = 0
for (var i = 0; i < 3; i++) {
\ttotal += i
}
var done = true`;

// Whatever string preprocess returns is what gets highlighted.
const modernize: ShikiTransformer = {
  name: 'modernize',
  preprocess(source) {
    return source.replace(/\bvar\b/g, 'const').replace(/\t/g, '  ');
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 220 });
  const tag = stage.pane('hp-tag');
  const view = stage.pane('hp-view');
  let on = true;
  let ticket = 0;
  const paint = async () => {
    const mine = ++ticket;
    const html = await codeToHtml(code, {
      lang: 'js',
      theme: 'vitesse-dark',
      transformers: on ? [modernize] : [],
    });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    tag.textContent = on ? 'preprocess: on' : 'preprocess: off';
    stage.say(on ? 'preprocess is on: the highlighted text is not the text we passed in.' : 'No transformer: the source is highlighted as given.');
  };
  const toggle = stage.toggle('preprocess', { checked: on, onChange: (v) => { on = v; void paint(); } });
  void paint();
  stage.every(1800, () => { on = !on; toggle?.set(on); void paint(); });
  return stage.dispose;
};

export default mount;
