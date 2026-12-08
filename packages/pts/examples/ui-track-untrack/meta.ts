// pts example: Track And Untrack
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Track And Untrack',
  summary:
    'space.track makes a UIButton hear the space\'s pointer actions and space.untrack stops it. Three buttons are tapped by a scripted pointer, but only the tracked ones light up and count clicks.',
  section: 'UI',
  tags: ['MultiTouchSpace.track', 'MultiTouchSpace.untrack', 'UIButton', 'UI.state'],
  docs: ['repo/docs.md', 'repo/src/UI.ts', 'repo/src/Space.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
