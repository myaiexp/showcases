// melonjs example: BLUR and FOCUS: a host decides when the game pauses
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'BLUR and FOCUS: a host decides when the game pauses',
  summary:
    'Emitting event.BLUR is what the window\'s blur does: the application pauses on it, and event.FOCUS undoes only the pause it applied. A game embedded by a portal can drive these from the portal\'s own callbacks.',
  section: 'Events',
  tags: ['event.emit', 'event.BLUR', 'event.FOCUS', 'app.pauseOnBlur', 'app.resumeOnFocus', 'state.isPaused'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-events/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-scenes-and-state/SKILL.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
