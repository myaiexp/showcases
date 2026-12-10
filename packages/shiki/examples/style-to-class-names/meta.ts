// shiki example: Naming the classes from transformerStyleToClass
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Naming the classes from transformerStyleToClass',
  summary:
    'classPrefix, classSuffix and classReplacer decide what the generated class names look like. Each choice is applied to the same line of code and the first token classes and the first CSS rule are printed, so you can see the hash and how it is dressed.',
  section: '@shikijs/transformers',
  tags: ['transformerStyleToClass', 'classPrefix', 'classSuffix', 'classReplacer', 'getClassRegistry'],
  docs: [
    'repo/docs/packages/transformers.md',
    'repo/packages/transformers/src/transformers/style-to-class.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
