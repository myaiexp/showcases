// registerInlayHintsProvider: parameter-name and type hints drawn inside the text
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `let side = 3
let ratio = 0.5
area(side, 4)
tint("red", ratio)
`;

const PARAMS: Record<string, string[]> = { area: ['width', 'height'], tint: ['colour', 'amount'] };

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'shapes' });

    stage.own(
      monaco.languages.registerInlayHintsProvider('shapes', {
        provideInlayHints(model) {
          const hints: monaco.languages.InlayHint[] = [];
          for (let line = 1; line <= model.getLineCount(); line++) {
            const text = model.getLineContent(line);
            // A type hint after the name in "let name = 12"
            const decl = /^let (\w+) = (\d+(?:\.\d+)?)/.exec(text);
            if (decl) {
              hints.push({
                label: decl[2]!.includes('.') ? ': float' : ': int',
                kind: monaco.languages.InlayHintKind.Type,
                position: { lineNumber: line, column: 5 + decl[1]!.length },
                paddingLeft: false,
              });
            }
            // A parameter hint in front of each argument of a known call
            const call = /^(\w+)\((.*)\)/.exec(text);
            const names = call && PARAMS[call[1]!];
            if (!call || !names) continue;
            let column = call[1]!.length + 2;
            call[2]!.split(',').forEach((arg, i) => {
              const lead = arg.length - arg.trimStart().length;
              if (names[i]) {
                hints.push({
                  label: `${names[i]}:`,
                  kind: monaco.languages.InlayHintKind.Parameter,
                  position: { lineNumber: line, column: column + lead },
                  paddingRight: true,
                });
              }
              column += arg.length + 1;
            });
          }
          return { hints, dispose() {} };
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'shapes',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        inlayHints: { enabled: 'on' },
      }),
    );
    const model = editor.getModel()!;
    stage.say('provideInlayHints → InlayHint { label, kind, position, paddingRight }');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition(model.getFullModelRange().getEndPosition());
        await stage.wait(1500);
        await stage.type(editor, 'area(8, 2)');
        await stage.wait(2400);
      });
    }
  },
  { frame: true, hint: 'Add another call such as area(2, 5) and the hints follow.' },
);
