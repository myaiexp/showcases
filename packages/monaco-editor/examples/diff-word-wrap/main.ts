// diffWordWrap: long prose lines wrap inside both sides of the diff
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const ORIGINAL = `The editor compares two texts line by line and then character by character, so a single changed word inside a long paragraph is easy to spot.
Short line.
`;
const MODIFIED = `The editor compares two texts line by line and then word by word, so a single changed word inside a very long paragraph is easy to spot.
Short line.
`;

export default monacoExample(import.meta.url, async (stage) => {
  const diff = stage.own(
    monaco.editor.createDiffEditor(stage.pane({ height: 240 }), {
      diffWordWrap: 'on',
      // Two columns in the full view; a pane under 600px (a card) shows the inline view
      renderSideBySideInlineBreakpoint: 600,
      automaticLayout: true,
      fontSize: stage.font,
      minimap: { enabled: false },
    }),
  );
  diff.setModel({
    original: stage.own(monaco.editor.createModel(ORIGINAL, 'plaintext')),
    modified: stage.own(monaco.editor.createModel(MODIFIED, 'plaintext')),
  });

  const set = (wrap: 'on' | 'off'): void => {
    diff.updateOptions({ diffWordWrap: wrap });
    stage.say(`diffWordWrap: '${wrap}'`);
  };
  set('on');
  stage.select('diffWordWrap', {
    options: [
      { value: 'on' as const, label: 'on' },
      { value: 'off' as const, label: 'off' },
    ],
    value: 'on',
    onChange: set,
  });
  if (stage.preview) stage.every(3000, (n) => set(n % 2 === 0 ? 'off' : 'on'));
});
