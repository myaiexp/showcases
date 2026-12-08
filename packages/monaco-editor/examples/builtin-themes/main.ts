// The four built-in themes, switched with setTheme
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const SAMPLE = `// Price with tax
class Price {
  static final double RATE = 0.24;

  double withTax(double price) {
    String label = "total";
    return price * (1 + RATE);
  }
}
`;

const THEMES = ['vs', 'vs-dark', 'hc-black', 'hc-light'];

export default monacoExample(
  import.meta.url,
  (stage) => {
    stage.own(
      monaco.editor.create(stage.pane(), {
        value: SAMPLE,
        language: 'java',
        theme: 'vs-dark',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
      }),
    );

    // setTheme takes one of the built-in names and restyles every editor in the window
    const apply = (name: string): void => {
      monaco.editor.setTheme(name);
      stage.say(`monaco.editor.setTheme('${name}')`);
    };
    apply('vs-dark');

    stage.select('Theme', {
      options: THEMES.map((name) => ({ value: name, label: name })),
      value: 'vs-dark',
      onChange: apply,
    });

    if (stage.preview) {
      let i = 0;
      stage.loop(async () => {
        apply(THEMES[i++ % THEMES.length]!);
        await stage.wait(1500);
      });
    }
  },
  { frame: true },
);
