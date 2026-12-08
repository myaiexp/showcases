// onDidContentSizeChange: resize the container to fit the text
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const host = stage.pane({ height: 120 });
    // In the card the pane flexes; a fixed size lets it follow the content
    host.style.flex = 'none';
    const editor = stage.own(
      monaco.editor.create(host, {
        value: 'line 1',
        language: 'plaintext',
        scrollBeyondLastLine: false,
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    const fit = (): void => {
      // getContentHeight is the pixel height of all the lines
      const h = Math.min(stage.preview ? 150 : 400, editor.getContentHeight());
      host.style.height = `${h}px`;
      editor.layout();
      stage.say(`contentHeight ${editor.getContentHeight()}px, box ${h}px`);
    };
    stage.own(editor.onDidContentSizeChange(fit));
    fit();

    if (stage.preview) {
      stage.loop(async () => {
        editor.setValue('line 1');
        await stage.wait(700);
        for (let i = 2; i <= 6; i++) {
          editor.setPosition({ lineNumber: i - 1, column: 99 });
          await stage.type(editor, `\nline ${i}`, { cps: 40 });
          await stage.wait(300);
        }
        await stage.wait(1200);
      });
    }
  },
  { hint: 'Press Enter a few times: the editor grows with its text.' },
);
