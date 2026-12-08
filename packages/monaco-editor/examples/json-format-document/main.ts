// The built-in JSON formatter: minified text becomes indented, and tabSize decides how
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = '{"name":"gateway","routes":[{"path":"/a","target":8080},{"path":"/b","target":8081}],"debug":false}';

export default monacoExample(
  import.meta.url,
  (stage) => {
    const model = stage.own(monaco.editor.createModel(START, 'json', monaco.Uri.parse('file:///min.json')));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 260 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2, tabSize: 2, wordWrap: 'on' }),
    );
    stage.say("trigger('editor.action.formatDocument') uses the JSON service");

    const format = (): void => void editor.trigger('demo', 'editor.action.formatDocument', {});
    stage.button('Format document', { onClick: format });
    stage.select('tabSize', {
      options: [2, 4].map((n) => ({ value: n, label: String(n) })),
      value: 2,
      onChange: (n) => editor.updateOptions({ tabSize: n }),
    });
    stage.button('Minify again', { onClick: () => model.setValue(START) });

    if (stage.preview) {
      let four = false;
      stage.loop(async () => {
        model.setValue(START);
        await stage.wait(1500);
        editor.updateOptions({ tabSize: four ? 4 : 2 });
        four = !four;
        format();
        await stage.wait(2400);
      });
    }
  },
  { frame: true, hint: 'Press Shift+Alt+F.' },
);
