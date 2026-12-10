// meta: { __raw } is read in transformers as this.options.meta.__raw: title="", {2,3-4} and a flag
import { codeToHtml, type ShikiTransformer } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `import { sum } from './math'

const nums = [1, 2, 3]
console.log(sum(nums))
export { nums }`;

const presets = ['title="app.ts" {3}', '{1,4-5} showLineNumbers', 'title="main.ts" showLineNumbers {3-4}', ''];

const fromMeta: ShikiTransformer = {
  name: 'from-meta',
  pre(node) {
    const raw = this.options.meta?.__raw ?? '';
    const title = /title="([^"]*)"/.exec(raw)?.[1];
    if (title) node.properties['data-title'] = title;
    if (/\bshowLineNumbers\b/.test(raw)) this.addClassToHast(node, 'mt-numbers');
  },
  line(node, line) {
    const raw = this.options.meta?.__raw ?? '';
    const ranges = /\{([\d,-]+)\}/.exec(raw)?.[1]?.split(',') ?? [];
    for (const r of ranges) {
      const [a, b = a] = r.split('-').map(Number);
      if (line >= a! && line <= b!) this.addClassToHast(node, 'mt-hot');
    }
    node.properties['data-n'] = line;
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const label = stage.pane('mt-meta');
  const view = stage.pane('mt-view');
  let raw = presets[0]!;
  let ticket = 0;
  const paint = async () => {
    const mine = ++ticket;
    const html = await codeToHtml(code, { lang: 'ts', theme: 'vitesse-dark', meta: { __raw: raw }, transformers: [fromMeta] });
    if (stage.disposed || mine !== ticket) return;
    label.textContent = '```ts ' + raw;
    stage.show(view, html);
    stage.say('meta.__raw is the text after the language on the fence line.');
  };
  const input = stage.text('Meta', { value: raw, size: 34, onChange: (v) => { raw = v; void paint(); } });
  void paint();
  let k = 0;
  stage.every(stage.preview ? 1500 : 2600, () => {
    raw = presets[++k % presets.length]!;
    input?.set(raw);
    void paint();
  });
  return stage.dispose;
};

export default mount;
