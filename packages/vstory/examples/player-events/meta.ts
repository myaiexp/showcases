// VStory example: Player state and events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Player state and events',
  summary:
    'A looping story with a live readout of the Player: state, currentTime and totalTime read each tenth of a second, and a log of the stateChange and end events as they fire. The full view adds pause and resume buttons.',
  section: 'Story & Player',
  tags: ['Player', 'state', 'currentTime', 'totalTime', 'stateChange', 'end', 'pause', 'resume'],
  docs: ['repo/docs/assets/guide/en/tutorial_docs/VStory_Concepts/story-player.md'],
  provenance: 'pure',
  added: '2026-11-28',
});
