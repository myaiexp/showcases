// Theme rules with fontStyle: bold, italic, underline and strikethrough on token types
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const SAMPLE = `// Styles come from the theme
class Car {
  int speed = 42;
  String run(String name) {
    if (speed > 10) {
      return "go " + name;
    }
    return "stop";
  }
}
`;

const STYLES = ['bold', 'italic', 'underline', 'strikethrough', 'bold italic', ''];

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

    // fontStyle is a space-separated list: 'bold', 'italic', 'underline', 'strikethrough'
    const restyle = (keywordStyle: string): void => {
      monaco.editor.defineTheme('styled', {
        base: 'vs-dark',
        inherit: true,
        rules: [
          { token: 'keyword', foreground: 'ffa86a', fontStyle: keywordStyle },
          { token: 'comment', foreground: '8fa4b8', fontStyle: 'italic' },
          { token: 'string', foreground: 'a5e075', fontStyle: 'underline' },
          { token: 'number', foreground: 'ff7b9c', fontStyle: 'bold italic' },
        ],
        colors: {},
      });
      monaco.editor.setTheme('styled');
      stage.say(`keyword: fontStyle '${keywordStyle || ''}'`);
    };
    restyle('bold');

    stage.select('Keyword fontStyle', {
      options: STYLES.map((s) => ({ value: s, label: s || '(none)' })),
      value: 'bold',
      onChange: restyle,
    });

    if (stage.preview) {
      let i = 0;
      stage.loop(async () => {
        restyle(STYLES[i++ % STYLES.length]!);
        editor.setScrollTop(0);
        await stage.wait(1400);
      });
    }
  },
  { frame: true },
);
