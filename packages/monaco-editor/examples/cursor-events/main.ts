// onDidChangeCursorPosition: position, reason and secondary cursors
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['one two three', 'four five six', 'seven eight nine'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), {
        value: CODE,
        language: 'plaintext',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    const log: string[] = [];
    stage.own(
      editor.onDidChangeCursorPosition((e) => {
        // reason is a CursorChangeReason: NotSet, ContentFlush, RecoverFromMarkers, Explicit, Paste, Undo, Redo
        log.push(`position ${e.position.lineNumber}:${e.position.column}  reason ${monaco.editor.CursorChangeReason[e.reason]}  secondary ${e.secondaryPositions.length}`);
        stage.info(log.slice(-6).join('\n'));
        stage.say(`cursor ${e.position.lineNumber}:${e.position.column} (${monaco.editor.CursorChangeReason[e.reason]})`);
      }),
    );
    stage.own(
      editor.onDidChangeCursorSelection((e) => {
        const s = e.selection;
        stage.say(s.isEmpty() ? `caret ${s.positionLineNumber}:${s.positionColumn}` : `selected ${s.startLineNumber}:${s.startColumn} → ${s.endLineNumber}:${s.endColumn}`);
      }),
    );

    if (stage.preview) {
      stage.loop(async () => {
        editor.setPosition({ lineNumber: 1, column: 5 });
        await stage.wait(1000);
        editor.trigger('demo', 'cursorEnd', {});
        await stage.wait(1000);
        editor.trigger('demo', 'cursorDownSelect', {});
        await stage.wait(1100);
        editor.setSelection(new monaco.Selection(3, 1, 3, 6));
        await stage.wait(1100);
        editor.setPosition({ lineNumber: 1, column: 1 });
      });
    }
  },
  { hint: 'Click and use the arrow keys with Shift.' },
);
