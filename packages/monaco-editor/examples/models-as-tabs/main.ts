// One editor, three models: switch files like tabs and keep each one's scroll and cursor
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const FILES = {
  'index.html': ['<!doctype html>', '<html>', '  <body>', '    <h1 class="title">Tabs</h1>', '    <script src="app.js"></script>', '  </body>', '</html>'].join('\n'),
  'style.css': ['.title {', '  color: tomato;', '  font: bold 2rem system-ui;', '}', '', 'body {', '  margin: 0;', '}'].join('\n'),
  'app.js': ['const title = document.querySelector(".title");', '', 'title.addEventListener("click", () => {', '  title.textContent = "Clicked";', '});'].join('\n'),
};
type Name = keyof typeof FILES;
const NAMES = Object.keys(FILES) as Name[];

export default monacoExample(import.meta.url, async (stage) => {
  // A model is a file: text, language (from the URI's extension here) and undo history
  const models = new Map(
    NAMES.map((name) => [name, stage.own(monaco.editor.createModel(FILES[name], undefined, monaco.Uri.parse(`file:///models-as-tabs/${name}`)))]),
  );
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 260 }), {
      model: models.get('index.html')!,
      automaticLayout: true,
      fontSize: stage.font,
      minimap: { enabled: false },
    }),
  );

  // The editor is a view: swap its model, saving and restoring the view state per file
  const viewStates = new Map<Name, monaco.editor.ICodeEditorViewState | null>();
  let current: Name = 'index.html';
  const open = (name: Name): void => {
    viewStates.set(current, editor.saveViewState());
    editor.setModel(models.get(name)!);
    editor.restoreViewState(viewStates.get(name) ?? null);
    current = name;
    stage.say(`${name} · ${models.get(name)!.getLanguageId()} · ${models.get(name)!.uri.toString()}`);
  };
  open('index.html');
  stage.select('File', { options: NAMES.map((n) => ({ value: n, label: n })), onChange: open });

  if (stage.preview) {
    // Each file keeps its own cursor: put one on a different line in each, then cycle
    stage.loop(async () => {
      for (const [i, name] of NAMES.entries()) {
        open(name);
        editor.setPosition({ lineNumber: 2 + i, column: 5 });
        await stage.wait(1400);
      }
    });
  }
});
