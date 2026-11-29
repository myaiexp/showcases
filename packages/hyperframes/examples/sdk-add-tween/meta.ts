// hyperframes example: Add a GSAP tween from code
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Add a GSAP tween from code',
  summary:
    'addGsapTween(id, spec) writes a new tween into the composition’s own timeline script (method, position, duration, ease, properties, plus repeat and yoyo) and returns its animation id; removeGsapTween(id) takes it out again. Pick a motion and the serialized composition plays with that tween added to the authored ones.',
  section: 'SDK',
  tags: ['addGsapTween', 'removeGsapTween', 'GsapTweenSpec', 'method', 'position', 'repeat', 'yoyo'],
  docs: ['repo/docs/sdk/guides/timing-and-animation.mdx', 'repo/docs/sdk/reference/composition.mdx'],
  provenance: 'pure',
  added: '2026-11-29',
});
