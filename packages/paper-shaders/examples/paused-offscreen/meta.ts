// Paper Shaders example: the loop pauses off screen
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Paused while off screen',
  summary:
    'Mounts cost nothing while nobody can see them: ShaderMount observes its element with an IntersectionObserver and the document\'s visibilitychange, and runs at speed 0 while the element is outside the viewport or the tab is hidden. The spiral sits inside a scroll box; its clock stops whenever it scrolls away.',
  section: 'ShaderMount',
  tags: ['IntersectionObserver', 'visibilitychange', 'getCurrentFrame', 'spiralFragmentShader'],
  docs: [
    'repo/packages/shaders/src/shader-mount.ts',
    'repo/packages/shaders/src/shaders/spiral.ts',
    'repo/packages/shaders-react/src/shaders/spiral.tsx',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
