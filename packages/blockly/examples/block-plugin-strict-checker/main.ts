// The strict connection checker plugin against the default one, switched live
import * as Blockly from 'blockly';

import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import { pluginInfo as StrictConnectionsPluginInfo } from '@blockly/plugin-strict-connection-checker';

Blockly.defineBlocksWithJsonArray([
  { type: 'bpsc_any_sink', message0: 'log %1', args0: [{ type: 'input_value', name: 'V' }], previousStatement: null, nextStatement: null, colour: 20 },
  { type: 'bpsc_num_sink', message0: 'add %1 to the total', args0: [{ type: 'input_value', name: 'V', check: 'Number' }], previousStatement: null, nextStatement: null, colour: 20 },
  { type: 'bpsc_untyped', message0: 'sensor reading', output: null, colour: 160 },
  { type: 'bpsc_number', message0: 'steps today', output: 'Number', colour: 230 },
]);

const state = (): object => ({ blocks: { languageVersion: 0, blocks: [{ type: 'bpsc_any_sink', x: 20, y: 20 }, { type: 'bpsc_num_sink', x: 20, y: 80 }, { type: 'bpsc_untyped', x: 260, y: 20 }, { type: 'bpsc_number', x: 260, y: 80 }] } });

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 420, hint: 'Switch the checker, then try the sensor reading (no check) in the Number input.' });
  let workspace: Blockly.WorkspaceSvg | null = null;
  let strict = true;
  const log = stage.code('Verdicts for the current checker', stage.preview ? 240 : 320);
  const report = () => {
    const get = (t: string) => workspace!.getAllBlocks().find((b) => b.type === t) as Blockly.BlockSvg;
    const rows: string[] = [`checker: ${workspace!.connectionChecker.constructor.name}`];
    for (const [src, sink] of [['bpsc_untyped', 'bpsc_any_sink'], ['bpsc_untyped', 'bpsc_num_sink'], ['bpsc_number', 'bpsc_any_sink'], ['bpsc_number', 'bpsc_num_sink']] as const) {
      const ok = workspace!.connectionChecker.canConnect(get(src).outputConnection!, get(sink).getInput('V')!.connection!, false);
      rows.push(`${src.slice(5)} -> ${sink.slice(5)}: ${ok ? 'connects' : 'refused'}`);
    }
    log.textContent = rows.join('\n');
  };
  const build = (useStrict: boolean) => {
    strict = useStrict;
    if (workspace) {
      stage.drop(workspace);
      stage.root.replaceChildren();
    }
    workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1 }, plugins: useStrict ? { ...StrictConnectionsPluginInfo } : {} }));
    Blockly.serialization.workspaces.load(state(), workspace);
    report();
  };
  build(true);
  stage.toggle('Strict checker', { checked: true, onChange: build });
  if (stage.preview) stage.every(2200, () => build(!strict));
  return stage.dispose;
}
