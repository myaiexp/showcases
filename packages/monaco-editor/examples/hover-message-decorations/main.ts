// hoverMessage: markdown notes that appear when hovering a decorated range
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = ['const retries = 3;', 'const timeoutMs = 5000;', 'await fetchAll(retries, timeoutMs);'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 220 }), {
        value: CODE,
        language: 'javascript',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    // The message is markdown: bold, code and lists all work
    editor.createDecorationsCollection([
      {
        range: new monaco.Range(1, 7, 1, 14),
        options: { inlineClassName: 'hm-note', hoverMessage: [{ value: '**retries**' }, { value: 'How many times a request is tried again.\n\n- default `3`\n- set `0` to disable' }] },
      },
      {
        range: new monaco.Range(2, 7, 2, 16),
        options: { inlineClassName: 'hm-note', hoverMessage: { value: '**timeoutMs**: milliseconds before a request is cancelled.' } },
      },
    ]);
    stage.say('hoverMessage: { value } as markdown');

    if (stage.preview) {
      stage.loop(async () => {
        for (const [l, c] of [[1, 10], [2, 10]] as const) {
          editor.setPosition({ lineNumber: l, column: c });
          // showHover opens the popup without a pointer
          editor.trigger('demo', 'editor.action.showHover', {});
          await stage.wait(2200);
          editor.trigger('demo', 'editor.action.hideHover', {});
          await stage.wait(500);
        }
      });
    }
  },
  { hint: 'Hover over the underlined words.' },
);
