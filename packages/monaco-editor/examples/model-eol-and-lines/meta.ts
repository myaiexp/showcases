// monaco-editor example: EOL and line access
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "EOL and line access",
  summary: "model.setEOL switches between LF and CRLF, and getLinesContent, getLineContent and getValueInRange read pieces of the text.",
  section: "Models & editing",
  tags: ['setEOL', 'getEOL', 'getLinesContent', 'getLineContent', 'getValueInRange', 'getLineMaxColumn', 'EndOfLineSequence'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
