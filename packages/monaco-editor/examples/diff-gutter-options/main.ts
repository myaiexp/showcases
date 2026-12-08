// The diff editor's chrome: +/- indicators, revert arrows and the overview ruler
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const ORIGINAL = `width = 640
height = 480
fullscreen = false
vsync = true
`;
const MODIFIED = `width = 1280
height = 720
fullscreen = true
vsync = true
fps_limit = 144
`;

type Flag = 'renderIndicators' | 'renderMarginRevertIcon' | 'renderOverviewRuler';
const FLAGS: Flag[] = ['renderIndicators', 'renderMarginRevertIcon', 'renderOverviewRuler'];

export default monacoExample(import.meta.url, async (stage) => {
  const diff = stage.own(
    monaco.editor.createDiffEditor(stage.pane({ height: 220 }), {
      renderIndicators: true,
      renderMarginRevertIcon: true,
      renderOverviewRuler: true,
      // Revert arrows act on the modified side, so let it be edited
      readOnly: false,
      // Two columns in the full view; a pane under 600px (a card) shows the inline view
      renderSideBySideInlineBreakpoint: 600,
      automaticLayout: true,
      fontSize: stage.font,
      minimap: { enabled: false },
    }),
  );
  diff.setModel({
    original: stage.own(monaco.editor.createModel(ORIGINAL, 'ini')),
    modified: stage.own(monaco.editor.createModel(MODIFIED, 'ini')),
  });

  const state: Record<Flag, boolean> = { renderIndicators: true, renderMarginRevertIcon: true, renderOverviewRuler: true };
  const apply = (): void => {
    diff.updateOptions(state);
    stage.say(FLAGS.filter((f) => !state[f]).map((f) => `${f}: false`).join(', ') || 'all on');
  };
  for (const flag of FLAGS) stage.toggle(flag, { checked: true, onChange: (on) => ((state[flag] = on), apply()) });
  if (stage.preview) {
    stage.every(2200, (n) => {
      for (const f of FLAGS) state[f] = true;
      const off = FLAGS[n % 4];
      if (off) state[off] = false;
      apply();
    });
  }
});
