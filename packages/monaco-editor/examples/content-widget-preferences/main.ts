// ContentWidgetPositionPreference: above, below or exactly at the position
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = ['const alpha = 1;', 'const beta = 2;', 'const gamma = 3;', 'const delta = 4;', 'const epsilon = 5;'].join('\n');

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

  const P = monaco.editor.ContentWidgetPositionPreference;
  const prefs: [string, monaco.editor.ContentWidgetPositionPreference[]][] = [
    ['[ABOVE]', [P.ABOVE]],
    ['[BELOW]', [P.BELOW]],
    ['[EXACT]', [P.EXACT]],
    ['[BELOW, ABOVE]', [P.BELOW, P.ABOVE]],
  ];
  let current = 0;
  let line = 3;
  const node = document.createElement('div');
  node.className = 'cp-tag';
  const widget: monaco.editor.IContentWidget = {
    getId: () => 'demo.preference',
    getDomNode: () => node,
    getPosition: () => ({ position: { lineNumber: line, column: 7 }, preference: prefs[current]![1] }),
  };
  editor.addContentWidget(widget);
  stage.onDispose(() => editor.removeContentWidget(widget));

  const apply = (i: number): void => {
    current = i;
    node.textContent = `preference ${prefs[i]![0]}`;
    editor.layoutContentWidget(widget);
    stage.say(`preference: ${prefs[i]![0]}`);
  };
  stage.select('preference', { options: prefs.map(([l], i) => ({ value: i, label: l })), value: 0, onChange: apply });
  stage.slider('line', { min: 1, max: 5, step: 1, value: line, onInput: (v) => ((line = v), apply(current)) });
  apply(0);

  if (stage.preview) {
    stage.loop(async () => {
      for (let i = 0; i < prefs.length; i++) {
        apply(i);
        await stage.wait(1500);
      }
    });
  }
});
