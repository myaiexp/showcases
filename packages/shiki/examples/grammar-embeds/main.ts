// A custom grammar whose :::js blocks are highlighted by the bundled JavaScript grammar
import { createHighlighter, type LanguageRegistration } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const notebook: LanguageRegistration = {
  name: 'notebook',
  scopeName: 'source.notebook',
  embeddedLangs: ['javascript'],
  repository: {},
  patterns: [
    {
      begin: '^(:::)(js)\\s*$',
      end: '^(:::)\\s*$',
      beginCaptures: { 1: { name: 'punctuation.definition.tag.notebook' }, 2: { name: 'entity.name.tag.notebook' } },
      endCaptures: { 1: { name: 'punctuation.definition.tag.notebook' } },
      contentName: 'meta.embedded.block.javascript',
      // Everything between the fences goes to the JavaScript grammar.
      patterns: [{ include: 'source.js' }],
    },
    { match: '^>.*$', name: 'markup.quote.notebook' },
    { match: '\\*\\*[^*]+\\*\\*', name: 'markup.bold.notebook' },
  ],
};

const code = `Prices **with tax**, computed below.
:::js
const prices = [9.5, 12, 30]
const taxed = prices.map((p) => +(p * 1.24).toFixed(2))
console.log(taxed) // [11.78, 14.88, 37.2]
:::
> Rates change; check before using.`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240 });
  const highlighter = stage.own(await createHighlighter({ langs: ['javascript', notebook], themes: ['laserwave', 'vitesse-light'] }));
  const out = stage.pane();
  const show = (theme: string) => stage.show(out, highlighter.codeToHtml(code, { lang: 'notebook', theme }));
  show('laserwave');
  stage.say(`Loaded languages: ${highlighter.getLoadedLanguages().join(', ')}`);
  stage.every(2200, (i) => show(i % 2 ? 'laserwave' : 'vitesse-light'));
  return stage.dispose;
};

export default mount;
