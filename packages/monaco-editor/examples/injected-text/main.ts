// before/after: text shown in the line that is not in the model
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = ['function area(width, height) {', '  return width * height;', '}', 'area(3, 4);'].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const model = stage.own(monaco.editor.createModel(CODE, 'javascript', monaco.Uri.parse('file:///injected-text/main.js')));
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 240 }), {
      model,
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );
  const collection = editor.createDecorationsCollection();

  const show = (on: boolean): void => {
    collection.set(
      on
        ? [
            // before: shown ahead of the range's start
            { range: new monaco.Range(4, 6, 4, 6), options: { before: { content: 'width:', inlineClassName: 'it-hint' } } },
            { range: new monaco.Range(4, 9, 4, 9), options: { before: { content: 'height:', inlineClassName: 'it-hint' } } },
            // after: at the end of the line
            { range: new monaco.Range(2, 25, 2, 25), options: { after: { content: '  // returns a number', inlineClassName: 'it-note' } } },
          ]
        : [],
    );
    stage.say(on ? 'before / after inject text, the model is unchanged' : 'decorations cleared');
    stage.info(`model.getValue() has ${model.getValueLength()} characters`);
  };
  stage.toggle('injected text', { checked: true, onChange: show });
  show(true);

  if (stage.preview) {
    stage.loop(async () => {
      show(true);
      await stage.wait(2200);
      show(false);
      await stage.wait(1200);
    });
  }
});
