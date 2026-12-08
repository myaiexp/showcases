// addOverlayWidget: a panel fixed in the editor, not tied to text
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = ['// The counter in the corner is an overlay widget.', 'const message = "type here";'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 220 }), {
        value: CODE,
        language: 'javascript',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );

    const node = document.createElement('div');
    node.className = 'ow-panel';
    const P = monaco.editor.OverlayWidgetPositionPreference;
    let preference = P.TOP_RIGHT_CORNER;
    const widget: monaco.editor.IOverlayWidget = {
      getId: () => 'demo.counter',
      getDomNode: () => node,
      getPosition: () => ({ preference }),
    };
    editor.addOverlayWidget(widget);
    stage.onDispose(() => editor.removeOverlayWidget(widget));

    const count = (): void => {
      node.textContent = `${editor.getValue().length} chars · ${editor.getModel()!.getLineCount()} lines`;
    };
    stage.own(editor.onDidChangeModelContent(count));
    count();

    const places: [string, monaco.editor.OverlayWidgetPositionPreference][] = [
      ['TOP_RIGHT_CORNER', P.TOP_RIGHT_CORNER],
      ['BOTTOM_RIGHT_CORNER', P.BOTTOM_RIGHT_CORNER],
      ['TOP_CENTER', P.TOP_CENTER],
    ];
    const place = (i: number): void => {
      preference = places[i]![1];
      editor.layoutOverlayWidget(widget);
      stage.say(`OverlayWidgetPositionPreference.${places[i]![0]}`);
    };
    stage.select('position', { options: places.map(([l], i) => ({ value: i, label: l })), value: 0, onChange: place });
    place(0);

    if (stage.preview) {
      stage.loop(async () => {
        editor.setValue(CODE);
        for (let i = 0; i < places.length; i++) {
          place(i);
          editor.setPosition({ lineNumber: 2, column: 29 });
          await stage.type(editor, ' // ok');
          await stage.wait(900);
          editor.setValue(CODE);
        }
      });
    }
  },
  { hint: 'Type in the editor: the counter updates.' },
);
