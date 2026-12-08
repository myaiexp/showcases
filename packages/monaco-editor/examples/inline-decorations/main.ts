// inlineClassName: CSS classes on exact character ranges
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = ['const speed = 42;', 'const name = "monaco";', 'function warn(flag) {', '  return flag ? speed : name;', '}'].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 240 }), {
      value: CODE,
      language: 'javascript',
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  // Each decoration is a range plus options; the class comes from style.css
  const decorations: monaco.editor.IModelDeltaDecoration[] = [
    { range: new monaco.Range(1, 7, 1, 12), options: { inlineClassName: 'dec-mark' } },
    { range: new monaco.Range(2, 14, 2, 22), options: { inlineClassName: 'dec-underline' } },
    { range: new monaco.Range(3, 1, 3, 9), options: { inlineClassName: 'dec-strike' } },
    { range: new monaco.Range(4, 10, 4, 14), options: { inlineClassName: 'dec-color' } },
  ];
  // createDecorationsCollection owns the ids; set() replaces them all
  const collection = editor.createDecorationsCollection();
  stage.say('inlineClassName: dec-mark, dec-underline, dec-strike, dec-color');

  stage.button('Add decorations', { onClick: () => collection.set(decorations) });
  stage.button('Clear', { onClick: () => collection.clear() });

  if (stage.preview) {
    stage.loop(async () => {
      collection.clear();
      await stage.wait(900);
      // Decorations appear one by one
      for (let i = 1; i <= decorations.length; i++) {
        collection.set(decorations.slice(0, i));
        await stage.wait(700);
      }
      await stage.wait(1500);
    });
  } else {
    collection.set(decorations);
  }
});
