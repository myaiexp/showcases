// nextEmbedded: hand tagged blocks to other languages' tokenizers, then @pop back out
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `<h1>Report</h1>
<sql>select name from people</sql>
<python>print("total", 3 + 4)</python>
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'report' });

    stage.own(
      monaco.languages.setMonarchTokensProvider('report', {
        tokenizer: {
          root: [
            // Entering a block: keep tokenizing in another state, handing the text to that language
            [/(<sql>)/, { token: 'tag', next: '@sqlBlock', nextEmbedded: 'sql' }],
            [/(<python>)/, { token: 'tag', next: '@pythonBlock', nextEmbedded: 'python' }],
            [/<\/?\w+>/, 'tag'],
            [/[^<]+/, ''],
          ],
          sqlBlock: [
            [/[^<]+/, ''],
            // The closing tag is read again by root once the embedded part is left
            [/<\/sql>/, { token: '@rematch', next: '@pop', nextEmbedded: '@pop' }],
            [/</, ''],
          ],
          pythonBlock: [
            [/[^<]+/, ''],
            [/<\/python>/, { token: '@rematch', next: '@pop', nextEmbedded: '@pop' }],
            [/</, ''],
          ],
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), { value: START, language: 'report', automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, wordWrap: 'on' }),
    );
    const model = editor.getModel()!;
    stage.say("{ token: 'tag', next: '@sqlBlock', nextEmbedded: 'sql' }");

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition({ lineNumber: 3, column: 22 });
        await stage.wait(1500);
        await stage.type(editor, ' where age > 3');
        await stage.wait(2200);
      });
    }
  },
  { frame: true, hint: 'Edit inside the <sql> or <python> block: the colours come from those languages.' },
);
