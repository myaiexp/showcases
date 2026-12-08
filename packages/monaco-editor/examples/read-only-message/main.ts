// readOnly and readOnlyMessage: editing refused, with an explanation
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['// generated file: do not edit', 'export const VERSION = "1.4.2";', 'export const BUILD = 381;'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: CODE,
        language: 'javascript',
        readOnly: true,
        // The message is markdown, shown in a tooltip on an edit attempt
        readOnlyMessage: { value: '**Generated file.** Edit `build.config.js` instead.' },
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    stage.say('readOnly: true, readOnlyMessage: { value }');

    stage.toggle('readOnly', {
      checked: true,
      onChange: (v) => {
        editor.updateOptions({ readOnly: v });
        stage.say(`readOnly: ${v}`);
      },
    });

    if (stage.preview) {
      stage.loop(async () => {
        editor.setPosition({ lineNumber: 2, column: 30 });
        await stage.wait(900);
        // Typing into a read-only editor shows the message
        await stage.type(editor, 'x');
        await stage.wait(2500);
      });
    }
  },
  { hint: 'Click into the text and type to see the read-only message.' },
);
