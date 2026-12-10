// root hook reads this.lines / this.pre / this.code: arrows on first and last line, a count on the pre
import { codeToHtml, type ShikiTransformer } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const samples = [
  `x = [1, 2, 3]\nprint(sum(x))`,
  `def fib(n):\n    if n < 2:\n        return n\n    return fib(n - 1) + fib(n - 2)`,
  `class Dog:\n    def __init__(self):\n        self.name = 'Rex'\n    def bark(self):\n        print(self.name)\n\nDog().bark()`,
];

const ends: ShikiTransformer = {
  name: 'ends',
  root() {
    const first = this.lines[0];
    const last = this.lines.at(-1);
    if (first) this.addClassToHast(first, 'cp-first');
    if (last) this.addClassToHast(last, 'cp-last');
    this.pre.properties['data-lines'] = this.lines.length;
    this.code.properties['data-count'] = `${this.lines.length} lines`;
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const view = stage.pane('cp-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + samples.length) % samples.length;
    const mine = ++ticket;
    const html = await codeToHtml(samples[i]!, { lang: 'python', theme: 'dracula', transformers: [ends] });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    stage.say('this.lines holds every line element, so first and last are one index away.');
  };
  stage.button('Next snippet', { onClick: () => void paint(i + 1) });
  void paint(0);
  stage.every(stage.preview ? 1500 : 2200, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
