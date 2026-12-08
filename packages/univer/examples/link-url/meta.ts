// univer example: Link a cell to a URL
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Link a cell to a URL",
  summary: "range.setHyperLink(url, label) turns a cell into a link, drawn in the link style. The card adds and cancels links on the rows in turn; targets are example.com addresses.",
  section: "Hyperlinks",
  tags: ['setHyperLink', 'cancelHyperLink', 'getHyperLinks'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/hyper-link-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
