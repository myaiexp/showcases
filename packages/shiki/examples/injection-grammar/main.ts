// injectTo: a tiny grammar that adds TODO/FIXME markers inside other languages' comments
import { createHighlighter, type LanguageRegistration } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const todo: LanguageRegistration = {
  name: 'todo-comments',
  scopeName: 'todo.injection',
  // Which grammars to inject into, and where in them: L: means before their own patterns.
  injectTo: ['source.ts', 'source.python', 'source.rust'],
  injectionSelector: 'L:comment',
  repository: {},
  patterns: [
    { match: '\\b(TODO|FIXME)\\b', name: 'invalid.illegal.todo' },
    { match: '\\bNOTE\\b', name: 'markup.bold.note' },
  ],
};

const samples: [lang: string, code: string][] = [
  ['ts', `// TODO: cache this\nexport const load = (id: string) => db.get(id)\n/* FIXME handle 404, NOTE: see #12 */`],
  ['python', `# TODO: vectorise\ndef total(xs):\n    return sum(xs)  # FIXME: floats`],
  ['rust', `// NOTE: unsafe below\nfn main() {\n    // TODO: parse args\n    println!("hi");\n}`],
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 220 });
  const highlighter = stage.own(await createHighlighter({ langs: ['ts', 'python', 'rust', todo], themes: ['dark-plus'] }));
  const out = stage.pane();
  const show = ([lang, code]: [string, string]) => {
    stage.show(out, highlighter.codeToHtml(code, { lang, theme: 'dark-plus' }));
    stage.say(`${lang}: comments get the injected TODO/FIXME/NOTE patterns; strings and code do not`);
  };
  show(samples[0]!);
  stage.every(2000, (i) => show(samples[(i + 1) % samples.length]!));
  return stage.dispose;
};

export default mount;
