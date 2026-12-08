// monaco-editor example: Mouse targets
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Mouse targets",
  summary: "onMouseMove reports a target for the pixel under the pointer: text, gutter, line numbers, scrollbar or empty space.",
  section: "Events",
  tags: ['onMouseMove', 'IMouseTarget', 'MouseTargetType', 'getTargetAtClientPoint', 'position'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
