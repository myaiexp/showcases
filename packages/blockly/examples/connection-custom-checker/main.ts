// A custom connection checker that lets an Integer output fit a Number input
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// A numeric tower: an output labelled with a narrower type also satisfies the wider one.
const WIDER: Record<string, string[]> = { Integer: ['Number'], Number: [] };

class TowerChecker extends Blockly.ConnectionChecker {
  // doTypeChecks decides on the strings only; safety and drag checks stay as they were.
  override doTypeChecks(a: Blockly.Connection, b: Blockly.Connection): boolean {
    if (super.doTypeChecks(a, b)) return true;
    const checkA = a.getCheck();
    const checkB = b.getCheck();
    if (!checkA || !checkB) return false;
    const expand = (c: string[]) => c.flatMap((t) => [t, ...(WIDER[t] ?? [])]);
    const [outs, ins] = a.type === Blockly.ConnectionType.OUTPUT_VALUE ? [checkA, checkB] : [checkB, checkA];
    return expand(outs).some((t) => ins.includes(t));
  }
}
Blockly.registry.register(Blockly.registry.Type.CONNECTION_CHECKER, 'cck_tower', TowerChecker);

Blockly.defineBlocksWithJsonArray([
  { type: 'cck_count', message0: 'people in room %1', args0: [{ type: 'field_number', name: 'N', value: 4, precision: 1 }], output: 'Integer', colour: 230 },
  { type: 'cck_ratio', message0: 'fill ratio %1', args0: [{ type: 'field_number', name: 'N', value: 0.6 }], output: 'Number', colour: 200 },
  { type: 'cck_need_int', message0: 'order %1 chairs', args0: [{ type: 'input_value', name: 'V', check: 'Integer' }], previousStatement: null, nextStatement: null, colour: 20 },
  { type: 'cck_need_num', message0: 'dim lights to %1', args0: [{ type: 'input_value', name: 'V', check: 'Number' }], previousStatement: null, nextStatement: null, colour: 20 },
]);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 400, hint: 'The count (Integer) fits both inputs, the ratio (Number) only the Number one.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.0 }, plugins: { connectionChecker: 'cck_tower' } }));
  const spec: [string, number, number][] = [['cck_need_int', 20, 20], ['cck_need_num', 20, 80], ['cck_count', 280, 20], ['cck_ratio', 280, 80]];
  Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks: spec.map(([type, x, y]) => ({ type, x, y })) } }, workspace);
  const get = (t: string) => workspace.getAllBlocks().find((b) => b.type === t)! as Blockly.BlockSvg;
  const log = stage.code('Checker verdicts', stage.preview ? 240 : 320);
  const lines: string[] = [];
  const pairs: [string, string][] = [['cck_count', 'cck_need_num'], ['cck_ratio', 'cck_need_int'], ['cck_count', 'cck_need_int'], ['cck_ratio', 'cck_need_num']];
  stage.demo(1200, (i) => {
    const [src, sink] = pairs[i % pairs.length]!;
    const conn = get(sink!).getInput('V')!.connection!;
    const out = get(src!).outputConnection!;
    const ok = workspace.connectionChecker.canConnect(out, conn, false);
    conn.targetBlock()?.unplug();
    if (ok) {
      out.getSourceBlock().unplug();
      conn.connect(out);
    }
    lines.unshift(`${out.getCheck()} -> ${conn.getCheck()}: ${ok ? 'connects' : 'refused'}`);
    log.textContent = `checker: ${workspace.connectionChecker.constructor.name}\n` + lines.slice(0, 7).join('\n');
  });
  return stage.dispose;
}
