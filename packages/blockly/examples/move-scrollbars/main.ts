// The move option: scrollbars per direction, drag and wheel
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Switch presets, then try dragging the background or using the wheel." });
  const PRESETS = {
    'Both, drag': { scrollbars: { horizontal: true, vertical: true }, drag: true, wheel: false },
    'Vertical only': { scrollbars: { horizontal: false, vertical: true }, drag: true, wheel: true },
    'Horizontal only': { scrollbars: { horizontal: true, vertical: false }, drag: true, wheel: false },
    'No scrollbars': { scrollbars: false, drag: false, wheel: false },
  } as const;
  type Name = keyof typeof PRESETS;
  let workspace = build('Both, drag');
  function build(name: Name) {
    const ws = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, move: PRESETS[name] }));
    Blockly.serialization.workspaces.load(program, ws);
    stage.say(name);
    return ws;
  }
  const choose = (name: Name) => {
    stage.drop(workspace);
    workspace = build(name);
  };
  stage.select('Preset', { options: (Object.keys(PRESETS) as Name[]).map((n) => ({ label: n, value: n })), value: 'Both, drag', onChange: choose });
  const names = Object.keys(PRESETS) as Name[];
  stage.demo(2000, (i) => choose(names[(i + 1) % names.length]!));
  stage.demo(500, (i) => workspace.scroll(-20 - (i % 6) * 12, -10));

  return stage.dispose;
}
