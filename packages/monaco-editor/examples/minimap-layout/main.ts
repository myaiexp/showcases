// minimap: side, size, renderCharacters, showSlider and scale
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = Array.from(
  { length: 80 },
  (_, i) => `${'  '.repeat(i % 4)}${['const', 'let', 'function', 'return'][i % 4]} value${i} = compute(${i}, "${'x'.repeat(i % 12)}");`,
).join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane(), {
      value: CODE,
      language: 'javascript',
      minimap: { enabled: true, side: 'right', size: 'proportional', renderCharacters: true, showSlider: 'always', scale: 1 },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  const m = {
    side: 'right' as 'right' | 'left',
    size: 'proportional' as 'proportional' | 'fill' | 'fit',
    renderCharacters: true,
    scale: 1,
  };
  // The whole minimap object is replaced on every change
  const apply = (): void => {
    editor.updateOptions({ minimap: { enabled: true, showSlider: 'always', ...m } });
    stage.say(`minimap: { side: '${m.side}', size: '${m.size}', renderCharacters: ${m.renderCharacters}, scale: ${m.scale} }`);
  };
  stage.select<typeof m.side>('side', { options: [{ value: 'right', label: 'right' }, { value: 'left', label: 'left' }], value: 'right', onChange: (v) => ((m.side = v), apply()) });
  stage.select<typeof m.size>('size', {
    options: [{ value: 'proportional', label: 'proportional' }, { value: 'fill', label: 'fill' }, { value: 'fit', label: 'fit' }],
    value: 'proportional',
    onChange: (v) => ((m.size = v), apply()),
  });
  const chars = stage.toggle('renderCharacters', { checked: true, onChange: (v) => ((m.renderCharacters = v), apply()) });
  stage.slider('scale', { min: 1, max: 3, step: 1, value: 1, onInput: (v) => ((m.scale = v), apply()) });
  apply();

  if (stage.preview) {
    stage.loop(async () => {
      for (const [side, size, rc] of [['right', 'proportional', true], ['left', 'proportional', false], ['right', 'fill', true], ['right', 'fit', false]] as const) {
        m.side = side;
        m.size = size;
        m.renderCharacters = rc;
        chars?.set(rc);
        apply();
        await stage.wait(1700);
      }
    });
  }
});
