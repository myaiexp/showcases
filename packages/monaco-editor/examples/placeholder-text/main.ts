// placeholder: hint text shown while the model is empty
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), {
        value: '',
        language: 'markdown',
        // Drawn only while the model has no text
        placeholder: 'Write your note here…',
        lineNumbers: 'off',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    stage.say("placeholder: 'Write your note here…'");

    stage.text('placeholder', {
      value: 'Write your note here…',
      onChange: (v) => editor.updateOptions({ placeholder: v }),
    });
    stage.button('Clear', { onClick: () => editor.setValue('') });

    if (stage.preview) {
      stage.loop(async () => {
        editor.setValue('');
        await stage.wait(1500);
        await stage.type(editor, 'Buy milk');
        await stage.wait(1200);
        // Empty again: the placeholder returns
        editor.setValue('');
        await stage.wait(600);
      });
    }
  },
  { hint: 'Delete everything to bring the placeholder back.' },
);
