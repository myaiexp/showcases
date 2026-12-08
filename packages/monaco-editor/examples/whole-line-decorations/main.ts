// isWholeLine: a coloured band with gutter marks, like added and removed lines
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = ['const a = 1;', 'const b = 2;', 'const c = 3;', 'const d = 4;', 'const e = 5;', 'const f = 6;'].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 240 }), {
      value: CODE,
      language: 'javascript',
      minimap: { enabled: false },
      lineDecorationsWidth: 10,
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );
  const collection = editor.createDecorationsCollection();

  const sets: [string, monaco.editor.IModelDeltaDecoration[]][] = [
    [
      'added lines 2–3',
      [{ range: new monaco.Range(2, 1, 3, 1), options: { isWholeLine: true, className: 'wl-added', linesDecorationsClassName: 'wl-bar-added' } }],
    ],
    [
      'removed line 5, margin tinted',
      [{ range: new monaco.Range(5, 1, 5, 1), options: { isWholeLine: true, className: 'wl-removed', marginClassName: 'wl-margin-removed', linesDecorationsClassName: 'wl-bar-removed' } }],
    ],
    [
      'both',
      [
        { range: new monaco.Range(1, 1, 1, 1), options: { isWholeLine: true, className: 'wl-added', linesDecorationsClassName: 'wl-bar-added' } },
        { range: new monaco.Range(4, 1, 6, 1), options: { isWholeLine: true, className: 'wl-removed', marginClassName: 'wl-margin-removed', linesDecorationsClassName: 'wl-bar-removed' } },
      ],
    ],
  ];
  const show = (i: number): void => {
    collection.set(sets[i]![1]);
    stage.say(`isWholeLine: ${sets[i]![0]}`);
  };
  stage.select('lines', { options: sets.map(([l], i) => ({ value: i, label: l })), value: 0, onChange: show });
  show(0);

  if (stage.preview) {
    stage.loop(async () => {
      for (let i = 0; i < sets.length; i++) {
        show(i);
        await stage.wait(1800);
      }
    });
  }
});
