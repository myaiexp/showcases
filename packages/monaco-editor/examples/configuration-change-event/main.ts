// onDidChangeConfiguration: which options just changed
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['const settings = {', '  wrap: true,', '  size: 14,', '};'].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 200 }), {
      value: CODE,
      language: 'javascript',
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );
  const O = monaco.editor.EditorOption;
  stage.own(
    editor.onDidChangeConfiguration((e) => {
      // hasChanged asks about one option at a time
      const changed = [
        e.hasChanged(O.fontSize) && 'fontSize',
        e.hasChanged(O.lineNumbers) && 'lineNumbers',
        e.hasChanged(O.wordWrap) && 'wordWrap',
        e.hasChanged(O.readOnly) && 'readOnly',
      ].filter(Boolean);
      stage.say(changed.length ? `changed: ${changed.join(', ')}` : 'changed: something else (layout, font info …)');
      stage.info(`fontSize ${editor.getOption(O.fontSize)}, wordWrap ${editor.getOption(O.wordWrap)}, readOnly ${editor.getOption(O.readOnly)}`);
    }),
  );
  stage.button('fontSize +2', { onClick: () => editor.updateOptions({ fontSize: editor.getOption(O.fontSize) + 2 }) });
  stage.button('Toggle lineNumbers', { onClick: () => editor.updateOptions({ lineNumbers: editor.getOption(O.lineNumbers).renderType === 0 ? 'on' : 'off' }) });
  stage.button('Toggle readOnly', { onClick: () => editor.updateOptions({ readOnly: !editor.getOption(O.readOnly) }) });

  if (stage.preview) {
    stage.loop(async () => {
      editor.updateOptions({ fontSize: 14, lineNumbers: 'on', readOnly: false });
      await stage.wait(1000);
      editor.updateOptions({ fontSize: 15 });
      await stage.wait(1200);
      editor.updateOptions({ lineNumbers: 'off' });
      await stage.wait(1200);
      editor.updateOptions({ readOnly: true });
      await stage.wait(1200);
      editor.updateOptions({ fontSize: stage.font });
    });
  }
});
