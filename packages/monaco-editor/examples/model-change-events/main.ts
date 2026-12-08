// onDidChangeModel and onDidChangeModelLanguage on one editor
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const a = stage.own(monaco.editor.createModel('const a = 1;', 'javascript', monaco.Uri.parse('file:///model-change-events/a.js')));
    const b = stage.own(monaco.editor.createModel('body { color: red; }', 'css', monaco.Uri.parse('file:///model-change-events/b.css')));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), {
        model: a,
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    const log: string[] = [];
    const note = (text: string): void => {
      log.push(text);
      stage.info(log.slice(-6).join('\n'));
      stage.say(text);
    };
    // These are the editor's own events: they follow whichever model is shown
    stage.own(editor.onDidChangeModel((e) => note(`model: ${e.oldModelUrl?.path.split('/').pop() ?? 'none'} → ${e.newModelUrl?.path.split('/').pop() ?? 'none'}`)));
    stage.own(editor.onDidChangeModelLanguage((e) => note(`language: ${e.oldLanguage} → ${e.newLanguage}`)));

    stage.button('Show a.js', { onClick: () => editor.setModel(a) });
    stage.button('Show b.css', { onClick: () => editor.setModel(b) });
    stage.button('a → typescript', { onClick: () => monaco.editor.setModelLanguage(a, 'typescript') });

    if (stage.preview) {
      stage.loop(async () => {
        monaco.editor.setModelLanguage(a, 'javascript');
        editor.setModel(a);
        await stage.wait(1300);
        editor.setModel(b);
        await stage.wait(1300);
        editor.setModel(a);
        await stage.wait(900);
        monaco.editor.setModelLanguage(a, 'typescript');
        await stage.wait(1500);
      });
    }
  },
);
