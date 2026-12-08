// autoClosing*: the closing character that appears as you type an opener
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

type Mode = 'always' | 'languageDefined' | 'beforeWhitespace' | 'never';
const modes: Mode[] = ['always', 'languageDefined', 'beforeWhitespace', 'never'];

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), {
        value: 'const x = ',
        language: 'javascript',
        autoClosingBrackets: 'always',
        autoClosingQuotes: 'always',
        autoClosingDelete: 'auto',
        autoClosingOvertype: 'auto',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );

    stage.select<Mode>('autoClosingBrackets', { options: modes.map((v) => ({ value: v, label: v })), value: 'always', onChange: (v) => editor.updateOptions({ autoClosingBrackets: v }) });
    stage.select<Mode>('autoClosingQuotes', { options: modes.map((v) => ({ value: v, label: v })), value: 'always', onChange: (v) => editor.updateOptions({ autoClosingQuotes: v }) });
    stage.select<'always' | 'auto' | 'never'>('autoClosingOvertype', {
      options: [{ value: 'auto', label: 'auto' }, { value: 'always', label: 'always' }, { value: 'never', label: 'never' }],
      value: 'auto',
      onChange: (v) => editor.updateOptions({ autoClosingOvertype: v }),
    });
    stage.say("autoClosingBrackets: 'always', autoClosingQuotes: 'always'");

    if (stage.preview) {
      stage.loop(async () => {
        for (const m of ['always', 'never'] as Mode[]) {
          editor.updateOptions({ autoClosingBrackets: m, autoClosingQuotes: m });
          stage.say(`autoClosingBrackets/Quotes: '${m}'`);
          editor.setValue('const x = ');
          editor.setPosition({ lineNumber: 1, column: 11 });
          // Typed "(" and quote: with 'always' the closing mark appears by itself
          await stage.type(editor, 'f("a');
          await stage.wait(1800);
        }
      });
    }
  },
  { hint: 'Click at the end of the line and type ( [ { or a quote.' },
);
