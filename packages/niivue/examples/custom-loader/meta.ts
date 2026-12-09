// niivue example: A Loader for a Made-Up Format
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A Loader for a Made-Up Format',
  summary:
    'useLoader(loader, \'vtxt\', \'nii\') teaches one viewer a new file type: the loader turns the file\'s bytes into NIfTI bytes, and the rest of the loading pipeline carries on as if it had been a NIfTI. The format here is a few lines of text listing spheres.',
  section: 'Plugins',
  tags: ['useLoader', 'loadVolumes', 'createNiftiArray'],
  docs: [
    'repo/packages/docs/docs/plugins.mdx',
    'repo/packages/niivue/src/niivue/index.ts',
    'repo/packages/docs/docs/loading.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
