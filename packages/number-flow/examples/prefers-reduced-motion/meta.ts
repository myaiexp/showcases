// number-flow example: prefersReducedMotion
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'prefersReducedMotion',
  summary:
    'prefersReducedMotion is the MediaQueryList number-flow checks before each update. The example reads .matches, listens for its change event and shows what the flow does; a toggle sets respectMotionPreference to false to animate regardless.',
  section: 'Utilities',
  tags: ['prefersReducedMotion', 'respectMotionPreference', 'matchMedia', 'change', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/styles.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
