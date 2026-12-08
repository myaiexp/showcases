// tegaki example: Reduced Motion Option
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Reduced Motion Option',
  summary:
    'reducedMotion \'never\' writes the text out, \'always\' draws it finished at once and still calls onComplete, and \'user\' follows the OS setting; two engines side by side count their onComplete calls.',
  section: 'Time control',
  tags: ['reducedMotion', 'always', 'never', 'user', 'onComplete'],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
