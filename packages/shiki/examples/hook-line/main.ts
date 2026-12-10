// line hook gets (node, lineNumber): sets data-line and classes, CSS prints the number
import { codeToHtml, type ShikiTransformer } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `import { ref } from 'vue'

const count = ref(0)
function inc() {
  count.value++
}
inc()`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const view = stage.pane('hl-view');
  let hot = [3];
  const number: ShikiTransformer = {
    name: 'number-lines',
    line(node, line) {
      node.properties['data-line'] = line;
      this.addClassToHast(node, line % 2 ? 'hl-odd' : 'hl-even');
      if (hot.includes(line)) this.addClassToHast(node, 'hl-hot');
    },
  };
  let ticket = 0;
  const paint = async () => {
    const mine = ++ticket;
    const html = await codeToHtml(code, { lang: 'ts', theme: 'one-dark-pro', transformers: [number] });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    stage.say(`Lines ${hot.join(', ')} got the hl-hot class from the line hook.`);
  };
  stage.slider('Hot line', { min: 1, max: 7, step: 1, value: 3, onInput: (v) => { hot = [v, v + 1].filter((n) => n <= 7); void paint(); } });
  void paint();
  stage.every(1000, (n) => { hot = [(n % 6) + 1, (n % 6) + 2]; void paint(); });
  return stage.dispose;
};

export default mount;
