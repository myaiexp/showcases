// A tiny playground: HTML, CSS and JS models in one editor, rendered live beside it
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import { CSS, HTML, JS } from './files.ts';
import './style.css';

export default monacoExample(
  import.meta.url,
  async (stage) => {
    // Three models, one per file; their languages bring HTML, CSS and JS IntelliSense
    const files = {
      'index.html': stage.own(monaco.editor.createModel(HTML, 'html')),
      'style.css': stage.own(monaco.editor.createModel(CSS, 'css')),
      'app.js': stage.own(monaco.editor.createModel(JS, 'javascript')),
    };
    type Name = keyof typeof files;

    const row = document.createElement('div');
    row.className = 'play-row';
    row.style.height = stage.preview ? '200px' : '380px';
    stage.root.append(row);
    const host = document.createElement('div');
    host.className = 'play-editor';
    // The preview runs the reader's code in a sandboxed iframe with no access to this page
    const preview = document.createElement('iframe');
    preview.className = 'play-preview';
    preview.sandbox.add('allow-scripts');
    preview.title = 'Preview';
    row.append(host, preview);

    const editor = stage.own(
      monaco.editor.create(host, {
        model: files['style.css'],
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        lineNumbersMinChars: 2,
        // Show colour swatches next to CSS colours
        colorDecorators: true,
      }),
    );

    // Re-render a moment after the last change in any file
    const render = (): void => {
      preview.srcdoc = `<!doctype html><style>${files['style.css'].getValue()}</style>${files['index.html'].getValue()}<script>${files['app.js'].getValue()}</script>`;
    };
    let cancel = (): void => {};
    for (const model of Object.values(files)) {
      stage.own(model.onDidChangeContent(() => (cancel(), (cancel = stage.after(250, render)))));
    }
    render();

    // Tabs: switch the editor's model, keeping each file's view state
    const states = new Map<Name, monaco.editor.ICodeEditorViewState | null>();
    let current: Name = 'style.css';
    const open = (name: Name): void => {
      states.set(current, editor.saveViewState());
      editor.setModel(files[name]);
      editor.restoreViewState(states.get(name) ?? null);
      current = name;
      stage.say(name);
    };
    open('style.css');
    stage.select('File', { options: (Object.keys(files) as Name[]).map((n) => ({ value: n, label: n })), value: 'style.css', onChange: open });

    if (stage.preview) {
      stage.loop(async () => {
        for (const m of Object.values(files)) m.setValue(m === files['index.html'] ? HTML : m === files['style.css'] ? CSS : JS);
        open('style.css');
        // Recolour the card
        editor.setSelection(new monaco.Selection(12, 15, 12, 22));
        editor.revealLineInCenter(12);
        await stage.wait(900);
        await stage.type(editor, '#e11d48', { cps: 9 });
        await stage.wait(1200);
        // Change the heading
        open('index.html');
        editor.setSelection(new monaco.Selection(2, 7, 2, 12));
        await stage.wait(700);
        await stage.type(editor, 'Monaco', { cps: 9 });
        await stage.wait(2200);
      });
    }
  },
  { hint: 'Pick a file and edit it: the preview updates as you type', width: 900 },
);
