// reveal*: bring a line into view in different ways
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = Array.from({ length: 150 }, (_, i) => `line ${i + 1}`).join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 300 }), {
      value: CODE,
      language: 'plaintext',
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  // Each call scrolls differently; ScrollType.Immediate skips the animation
  const calls: [string, (line: number) => void][] = [
    ['revealLine', (n) => editor.revealLine(n, monaco.editor.ScrollType.Immediate)],
    ['revealLineInCenter', (n) => editor.revealLineInCenter(n, monaco.editor.ScrollType.Immediate)],
    ['revealLineNearTop', (n) => editor.revealLineNearTop(n, monaco.editor.ScrollType.Immediate)],
    ['revealLineInCenterIfOutsideViewport', (n) => editor.revealLineInCenterIfOutsideViewport(n, monaco.editor.ScrollType.Immediate)],
    ['revealRangeAtTop', (n) => editor.revealRangeAtTop(new monaco.Range(n, 1, n, 5), monaco.editor.ScrollType.Immediate)],
  ];
  let line = 60;
  const go = (i: number): void => {
    editor.setPosition({ lineNumber: 1, column: 1 });
    editor.setScrollTop(0, monaco.editor.ScrollType.Immediate);
    calls[i]![1](line);
    stage.say(`${calls[i]![0]}(${line})`);
  };
  stage.select('method', { options: calls.map(([n], i) => ({ value: i, label: n })), value: 0, onChange: go });
  stage.slider('line', { min: 1, max: 150, step: 1, value: line, onInput: (v) => (line = v) });
  stage.button('Run', { onClick: () => go(0) });
  go(0);

  if (stage.preview) {
    stage.loop(async () => {
      for (let i = 0; i < calls.length; i++) {
        go(i);
        await stage.wait(1500);
      }
    });
  }
});
