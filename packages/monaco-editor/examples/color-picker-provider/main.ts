// registerColorProvider: swatches next to #rrggbb values and a picker that writes them back
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `sky   = #4aa3ff
grass = #5ac26b
sun   = #ffc933
`;

const hex = (n: number): string => Math.round(n * 255).toString(16).padStart(2, '0');

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'palette' });

    stage.own(
      monaco.languages.registerColorProvider('palette', {
        // Where the colours are, and what they are
        provideDocumentColors(model) {
          return model.findMatches('#[0-9a-fA-F]{6}\\b', false, true, false, null, false).map((m) => {
            const value = model.getValueInRange(m.range).slice(1);
            const n = (i: number): number => parseInt(value.slice(i, i + 2), 16) / 255;
            return { range: m.range, color: { red: n(0), green: n(2), blue: n(4), alpha: 1 } };
          });
        },
        // How the picker writes a colour back into the text
        provideColorPresentations(_model, info) {
          const { red, green, blue } = info.color;
          const text = `#${hex(red)}${hex(green)}${hex(blue)}`;
          return [{ label: text, textEdit: { range: info.range, text } }];
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'palette',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        colorDecorators: true,
      }),
    );
    const model = editor.getModel()!;
    stage.say('provideDocumentColors + provideColorPresentations');

    if (stage.preview) {
      const swaps = ['#ff5a5a', '#a35aff', '#2fd6c0'];
      let i = 0;
      stage.loop(async () => {
        editor.setPosition({ lineNumber: 1, column: 12 });
        editor.trigger('demo', 'editor.action.showHover', {});
        await stage.wait(1800);
        // Editing the text moves the swatch: the provider runs again
        model.applyEdits([{ range: new monaco.Range(1, 9, 1, 16), text: swaps[i++ % swaps.length]! }]);
        await stage.wait(1400);
      });
    }
  },
  { frame: true, hint: 'Click a colour swatch, or hover a value, to open the picker.' },
);
