// applyEdits: replace all matches directly on the model, with its own revert
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['var a = 1;', 'var b = a + 1;', 'var c = b + a;'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const model = stage.own(monaco.editor.createModel(CODE, 'javascript', monaco.Uri.parse('file:///replace-all-edits/a.js')));
    stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), {
        model,
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );

    // The inverse edits of the last replace, kept to revert it
    let inverse: monaco.editor.IValidEditOperation[] = [];
    const replaceAll = (find: string, to: string): void => {
      const edits = model.findMatches(find, false, false, true, null, false).map((m) => ({ range: m.range, text: to }));
      // applyEdits skips the undo stack; `true` asks for the edits that undo this one
      inverse = model.applyEdits(edits, true);
      stage.say(`applyEdits: ${edits.length} × "${find}" → "${to}"`);
    };
    const revert = (): void => {
      model.applyEdits(inverse);
      inverse = [];
      stage.say('applyEdits(inverse edits): reverted');
    };
    stage.button('var → const', { onClick: () => replaceAll('var', 'const') });
    stage.button('a → apple', { onClick: () => replaceAll(' a ', ' apple ') });
    stage.button('Revert last', { onClick: revert });

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(CODE);
        await stage.wait(1000);
        replaceAll('var', 'const');
        await stage.wait(1500);
        revert();
        await stage.wait(1400);
        replaceAll('var', 'let');
        await stage.wait(1500);
      });
    }
  },
);
