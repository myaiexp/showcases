// A theme with no token rules: only the editor colours (selection, line highlight, brackets)
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const SAMPLE = `double area(double w, double h) {
  return (w * h) / 2;
}
int[] sizes = { 3, 4, 5, 6 };
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    // rules stays empty: tokens keep the base theme's colours, only the UI is repainted
    monaco.editor.defineTheme('ocean-ui', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#10252f',
        'editor.foreground': '#cfe8ef',
        'editor.lineHighlightBackground': '#1b3a47',
        'editor.selectionBackground': '#2f7f93aa',
        'editor.inactiveSelectionBackground': '#2f7f9366',
        'editorBracketMatch.background': '#e8a33d55',
        'editorBracketMatch.border': '#e8a33d',
        'editorLineNumber.foreground': '#4d7886',
        'editorLineNumber.activeForeground': '#9fd6e6',
        'editorCursor.foreground': '#e8a33d',
      },
    });

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: SAMPLE,
        language: 'java',
        theme: 'ocean-ui',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        matchBrackets: 'always',
      }),
    );
    stage.say("defineTheme('ocean-ui', { rules: [], colors })");

    if (stage.preview) {
      // Walk a selection and the cursor over the code so the colours show
      const steps = [
        () => editor.setSelection(new monaco.Selection(2, 10, 2, 24)),
        () => editor.setSelection(new monaco.Selection(4, 15, 4, 15)),
        () => editor.setSelection(new monaco.Selection(1, 1, 3, 2)),
        () => editor.setSelection(new monaco.Selection(1, 16, 1, 16)),
      ];
      let i = 0;
      stage.loop(async () => {
        steps[i++ % steps.length]!();
        await stage.wait(1400);
      });
    } else {
      editor.setSelection(new monaco.Selection(2, 10, 2, 24));
    }
  },
  { frame: true, hint: 'Select text or put the cursor next to a bracket.' },
);
