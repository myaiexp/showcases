// Two editors in two languages share one Shiki theme, because Monaco keeps a single theme per window
import { shikiToMonaco } from '@shikijs/monaco';
import { createHighlighter } from 'shiki';
import './style.css';
import { baseOptions, editorPane, shikiMonacoExample } from '../../shared/monaco-example.ts';

const py = `def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a`;
const go = `func fib(n int) int {
	a, b := 0, 1
	for i := 0; i < n; i++ {
		a, b = b, a+b
	}
	return a
}`;

export default shikiMonacoExample(
  import.meta.url,
  async (stage, monaco) => {
    const highlighter = stage.own(await createHighlighter({ themes: ['vitesse-dark', 'vitesse-light'], langs: ['python', 'go'] }));
    for (const id of ['python', 'go']) monaco.languages.register({ id });
    shikiToMonaco(highlighter, monaco);

    for (const [value, language, height] of [[py, 'python', 190], [go, 'go', 210]] as const) {
      stage.own(
        monaco.editor.create(editorPane(stage, 'sm-editor', height), {
          ...baseOptions(stage),
          value,
          language,
          theme: 'vitesse-dark',
        }),
      );
    }
    const tag = stage.pane('sm-tag');
    const apply = (dark: boolean) => {
      // One call recolours both editors: the theme belongs to the window, not to an editor.
      monaco.editor.setTheme(dark ? 'vitesse-dark' : 'vitesse-light');
      tag.textContent = dark ? 'vitesse-dark' : 'vitesse-light';
    };
    tag.textContent = 'vitesse-dark';

    stage.say('Different languages, different grammars, one theme: Monaco cannot give two editors two themes.');
    stage.toggle('Dark', { checked: true, onChange: apply });
    stage.every(stage.preview ? 2000 : 3500, (n) => apply(n % 2 === 1));
  },
  { height: 440 },
);
