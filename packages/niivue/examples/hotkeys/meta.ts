// niivue example: Keyboard Hot Keys
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Keyboard Hot Keys',
  summary:
    'A focused canvas listens for a few keys: C toggles the clip plane, P cycles clip planes and V cycles the view mode. The keys are options (clipPlaneHotKey, cycleClipPlaneHotKey, viewModeHotKey), so they can be remapped.',
  section: 'Gestures',
  tags: ['viewModeHotKey', 'clipPlaneHotKey', 'cycleClipPlaneHotKey', 'keyDebounceTime'],
  docs: [
    'repo/packages/docs/docs/gestures.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/docs/docs/options.mdx',
    'repo/packages/niivue/src/nvdocument.ts',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
