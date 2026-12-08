// defineTheme: a theme built on vs-dark with its own token rules and editor colours
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.editor.defineTheme('sunset', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'keyword', foreground: 'ff8f5a', fontStyle: 'bold' },
        { token: 'string', foreground: 'ffd479' },
        { token: 'comment', foreground: '8a7a9c', fontStyle: 'italic' },
        { token: 'number', foreground: 'ff6fa8' },
      ],
      colors: {
        'editor.background': '#2a1b2e',
        'editor.lineHighlightBackground': '#3a2640',
        'editorLineNumber.foreground': '#7d5f86',
        'editorCursor.foreground': '#ffb36b',
      },
    });
    stage.own(
      monaco.editor.create(stage.pane(), {
        value: '// warm colours\nconst sun = "setting";\nlet hours = 18.5;\nif (sun) {\n  console.log(hours);\n}\n',
        language: 'javascript',
        theme: 'sunset',
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    stage.say("defineTheme('sunset', { base, inherit, rules, colors })");
  },
  { frame: true },
);
