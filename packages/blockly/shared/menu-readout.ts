// Lists what the context menu would offer, for cards that cannot right-click
import * as Blockly from 'blockly';

/** The item texts the registry builds for `node`, one per line; '---' for separators. */
export function menuText(node: Blockly.BlockSvg | Blockly.WorkspaceSvg): string {
  const scope = (node instanceof Blockly.BlockSvg ? { focusedNode: node, block: node } : { focusedNode: node, workspace: node }) as Blockly.ContextMenuRegistry.Scope;
  const items = Blockly.ContextMenuRegistry.registry.getContextMenuOptions(scope, new Event('contextmenu'));
  return items
    .map((i) => ('separator' in i && i.separator ? '---' : `${typeof i.text === 'string' ? i.text : '?'}${i.enabled === false ? ' (disabled)' : ''}`))
    .join('\n');
}
