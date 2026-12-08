// tegaki example: Stagger by Percent
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stagger by Percent",
  summary:
    "A stagger advance written as a percentage ('80%') starts each letter once the previous one is that far through its own drawing time, so the overlap stays in proportion to the letters. The slider runs from 10% to 150%.",
  section: "Timeline",
  tags: ["timing","stagger","advance","'80%'"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx",
    "repo/packages/website/src/content/docs/guides/cli.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
