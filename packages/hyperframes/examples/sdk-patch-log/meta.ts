// hyperframes example: Patch events, logged
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Patch events, logged',
  summary:
    'comp.on("patch") fires for every committed change with RFC 6902 add/remove/replace operations (patches, →) and the operations that undo them (inversePatches, ←), plus the opTypes that caused it. The log shows the paths a host would mirror, such as /elements/hf-disc/inlineStyles/backgroundColor; undo() emits its own patch.',
  section: 'SDK',
  tags: ['on("patch")', 'patches', 'inversePatches', 'opTypes', 'JsonPatchOp', 'undo'],
  docs: ['repo/docs/sdk/guides/undo-redo-and-patches.mdx', 'repo/docs/sdk/reference/types.mdx'],
  provenance: 'pure',
  added: '2026-11-29',
});
