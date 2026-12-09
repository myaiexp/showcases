// blockly example: Word Order per Language
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Word Order per Language",
  summary: "The same list-repeat block rendered with English, Spanish, Korean and Arabic word order. Only the message string changes; the inputs keep their names, so a saved program survives the switch.",
  section: "Translations",
  tags: ["message0","%1 %2 interpolation","rtl","%{BKY_}","Blockly.Msg"],
  docs: [
    "repo/packages/docs/docs/guides/configure/translations.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
