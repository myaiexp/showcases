// CSS format options: brace style, blank lines between rules and selector spacing
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = '.a,.b{color:red;margin:0}\n.c>.d{padding:4px 8px}\n@media (min-width:600px){.a{display:none}}';

export default monacoExample(
  import.meta.url,
  (stage) => {
    const fmt = { braceStyle: 'collapse' as 'collapse' | 'expand', newlineBetweenRules: true, spaceAroundSelectorSeparator: false };

    const apply = (): void => {
      monaco.css.cssDefaults.setOptions({ validate: true, format: { ...fmt, newlineBetweenSelectors: true } });
      stage.say(`format: ${JSON.stringify(fmt)}`);
    };
    apply();

    const model = stage.own(monaco.editor.createModel(START, 'css', monaco.Uri.parse('file:///format.css')));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 260 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2, tabSize: 2, insertSpaces: true }),
    );
    const format = (): void => void editor.trigger('demo', 'editor.action.formatDocument', {});

    stage.select('braceStyle', {
      options: [
        { value: 'collapse' as const, label: 'collapse' },
        { value: 'expand' as const, label: 'expand' },
      ],
      value: 'collapse' as const,
      onChange: (v) => ((fmt.braceStyle = v), apply()),
    });
    stage.toggle('newlineBetweenRules', { checked: true, onChange: (v) => ((fmt.newlineBetweenRules = v), apply()) });
    stage.toggle('spaceAroundSelectorSeparator', { checked: false, onChange: (v) => ((fmt.spaceAroundSelectorSeparator = v), apply()) });
    stage.button('Minify', { onClick: () => model.setValue(START) });
    stage.button('Format document', { onClick: format });

    if (stage.preview) {
      let expand = false;
      stage.loop(async () => {
        model.setValue(START);
        fmt.braceStyle = expand ? 'expand' : 'collapse';
        fmt.spaceAroundSelectorSeparator = expand;
        expand = !expand;
        apply();
        await stage.wait(1200);
        format();
        await stage.wait(2400);
      });
    }
  },
  { frame: true, hint: 'Change an option, press Minify, then Format document.' },
);
