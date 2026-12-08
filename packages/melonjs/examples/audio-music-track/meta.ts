// melonjs example: Background Music with playTrack
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Background Music with playTrack',
  summary:
    'playTrack plays one looping track and records it as the current track: playTrack again replaces and stops the previous bed, pauseTrack and resumeTrack act on the track alone while effects go on, and getCurrentTrack reads the slot.',
  section: 'Audio',
  tags: ['audio.playTrack', 'audio.stopTrack', 'audio.pauseTrack', 'audio.resumeTrack', 'audio.getCurrentTrack', 'audio.fade'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-audio/SKILL.md',
  ],
  audio: true,
  provenance: 'pure',
  added: '2026-12-08',
});
