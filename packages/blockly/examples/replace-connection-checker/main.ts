// A ConnectionChecker subclass forbids nested if blocks
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

/** The stock checker, plus one house rule: an if block may not sit inside another if block. */
class NoNestedIf extends Blockly.ConnectionChecker {
  override doTypeChecks(a: Blockly.Connection, b: Blockly.Connection): boolean {
    const [parent, child] = a.type === Blockly.ConnectionType.NEXT_STATEMENT || a.type === Blockly.ConnectionType.INPUT_VALUE ? [a, b] : [b, a];
    const nested = parent.getParentInput() && parent.getSourceBlock().type === 'controls_if' && child.getSourceBlock().type === 'controls_if';
    return !nested && super.doTypeChecks(a, b);
  }
}

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Try to drop one if block inside another: it will not connect." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, plugins: { connectionChecker: NoNestedIf } }));
  const ifBlock = (x: number, y: number) => ({ type: 'controls_if', x, y });
  Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks: [ifBlock(30, 30), ifBlock(30, 190)] } }, workspace);
  const [outer, inner] = workspace.getTopBlocks(true);
  const slot = outer!.getInput('DO0')!.connection!;
  const checker = workspace.connectionChecker;
  const report = () => {
    const ok = checker.canConnect(slot, inner!.previousConnection, false);
    stage.say(`canConnect(if inside if) = ${ok}`);
  };
  report();
  stage.demo(1500, (i) => {
    // Plain blocks connect; the second if never does.
    inner!.moveTo(new Blockly.utils.Coordinate(30 + (i % 2) * 40, 190));
    report();
  });

  return stage.dispose;
}
