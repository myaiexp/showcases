// melonjs example: Volume, Mute and Capability Checks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Volume, Mute and Capability Checks',
  summary:
    'setVolume is the master level and each play volume is the clip own, multiplied together; mute and unmute address one clip, muteAll and unmuteAll the lot, muted reads the state, and hasAudio and hasFormat ask what the browser can play.',
  section: 'Audio',
  tags: ['audio.setVolume', 'audio.getVolume', 'audio.mute', 'audio.unmute', 'audio.muteAll', 'audio.muted', 'audio.hasAudio', 'audio.hasFormat'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-audio/SKILL.md',
  ],
  audio: true,
  provenance: 'pure',
  added: '2026-12-08',
});
