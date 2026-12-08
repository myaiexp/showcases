// addContentWidget: a DOM badge anchored to the cursor position
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = ['function widgets() {', '  const first = 1;', '  const second = 2;', '  return first + second;', '}'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 240 }), {
        value: CODE,
        language: 'javascript',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );

    const node = document.createElement('div');
    node.className = 'cw-badge';
    let position: monaco.IPosition = { lineNumber: 2, column: 9 };
    // A content widget needs an id, a DOM node and a position (re-read on layoutContentWidget)
    const widget: monaco.editor.IContentWidget = {
      getId: () => 'demo.cursor-badge',
      getDomNode: () => node,
      getPosition: () => ({
        position,
        // Tried in order; ABOVE falls back to BELOW when there is no room
        preference: [monaco.editor.ContentWidgetPositionPreference.ABOVE, monaco.editor.ContentWidgetPositionPreference.BELOW],
      }),
    };
    editor.addContentWidget(widget);
    stage.onDispose(() => editor.removeContentWidget(widget));

    const move = (): void => {
      position = editor.getPosition() ?? position;
      node.textContent = `Ln ${position.lineNumber}, Col ${position.column}`;
      // Tell the editor the position changed
      editor.layoutContentWidget(widget);
      stage.say(`content widget at ${position.lineNumber}:${position.column}`);
    };
    stage.own(editor.onDidChangeCursorPosition(move));
    editor.setPosition(position);
    move();

    if (stage.preview) {
      stage.loop(async () => {
        for (const [l, c] of [[2, 9], [3, 12], [4, 10], [1, 10]] as const) {
          editor.setPosition({ lineNumber: l, column: c });
          await stage.wait(1100);
        }
      });
    }
  },
  { hint: 'Click or use the arrow keys: the badge follows the cursor.' },
);
