// switchTo changes state without pushing: one @pop at the end leaves all three steps
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `[red | green | blue] and [one | two | three | four]
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'steps3' });

    stage.own(
      monaco.languages.setMonarchTokensProvider('steps3', {
        tokenizer: {
          root: [
            [/\[/, 'delimiter', '@first'],
            [/[a-z]+/, 'identifier'],
          ],
          first: [
            [/[a-z]+/, 'word.first'],
            // switchTo replaces the current state; nothing is pushed on the stack
            [/\|/, { token: 'delimiter', switchTo: '@second' }],
            [/\]/, 'delimiter', '@pop'],
          ],
          second: [
            [/[a-z]+/, 'word.second'],
            [/\|/, { token: 'delimiter', switchTo: '@later' }],
            [/\]/, 'delimiter', '@pop'],
          ],
          later: [
            [/[a-z]+/, 'word.later'],
            [/\|/, 'delimiter'],
            [/\]/, 'delimiter', '@pop'],
          ],
        },
      }),
    );

    monaco.editor.defineTheme('steps3', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'word.first', foreground: 'ff8f5a', fontStyle: 'bold' },
        { token: 'word.second', foreground: '7fd1ff', fontStyle: 'bold' },
        { token: 'word.later', foreground: 'a5e075', fontStyle: 'bold' },
      ],
      colors: {},
    });

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 160 }), { value: START, language: 'steps3', theme: 'steps3', automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
    );
    const model = editor.getModel()!;
    stage.say("[/\\|/, { token: 'delimiter', switchTo: '@second' }]");

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition({ lineNumber: 1, column: 40 });
        await stage.wait(1800);
        await stage.type(editor, ' | five');
        await stage.wait(2200);
      });
    }
  },
  { frame: true },
);
