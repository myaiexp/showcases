// parseSpec(spec).toJSON(): the same spec with its implicit selection made explicit
import { parseSpec } from '@uwdata/mosaic-spec';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Left: the input spec. Right: ast.toJSON()' });

  const spec = {
    meta: { title: 'Brushable histogram' },
    data: { penguins: { file: 'data/penguins.parquet' } },
    plot: [
      { mark: 'rectY', data: { from: 'penguins' }, x: { bin: 'body_mass' }, y: { count: '' } },
      { select: 'intervalX', as: '$brush' },
    ],
  };
  const ast = parseSpec(spec as never);
  const normalised = ast.toJSON();

  const pre = (title: string, value: unknown): HTMLElement => {
    const box = document.createElement('div');
    box.style.cssText = 'flex:1;min-width:0';
    const head = document.createElement('div');
    head.textContent = title;
    head.style.cssText = 'color:var(--fg-2);margin-bottom:4px';
    const body = document.createElement('pre');
    body.textContent = JSON.stringify(value, null, 2);
    body.style.cssText = `margin:0;font-size:11px;line-height:1.35;overflow:hidden;max-height:${stage.preview ? 150 : 340}px;color:var(--fg-1)`;
    box.append(head, body);
    return box;
  };
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;gap:16px;width:100%';
  row.append(pre('input spec', spec), pre('ast.toJSON()', normalised));
  stage.show(row);

  const readout = stage.readout();
  readout.textContent = `ast.data: ${Object.keys(ast.data).join(', ')}   ast.params: ${Object.keys(ast.params).join(', ') || '(none)'}`;

  if (stage.preview) {
    const bodies = row.querySelectorAll('pre');
    let t = 0;
    stage.every(90, () => {
      t += 1;
      bodies.forEach((b) => (b.scrollTop = (t * 3) % Math.max(1, b.scrollHeight)));
    });
  }
  return stage.dispose;
};

export default mount;
