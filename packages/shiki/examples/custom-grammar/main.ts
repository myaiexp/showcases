// A TextMate grammar written by hand for a tiny recipe language, loaded like any bundled one
import { createHighlighter, type LanguageRegistration } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const recipe: LanguageRegistration = {
  name: 'recipe',
  scopeName: 'source.recipe',
  patterns: [
    { match: '^#.*$', name: 'markup.heading.recipe' },
    { match: '^(serves)\\s+(\\d+)', captures: { 1: { name: 'keyword.control.recipe' }, 2: { name: 'constant.numeric.recipe' } } },
    { include: '#quantity' },
    { match: '@[\\w-]+', name: 'variable.other.ingredient.recipe' },
    { match: '~\\d+\\s*(min|h|s)', name: 'string.quoted.timer.recipe' },
    { match: '^\\s*(-|\\d+\\.)', name: 'punctuation.definition.list.recipe' },
    { match: '//.*$', name: 'comment.line.recipe' },
  ],
  repository: {
    quantity: { match: '\\b\\d+(\\.\\d+)?\\s*(g|kg|ml|l|tbsp|tsp)\\b', name: 'constant.numeric.quantity.recipe' },
  },
};

const code = `# Pancakes
serves 4
- 200 g @flour
- 2 @eggs and 300 ml @milk
1. Whisk @flour, @eggs and @milk for ~2 min
2. Rest the batter ~20 min // or overnight
3. Fry 60 ml at a time, ~1 min a side`;
const themes = ['github-dark', 'one-light', 'monokai', 'night-owl'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260 });
  const highlighter = stage.own(await createHighlighter({ langs: [recipe], themes }));
  const out = stage.pane();
  const show = (theme: string) => {
    stage.show(out, highlighter.codeToHtml(code, { lang: 'recipe', theme }));
    stage.say(`lang: 'recipe' in ${theme}: seven patterns, scopes coloured by the theme's own rules`);
  };
  stage.select('Theme', { options: themes.map((t) => ({ value: t, label: t })), onChange: show });
  show(themes[0]!);
  stage.every(1800, (i) => show(themes[(i + 1) % themes.length]!));
  return stage.dispose;
};

export default mount;
