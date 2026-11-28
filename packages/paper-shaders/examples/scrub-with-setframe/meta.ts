// Paper Shaders example: scrubbing shader time with setFrame
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Scrubbing with setFrame',
  summary:
    'A stopped smoke ring driven like a video: setFrame(ms) jumps shader time to any moment and renders it at once, getCurrentFrame() reads the clock back, and Play/Pause are setSpeed(1) and setSpeed(0). The card scrubs back and forth on its own.',
  section: 'ShaderMount',
  tags: ['setFrame', 'getCurrentFrame', 'setSpeed', 'smokeRingFragmentShader'],
  docs: [
    'repo/packages/shaders/src/shader-mount.ts',
    'repo/packages/shaders/src/shaders/smoke-ring.ts',
    'repo/packages/shaders-react/src/shaders/smoke-ring.tsx',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
