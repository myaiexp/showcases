// tagName chooses the element a decoration makes; properties become its attributes
import { codeToHtml, type DecorationItem } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `import { ref } from 'vue'
const count = ref(0)
count.value++`;
const kinds: { tag: string; props: Record<string, string> }[] = [
  { tag: 'mark', props: {} },
  { tag: 'u', props: {} },
  { tag: 'del', props: {} },
  { tag: 'a', props: { href: '#ref', title: 'ref() docs' } },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240 });
  const view = stage.pane('dt-view');
  let i = 0;
  let ticket = 0;
  const paint = async (k: number) => {
    i = (k + kinds.length) % kinds.length;
    const mine = ++ticket;
    const { tag, props } = kinds[i]!;
    // Both `ref` words are decorated: once in the import, once in the call.
    const deco = (line: number, a: number, b: number): DecorationItem => ({
      start: { line, character: a },
      end: { line, character: b },
      tagName: tag,
      properties: props,
    });
    const html = await codeToHtml(code, { lang: 'ts', theme: 'min-dark', decorations: [deco(0, 9, 12), deco(1, 14, 17)] });
    if (stage.disposed || mine !== ticket) return;
    stage.show(view, html);
    stage.say(`tagName: '${tag}'${Object.keys(props).length ? `, properties: ${JSON.stringify(props)}` : ''}`);
  };
  stage.button('Next tag', { onClick: () => void paint(i + 1) });
  void paint(0);
  stage.every(stage.preview ? 1200 : 2000, () => void paint(i + 1));
  return stage.dispose;
};

export default mount;
