// Paper Shaders example: isPaperShaderElement and paperShaderMount
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Finding mounts in the DOM',
  summary:
    'A ShaderMount marks its element with data-paper-shader and stores itself on element.paperShaderMount. Code that holds no references can still reach every shader on the page: query the attribute, narrow with isPaperShaderElement(), and pause or play them all.',
  section: 'ShaderMount',
  tags: ['isPaperShaderElement', 'paperShaderMount', 'PaperShaderElement', 'data-paper-shader', 'setSpeed'],
  docs: [
    'repo/packages/shaders/src/shader-mount.ts',
    'repo/packages/shaders/src/index.ts',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
