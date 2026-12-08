// setModelLanguage: one text, many languages
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['// a short mixed sample', 'const total = items.length * 2;', 'if (total > 10) {', '  print("big");', '}', '<div class="box">text</div>', '.box { color: red; }'].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const model = stage.own(monaco.editor.createModel(CODE, 'plaintext', monaco.Uri.parse('file:///set-model-language/sample.txt')));
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 260 }), {
      model,
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  const langs = ['plaintext', 'javascript', 'typescript', 'html', 'css', 'python', 'java'];
  const apply = (id: string): void => {
    // One call swaps the tokenizer for this model only
    monaco.editor.setModelLanguage(model, id);
    stage.say(`setModelLanguage(model, '${id}')`);
  };
  stage.own(model.onDidChangeLanguage((e) => stage.info(`${e.oldLanguage} → ${e.newLanguage}`)));
  const sel = stage.select('language', { options: langs.map((v) => ({ value: v, label: v })), value: 'plaintext', onChange: apply });

  if (stage.preview) {
    stage.loop(async () => {
      for (const id of langs) {
        sel?.set(id);
        apply(id);
        await stage.wait(1300);
      }
    });
  }
});
