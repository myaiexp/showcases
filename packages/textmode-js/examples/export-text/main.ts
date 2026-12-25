// Text export: toString() reads the layer's characters, saveStrings() downloads them
import type { Mount } from '@/types.ts';
import { createExportStage, drawOrbit } from '../../shared/export-kit.ts';

const mount: Mount = (el, ctx) => {
  const { stage, t, pane } = createExportStage(el, ctx, 'Right: t.toString(), the characters of the base layer and nothing else.');
  const options = { emptyCharacter: ' ', preserveTrailingSpaces: false };
  t.draw(() => drawOrbit(t));

  const text = document.createElement('pre');
  text.style.cssText = 'margin:0;font:inherit;line-height:1.1;';
  pane.append(text);
  stage.every(stage.preview ? 200 : 120, () => {
    if (t.grid && t.frameCount > 0) text.textContent = t.toString(options);
  });

  stage.select('empty cells', {
    options: [
      { value: ' ', label: 'space' },
      { value: '-', label: '-' },
      { value: '~', label: '~' },
    ],
    onChange: (v) => (options.emptyCharacter = v),
  });
  stage.toggle('Keep trailing spaces', { checked: false, onChange: (v) => (options.preserveTrailingSpaces = v) });
  stage.button('Save frame.txt', { onClick: () => t.saveStrings({ ...options, filename: 'frame' }) });
  return stage.dispose;
};

export default mount;
