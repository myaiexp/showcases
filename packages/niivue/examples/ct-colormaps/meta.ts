// niivue example: CT Colormaps
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'CT Colormaps',
  summary:
    'NiiVue ships colormaps tuned to Hounsfield units, whose names start with ct_. Applied to a generated CT head they pick out bone, brain, blood or soft tissue.',
  section: 'Colormaps',
  tags: ['colormaps', 'setColormap', 'ct_bones', 'ct_brain'],
  docs: ['repo/packages/docs/docs/ct.mdx', 'repo/packages/docs/docs/colormaps.mdx', 'repo/packages/niivue/src/niivue/index.ts'],
  provenance: 'pure',
  added: '2026-12-09',
});
