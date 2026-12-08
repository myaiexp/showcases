// TrackedRangeStickiness: how decoration edges react to typing next to them
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = ['[AlwaysGrows]', '[NeverGrows]', '[GrowsOnlyBefore]', '[GrowsOnlyAfter]'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 220 }), {
        value: CODE,
        language: 'plaintext',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    const S = monaco.editor.TrackedRangeStickiness;
    const kinds = [S.AlwaysGrowsWhenTypingAtEdges, S.NeverGrowsWhenTypingAtEdges, S.GrowsOnlyWhenTypingBefore, S.GrowsOnlyWhenTypingAfter];
    // Each line's [..] is decorated with a different stickiness
    const collection = editor.createDecorationsCollection(
      kinds.map((stickiness, i) => ({
        range: new monaco.Range(i + 1, 2, i + 1, editor.getModel()!.getLineMaxColumn(i + 1) - 1),
        options: { inlineClassName: 'st-range', stickiness },
      })),
    );
    stage.say('type just inside each bracket: some marks grow, some do not');

    // Insert "+" at both edges of every decorated range
    const typeAtEdges = (): void => {
      const edits: monaco.editor.IIdentifiedSingleEditOperation[] = collection.getRanges().flatMap((r) => [
        { range: new monaco.Range(r.startLineNumber, r.startColumn, r.startLineNumber, r.startColumn), text: '+' },
        { range: new monaco.Range(r.endLineNumber, r.endColumn, r.endLineNumber, r.endColumn), text: '+' },
      ]);
      editor.executeEdits('edges', edits);
    };
    stage.button('Type "+" at each edge', { onClick: typeAtEdges });
    stage.button('Reset', { onClick: () => editor.setValue(CODE) });

    if (stage.preview) {
      stage.loop(async () => {
        editor.setValue(CODE);
        collection.set(
          kinds.map((stickiness, i) => ({
            range: new monaco.Range(i + 1, 2, i + 1, editor.getModel()!.getLineMaxColumn(i + 1) - 1),
            options: { inlineClassName: 'st-range', stickiness },
          })),
        );
        await stage.wait(1200);
        typeAtEdges();
        await stage.wait(2500);
      });
    }
  },
  { hint: 'Press the button: "+" is inserted at both ends of each marked range.' },
);
