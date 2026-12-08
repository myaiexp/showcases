// Run a built-in action from code: format a messy JSON document
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const MESSY = '{"name":"monaco","tags":["editor","web"],\n"nested":{"a":1,   "b":[1,2,3]},"ok":true}';

export default monacoExample(import.meta.url, async (stage) => {
  const model = stage.own(monaco.editor.createModel(MESSY, 'json', monaco.Uri.parse('file:///format-document/data.json')));
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 260 }), {
      model,
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  const format = async (): Promise<void> => {
    // The language service provides the edits; the action applies them
    await editor.getAction('editor.action.formatDocument')?.run();
    stage.say('editor.action.formatDocument → formatted');
  };
  stage.button('Format document', { onClick: () => void format() });
  stage.button('Restore messy text', { onClick: () => model.setValue(MESSY) });
  stage.say("getAction('editor.action.formatDocument').run()");

  if (stage.preview) {
    stage.loop(async () => {
      model.setValue(MESSY);
      stage.say('messy JSON on two lines');
      await stage.wait(1500);
      // The JSON worker may need a moment on the first run
      editor.trigger('demo', 'editor.action.formatDocument', {});
      stage.say('editor.action.formatDocument');
      await stage.wait(2500);
    });
  }
});
