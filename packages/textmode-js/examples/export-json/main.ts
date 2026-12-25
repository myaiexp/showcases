// JSON export: toJSONString() writes the sketch as data, one layer or the whole stack
import type { JSONExportOptions } from 'textmode.export.js';
import type { Mount } from '@/types.ts';
import { createExportStage, drawOrbit } from '../../shared/export-kit.ts';

const mount: Mount = (el, ctx) => {
  const { stage, t, pane } = createExportStage(el, ctx, 'Right: the start of t.toJSONString(). A second layer carries the title.');
  const options: JSONExportOptions = { target: 'all', pretty: true, includeMetadata: false };
  const title = t.layers.add();
  t.draw(() => drawOrbit(t));
  title.draw(() => {
    t.clear();
    t.charColor('#ffffff');
    t.print('ORBIT', -2, 0);
  });

  const text = document.createElement('pre');
  text.style.cssText = 'margin:0;padding:8px;align-self:start;justify-self:start;font:inherit;white-space:pre-wrap;overflow-wrap:anywhere;';
  pane.append(text);
  stage.every(500, (i) => {
    if (!t.grid || t.frameCount === 0) return;
    if (stage.preview) options.target = i % 8 < 4 ? 'all' : 'selected';
    const json = t.toJSONString(options);
    text.textContent = `target: '${options.target}', ${(json.length / 1024).toFixed(1)} kB\n\n${json.slice(0, 900)}`;
  });

  stage.select<'all' | 'selected'>('target', {
    options: [
      { value: 'all', label: 'all layers' },
      { value: 'selected', label: 'base layer' },
    ],
    onChange: (v) => (options.target = v),
  });
  stage.toggle('pretty', { checked: true, onChange: (v) => (options.pretty = v) });
  stage.button('Save sketch.json', { onClick: () => t.saveJSON({ ...options, filename: 'sketch' }) });
  return stage.dispose;
};

export default mount;
