// bracket: '@open' and '@close' with a token class per tag name, so each tag matches only its own end
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `<ul>
  <li>one</li>
  <li><b>two</b></li>
</ul>
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'tagpairs' });

    stage.own(
      monaco.languages.setMonarchTokensProvider('tagpairs', {
        tokenizer: {
          root: [
            // The class "tag-$1" holds the name, so only equal names pair up
            [/<(\w+)>/, { token: 'tag-$1', bracket: '@open' }],
            [/<\/(\w+)>/, { token: 'tag-$1', bracket: '@close' }],
            [/[^<]+/, ''],
          ],
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), {
        value: START,
        language: 'tagpairs',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        matchBrackets: 'always',
      }),
    );
    stage.say("{ token: 'tag-$1', bracket: '@open' } / '@close'");

    if (stage.preview) {
      const spots: [number, number][] = [
        [1, 3],
        [3, 12],
        [2, 6],
      ];
      let i = 0;
      stage.loop(async () => {
        const [lineNumber, column] = spots[i++ % spots.length]!;
        editor.setPosition({ lineNumber, column });
        await stage.wait(1700);
      });
    }
  },
  { frame: true, hint: 'Put the cursor next to a tag.' },
);
