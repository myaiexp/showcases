// onDidScrollChange: reading the scroll position as it moves
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = Array.from({ length: 100 }, (_, i) => `line ${i + 1}`).join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 240 }), {
        value: CODE,
        language: 'plaintext',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    stage.own(
      editor.onDidScrollChange((e) => {
        const max = e.scrollHeight - editor.getLayoutInfo().height;
        const pct = max > 0 ? Math.round((e.scrollTop / max) * 100) : 0;
        stage.say(`scrolled ${pct}% (scrollTop ${Math.round(e.scrollTop)} of ${e.scrollHeight})`);
        stage.info(`scrollTopChanged: ${e.scrollTopChanged}\nscrollLeftChanged: ${e.scrollLeftChanged}\nscrollTop: ${Math.round(e.scrollTop)}\nscrollHeight: ${e.scrollHeight}`);
      }),
    );

    if (stage.preview) {
      stage.loop(async () => {
        for (const top of [400, 900, 1300, 400, 0]) {
          editor.setScrollTop(top, monaco.editor.ScrollType.Smooth);
          await stage.wait(1100);
        }
      });
    }
  },
  { hint: 'Scroll the text with the wheel.' },
);
