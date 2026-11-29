// One AST, three outputs: JSON, JavaScript (astToESM) and Python (astToPython)
import { astToDOM, astToESM, astToPython, parseSpec } from '@uwdata/mosaic-spec';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 200, hint: 'Choose an output format' });
  const { vg } = stage;

  const spec = {
    data: { penguins: { file: 'data/penguins.parquet' } },
    params: { size: 3 },
    vconcat: [
      { input: 'slider', label: 'Size', as: '$size', min: 1, max: 8, step: 1 },
      {
        plot: [{ mark: 'dot', data: { from: 'penguins' }, x: 'bill_length', y: 'bill_depth', fill: 'species', r: '$size' }],
        width: stage.width,
        height: stage.preview ? 90 : 200,
      },
    ],
  };
  const ast = parseSpec(spec as never);
  const outputs: [string, string][] = [
    ['astToESM', astToESM(ast)],
    ['astToPython', astToPython(ast)],
    ['toJSON', JSON.stringify(ast.toJSON(), null, 2)],
  ];

  const { element } = await astToDOM(ast, { api: vg });
  const code = document.createElement('pre');
  code.style.cssText = `margin:8px 0 0;font-size:11px;line-height:1.35;overflow:auto;max-height:${stage.preview ? 80 : 260}px;width:100%;color:var(--fg-1)`;
  const pick = (i: number): void => {
    code.textContent = `// ${outputs[i]![0]}(ast)\n${outputs[i]![1]}`;
    code.scrollTop = 0;
  };
  pick(0);
  stage.show(vg.vconcat(element, code));

  if (stage.preview) {
    let i = 0;
    stage.every(2200, () => pick(++i % outputs.length));
  } else {
    const select = document.createElement('select');
    outputs.forEach(([name], i) => select.add(new Option(name, String(i))));
    select.addEventListener('change', () => pick(+select.value));
    stage.show(select);
  }
  return stage.dispose;
};

export default mount;
