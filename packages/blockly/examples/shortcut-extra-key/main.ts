// addKeyMapping and removeKeyMapping bind more keys
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Focus a block, toggle the extra key, press G and H." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const uid = Math.random().toString(36).slice(2, 7);
  const reg = Blockly.ShortcutRegistry.registry;
  const name = `apgreet_${uid}`;
  reg.register({ name, allowCollision: true, keyCodes: [Blockly.utils.KeyCodes.G],
    preconditionFn: (_w, scope) => scope.focusedNode instanceof Blockly.BlockSvg && scope.focusedNode.workspace === workspace,
    callback: (_w, e) => { stage.say(`greeted with key ${(e as KeyboardEvent).key}`); return true; } });
  stage.onDispose(() => reg.unregister(name));
  const key = String(Blockly.utils.KeyCodes.H);
  const set = (on: boolean) => { if (on) reg.addKeyMapping(key, name, true); else reg.removeKeyMapping(key, name); stage.say(on ? 'G and H trigger it' : 'only G triggers it'); };
  set(true);
  stage.toggle('Also map H', { checked: true, onChange: set });
  stage.demo(1800, (i) => set(i % 2 === 0));

  return stage.dispose;
}
