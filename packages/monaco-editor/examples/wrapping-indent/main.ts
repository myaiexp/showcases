// wrappingIndent and wordWrapIndicator: how continuation rows look
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = [
  'function describe(user) {',
  '    const sentence = "This long string literal is wrapped by the editor, and the wrapped rows follow the indent rule";',
  '    return sentence + user.name;',
  '}',
].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 260 }), {
      value: CODE,
      language: 'javascript',
      wordWrap: 'on',
      wrappingIndent: 'indent',
      wordWrapIndicator: true,
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  type Indent = 'none' | 'same' | 'indent' | 'deepIndent';
  const indents: Indent[] = ['none', 'same', 'indent', 'deepIndent'];
  let indicator = true;
  let indent: Indent = 'indent';
  const apply = (): void => {
    // wrappingIndent sets the continuation indent; wordWrapIndicator draws the marker
    editor.updateOptions({ wrappingIndent: indent, wordWrapIndicator: indicator });
    stage.say(`wrappingIndent: '${indent}', wordWrapIndicator: ${indicator}`);
  };
  stage.select<Indent>('wrappingIndent', {
    options: indents.map((m) => ({ value: m, label: m })),
    value: indent,
    onChange: (v) => ((indent = v), apply()),
  });
  const toggle = stage.toggle('wordWrapIndicator', { checked: indicator, onChange: (v) => ((indicator = v), apply()) });
  apply();

  if (stage.preview) {
    stage.loop(async () => {
      for (const i of indents) {
        indent = i;
        indicator = i !== 'same';
        toggle?.set(indicator);
        apply();
        await stage.wait(1700);
      }
    });
  }
});
