// this.addClassToHast takes a string (split on spaces) or an array; each line prints its classes
import { codeToHtml, type ShikiTransformer } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const samples = [
  `// TODO: cache this\nconst a = load()\ndebugger\nfetch(url)\nreturn a`,
  `let n = 0\ndebugger\n// TODO: remove\nfetch(api)\nn++`,
];

const tag: ShikiTransformer = {
  name: 'tag-lines',
  line(node) {
    const text = JSON.stringify(node.children);
    // A string with spaces becomes several classes; an array is appended as-is.
    if (text.includes('TODO')) this.addClassToHast(node, 'todo flag');
    if (text.includes('debugger')) this.addClassToHast(node, ['danger', 'flag']);
    if (text.includes('fetch')) this.addClassToHast(node, 'net');
    node.properties['data-classes'] = [node.properties.class].flat().join(' ');
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240 });
  const view = stage.pane('ac-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + samples.length) % samples.length;
    const mine = ++ticket;
    const html = await codeToHtml(samples[i]!, { lang: 'js', theme: 'night-owl', transformers: [tag] });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    stage.say("'todo flag' (a string) and ['danger', 'flag'] (an array) both end up as separate classes.");
  };
  stage.button('Shuffle', { onClick: () => void paint(i + 1) });
  void paint(0);
  stage.every(stage.preview ? 1600 : 2400, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
