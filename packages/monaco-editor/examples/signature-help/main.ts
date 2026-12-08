// registerSignatureHelpProvider: parameter hints with overloads and a highlighted active parameter
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = '// call mix( and add commas\n';

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'calls' });

    stage.own(
      monaco.languages.registerSignatureHelpProvider('calls', {
        // Typing "(" or "," asks for help; "," also re-asks while the popup is open
        signatureHelpTriggerCharacters: ['('],
        signatureHelpRetriggerCharacters: [','],
        provideSignatureHelp(model, position) {
          const before = model.getValueInRange(new monaco.Range(position.lineNumber, 1, position.lineNumber, position.column));
          const open = before.lastIndexOf('(');
          if (open < 0 || !/\bmix\s*$/.test(before.slice(0, open))) return null;
          // The active parameter is how many commas follow the "("
          const activeParameter = before.slice(open).split(',').length - 1;
          return {
            value: {
              activeSignature: activeParameter > 1 ? 1 : 0,
              activeParameter,
              signatures: [
                {
                  label: 'mix(bowl: string, item: string)',
                  documentation: 'Stir an item into a bowl.',
                  parameters: [
                    { label: 'bowl: string', documentation: 'Which bowl to use.' },
                    { label: 'item: string', documentation: 'What goes in.' },
                  ],
                },
                {
                  label: 'mix(bowl: string, item: string, seconds: number)',
                  documentation: 'Stir for a while.',
                  parameters: [
                    { label: 'bowl: string', documentation: 'Which bowl to use.' },
                    { label: 'item: string', documentation: 'What goes in.' },
                    { label: 'seconds: number', documentation: 'How long to stir.' },
                  ],
                },
              ],
            },
            dispose() {},
          };
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'calls',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        parameterHints: { enabled: true, cycle: true },
      }),
    );
    const model = editor.getModel()!;
    stage.say('provideSignatureHelp → signatures, activeSignature, activeParameter');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition(model.getFullModelRange().getEndPosition());
        await stage.wait(600);
        await stage.type(editor, 'mix(');
        await stage.wait(1400);
        await stage.type(editor, 'big, ');
        await stage.wait(1400);
        await stage.type(editor, 'egg, ');
        await stage.wait(1800);
      });
    }
  },
  { frame: true, hint: 'Type "mix(" then commas. Up/Down switches between the two overloads.' },
);
