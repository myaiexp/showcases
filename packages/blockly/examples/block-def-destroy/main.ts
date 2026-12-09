// A destroy hook that releases a resource when its block is deleted
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

/** Pretend hub connections, one set per workspace so examples on the page do not share them. */
const hubs = new WeakMap<Blockly.Workspace, Set<string>>();
type LampBlock = Blockly.Block & { lampId: string };

// The destroy hook runs when a block is deleted. In JSON, add it with a mixin.
Blockly.Extensions.registerMixin('bddes_lamp_resource', {
  destroy(this: LampBlock) {
    if (this.isInsertionMarker()) return; // markers are copies; they own nothing
    hubs.get(this.workspace)?.delete(this.lampId);
  },
});
// An extension claims the resource when the block is created.
Blockly.Extensions.register('bddes_lamp_claim', function (this: LampBlock) {
  this.lampId = `lamp-${this.id.slice(0, 4)}`;
  if (!this.isInFlyout && !this.isInsertionMarker()) hubs.get(this.workspace)?.add(this.lampId);
});

Blockly.defineBlocksWithJsonArray([
  {
    type: 'bddes_lamp',
    message0: 'smart lamp %1',
    args0: [{ type: 'field_dropdown', name: 'ROOM', options: [['hall', 'HALL'], ['desk', 'DESK'], ['porch', 'PORCH']] }],
    colour: 50,
    extensions: ['bddes_lamp_resource', 'bddes_lamp_claim'],
  },
]);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Add lamps from the flyout, then drag them to the bin or press Delete.' });
  const workspace = stage.own(
    Blockly.inject(stage.root, {
      ...stage.options,
      toolbox: stage.preview ? undefined : { kind: 'flyoutToolbox', contents: [{ kind: 'block', type: 'bddes_lamp' }] },
      trashcan: !stage.preview,
    }),
  );
  const open = new Set<string>();
  hubs.set(workspace, open);
  const list = stage.code('Hub connections held', stage.preview ? 220 : 280);
  const show = () => (list.textContent = open.size ? [...open].join('\n') : '(none)');
  workspace.addChangeListener(show);

  const add = (i: number) => Blockly.serialization.blocks.append({ type: 'bddes_lamp', x: 20 + (i % 4) * 130, y: 20 + Math.floor(i / 4) * 60 }, workspace);
  for (let i = 0; i < 3; i++) add(i);
  show();
  // Cards: add a lamp, later delete the oldest one, forever.
  let n = 3;
  stage.demo(1200, (i) => {
    const lamps = workspace.getAllBlocks(true);
    if ((i % 3 === 2 || lamps.length >= 6) && lamps.length) lamps[0]!.dispose();
    else add(n++ % 8);
    show();
  });
  return stage.dispose;
}
