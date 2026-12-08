// scrollbar: visibility, size, arrows and shadows
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = Array.from({ length: 50 }, (_, i) => `const wideLine${i} = "${'long text '.repeat(10)}";`).join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane(), {
      value: CODE,
      language: 'javascript',
      scrollbar: { vertical: 'visible', horizontal: 'visible', verticalScrollbarSize: 16, horizontalScrollbarSize: 16, useShadows: true, verticalHasArrows: false, horizontalHasArrows: false },
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  const s = { size: 16, arrows: false, shadows: true, vertical: 'visible' as 'auto' | 'visible' | 'hidden' };
  const apply = (): void => {
    editor.updateOptions({
      scrollbar: {
        vertical: s.vertical,
        horizontal: s.vertical,
        verticalScrollbarSize: s.size,
        horizontalScrollbarSize: s.size,
        verticalHasArrows: s.arrows,
        horizontalHasArrows: s.arrows,
        arrowSize: 14,
        useShadows: s.shadows,
      },
    });
    stage.say(`scrollbar: { vertical: '${s.vertical}', size: ${s.size}, arrows: ${s.arrows} }`);
  };
  stage.select<typeof s.vertical>('visibility', {
    options: [{ value: 'visible', label: 'visible' }, { value: 'auto', label: 'auto' }, { value: 'hidden', label: 'hidden' }],
    value: 'visible',
    onChange: (v) => ((s.vertical = v), apply()),
  });
  stage.slider('size', { min: 4, max: 30, step: 1, value: 16, onInput: (v) => ((s.size = v), apply()) });
  stage.toggle('arrows', { checked: false, onChange: (v) => ((s.arrows = v), apply()) });
  stage.toggle('useShadows', { checked: true, onChange: (v) => ((s.shadows = v), apply()) });
  apply();

  if (stage.preview) {
    stage.loop(async () => {
      for (const [size, arrows, vertical] of [[16, false, 'visible'], [10, true, 'visible'], [24, false, 'visible'], [16, false, 'hidden']] as const) {
        Object.assign(s, { size, arrows, vertical });
        apply();
        editor.setScrollPosition({ scrollTop: 80, scrollLeft: 120 });
        await stage.wait(1500);
        editor.setScrollPosition({ scrollTop: 0, scrollLeft: 0 });
      }
    });
  }
});
