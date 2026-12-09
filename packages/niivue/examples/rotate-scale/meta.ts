// niivue example: Rotate and Scale an Overlay
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Rotate and Scale an Overlay',
  summary:
    'An AffineTransform has translation, rotation (Euler degrees) and scale. This example rotates the overlay about the vertical axis and scales it, again resetting first so each slider position is absolute.',
  section: 'Registration',
  tags: ['applyVolumeTransform', 'AffineTransform', 'rotation', 'scale', 'resetVolumeAffine'],
  docs: ['repo/packages/docs/docs/registration.mdx'],
  provenance: 'pure',
  added: '2026-12-09',
});
