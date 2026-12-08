// billboard-js example: Category Names by API
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Category Names by API',
  summary:
    'chart.category() renames one category and chart.categories() replaces the whole list, so the labels of a category axis can change without new data.',
  section: 'API',
  tags: ['chart.category', 'chart.categories', 'axis.x.type'],
  docs: [
    'repo/src/Chart/api/category.ts',
    'repo/src/config/Options/axis/x.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
