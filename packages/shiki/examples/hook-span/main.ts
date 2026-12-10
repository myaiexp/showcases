// span hook runs per token with (line, col): adds data attributes and an odd/even class
import { codeToHtml, type ShikiTransformer } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `function add(a, b) {
  return a + b
}
add(1, 2)`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 220 });
  const view = stage.pane('hs-view');
  let count = 0;
  // Each token on a line gets its column (character offset) and a zebra class.
  const mark: ShikiTransformer = {
    name: 'mark-tokens',
    span(node, line, col) {
      node.properties['data-token'] = `${line}:${col}`;
      node.properties.title = `line ${line}, col ${col}`;
      this.addClassToHast(node, count++ % 2 ? 'hs-odd' : 'hs-even');
    },
  };
  void codeToHtml(code, { lang: 'js', theme: 'tokyo-night', transformers: [mark] }).then((html) => {
    if (stage.disposed) return;
    stage.show(view, html);
    const spans = [...view.querySelectorAll<HTMLElement>('span[data-token]')];
    stage.say(`${spans.length} tokens, each with data-token="line:col". Hover one in the full view for its title.`);
    // A sweep of emphasis along the tokens shows they are separate elements.
    stage.every(stage.preview ? 120 : 160, (n) => {
      spans.forEach((s, j) => s.classList.toggle('hs-hot', j === n % spans.length));
    });
  });
  return stage.dispose;
};

export default mount;
