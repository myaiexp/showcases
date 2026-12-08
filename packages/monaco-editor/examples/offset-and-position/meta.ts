// monaco-editor example: Offsets and positions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Offsets and positions",
  summary: "model.getOffsetAt turns a line and column into a character offset, and getPositionAt turns it back; the slider scans the whole text.",
  section: "Models & editing",
  tags: ['getOffsetAt', 'getPositionAt', 'getValueLength', 'getLineCount', 'setPosition'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
