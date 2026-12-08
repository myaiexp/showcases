// textmode-js example: Plugin composite output
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Plugin composite output',
  summary:
    'A mirror plugin hooks compositeOutput, which receives the image after all layers are blended, and returns a framebuffer in which the right half is folded onto the left. A switch turns the mirror on and off.',
  section: 'Plugins',
  tags: ['compositeOutput', 'createShader', 'createFramebuffer', 'TextmodePluginHookMap', 'plugins'],
  docs: ['repo/docs/plugins.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
