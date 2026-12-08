// HTML format options: attribute wrapping, inner indentation and line length
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = '<html><body><div class="card" id="main" data-role="panel" title="A long title"><p>Hello <b>world</b></p><ul><li>one</li><li>two</li></ul></div></body></html>';

type Wrap = 'auto' | 'force' | 'force-aligned' | 'force-expand-multiline';

export default monacoExample(
  import.meta.url,
  (stage) => {
    const fmt = { wrapAttributes: 'auto' as Wrap, indentInnerHtml: false, wrapLineLength: 60 };

    const apply = (): void => {
      const base = monaco.html.htmlDefaults.options.format;
      monaco.html.htmlDefaults.setOptions({ format: { ...base!, tabSize: 2, insertSpaces: true, ...fmt } });
      stage.say(`wrapAttributes: '${fmt.wrapAttributes}', indentInnerHtml: ${fmt.indentInnerHtml}`);
    };
    apply();

    const model = stage.own(monaco.editor.createModel(START, 'html', monaco.Uri.parse('file:///page.html')));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 300 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2, tabSize: 2, insertSpaces: true }),
    );
    const format = (): void => void editor.trigger('demo', 'editor.action.formatDocument', {});

    stage.select('wrapAttributes', {
      options: (['auto', 'force', 'force-aligned', 'force-expand-multiline'] as Wrap[]).map((v) => ({ value: v, label: v })),
      value: 'auto' as Wrap,
      onChange: (v) => ((fmt.wrapAttributes = v), apply()),
    });
    stage.toggle('indentInnerHtml', { checked: false, onChange: (v) => ((fmt.indentInnerHtml = v), apply()) });
    stage.slider('wrapLineLength', { min: 30, max: 120, step: 10, value: 60, onInput: (v) => ((fmt.wrapLineLength = v), apply()) });
    stage.button('Minify', { onClick: () => model.setValue(START) });
    stage.button('Format document', { onClick: format });

    if (stage.preview) {
      const modes: Wrap[] = ['auto', 'force', 'force-aligned'];
      let i = 0;
      stage.loop(async () => {
        model.setValue(START);
        fmt.wrapAttributes = modes[i++ % modes.length]!;
        fmt.indentInnerHtml = true;
        apply();
        await stage.wait(1000);
        format();
        await stage.wait(2400);
      });
    }
  },
  { frame: true, hint: 'Change an option, press Minify, then Format document.' },
);
