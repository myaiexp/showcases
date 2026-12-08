// experimental.showMoves: a block that moved is drawn as a move, not a delete and an add
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const helper = ['function clamp(v, lo, hi) {', '  if (v < lo) return lo;', '  if (v > hi) return hi;', '  return v;', '}'];
const main = ['function main() {', '  const x = clamp(read(), 0, 10);', '  print(x);', '}'];
const ORIGINAL = [...helper, '', ...main, ''].join('\n');
// The helper moved below main and one line inside it changed
const MODIFIED = [...main, '', ...helper.map((l) => l.replace('return v;', 'return Math.round(v);')), ''].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const diff = stage.own(
    monaco.editor.createDiffEditor(stage.pane({ height: 300 }), {
      // Move detection needs the advanced algorithm (the default)
      diffAlgorithm: 'advanced',
      experimental: { showMoves: true },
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

  const set = (on: boolean): void => {
    diff.updateOptions({ experimental: { showMoves: on } });
    stage.say(`experimental.showMoves: ${on}`);
  };
  set(true);
  stage.toggle('Show moves', { checked: true, onChange: set });
  if (stage.preview) stage.every(3000, (n) => set(n % 2 === 1));
});
