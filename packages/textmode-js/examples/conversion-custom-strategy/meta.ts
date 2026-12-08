// textmode-js example: Custom conversion strategy
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom conversion strategy',
  summary:
    'A conversion strategy named thermal is registered with t.conversions.register(): its shader quantises brightness into bands and colours them from blue to yellow. An animated canvas texture selects it with conversionMode(), and a switch compares it with the built-in brightness mode.',
  section: 'Media Conversion',
  tags: ['conversions.register', 'TextmodeConversionStrategy', 'conversionMode', 'createMaterialShader', 'createTexture'],
  docs: ['repo/docs/media-conversion.md', 'repo/api/textmode.js/namespaces/conversion/interfaces/TextmodeConversionStrategy.md', 'repo/api/textmode.js/namespaces/conversion/interfaces/TextmodeConversionContext.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
