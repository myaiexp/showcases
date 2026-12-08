// number-flow example: CSP Hashes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'CSP Hashes',
  summary:
    'The styles export is the three stylesheet strings number-flow injects. Each is hashed with crypto.subtle SHA-256 in the browser, as the docs do with node:crypto, and joined into the style-src part of a Content-Security-Policy header.',
  section: 'Utilities',
  tags: ['styles', 'CSP', 'crypto.subtle', 'sha256', 'style-src', 'nonce'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/site/src/pages/[...framework]/_csp.txt',
    'repo/site/src/pages/[...framework]/_CSP.astro',
    'repo/packages/number-flow/src/csp.ts',
    'repo/packages/number-flow/src/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
