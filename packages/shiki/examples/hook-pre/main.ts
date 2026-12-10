// pre hook edits the outer <pre>: tabindex, data attribute and a language-coloured border in its style
import { codeToHtml, type ShikiTransformer } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const samples = [
  { lang: 'ts', color: '#3178c6', code: `type Id = string | number\nlet id: Id = 7` },
  { lang: 'python', color: '#ffd43b', code: `names = ['a', 'b']\nprint(len(names))` },
  { lang: 'go', color: '#00add8', code: `func main() {\n\tfmt.Println("hi")\n}` },
  { lang: 'ruby', color: '#cc342d', code: `3.times do |n|\n  puts n\nend` },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 220 });
  const view = stage.pane('hpr-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + samples.length) % samples.length;
    const mine = ++ticket;
    const s = samples[i]!;
    const frame: ShikiTransformer = {
      name: 'frame',
      pre(node) {
        node.properties['data-lang'] = this.options.lang;
        // The style Shiki wrote (colours) stays; we append our own declarations.
        node.properties.style += `;border-left:6px solid ${s.color};border-radius:2px 10px 10px 2px`;
      },
    };
    const html = await codeToHtml(s.code, { lang: s.lang, theme: 'material-theme-darker', transformers: [frame] });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    stage.say(`style="${view.querySelector('pre')?.getAttribute('style') ?? ''}"`);
  };
  stage.button('Next', { onClick: () => void paint(i + 1) });
  void paint(0);
  stage.every(stage.preview ? 1300 : 2000, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
