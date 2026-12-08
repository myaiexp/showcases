// monaco-editor example: Minimap section headers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Minimap section headers",
  summary: "Comments such as \"// MARK: Title\" and \"#region Title\" become labelled headers in the minimap when the section header options are on.",
  section: "Editor options",
  tags: ['minimap', 'showMarkSectionHeaders', 'showRegionSectionHeaders', 'markSectionHeaderRegex', 'sectionHeaderFontSize'],
  docs: ['repo/src/vs/monaco.d.ts', 'repo/CHANGELOG.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
