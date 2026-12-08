// number-flow example: Plural Suffix
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Plural Suffix',
  summary:
    "Picks numberSuffix ' item' or ' items' with Intl.PluralRules for every count, so the plural s fades in and out as the number crosses 1.",
  section: 'Prefix and suffix',
  tags: ['numberSuffix', 'update', 'Intl.PluralRules'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
