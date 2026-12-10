// root hook returns a new tree: the <pre> is wrapped in <figure> with a <figcaption>
import { codeToHtml, type ShikiTransformer } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const captions = ['Listing 1: a loop', 'Listing 2: the same loop', 'Listing 3: with a twist'];
const code = `for (let i = 0; i < 3; i++) {
  console.log(i)
}`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 220 });
  const view = stage.pane('hr-view');
  let n = 0;
  let ticket = 0;
  const paint = async () => {
    const mine = ++ticket;
    const caption = captions[n % captions.length]!;
    const figure: ShikiTransformer = {
      name: 'figure',
      root(root) {
        return {
          type: 'root',
          children: [
            {
              type: 'element',
              tagName: 'figure',
              properties: { class: 'hr-figure' },
              children: [
                ...(root.children as never[]),
                { type: 'element', tagName: 'figcaption', properties: {}, children: [{ type: 'text', value: caption }] },
              ],
            },
          ],
        };
      },
    };
    const html = await codeToHtml(code, { lang: 'js', theme: 'catppuccin-mocha', transformers: [figure] });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    stage.say('root returned a new Root whose only child is a figure around the original pre.');
  };
  stage.button('Next caption', { onClick: () => { n++; void paint(); } });
  void paint();
  stage.every(1600, () => { n++; void paint(); });
  return stage.dispose;
};

export default mount;
