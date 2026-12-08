// A heat-map: one collection, rewritten on a timer
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = Array.from({ length: 14 }, (_, i) => `function task${i + 1}() { return ${i + 1}; }`).join('\n');
const LEVELS = 6;

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 320 }), {
      value: CODE,
      language: 'javascript',
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );
  const lines = editor.getModel()!.getLineCount();
  const collection = editor.createDecorationsCollection();
  let running = true;

  stage.every(400, (tick) => {
    if (!running) return;
    // Each tick every line gets a level from a moving wave; set() swaps them all
    collection.set(
      Array.from({ length: lines }, (_, i) => {
        const level = Math.round(((Math.sin(tick / 3 + i / 2) + 1) / 2) * (LEVELS - 1));
        return { range: new monaco.Range(i + 1, 1, i + 1, 1), options: { isWholeLine: true, className: `hm-${level}` } };
      }),
    );
    stage.say(`${lines} decorations rewritten (tick ${tick})`);
  });
  stage.toggle('running', { checked: true, onChange: (v) => (running = v) });
});
