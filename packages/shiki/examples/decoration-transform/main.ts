// transform(element, type) runs per produced element with type 'wrapper' | 'line' | 'token'
import { codeToHtml } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `let a = 1
let b = 2
let c = a + b
console.log(c)`;
const ranges = [
  [{ line: 0, character: 4 }, { line: 2, character: 5 }],
  [{ line: 1, character: 0 }, { line: 1, character: 9 }],
  [{ line: 2, character: 8 }, { line: 3, character: 7 }],
] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const view = stage.pane('dx-view');
  let i = 0;
  let ticket = 0;
  const seen: string[] = [];
  const paint = async (k: number) => {
    i = (k + ranges.length) % ranges.length;
    const mine = ++ticket;
    seen.length = 0;
    const [start, end] = ranges[i]!;
    const html = await codeToHtml(code, {
      lang: 'js',
      theme: 'github-dark',
      decorations: [
        {
          start,
          end,
          transform(element, type) {
            seen.push(type);
            element.properties['data-type'] = type;
          },
        },
      ],
    });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    stage.say(`transform was called with: ${seen.join(', ') || 'nothing'}`);
  };
  stage.button('Next range', { onClick: () => void paint(i + 1) });
  void paint(0);
  stage.every(stage.preview ? 1400 : 2200, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
