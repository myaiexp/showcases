// autoSurround: typing a quote or bracket over a selection wraps it
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = 'const word = hello;\nconst other = world;';

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), {
        value: CODE,
        language: 'javascript',
        autoSurround: 'languageDefined',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );

    type Mode = 'languageDefined' | 'quotes' | 'brackets' | 'never';
    const modes: Mode[] = ['languageDefined', 'quotes', 'brackets', 'never'];
    const apply = (m: Mode): void => {
      editor.updateOptions({ autoSurround: m });
      stage.say(`autoSurround: '${m}'`);
    };
    stage.select<Mode>('autoSurround', { options: modes.map((v) => ({ value: v, label: v })), value: 'languageDefined', onChange: apply });
    apply('languageDefined');

    if (stage.preview) {
      stage.loop(async () => {
        for (const m of modes) {
          apply(m);
          editor.setValue(CODE);
          // Select "hello" and type a quote, then select "world" and type a bracket
          editor.setSelection(new monaco.Selection(1, 14, 1, 19));
          await stage.wait(500);
          editor.trigger('demo', 'type', { text: '"' });
          await stage.wait(700);
          editor.setSelection(new monaco.Selection(2, 15, 2, 20));
          await stage.wait(500);
          editor.trigger('demo', 'type', { text: '(' });
          await stage.wait(1000);
        }
      });
    }
  },
  { hint: 'Select a word and type " or ( to see it wrapped or replaced.' },
);
