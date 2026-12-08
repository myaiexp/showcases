// monaco-editor example: Scroll events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Scroll events",
  summary: "onDidScrollChange fires with scrollTop, scrollHeight and which axis changed; a progress bar reads the position.",
  section: "Events",
  tags: ['onDidScrollChange', 'IScrollEvent', 'scrollTop', 'scrollHeight', 'getScrollTop', 'setScrollTop'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
