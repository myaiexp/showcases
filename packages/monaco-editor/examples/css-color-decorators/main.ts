// The CSS service's colour provider: swatches in the text, a picker on click, switched by modeConfiguration
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `:root {
  --sky: #4aa3ff;
  --leaf: rgb(90, 194, 107);
  --sun: hsl(45, 100%, 60%);
  --ink: tomato;
}
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    const apply = (colors: boolean): void => {
      // colors: false unregisters the service's colour provider; the other features stay
      monaco.css.cssDefaults.setModeConfiguration({ ...monaco.css.cssDefaults.modeConfiguration, colors });
      stage.say(`modeConfiguration.colors: ${colors}`);
    };
    apply(true);

    const model = stage.own(monaco.editor.createModel(START, 'css', monaco.Uri.parse('file:///colors.css')));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 240 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2, colorDecorators: true }),
    );
    stage.toggle('colors', { checked: true, onChange: apply });

    if (stage.preview) {
      let on = true;
      stage.loop(async () => {
        editor.setPosition({ lineNumber: 2, column: 18 });
        editor.trigger('demo', 'editor.action.showHover', {});
        await stage.wait(2400);
        on = !on;
        apply(on);
        await stage.wait(1800);
        on = !on;
        apply(on);
      });
    }
  },
  { frame: true, hint: 'Click a swatch to open the colour picker.' },
);
