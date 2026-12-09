// blockly example: Block Screen Reader Labels
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Block Screen Reader Labels",
  summary: "Each block builds an accessible name from its shape, position and text. The panel prints the terse, standard and loquacious labels for the selected block, which is what a screen reader hears.",
  section: "Accessibility",
  tags: ["getAriaLabel","utils.aria.Verbosity","aria-label","aria-roledescription"],
  docs: [
    "repo/packages/docs/docs/guides/configure/screen-reader.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
