// g2 example: String expressions in place of callbacks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "String expressions in place of callbacks",
  summary:
    'US population by age band where colour, stroke, enter delay and label text are all \'{...}\' expression strings, not functions, so the whole spec survives a JSON round trip.',
  section: "Extra Topics",
  tags: ['expr', 'encode', 'enterDelay', 'labels', 'JSON spec'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/extra-topics/expr.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
