// Large Workspace: minimap, zoom-to-fit and search over a sixteen-function script
import * as Blockly from 'blockly';
import { WorkspaceSearch } from '@blockly/plugin-workspace-search';
import { PositionedMinimap } from '@blockly/workspace-minimap';
import { ZoomToFitControl } from '@blockly/zoom-to-fit';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { program, SEARCH_TERMS } from './program.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, {
    height: 560,
    hint: 'Drag the minimap’s window to travel, press Ctrl+F (or the search box below) to find blocks, and the corner button to fit everything in view.',
  });
  const workspace = stage.own(
    Blockly.inject(stage.root, {
      ...stage.options,
      toolbox: {
        kind: 'categoryToolbox',
        contents: [
          { kind: 'category', name: 'Variables', categorystyle: 'variable_category', custom: 'VARIABLE' },
          { kind: 'category', name: 'Functions', categorystyle: 'procedure_category', custom: 'PROCEDURE' },
        ],
      },
      move: { scrollbars: true, drag: true, wheel: true },
      zoom: { controls: true, startScale: 0.7, maxScale: 2, minScale: 0.15 },
      trashcan: true,
    }),
  );
  Blockly.serialization.workspaces.load(program, workspace);

  // Plugins attach to the workspace and are disposed before it (stage.own frees newest first).
  const minimap = stage.own(new PositionedMinimap(workspace));
  minimap.init();
  const zoomToFit = stage.own(new ZoomToFitControl(workspace));
  zoomToFit.init();
  const search = stage.own(new WorkspaceSearch(workspace));
  search.init();

  if (stage.preview) {
    // Cards glide across the script, so the minimap's focus region travels with them, and
    // search for one word after another.
    workspace.setScale(0.45);
    const metrics = workspace.getMetricsManager();
    stage.frame((t) => {
      const content = metrics.getContentMetrics();
      const view = metrics.getViewMetrics();
      const k = t / 9000;
      const x = content.left + ((Math.sin(k) + 1) / 2) * Math.max(0, content.width - view.width);
      const y = content.top + ((Math.cos(k * 0.7) + 1) / 2) * Math.max(0, content.height - view.height);
      workspace.scroll(-x, -y);
    });
    stage.every(1800, (i) => {
      search.open();
      search.searchAndHighlight(SEARCH_TERMS[i % SEARCH_TERMS.length]!);
    });
  } else {
    stage.text('Search', {
      value: '',
      onChange: (term) => {
        search.open();
        search.searchAndHighlight(term);
      },
    });
    stage.button('Next match', { onClick: () => search.next() });
    stage.button('Fit all', { onClick: () => workspace.zoomToFit() });
  }

  return stage.dispose;
}
