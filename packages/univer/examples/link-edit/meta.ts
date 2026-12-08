// univer example: Update and cancel a link
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Update and cancel a link",
  summary: "getHyperLinks() reads the links of a range, updateHyperLink() retargets one and cancelHyperLink(link) removes a specific one. The card rewrites a link's address and label.",
  section: "Hyperlinks",
  tags: ['getHyperLinks', 'updateHyperLink', 'cancelHyperLink'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/hyper-link-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
