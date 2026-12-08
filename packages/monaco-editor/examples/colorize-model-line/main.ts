// colorizeModelLine: one line of a live model as highlighted HTML, e.g. for a breakpoint list
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const START = `function area(r) {
  const pi = 3.14159;
  return pi * r * r;
}
console.log(area(2));
`;
const PICKED = [2, 3, 5];

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const model = stage.own(monaco.editor.createModel(START, 'javascript'));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 170 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, glyphMargin: true }),
    );

    // A list of picked lines, each rendered from the model as the user edits it
    const list = document.createElement('div');
    list.className = 'picked';
    list.style.fontSize = `${stage.font}px`;
    stage.root.append(list);
    const render = (): void => {
      list.replaceChildren(
        ...PICKED.filter((n) => n <= model.getLineCount()).map((n) => {
          const row = document.createElement('div');
          const num = document.createElement('span');
          num.className = 'num';
          num.textContent = `● ${n}`;
          // colorizeModelLine reads the model's own tokens for that line
          const html = monaco.editor.colorizeModelLine(model, n, 2);
          row.append(num, ...new DOMParser().parseFromString(html, 'text/html').body.childNodes);
          return row;
        }),
      );
    };
    render();
    stage.own(model.onDidChangeContent(render));
    stage.say('colorizeModelLine(model, line) for lines 2, 3 and 5');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition({ lineNumber: 3, column: 20 });
        await stage.wait(900);
        await stage.type(editor, ' + 0.5 * r', { cps: 12 });
        await stage.wait(1800);
      });
    }
  },
  { hint: 'Edit lines 2, 3 or 5 and watch the list below' },
);
