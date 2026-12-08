// model.updateOptions: tabSize and insertSpaces belong to the model
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['function indent() {', '\tif (true) {', '\t\treturn "tabs";', '\t}', '}'].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  // Indentation options live on the model, not the editor
  const model = stage.own(monaco.editor.createModel(CODE, 'javascript', monaco.Uri.parse('file:///model-indentation/main.js')));
  const editor = stage.own(
    monaco.editor.create(stage.pane(), {
      model,
      renderWhitespace: 'all',
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  const report = (): void => {
    const o = model.getOptions();
    const text = `model.getOptions(): tabSize ${o.tabSize}, indentSize ${o.indentSize}, insertSpaces ${o.insertSpaces}`;
    stage.info(text);
    stage.say(`tabSize ${o.tabSize}, insertSpaces ${o.insertSpaces}`);
  };
  const apply = (tabSize: number, insertSpaces: boolean): void => {
    model.updateOptions({ tabSize, insertSpaces });
    report();
  };
  let tab = 4;
  let spaces = false;
  stage.slider('tabSize', { min: 1, max: 8, step: 1, value: tab, onInput: (v) => apply((tab = v), spaces) });
  stage.toggle('insertSpaces', { checked: spaces, onChange: (v) => apply(tab, (spaces = v)) });
  // normalizeIndentation turns a string's leading whitespace into the model's style
  stage.button('Re-indent text', {
    onClick: () => model.setValue(model.getValue().split('\n').map((l) => model.normalizeIndentation(l)).join('\n')),
  });
  apply(tab, spaces);

  if (stage.preview) {
    stage.loop(async () => {
      model.setValue(CODE);
      for (const t of [2, 4, 8, 3]) {
        apply(t, false);
        await stage.wait(1200);
      }
    });
  }
});
