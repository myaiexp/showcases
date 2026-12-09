// One scrolling flyout for every category
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import { ContinuousCategory, RecyclableBlockFlyoutInflater, registerContinuousToolbox } from '@blockly/continuous-toolbox';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const { registry } = Blockly;
let registered = false;
/** Installs the continuous classes, creates the workspace, and puts the stock category and block inflater back. */
function withContinuous<T>(create: () => T): T {
  const category = registry.getClass(registry.Type.TOOLBOX_ITEM, Blockly.ToolboxCategory.registrationName, false);
  const inflater = registry.getClass(registry.Type.FLYOUT_INFLATER, 'block', false);
  try {
    if (!registered) {
      registerContinuousToolbox();
      registered = true;
    } else {
      registry.register(registry.Type.TOOLBOX_ITEM, Blockly.ToolboxCategory.registrationName, ContinuousCategory, true);
      registry.register(registry.Type.FLYOUT_INFLATER, 'block', RecyclableBlockFlyoutInflater, true);
    }
    return create();
  } finally {
    if (category) registry.register(registry.Type.TOOLBOX_ITEM, Blockly.ToolboxCategory.registrationName, category, true);
    if (inflater) registry.register(registry.Type.FLYOUT_INFLATER, 'block', inflater, true);
  }
}

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Click a category: the flyout scrolls to its blocks." });
  const workspace = withContinuous(() =>
    stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, plugins: { flyoutsVerticalToolbox: 'ContinuousFlyout', metricsManager: 'ContinuousMetrics', toolbox: 'ContinuousToolbox' } })),
  );
  Blockly.serialization.workspaces.load(program, workspace);
  const tb = workspace.getToolbox()!;
  stage.demo(1500, (i) => tb.setSelectedItem(tb.getToolboxItems()[i % 6] ?? null));

  return stage.dispose;
}
