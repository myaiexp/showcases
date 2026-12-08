// inherit: false drops the base theme's token rules; inherit: true keeps them
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const SAMPLE = `// Only keywords get a rule
int limit = 10;
String check(int n) {
  return n > limit ? "big" : "small";
}
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: SAMPLE,
        language: 'java',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
      }),
    );

    // The same single rule, defined with and without the base theme's rules underneath
    const define = (inherit: boolean): void => {
      monaco.editor.defineTheme('one-rule', {
        base: 'vs-dark',
        inherit,
        rules: [{ token: 'keyword', foreground: 'ff6fa8', fontStyle: 'bold' }],
        colors: {},
      });
      monaco.editor.setTheme('one-rule');
      stage.say(`inherit: ${inherit} (only 'keyword' has a rule of its own)`);
    };
    define(true);

    stage.toggle('inherit', { checked: true, onChange: define });

    if (stage.preview) {
      let inherit = true;
      stage.loop(async () => {
        inherit = !inherit;
        define(inherit);
        editor.setScrollTop(0);
        await stage.wait(1800);
      });
    }
  },
  { frame: true },
);
