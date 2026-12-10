// this.source (the input string) and this.tokens (lines of ThemedToken) feed a footer added in the code hook
import { codeToHtml, type ShikiTransformer } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const samples = [
  `const a = 1`,
  `function f(x) {\n  return x * 2\n}`,
  `const list = [1, 2, 3]\nlist.map((n) => n + 1)\nconsole.log(list)`,
];

const count: ShikiTransformer = {
  name: 'count',
  code(node) {
    const tokens = this.tokens.reduce((n, line) => n + line.length, 0);
    node.children.push({
      type: 'element',
      tagName: 'span',
      properties: { class: 'cs-footer' },
      children: [{ type: 'text', value: `${this.tokens.length} lines · ${tokens} tokens · ${this.source.length} chars` }],
    });
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280, hint: 'Edit the code' });
  let source = samples[2]!;
  let area: HTMLTextAreaElement | null = null;
  if (!stage.preview) {
    area = document.createElement('textarea');
    area.className = 'cs-area';
    area.rows = 5;
    area.spellcheck = false;
    area.value = source;
    stage.root.append(area);
  }
  const view = stage.pane('cs-view');
  let ticket = 0;
  const paint = async () => {
    const mine = ++ticket;
    const html = await codeToHtml(source, { lang: 'js', theme: 'vitesse-dark', transformers: [count] });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    stage.say('The footer was built in the code hook from this.tokens and this.source.');
  };
  area?.addEventListener('input', () => { source = area!.value; void paint(); }, { signal: stage.signal });
  void paint();
  if (stage.preview) {
    let k = 0;
    stage.every(1600, () => { source = samples[++k % samples.length]!; void paint(); });
  }
  return stage.dispose;
};

export default mount;
