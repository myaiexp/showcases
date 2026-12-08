// wordWrap: off, on, wordWrapColumn and bounded, with a column slider
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const TEXT = [
  'Monaco wraps long lines of text so that nothing needs a horizontal scrollbar, as long as wordWrap is switched on.',
  'Short line.',
  'const message = "wrapping also works for code, breaking at word boundaries once a row is full";',
].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 280 }), {
      value: TEXT,
      language: 'javascript',
      wordWrap: 'on',
      wordWrapColumn: 40,
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  type Mode = 'off' | 'on' | 'wordWrapColumn' | 'bounded';
  const modes: Mode[] = ['off', 'on', 'wordWrapColumn', 'bounded'];
  let column = 40;
  // Both options go through updateOptions together
  const apply = (mode: Mode): void => {
    editor.updateOptions({ wordWrap: mode, wordWrapColumn: column });
    stage.say(`wordWrap: '${mode}', wordWrapColumn: ${column}`);
    stage.info(`wordWrap: '${mode}'\nwordWrapColumn: ${column}`);
  };
  let mode: Mode = 'on';
  stage.select<Mode>('wordWrap', {
    options: modes.map((m) => ({ value: m, label: m })),
    value: mode,
    onChange: (m) => apply((mode = m)),
  });
  stage.slider('wordWrapColumn', {
    min: 20,
    max: 80,
    step: 1,
    value: column,
    onInput: (v) => {
      column = v;
      apply(mode);
    },
  });
  apply(mode);

  if (stage.preview) {
    stage.loop(async () => {
      for (const m of modes) {
        mode = m;
        apply(m);
        await stage.wait(1700);
      }
    });
  }
});
