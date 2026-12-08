// cssDefaults.setOptions({ lint }): per-rule severities for the CSS linter
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `.card {
  margin: 0px;
  colour: red;
  width: 10px;
  width: 20px;
}
#title {
  color: blue !important;
}
.empty {
}
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    const rules = { zeroUnits: false, duplicateProperties: true, unknownProperties: true, emptyRules: true, idSelector: false, important: false };

    // Each lint rule is 'ignore', 'warning' or 'error'
    const apply = (): void => {
      const level = (on: boolean): 'warning' | 'ignore' => (on ? 'warning' : 'ignore');
      monaco.css.cssDefaults.setOptions({
        validate: true,
        lint: {
          zeroUnits: level(rules.zeroUnits),
          duplicateProperties: level(rules.duplicateProperties),
          unknownProperties: level(rules.unknownProperties),
          emptyRules: level(rules.emptyRules),
          idSelector: level(rules.idSelector),
          important: level(rules.important),
        },
      });
      stage.say(`lint on: ${Object.entries(rules).filter(([, v]) => v).map(([k]) => k).join(', ') || 'nothing'}`);
    };
    apply();

    const model = stage.own(monaco.editor.createModel(START, 'css', monaco.Uri.parse('file:///lint.css')));
    stage.own(monaco.editor.create(stage.pane({ height: 280 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false }, lineNumbersMinChars: 2 }));
    stage.own(
      monaco.editor.onDidChangeMarkers(() => {
        const markers = monaco.editor.getModelMarkers({ resource: model.uri });
        stage.info(markers.map((m) => `line ${m.startLineNumber}: ${m.message}`).join('\n') || 'no markers');
      }),
    );

    for (const key of Object.keys(rules) as (keyof typeof rules)[]) {
      stage.toggle(key, { checked: rules[key], onChange: (v) => ((rules[key] = v), apply()) });
    }

    if (stage.preview) {
      const keys = Object.keys(rules) as (keyof typeof rules)[];
      let i = 0;
      stage.loop(async () => {
        const key = keys[i++ % keys.length]!;
        rules[key] = !rules[key];
        apply();
        await stage.wait(1600);
      });
    }
  },
  { frame: true },
);
