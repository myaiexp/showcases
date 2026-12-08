// overviewRuler and minimap decoration options: marks in the scrollbar strip
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = Array.from({ length: 70 }, (_, i) => `row ${i + 1}: ${'data '.repeat(1 + (i % 5))}`).join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane(), {
      value: CODE,
      language: 'plaintext',
      minimap: { enabled: true, renderCharacters: false },
      overviewRulerLanes: 3,
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  const mark = (line: number, color: string, lane: monaco.editor.OverviewRulerLane): monaco.editor.IModelDeltaDecoration => ({
    range: new monaco.Range(line, 1, line, 1),
    options: {
      isWholeLine: true,
      className: 'ov-line',
      // A colour and a lane for the ruler beside the scrollbar
      overviewRuler: { color, position: lane },
      // And a colour and a place for the minimap
      minimap: { color, position: monaco.editor.MinimapPosition.Inline },
    },
  });
  const L = monaco.editor.OverviewRulerLane;
  const collection = editor.createDecorationsCollection([
    mark(8, '#e5484d', L.Left),
    mark(22, '#f5a524', L.Center),
    mark(35, '#3fb950', L.Right),
    mark(48, '#e5484d', L.Full),
    mark(60, '#61afef', L.Center),
  ]);
  stage.say('overviewRuler: { color, position }, minimap: { color, position }');
  stage.button('Clear marks', { onClick: () => collection.clear() });

  if (stage.preview) {
    stage.loop(async () => {
      editor.setScrollTop(0);
      await stage.wait(1200);
      editor.setScrollTop(500);
      await stage.wait(1500);
    });
  }
});
