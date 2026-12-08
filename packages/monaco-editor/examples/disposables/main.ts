// dispose(): editors and models freed, and a model's URI free for reuse
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const URI = monaco.Uri.parse('file:///disposables/scratch.txt');

export default monacoExample(import.meta.url, async (stage) => {
  const slot = stage.pane({ height: 200 });
  let editor: monaco.editor.IStandaloneCodeEditor | null = null;
  let model: monaco.editor.ITextModel | null = null;
  let made = 0;

  // Count what is alive in this window right now
  const report = (what: string): void => {
    const live = monaco.editor.getModels().filter((m) => m.uri.path.startsWith('/disposables/')).length;
    stage.say(`${what} · models with this example's URI alive: ${live}`);
  };

  const create = (): void => {
    // A second model with the same URI would throw: the URI is taken until dispose()
    if (monaco.editor.getModel(URI)) return report('URI still taken');
    made++;
    model = monaco.editor.createModel(`Model number ${made}\nIts URI is ${URI.toString()}`, 'plaintext', URI);
    editor = monaco.editor.create(slot, { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } });
    report(`created editor + model #${made}`);
  };
  const dispose = (): void => {
    // A model passed in as `model` outlives its editor, so both are disposed
    editor?.dispose();
    model?.dispose();
    editor = model = null;
    report('disposed both');
  };
  stage.onDispose(dispose);

  create();
  stage.button('Dispose', { onClick: dispose });
  stage.button('Create again', { onClick: create });
  if (stage.preview) stage.every(1600, (n) => (n % 2 === 0 ? dispose() : create()));
});
