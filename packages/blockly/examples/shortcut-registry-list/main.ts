// getKeyMap and getRegistry list every registered shortcut
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Scroll the panel." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const map = Blockly.ShortcutRegistry.registry.getKeyMap();
  const names = Object.keys(Blockly.ShortcutRegistry.registry.getRegistry()).sort();
  const text = names.map((n) => `${n.padEnd(22)} ${Object.entries(map).filter(([, v]) => v.includes(n)).map(([k]) => k).join('  ')}`).join('\n');
  stage.code('Registered shortcuts', 380).textContent = text;
  stage.demo(1500, (i) => { const pre = document.querySelector<HTMLElement>('.bls-aside pre'); if (pre) pre.scrollTop = (i * 60) % 400; });

  return stage.dispose;
}
