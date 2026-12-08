// registerFoldingRangeProvider: fold regions you define yourself, here "== heading ==" sections
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `== Shopping ==
milk
eggs
== Chores ==
laundry
dishes
== Ideas ==
garden shed
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'sections' });

    stage.own(
      monaco.languages.registerFoldingRangeProvider('sections', {
        provideFoldingRanges(model) {
          const heads: number[] = [];
          for (let line = 1; line <= model.getLineCount(); line++) {
            if (model.getLineContent(line).startsWith('==')) heads.push(line);
          }
          // Each section folds from its heading to the line before the next one
          return heads.map((start, i) => ({
            start,
            end: (heads[i + 1] ?? model.getLineCount() + 1) - 1,
            kind: monaco.languages.FoldingRangeKind.Region,
          }));
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'sections',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        folding: true,
        showFoldingControls: 'always',
      }),
    );
    stage.say('provideFoldingRanges → FoldingRange { start, end, kind }');

    if (stage.preview) {
      stage.loop(async () => {
        editor.trigger('demo', 'editor.unfoldAll', {});
        await stage.wait(1200);
        editor.setPosition({ lineNumber: 4, column: 1 });
        editor.trigger('demo', 'editor.fold', {});
        await stage.wait(1000);
        editor.trigger('demo', 'editor.foldAll', {});
        await stage.wait(1400);
      });
    } else {
      stage.button('Fold all', { onClick: () => editor.trigger('demo', 'editor.foldAll', {}) });
      stage.button('Unfold all', { onClick: () => editor.trigger('demo', 'editor.unfoldAll', {}) });
    }
  },
  { frame: true, hint: 'Click the arrows in the gutter next to a heading.' },
);
