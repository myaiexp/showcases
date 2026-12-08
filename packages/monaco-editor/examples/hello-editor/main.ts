// The editor in a div: a model with text and a language, typed into as you watch
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = ['function x() {', '\tconsole.log("Hello world!");', '}'].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  // The ESM build: import monaco, then create an editor in a container element
  const editor = stage.own(
    monaco.editor.create(stage.pane(), {
      value: START,
      language: 'javascript',
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );
  stage.say('monaco.editor.create(container, { value, language })');

  if (stage.preview) {
    // A card has no keyboard, so it types a line, then starts over
    stage.loop(async () => {
      editor.setValue(START);
      editor.setPosition({ lineNumber: 2, column: 30 });
      await stage.wait(600);
      await stage.type(editor, '\nconsole.log(x.name);');
      await stage.wait(2000);
    });
  }
});
