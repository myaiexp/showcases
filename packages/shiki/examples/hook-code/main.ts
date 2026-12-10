// code hook adds language-<lang> to <code>; CSS shows the language name from a data attribute
import { codeToHtml, type ShikiTransformer } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const samples = [
  { lang: 'js', code: `const sum = (a, b) => a + b\nconsole.log(sum(1, 2))` },
  { lang: 'python', code: `def total(xs):\n    return sum(xs)\nprint(total([1, 2]))` },
  { lang: 'rust', code: `fn main() {\n    let x = 5;\n    println!("{x}");\n}` },
  { lang: 'css', code: `.card {\n  color: tomato;\n  padding: 1rem;\n}` },
];

const labelled: ShikiTransformer = {
  name: 'label-code',
  code(node) {
    this.addClassToHast(node, `language-${this.options.lang}`);
    node.properties['data-lang'] = this.options.lang;
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 220 });
  const view = stage.pane('hc-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + samples.length) % samples.length;
    const mine = ++ticket;
    const s = samples[i]!;
    const html = await codeToHtml(s.code, { lang: s.lang, theme: 'github-dark', transformers: [labelled] });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    stage.say(`<code class="language-${s.lang}" data-lang="${s.lang}">: added by the code hook.`);
  };
  stage.button('Next language', { onClick: () => void paint(i + 1) });
  void paint(0);
  stage.every(stage.preview ? 1400 : 2000, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
