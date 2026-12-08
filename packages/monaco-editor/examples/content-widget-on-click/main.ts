// onMouseDown + content widget: a popover placed at the clicked text
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = ['const apples = 3;', 'const pears = 5;', 'const total = apples + pears;', 'console.log(total);'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const model = stage.own(monaco.editor.createModel(CODE, 'javascript', monaco.Uri.parse('file:///content-widget-on-click/main.js')));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 240 }), {
        model,
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );

    const node = document.createElement('div');
    node.className = 'cc-pop';
    let position: monaco.IPosition | null = null;
    const widget: monaco.editor.IContentWidget = {
      getId: () => 'demo.popover',
      getDomNode: () => node,
      // null hides the widget
      getPosition: () => (position ? { position, preference: [monaco.editor.ContentWidgetPositionPreference.BELOW, monaco.editor.ContentWidgetPositionPreference.ABOVE] } : null),
    };
    editor.addContentWidget(widget);
    stage.onDispose(() => editor.removeContentWidget(widget));

    const show = (p: monaco.IPosition | null): void => {
      position = p;
      const word = p ? model.getWordAtPosition(p)?.word : undefined;
      node.textContent = word ? `"${word}" · ${word.length} chars` : '';
      if (!word) position = null;
      editor.layoutContentWidget(widget);
      stage.say(position ? `popover at ${p!.lineNumber}:${p!.column}` : 'click on a word');
    };
    // A click on text reports the model position it landed on
    stage.own(
      editor.onMouseDown((e) => {
        if (e.target.type === monaco.editor.MouseTargetType.CONTENT_TEXT) show(e.target.position);
        else show(null);
      }),
    );
    show(null);

    if (stage.preview) {
      stage.loop(async () => {
        for (const [l, c] of [[1, 8], [2, 8], [3, 18], [4, 14]] as const) {
          show({ lineNumber: l, column: c });
          await stage.wait(1200);
        }
        show(null);
        await stage.wait(500);
      });
    }
  },
  { hint: 'Click on a word.' },
);
