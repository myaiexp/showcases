// tegaki example: Arabic Joining
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Arabic Joining',
  summary:
    'Arabic letters change shape by position, which the harfbuzz shaper resolves (init, medi, fina, isol); the Amiri bundle is written once with the shaper and once with shaper false, where the letters stand apart unjoined.',
  section: 'Shaping and scripts',
  tags: ['amiri', 'Arabic', 'shaper', 'shaper false', 'init medi fina isol'],
  docs: [
    'repo/packages/website/src/content/docs/guides/shaping.mdx',
    'repo/packages/website/src/content/docs/getting-started.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
