// enforce: 'pre' | 'post' reorders transformers regardless of array order; the pre classes show the run order
import { codeToHtml, type ShikiTransformer } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

type Enforce = 'pre' | 'post' | 'normal';
const code = `const a = 1\nconst b = 2\nconsole.log(a + b)`;
const names = ['first', 'second', 'third'];
const presets: Enforce[][] = [
  ['normal', 'normal', 'normal'],
  ['normal', 'normal', 'pre'],
  ['post', 'normal', 'normal'],
  ['post', 'pre', 'normal'],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const modes = [...presets[0]!];
  const config = stage.pane('eo-config');
  const view = stage.pane('eo-view');
  const order = stage.pane('eo-order');
  let ticket = 0;
  const paint = async () => {
    const mine = ++ticket;
    // The array order is always first, second, third; only `enforce` changes.
    const transformers: ShikiTransformer[] = names.map((name, i) => ({
      name,
      ...(modes[i] !== 'normal' ? { enforce: modes[i] as 'pre' | 'post' } : {}),
      pre(node) {
        this.addClassToHast(node, `ran-${name}`);
      },
    }));
    const html = await codeToHtml(code, { lang: 'js', theme: 'github-dark-dimmed', transformers });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    const ran = [...(view.querySelector('pre')?.classList ?? [])].filter((c) => c.startsWith('ran-')).map((c) => c.slice(4));
    config.textContent = names.map((n, i) => `${n}${modes[i] === 'normal' ? '' : ` (enforce: ${modes[i]})`}`).join('   ');
    order.textContent = `ran in order: ${ran.join(' → ')}`;
    stage.say('The transformers array is always [first, second, third]; enforce moves them in the run order.');
  };
  names.forEach((n, i) =>
    stage.select(n, {
      options: (['normal', 'pre', 'post'] as Enforce[]).map((v) => ({ value: v, label: v })),
      value: modes[i]!,
      onChange: (v) => { modes[i] = v; void paint(); },
    }),
  );
  void paint();
  let k = 0;
  stage.every(stage.preview ? 1500 : 3000, () => {
    modes.splice(0, 3, ...presets[++k % presets.length]!);
    void paint();
  });
  return stage.dispose;
};

export default mount;
