// onDidChangeModelContent: what each edit looked like
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), {
        value: 'edit me',
        language: 'plaintext',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    const log: string[] = [];
    // The editor has its own onDidChangeModelContent that follows the current model
    stage.own(
      editor.onDidChangeModelContent((e) => {
        const what = e.changes.map((c) => `${c.range.startLineNumber}:${c.range.startColumn} -${c.rangeLength} +${JSON.stringify(c.text)}`).join('; ');
        const flag = e.isUndoing ? ' (undo)' : e.isRedoing ? ' (redo)' : e.isFlush ? ' (setValue)' : '';
        log.push(`v${e.versionId}${flag}: ${what}`);
        stage.info(log.slice(-6).join('\n'));
        stage.say(`version ${e.versionId}: ${e.changes.length} change${e.changes.length === 1 ? '' : 's'}${flag}`);
      }),
    );
    stage.button('Undo', { onClick: () => editor.trigger('ui', 'undo', {}) });
    stage.button('Redo', { onClick: () => editor.trigger('ui', 'redo', {}) });

    if (stage.preview) {
      stage.loop(async () => {
        editor.setValue('edit me');
        editor.setPosition({ lineNumber: 1, column: 8 });
        await stage.wait(700);
        await stage.type(editor, ' now');
        await stage.wait(500);
        editor.trigger('demo', 'undo', {});
        await stage.wait(900);
        editor.trigger('demo', 'redo', {});
        await stage.wait(1400);
      });
    }
  },
  { hint: 'Type, undo and redo, and watch the log.' },
);
