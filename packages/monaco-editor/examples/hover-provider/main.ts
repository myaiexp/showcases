// registerHoverProvider: Markdown hovers for durations in a tiny recipe language
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `# oven 200C
bake bread 45min
rest 10min
slice and serve
`;

const NOTES: Record<string, string> = {
  bread: 'A **loaf**. Needs `45min` at 200C.',
  oven: 'Heats the kitchen.',
};

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'steps' });

    stage.own(
      monaco.languages.registerHoverProvider('steps', {
        provideHover(model, position) {
          const line = model.getLineContent(position.lineNumber);
          // A duration such as 45min under the pointer
          for (const m of line.matchAll(/(\d+)min/g)) {
            const range = new monaco.Range(position.lineNumber, m.index + 1, position.lineNumber, m.index + 1 + m[0].length);
            if (!range.containsPosition(position)) continue;
            const mins = Number(m[1]);
            return {
              range,
              contents: [{ value: `**${mins} minutes**` }, { value: `That is ${(mins / 60).toFixed(2)} h, or ${mins * 60} s.` }],
            };
          }
          // Otherwise a known word
          const word = model.getWordAtPosition(position);
          const note = word && NOTES[word.word];
          if (!word || !note) return null;
          return {
            range: new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn),
            contents: [{ value: `\`${word.word}\`` }, { value: note }],
          };
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'steps',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
      }),
    );
    stage.say('provideHover(model, position) → { range, contents: [markdown] }');

    if (stage.preview) {
      const spots: [number, number][] = [
        [2, 8],
        [2, 16],
        [3, 8],
      ];
      let i = 0;
      stage.loop(async () => {
        const [lineNumber, column] = spots[i++ % spots.length]!;
        editor.setPosition({ lineNumber, column });
        editor.trigger('demo', 'editor.action.showHover', {});
        await stage.wait(2200);
      });
    }
  },
  { frame: true, hint: 'Hover over "bread", "oven" or a duration such as 45min.' },
);
