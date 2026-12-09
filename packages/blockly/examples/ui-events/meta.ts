// blockly example: UI Events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "UI Events",
  summary: "UI events describe what the user does rather than what changes: selecting a block, clicking, scrolling, opening a category. They are marked isUiEvent and left out of undo.",
  section: "Events",
  tags: ["isUiEvent","SELECTED","CLICK","VIEWPORT_CHANGE","TOOLBOX_ITEM_SELECT","BUBBLE_OPEN"],
  docs: [
    "repo/packages/docs/docs/guides/configure/events.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
