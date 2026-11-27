// raylib example: Scrolling panels
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scrolling panels',
  summary: 'A file browser with a folder tree, a file list with a horizontal strip inside it, and a details pane with a notes box inside it: nested regions clipped by a scissor stack on rlScissor, with inertia and rubber-band edges.',
  section: 'rlgl',
  tags: ['rlScissor', 'rlEnableScissorTest', 'rlDrawRenderBatchActive', 'GetCollisionRec', 'GetMouseWheelMoveV', 'DrawRectangleRounded'],
  docs: ['repo/src/raylib.h', 'repo/src/raymath.h', 'repo/src/rlgl.h'],
  provenance: 'pure',
  added: '2026-11-18',
});
