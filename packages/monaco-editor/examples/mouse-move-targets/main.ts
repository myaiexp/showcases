// onMouseMove: what part of the editor is under the pointer
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['const where = "hover me";', 'function sweep() {', '  return where;', '}'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 240 }), {
        value: CODE,
        language: 'javascript',
        glyphMargin: true,
        minimap: { enabled: true },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    const describe = (t: monaco.editor.IMouseTarget | null): void => {
      if (!t) return;
      const kind = monaco.editor.MouseTargetType[t.type];
      stage.say(`${kind}${t.position ? ` at ${t.position.lineNumber}:${t.position.column}` : ''}`);
      stage.info(`type: ${kind}\nposition: ${t.position?.toString() ?? 'none'}\nrange: ${t.range?.toString() ?? 'none'}`);
    };
    stage.own(editor.onMouseMove((e) => describe(e.target)));

    if (stage.preview) {
      // No pointer in a card, so ask the editor what is at points along the box
      stage.loop(async () => {
        const rect = editor.getDomNode()!.getBoundingClientRect();
        const xs = [6, 30, 70, 120, 200, rect.width - 40, rect.width - 6];
        for (const x of xs) {
          describe(editor.getTargetAtClientPoint(rect.left + x, rect.top + 40));
          await stage.wait(700);
        }
      });
    }
  },
  { hint: 'Move the pointer over the gutter, text, minimap and scrollbar.' },
);
