// melonjs example: Playing a Clip: loop, rate, seek, fade
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Playing a Clip: loop, rate, seek, fade',
  summary:
    'A WAV written in code is preloaded as an audio asset (audio.init first, data URI as the src) and played with the clip-level controls: play with loop, stop, pause, resume, rate, seek, fade, duration, playing and state.',
  section: 'Audio',
  tags: ['audio.init', 'audio.play', 'audio.stop', 'audio.pause', 'audio.resume', 'audio.rate', 'audio.seek', 'audio.fade', 'audio.duration', 'audio.playing', 'audio.state'],
  docs: [
    'repo/packages/melonjs/skills/melonjs-audio/SKILL.md',
    'repo/packages/melonjs/skills/melonjs-loading-assets/SKILL.md',
  ],
  audio: true,
  provenance: 'pure',
  added: '2026-12-08',
});
