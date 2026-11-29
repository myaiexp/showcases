// hyperframes example: Undo and redo edits
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Undo and redo edits',
  summary:
    'A standalone session gets the SDK’s history module: each edit (setText, setStyle, removeElement) is an undo entry, undo() and redo() step through them, and canUndo()/canRedo() report where the stack stands. After every step the serialized composition replays, so the film shows exactly the state the history is at.',
  section: 'SDK',
  tags: ['undo', 'redo', 'canUndo', 'canRedo', 'removeElement', 'history'],
  docs: ['repo/docs/sdk/guides/undo-redo-and-patches.mdx', 'repo/docs/sdk/guides/querying-and-editing.mdx'],
  provenance: 'pure',
  added: '2026-11-29',
});
