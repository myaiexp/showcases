// MonacoEnvironment.getWorker: which web worker each language service asks for
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const FILES: [string, string, string][] = [
  ['json', 'data.json', '{ "workers": ["json", "css", "html", "ts"] }'],
  ['css', 'style.css', '.a { color: red; }'],
  ['html', 'page.html', '<p class="a">Hello</p>'],
  ['typescript', 'app.ts', 'const n: number = 1;'],
];

export default monacoExample(
  import.meta.url,
  async (stage) => {
    // The bundler integration (docs/integrate-esm.md) gives Monaco a getWorker(workerId, label).
    // Wrap the one this window was set up with, to log each label as a worker starts.
    const env = self.MonacoEnvironment!;
    const getWorker = env.getWorker!.bind(env);
    const started: string[] = [];
    env.getWorker = (workerId: string, label: string) => {
      started.push(label);
      stage.info(started.map((l, i) => `${i + 1}. getWorker(…, '${l}')`).join('\n'));
      stage.say(`workers started: ${started.join(', ')}`);
      return getWorker(workerId, label);
    };

    // One editor per language; each language service starts its worker on first use
    for (const [language, file, text] of FILES) {
      const model = stage.own(monaco.editor.createModel(text, language, monaco.Uri.parse(`file:///${file}`)));
      stage.own(
        monaco.editor.create(stage.pane({ height: 60, label: language }), {
          model,
          automaticLayout: true,
          fontSize: stage.font,
          minimap: { enabled: false },
          lineNumbers: 'off',
          scrollbar: { vertical: 'hidden', horizontal: 'hidden' },
        }),
      );
      await stage.wait(700);
    }
  },
  { frame: true },
);
