// WorkspaceSearch: Ctrl+F finds blocks by their text
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import { WorkspaceSearch } from '@blockly/plugin-workspace-search';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Click the workspace, press Ctrl+F and type \"fan\"." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true, wheel: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const search = new WorkspaceSearch(workspace);
  search.init();
  search.setSearchPlaceholder('Find a block...');
  stage.onDispose(() => search.dispose());
  stage.button('Open search', { onClick: () => search.open() });
  const terms = ['Fan', 'temperature', 'sensor'];
  stage.demo(1700, (i) => { search.open(); search.searchAndHighlight(terms[i % 3]!); });

  return stage.dispose;
}
