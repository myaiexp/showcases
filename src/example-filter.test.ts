// Package page search and section filter rules
import { describe, expect, it } from 'vitest';
import { ALL_SECTIONS, filterExamples, usedSections } from './example-filter.ts';
import type { ExampleEntry } from './registry.ts';

const ex = (slug: string, section: string, title: string, tags: string[], summary = ''): ExampleEntry => ({
  pkg: 'p',
  slug,
  kind: 'reference',
  section,
  title,
  summary,
  tags,
  docs: [],
  provenance: 'pure',
  added: '2026-01-01' as ExampleEntry['added'],
});

const list = [
  ex('line-closed', 'Elements', 'Line: closed', ['Line', 'closed']),
  ex('rect-corner', 'Elements', 'Rect corners', ['cornerRadius'], 'Rounded corners on a rect'),
  ex('drag-move', 'Events', 'Drag to move', ['DragEvent', 'draggable']),
  ex('animate-stop', 'Animate', 'Animate: stop()', ['Animate.stop']),
];
const slugs = (l: ExampleEntry[]): string[] => l.map((e) => e.slug);

describe('example filter', () => {
  it('passes everything through with no query and all sections', () => {
    expect(slugs(filterExamples(list, { query: '  ', section: ALL_SECTIONS }))).toEqual(slugs(list));
  });

  it('matches title, summary, slug, section and tags, case-insensitively', () => {
    expect(slugs(filterExamples(list, { query: 'ROUNDED', section: ALL_SECTIONS }))).toEqual(['rect-corner']);
    expect(slugs(filterExamples(list, { query: 'dragevent', section: ALL_SECTIONS }))).toEqual(['drag-move']);
    expect(slugs(filterExamples(list, { query: 'events', section: ALL_SECTIONS }))).toEqual(['drag-move']);
    expect(slugs(filterExamples(list, { query: 'animate-stop', section: ALL_SECTIONS }))).toEqual(['animate-stop']);
  });

  it('needs every term to match somewhere', () => {
    expect(slugs(filterExamples(list, { query: 'line closed', section: ALL_SECTIONS }))).toEqual(['line-closed']);
    expect(slugs(filterExamples(list, { query: 'line drag', section: ALL_SECTIONS }))).toEqual([]);
  });

  it('narrows to one section, combined with the query', () => {
    expect(slugs(filterExamples(list, { query: '', section: 'Elements' }))).toEqual(['line-closed', 'rect-corner']);
    expect(slugs(filterExamples(list, { query: 'corner', section: 'Elements' }))).toEqual(['rect-corner']);
    expect(slugs(filterExamples(list, { query: 'corner', section: 'Events' }))).toEqual([]);
  });

  it('lists sections that have examples, in docs order, All first', () => {
    expect(usedSections(list, ['Basics', 'Elements', 'Animate', 'Events'])).toEqual([
      ALL_SECTIONS,
      'Elements',
      'Animate',
      'Events',
    ]);
  });
});
