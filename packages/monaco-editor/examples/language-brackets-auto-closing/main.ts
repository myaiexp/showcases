// setLanguageConfiguration: brackets, autoClosingPairs and surroundingPairs for a language
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `say "hi" <<`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'quotes' });
    stage.own(
      monaco.languages.setMonarchTokensProvider('quotes', {
        tokenizer: { root: [[/"[^"]*"?/, 'string'], [/[a-z]+/, 'keyword'], [/<<|>>/, 'delimiter']] },
      }),
    );

    stage.own(
      monaco.languages.setLanguageConfiguration('quotes', {
        // Pairs that match: used for bracket matching and colouring
        brackets: [['(', ')'], ['<<', '>>']],
        // Typing the open text inserts the close text after the cursor
        autoClosingPairs: [
          { open: '(', close: ')' },
          { open: '<<', close: '>>' },
          { open: '"', close: '"', notIn: ['string'] },
        ],
        // Typing one of these with a selection wraps the selection
        surroundingPairs: [{ open: '(', close: ')' }, { open: '"', close: '"' }, { open: '<<', close: '>>' }],
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), {
        value: START,
        language: 'quotes',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        autoClosingBrackets: 'always',
        autoClosingQuotes: 'always',
        autoSurround: 'languageDefined',
      }),
    );
    const model = editor.getModel()!;
    stage.say('autoClosingPairs: ( ) and << >> and quotes; surroundingPairs wrap a selection');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue('say hello');
        editor.setPosition(model.getFullModelRange().getEndPosition());
        await stage.wait(800);
        await stage.type(editor, ' <<(');
        await stage.wait(1200);
        await stage.type(editor, '"x');
        await stage.wait(1200);
        editor.setSelection(new monaco.Selection(1, 1, 1, 4));
        await stage.type(editor, '(');
        await stage.wait(1800);
      });
    }
  },
  { frame: true, hint: 'Type ( or << or a quote; select a word and type ( to wrap it.' },
);
