// blockly example: Localization Tokens in Block JSON
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Localization Tokens in Block JSON",
  summary: "One block definition, three languages. Its text, colour and tooltip are %{BKY_...} tokens; choosing a language loads that table into new Msg keys and rebuilds the workspace from its saved state.",
  section: "Translations",
  tags: ["%{BKY_TOKEN}","Blockly.Msg","message0","serialization.workspaces.save","colour token"],
  docs: [
    "repo/packages/docs/docs/guides/configure/translations.mdx",
    "repo/packages/docs/docs/guides/configure/appearance/colour-formats.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
