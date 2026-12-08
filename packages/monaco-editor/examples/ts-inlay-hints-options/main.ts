// setInlayHintsOptions: which TypeScript inlay hints the language service sends
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `function area(width: number, height: number) {
  return width * height;
}
const size = area(3, 4);
const label = "square";
enum Level { Low = 1, High }
const c = area(size, 2);
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    const ts = monaco.typescript;
    const hints = { parameterNames: 'all' as 'none' | 'literals' | 'all', variableTypes: true, returnTypes: true, enumValues: true };

    const apply = (): void => {
      ts.typescriptDefaults.setInlayHintsOptions({
        includeInlayParameterNameHints: hints.parameterNames,
        includeInlayVariableTypeHints: hints.variableTypes,
        includeInlayFunctionLikeReturnTypeHints: hints.returnTypes,
        includeInlayEnumMemberValueHints: hints.enumValues,
      });
      stage.say(`parameter names: ${hints.parameterNames}, variable types: ${hints.variableTypes}`);
    };
    apply();

    const model = stage.own(monaco.editor.createModel(START, 'typescript', monaco.Uri.parse('file:///hints.ts')));
    stage.own(
      monaco.editor.create(stage.pane({ height: 260 }), {
        model,
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        lineNumbersMinChars: 2,
        inlayHints: { enabled: 'on' },
      }),
    );

    stage.select('parameter names', {
      options: [
        { value: 'all' as const, label: 'all' },
        { value: 'literals' as const, label: 'literals' },
        { value: 'none' as const, label: 'none' },
      ],
      value: 'all' as const,
      onChange: (v) => {
        hints.parameterNames = v;
        apply();
      },
    });
    stage.toggle('variable types', { checked: true, onChange: (v) => ((hints.variableTypes = v), apply()) });
    stage.toggle('return types', { checked: true, onChange: (v) => ((hints.returnTypes = v), apply()) });
    stage.toggle('enum values', { checked: true, onChange: (v) => ((hints.enumValues = v), apply()) });

    if (stage.preview) {
      const steps = ['all', 'literals', 'none'] as const;
      let i = 0;
      stage.loop(async () => {
        hints.parameterNames = steps[i++ % steps.length]!;
        hints.variableTypes = hints.parameterNames !== 'none';
        apply();
        await stage.wait(2600);
      });
    }
  },
  { frame: true },
);
