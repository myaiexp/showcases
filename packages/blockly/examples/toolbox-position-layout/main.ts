// toolboxPosition and horizontalLayout place the toolbox
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Switch the position and orientation." });
  type Pos = { toolboxPosition: 'start' | 'end'; horizontalLayout: boolean };
  const LAYOUTS: Record<string, Pos> = {
    'Left (start)': { toolboxPosition: 'start', horizontalLayout: false },
    'Right (end)': { toolboxPosition: 'end', horizontalLayout: false },
    'Top (start, horizontal)': { toolboxPosition: 'start', horizontalLayout: true },
    'Bottom (end, horizontal)': { toolboxPosition: 'end', horizontalLayout: true },
  };
  let workspace = build('Left (start)');
  function build(name: string) {
    const layout = LAYOUTS[name]!;
    const ws = stage.own(
      Blockly.inject(stage.root, { ...stage.options, ...layout, toolbox: layout.horizontalLayout ? flyout : toolbox }),
    );
    Blockly.serialization.workspaces.load(program, ws);
    stage.say(name);
    return ws;
  }
  const choose = (name: string) => {
    stage.drop(workspace);
    workspace = build(name);
  };
  const names = Object.keys(LAYOUTS);
  stage.select('Layout', { options: names.map((n) => ({ label: n, value: n })), value: names[0]!, onChange: choose });
  stage.demo(2200, (i) => choose(names[(i + 1) % names.length]!));

  return stage.dispose;
}
