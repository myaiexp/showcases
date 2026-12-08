// folding.markers in a language configuration: #region / #endregion lines fold what they enclose
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `#region setup
set a 1
set b 2
#endregion
#region run
go a
go b
#endregion
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'regions' });
    stage.own(monaco.languages.setMonarchTokensProvider('regions', { tokenizer: { root: [[/#(end)?region.*$/, 'comment'], [/\b(set|go)\b/, 'keyword']] } }));

    stage.own(
      monaco.languages.setLanguageConfiguration('regions', {
        // Lines that match start/end open and close a foldable region
        folding: { markers: { start: /^\s*#region\b/, end: /^\s*#endregion\b/ } },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), {
        value: START,
        language: 'regions',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        folding: true,
        showFoldingControls: 'always',
      }),
    );
    stage.say('folding: { markers: { start: /^\\s*#region/, end: /^\\s*#endregion/ } }');

    stage.button('Fold all', { onClick: () => editor.trigger('demo', 'editor.foldAll', {}) });
    stage.button('Unfold all', { onClick: () => editor.trigger('demo', 'editor.unfoldAll', {}) });

    if (stage.preview) {
      stage.loop(async () => {
        editor.trigger('demo', 'editor.unfoldAll', {});
        await stage.wait(1200);
        editor.setPosition({ lineNumber: 1, column: 1 });
        editor.trigger('demo', 'editor.fold', {});
        await stage.wait(1200);
        editor.trigger('demo', 'editor.foldAll', {});
        await stage.wait(1500);
      });
    }
  },
  { frame: true },
);
