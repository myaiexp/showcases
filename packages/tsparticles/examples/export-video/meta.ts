// tsparticles example: Record the scene as video
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Record the scene as video',
  summary:
    'The video export plugin records the canvas with MediaRecorder for a few seconds and gives back a video blob.',
  section: 'Plugins',
  tags: ['container.export', 'export video', 'duration', 'fps'],
  docs: ['repo/markdown/Options/Plugins/Exports.md', 'repo/plugins/exports/video/README.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
