// opentype-js example: CFF and TrueType outlines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'CFF and TrueType outlines',
  summary:
    'Fira Sans (CFF, cubic C commands) against Roboto Black (TrueType, quadratic Q commands): every segment of the same word coloured by command type, with the counts.',
  section: 'Loading',
  tags: ['Font.outlinesFormat', 'Path.commands', 'Font.getPath'],
  docs: ['repo/README.md', 'repo/src/opentype.mjs', 'repo/src/path.mjs'],
  provenance: 'pure',
  added: '2026-12-09',
});
