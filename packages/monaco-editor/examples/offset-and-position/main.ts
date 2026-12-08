// getOffsetAt and getPositionAt: between (line, column) and a single number
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['first line', 'second, longer line', '', 'fourth'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const model = stage.own(monaco.editor.createModel(CODE, 'plaintext', monaco.Uri.parse('file:///offset-and-position/a.txt')));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 220 }), {
        model,
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );

    const report = (): void => {
      const pos = editor.getPosition()!;
      const offset = model.getOffsetAt(pos);
      const back = model.getPositionAt(offset);
      stage.say(`line ${pos.lineNumber}, column ${pos.column} = offset ${offset} of ${model.getValueLength()}`);
      stage.info(`getOffsetAt(${pos}) → ${offset}\ngetPositionAt(${offset}) → ${back}`);
    };
    stage.own(editor.onDidChangeCursorPosition(report));
    const slider = stage.slider('offset', {
      min: 0,
      max: model.getValueLength(),
      step: 1,
      value: 0,
      // getPositionAt maps the slider's number to a line and column
      onInput: (v) => editor.setPosition(model.getPositionAt(v)),
    });
    editor.setPosition({ lineNumber: 1, column: 1 });
    report();

    if (stage.preview) {
      stage.loop(async () => {
        for (let o = 0; o <= model.getValueLength(); o += 2) {
          editor.setPosition(model.getPositionAt(o));
          slider?.set(o);
          await stage.wait(150);
        }
        await stage.wait(600);
      });
    }
  },
  { hint: 'Drag the offset slider or click in the text.' },
);
