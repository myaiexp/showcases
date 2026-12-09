// ag-charts example: Tooltip Renderer Content
import { defineMeta } from '@/types.ts';

const D = 'repo/packages/ag-charts-website/src/content/docs';

export default defineMeta({
  title: 'Tooltip Renderer Content',
  summary:
    'A series tooltip renderer returns an object with heading, title and data rows that fill the default tooltip template. All fields are plain text, and an empty string leaves a field out.',
  section: 'Interactivity',
  tags: ['tooltip.renderer', 'heading', 'title', 'data'],
  docs: [
    `${D}/tooltips/index.mdoc`,
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
