// hideUnchangedRegions: fold away long stretches the two sides share
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const base = Array.from({ length: 120 }, (_, i) => `  row(${i + 1}, "unchanged line ${i + 1}");`);
const ORIGINAL = ['function table() {', ...base, '}'].join('\n');
const MODIFIED = ['function table() {', ...base.map((l, i) => (i === 40 ? '  row(41, "this line changed");' : i === 95 ? '  row(96, "and this one");' : l)), '}'].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const diff = stage.own(
    monaco.editor.createDiffEditor(stage.pane({ height: 320 }), {
      // Collapse unchanged runs, keeping three lines of context around each change
      hideUnchangedRegions: { enabled: true, contextLineCount: 3, minimumLineCount: 3, revealLineCount: 20 },
      // Two columns in the full view; a pane under 600px (a card) shows the inline view
      renderSideBySideInlineBreakpoint: 600,
      automaticLayout: true,
      fontSize: stage.font,
      minimap: { enabled: false },
    }),
  );
  diff.setModel({
    original: stage.own(monaco.editor.createModel(ORIGINAL, 'javascript')),
    modified: stage.own(monaco.editor.createModel(MODIFIED, 'javascript')),
  });
  stage.say('hideUnchangedRegions: { enabled: true, contextLineCount: 3 }');

  const set = (enabled: boolean, context: number): void => {
    diff.updateOptions({ hideUnchangedRegions: { enabled, contextLineCount: context } });
    stage.say(enabled ? `hideUnchangedRegions, ${context} lines of context` : 'every line shown');
  };
  let context = 3;
  let enabled = true;
  stage.toggle('Hide unchanged regions', { checked: true, onChange: (on) => set((enabled = on), context) });
  stage.slider('Context lines', { min: 0, max: 10, step: 1, value: 3, onInput: (v) => set(enabled, (context = v)) });
  if (stage.preview) stage.every(2600, (n) => set(true, [3, 1, 6][n % 3]!));
});
