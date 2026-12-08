// number-flow example: CSP nonce
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'CSP Nonce',
  summary:
    'Set flow.nonce before the first update() and the shadow root\'s <style> element is created with that same nonce, so a style-src nonce policy accepts it. The scene reads both values back; type another nonce to rebuild the element.',
  section: 'Attributes',
  tags: ['nonce', 'CSP', 'shadowRoot', 'style', 'update'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/lite.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
