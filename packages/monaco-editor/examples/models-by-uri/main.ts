// getModels and getModel: models are found by URI, an editor just shows one
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const uris = ['one.ts', 'two.ts', 'three.ts'].map((n) => monaco.Uri.parse(`file:///models-by-uri/${n}`));
    // Models exist without any editor
    uris.forEach((uri, i) => stage.own(monaco.editor.createModel(`// ${uri.path}\nexport const n = ${i + 1};`, 'typescript', uri)));

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), {
        model: monaco.editor.getModel(uris[0]!),
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    const show = (i: number): void => {
      // getModel(uri) looks the model up in the window's registry
      editor.setModel(monaco.editor.getModel(uris[i]!));
      const mine = monaco.editor.getModels().filter((m) => m.uri.path.startsWith('/models-by-uri/'));
      stage.say(`getModel(${uris[i]!.path})`);
      stage.info(`getModels() here → ${mine.map((m) => m.uri.path).join(', ')}`);
    };
    stage.select('model', { options: uris.map((u, i) => ({ value: i, label: u.path.split('/').pop()! })), value: 0, onChange: show });
    show(0);

    if (stage.preview) {
      stage.loop(async () => {
        for (let i = 0; i < 3; i++) {
          show(i);
          await stage.wait(1300);
        }
      });
    }
  },
);
