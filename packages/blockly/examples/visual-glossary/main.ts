// Visual Glossary: a tour of the parts of a workspace, each one pointed out in turn
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { program, toolbox } from './program.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 480 });
  const workspace = stage.own(
    Blockly.inject(stage.root, {
      ...stage.options,
      toolbox,
      // With a category toolbox these default to on; set here so the tour can point at them.
      trashcan: true,
      zoom: { controls: true, startScale: 1 },
      comments: true,
    }),
  );
  Blockly.serialization.workspaces.load(program, workspace);
  const toolboxApi = workspace.getToolbox() as Blockly.Toolbox;
  const ifBlock = workspace.getBlockById('if') as Blockly.BlockSvg;
  const repeat = workspace.getBlockById('repeat') as Blockly.BlockSvg;
  const comment = () => ifBlock.getIcon(Blockly.icons.CommentIcon.TYPE);

  // Each stop names a part, shows it with the API, and undoes that on the way out.
  const stops: { say: string; enter?: () => void; leave?: () => void }[] = [
    { say: 'Workspace: the whole editor, where blocks are assembled.' },
    {
      say: 'Category toolbox: click a category to open its flyout of blocks.',
      enter: () => toolboxApi.selectItemByPosition(0),
      leave: () => toolboxApi.clearSelection(),
    },
    { say: 'Trashcan (bottom right): drop blocks on it to delete them; click it to get them back.' },
    { say: 'Zoom controls: above the trashcan.', enter: () => workspace.zoomCenter(1), leave: () => workspace.zoomCenter(-1) },
    { say: 'Block stack: blocks connected to each other. This one is an if block.', enter: () => ifBlock.select(), leave: () => ifBlock.unselect() },
    { say: 'Shadow block: the grey-edged number in “repeat”, editable but not draggable.', enter: () => repeat.select(), leave: () => repeat.unselect() },
    {
      say: 'Field: an editable part of a block. Here the comparison operator changes.',
      enter: () => workspace.getBlockById('compare')?.setFieldValue('GT', 'OP'),
      leave: () => workspace.getBlockById('compare')?.setFieldValue('LT', 'OP'),
    },
    {
      say: 'Icons: the gear opens the if block’s mutator; the speech bubble is a comment.',
      enter: () => void comment()?.setBubbleVisible(true),
      leave: () => void comment()?.setBubbleVisible(false),
    },
  ];

  let at = -1;
  function go(i: number) {
    if (at >= 0) stops[at]!.leave?.();
    at = (i + stops.length) % stops.length;
    stops[at]!.enter?.();
    stage.say(`${at + 1}/${stops.length} · ${stops[at]!.say}`);
  }
  go(0);

  if (stage.preview) stage.every(2600, () => go(at + 1));
  else {
    stage.button('◀ Previous', { onClick: () => go(at - 1) });
    stage.button('Next ▶', { onClick: () => go(at + 1) });
  }

  return stage.dispose;
}
