// editor.action.inspectTokens: the Developer: Inspect Tokens widget over the token under the cursor
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `let msg = "hi" // greet
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'inspect' });
    stage.own(
      monaco.languages.setMonarchTokensProvider('inspect', {
        tokenizer: { root: [[/\/\/.*$/, 'comment'], [/"[^"]*"/, 'string'], [/\blet\b/, 'keyword'], [/[a-z]+/, 'identifier'], [/=/, 'operator']] },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), { value: START, language: 'inspect', automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
    );
    stage.say("trigger('editor.action.inspectTokens')");

    const inspect = (): void => void editor.trigger('demo', 'editor.action.inspectTokens', {});
    stage.button('Inspect tokens', { onClick: inspect });

    if (stage.preview) {
      const columns = [2, 6, 12, 18];
      let i = 0;
      stage.loop(async () => {
        editor.setPosition({ lineNumber: 1, column: columns[i++ % columns.length]! });
        inspect();
        await stage.wait(2000);
      });
    }
  },
  { frame: true, hint: 'Click a token and press F1, then "Developer: Inspect Tokens" (or use the button).' },
);
