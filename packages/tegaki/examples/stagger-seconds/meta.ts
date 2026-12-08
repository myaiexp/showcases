// tegaki example: Stagger by Seconds
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stagger by Seconds",
  summary:
    "With timing.stagger.advance as a number of seconds, each letter starts that long after the one before began, so letters overlap instead of waiting their turn. The slider sets the advance and the readout shows the shorter timeline.",
  section: "Timeline",
  tags: ["timing","stagger","advance"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx",
    "repo/packages/website/src/content/docs/guides/cli.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
